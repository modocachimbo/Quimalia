// Quimalia para Windows: ventana con WebView2 y servidor OLE local,
// para que una molécula puesta en Word se abra con doble clic y se actualice sola.
#define UNICODE
#define _UNICODE
#define _WIN32_WINNT 0x0A00
#include <windows.h>
#include <ole2.h>
#include <oleidl.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <gdiplus.h>
#include <string>
#include <vector>
#include <algorithm>
#include <cstdlib>
#include "WebView2.h"
__CRT_UUID_DECL(ICoreWebView2PermissionRequestedEventHandler, 0x15e1c6a3, 0xc72a, 0x4df3, 0x91, 0xd7, 0xd0, 0x97, 0xfb, 0xec, 0x6b, 0xfd)
__CRT_UUID_DECL(ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler, 0x4e8a3389, 0xc9d8, 0x4bd2, 0xb6, 0xb5, 0x12, 0x4f, 0xee, 0x6c, 0xc1, 0x4d)
__CRT_UUID_DECL(ICoreWebView2WebMessageReceivedEventHandler, 0x57213f19, 0x00e6, 0x49fa, 0x8e, 0x07, 0x89, 0x8e, 0xa0, 0x1e, 0xcb, 0xd2)
__CRT_UUID_DECL(ICoreWebView2CreateCoreWebView2ControllerCompletedHandler, 0x6c4819f3, 0xc9b7, 0x4260, 0x81, 0x27, 0xc9, 0xf5, 0xbd, 0xe7, 0xf6, 0x8c)
__CRT_UUID_DECL(ICoreWebView2_3, 0xA0D6DF20, 0x3B92, 0x416D, 0xAA, 0x0C, 0x43, 0x7A, 0x9C, 0x72, 0x78, 0x57)
using std::string; using std::wstring; using std::vector;

// {7B1F0C52-9A64-4E0B-8C2D-51A7E0D3C9F4}
static const CLSID CLSID_Mol = { 0x7b1f0c52, 0x9a64, 0x4e0b, { 0x8c, 0x2d, 0x51, 0xa7, 0xe0, 0xd3, 0xc9, 0xf4 } };
static const wchar_t *TIPO = L"Mol\u00e9cula de Quimalia", *CLASE = L"QuimaliaVentana", *SITIO = L"https://quimalia.example/programa.html";
static const wchar_t *S_DOC = L"Quimalia", *S_IMG = L"QuimaliaImagen", *S_MED = L"QuimaliaMedida";
static HINSTANCE hInst; static CLIPFORMAT cfEmbed, cfDesc, cfPng; static bool servidor = false, prueba = false; static int ventanas = 0;

// --- utilidades ---
static wstring ancho(const string &s) { int n = MultiByteToWideChar(CP_UTF8, 0, s.data(), (int)s.size(), 0, 0); wstring r(n, 0); MultiByteToWideChar(CP_UTF8, 0, s.data(), (int)s.size(), &r[0], n); return r; }
static string utf8(const wstring &s) { int n = WideCharToMultiByte(CP_UTF8, 0, s.data(), (int)s.size(), 0, 0, 0, 0); string r(n, 0); WideCharToMultiByte(CP_UTF8, 0, s.data(), (int)s.size(), &r[0], n, 0, 0); return r; }
static string deB64(const string &s) { string r; unsigned v = 0; int b = 0; for (unsigned char c : s) { int d = c >= 'A' && c <= 'Z' ? c - 'A' : c >= 'a' && c <= 'z' ? c - 71 : c >= '0' && c <= '9' ? c + 4 : c == '+' ? 62 : c == '/' ? 63 : -1; if (d < 0) continue; v = (v << 6 | d) & 0xFFFFFF; b += 6; if (b >= 8) { b -= 8; r += char(v >> b & 255); } } return r; }
static wstring carpeta() { wchar_t p[MAX_PATH]; GetModuleFileNameW(0, p, MAX_PATH); PathRemoveFileSpecW(p); return p; }
static wstring datos() { wchar_t p[MAX_PATH] = L""; SHGetFolderPathW(0, CSIDL_LOCAL_APPDATA, 0, 0, p); return wstring(p) + L"\\Quimalia\\datos"; }
static bool leeFlujo(IStorage *g, const wchar_t *n, string &r) {
  IStream *s; if (FAILED(g->OpenStream(n, 0, STGM_READ | STGM_SHARE_EXCLUSIVE, 0, &s))) return false; STATSTG t; bool ok = SUCCEEDED(s->Stat(&t, STATFLAG_NONAME)) && !t.cbSize.HighPart && t.cbSize.LowPart < 200000000;
  if (ok) { r.assign(t.cbSize.LowPart, 0); ULONG l = 0; ok = r.empty() || (SUCCEEDED(s->Read(&r[0], (ULONG)r.size(), &l)) && l == r.size()); } s->Release(); return ok;
}
static HRESULT ponFlujo(IStorage *g, const wchar_t *n, const string &d) { IStream *s; HRESULT h = g->CreateStream(n, STGM_CREATE | STGM_WRITE | STGM_SHARE_EXCLUSIVE, 0, 0, &s); if (FAILED(h)) return h; ULONG l; h = s->Write(d.data(), (ULONG)d.size(), &l); s->Release(); return h; }

// --- imagen: de PNG a los formatos que pide Word ---
struct Mapa { int w = 0, h = 0; vector<BYTE> px; BITMAPINFOHEADER bi() const { BITMAPINFOHEADER b = { sizeof b, w, h, 1, 24, BI_RGB }; return b; } };
static Mapa mapaDe(const string &png) {
  Mapa m; IStream *s = SHCreateMemStream((const BYTE *)png.data(), (UINT)png.size()); if (!s) return m; Gdiplus::Bitmap b(s); int w = b.GetWidth(), h = b.GetHeight();
  if (b.GetLastStatus() == Gdiplus::Ok && w > 0 && h > 0 && w < 20000 && h < 20000) {
    Gdiplus::BitmapData d; Gdiplus::Rect r(0, 0, w, h); if (b.LockBits(&r, Gdiplus::ImageLockModeRead, PixelFormat32bppARGB, &d) == Gdiplus::Ok) {
      int paso = (w * 3 + 3) & ~3; m.w = w; m.h = h; m.px.assign((size_t)paso * h, 255); // se junta con blanco a mano
      for (int y = 0; y < h; y++) { const BYTE *o = (const BYTE *)d.Scan0 + (ptrdiff_t)d.Stride * y; BYTE *q = &m.px[(size_t)paso * (h - 1 - y)]; for (int x = 0; x < w; x++) for (int c = 0; c < 3; c++) q[x * 3 + c] = BYTE((o[x * 4 + c] * o[x * 4 + 3] + 255 * (255 - o[x * 4 + 3]) + 127) / 255); }
      b.UnlockBits(&d);
    }
  } s->Release(); return m;
}
static void pinta(HDC d, const Mapa &m, int w, int h) { BITMAPINFOHEADER b = m.bi(); SetStretchBltMode(d, COLORONCOLOR); if (m.w) StretchDIBits(d, 0, 0, w, h, 0, 0, m.w, m.h, &m.px[0], (BITMAPINFO *)&b, DIB_RGB_COLORS, SRCCOPY); }
static HENHMETAFILE hazEmf(const Mapa &m, SIZEL t) {
  HDC r = GetDC(0); int pw = GetDeviceCaps(r, HORZRES), ph = GetDeviceCaps(r, VERTRES), mw = GetDeviceCaps(r, HORZSIZE), mh = GetDeviceCaps(r, VERTSIZE); RECT q = { 0, 0, t.cx, t.cy }; HDC d = CreateEnhMetaFileW(r, 0, &q, L"Quimalia\0Molecula\0"); ReleaseDC(0, r); if (!d) return 0;
  pinta(d, m, std::max(1, MulDiv(t.cx, pw, mw * 100)), std::max(1, MulDiv(t.cy, ph, mh * 100))); return CloseEnhMetaFile(d);
}
static HGLOBAL hazPict(const Mapa &m, SIZEL t) {
  HDC d = CreateMetaFileW(0); if (!d) return 0; int w = std::max(1, m.w), h = std::max(1, m.h); SetMapMode(d, MM_ANISOTROPIC); SetWindowOrgEx(d, 0, 0, 0); SetWindowExtEx(d, w, h, 0); pinta(d, m, w, h); HMETAFILE f = CloseMetaFile(d);
  HGLOBAL g = GlobalAlloc(GMEM_MOVEABLE, sizeof(METAFILEPICT)); METAFILEPICT *p = (METAFILEPICT *)GlobalLock(g); p->mm = MM_ANISOTROPIC; p->xExt = t.cx; p->yExt = t.cy; p->hMF = f; GlobalUnlock(g); return g;
}

// --- contenido de una molécula ---
struct Mol {
  string doc, png; SIZEL t = { 5292, 2646 };
  void carga(IStorage *g) { string m; leeFlujo(g, S_DOC, doc); leeFlujo(g, S_IMG, png); while (!doc.empty() && (doc.back() == ' ' || !doc.back())) doc.pop_back(); if (leeFlujo(g, S_MED, m) && m.size() >= 8) { LONG v[2]; memcpy(v, m.data(), 8); if (v[0] > 0 && v[1] > 0 && v[0] < 200000 && v[1] < 200000) t = { v[0], v[1] }; } }
  HRESULT guarda(IStorage *g) const { LONG v[2] = { t.cx, t.cy }; HRESULT h = WriteClassStg(g, CLSID_Mol); if (SUCCEEDED(h)) h = WriteFmtUserTypeStg(g, cfEmbed, (LPOLESTR)TIPO); if (SUCCEEDED(h)) h = ponFlujo(g, S_DOC, doc); if (SUCCEEDED(h)) h = ponFlujo(g, S_IMG, png); if (SUCCEEDED(h)) h = ponFlujo(g, S_MED, string((char *)v, 8)); return h; }
  bool deMensaje(const string &s) { // orden \n ancho \n alto \n png en base64 \n documento
    size_t p[4], i = 0; for (auto &x : p) { x = s.find('\n', i); if (x == string::npos) return false; i = x + 1; } double w = atof(s.substr(p[0] + 1).c_str()), h = atof(s.substr(p[1] + 1).c_str()); if (!(w > 0 && h > 0 && w < 20000 && h < 20000)) return false;
    png = deB64(s.substr(p[2] + 1, p[3] - p[2] - 1)); doc = s.substr(p[3] + 1); t.cx = LONG(w * 2540 / 96 + .5); t.cy = LONG(h * 2540 / 96 + .5); return true;
  }
};

static void baja(); static void sube();

// --- ventana con la página ---
struct Oyente { virtual void mensaje(const string &) = 0; virtual void cerrada() = 0; virtual ~Oyente() { } };
template <class I, class... A> struct Aviso : I { // respuestas de WebView2
  typedef std::vector<char> nada; LONG n = 1; HRESULT (*f)(void *, A...); void *c; Aviso(void *c, HRESULT (*f)(void *, A...)) : f(f), c(c) { }
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID r, void **p) override { if (r == IID_IUnknown || r == __uuidof(I)) { *p = this; AddRef(); return S_OK; } *p = 0; return E_NOINTERFACE; }
  ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&n); } ULONG STDMETHODCALLTYPE Release() override { LONG q = InterlockedDecrement(&n); if (!q) delete this; return q; }
  HRESULT STDMETHODCALLTYPE Invoke(A... a) override { return f(c, a...); }
};
struct Ventana { // no se borra hasta que WebView2 termina de responder
  HWND h = 0; Oyente *o = 0; ICoreWebView2Controller *ctl = 0; ICoreWebView2 *web = 0; wstring url; vector<wstring> cola; bool lista = false, cerrando = false, muerta = false; int pend = 0; Mol cop;
  Ventana(Oyente *o, const wstring &titulo, const wstring &url) : o(o), url(url) {
    RECT a; SystemParametersInfoW(SPI_GETWORKAREA, 0, &a, 0); int w = a.right - a.left, e = a.bottom - a.top; bool obj = o != 0; ventanas++; sube();
    h = CreateWindowExW(0, CLASE, titulo.c_str(), WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN, a.left + w / 20, a.top + e / 20, w * 9 / 10, e * 9 / 10, 0, 0, hInst, this); ShowWindow(h, obj ? SW_SHOW : SW_SHOWMAXIMIZED); UpdateWindow(h); SetForegroundWindow(h); abre();
  }
  void falla(const wchar_t *m) { MessageBoxW(h, m, L"Quimalia", MB_ICONERROR); if (h) DestroyWindow(h); }
  void abre() {
    typedef HRESULT(STDAPICALLTYPE * Crea)(PCWSTR, PCWSTR, ICoreWebView2EnvironmentOptions *, ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler *); HMODULE l = LoadLibraryW((carpeta() + L"\\WebView2Loader.dll").c_str()); Crea f = l ? (Crea)(void *)GetProcAddress(l, "CreateCoreWebView2EnvironmentWithOptions") : 0; if (!f) return falla(L"Falta un archivo del programa. Vuelve a instalar Quimalia.");
    auto *a = new Aviso<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler, HRESULT, ICoreWebView2Environment *>(this, [](void *c, HRESULT r, ICoreWebView2Environment *e) -> HRESULT { ((Ventana *)c)->entorno(r, e); return S_OK; }); pend++; HRESULT r = f(0, datos().c_str(), 0, a); a->Release(); if (FAILED(r)) { pend--; sinMotor(); }
  }
  void sinMotor() { if (MessageBoxW(h, L"Quimalia necesita Microsoft Edge WebView2, que viene con Windows 10 y 11, y no se encontr\u00f3 en esta PC.\n\n\u00bfAbrir la p\u00e1gina de Microsoft para instalarlo?", L"Quimalia", MB_ICONWARNING | MB_YESNO) == IDYES) ShellExecuteW(0, L"open", L"https://developer.microsoft.com/microsoft-edge/webview2/", 0, 0, SW_SHOW); if (h) DestroyWindow(h); }
  void entorno(HRESULT r, ICoreWebView2Environment *e) {
    pend--; if (muerta) return fin(); if (FAILED(r) || !e) return sinMotor(); auto *a = new Aviso<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler, HRESULT, ICoreWebView2Controller *>(this, [](void *c, HRESULT r, ICoreWebView2Controller *k) -> HRESULT { ((Ventana *)c)->control(r, k); return S_OK; }); pend++; HRESULT q = e->CreateCoreWebView2Controller(h, a); a->Release(); if (FAILED(q)) { pend--; falla(L"No se pudo abrir la ventana de dibujo."); }
  }
  void control(HRESULT r, ICoreWebView2Controller *k) {
    pend--; if (muerta) { if (k) k->Close(); return fin(); } if (FAILED(r) || !k) return falla(L"No se pudo abrir la ventana de dibujo."); ctl = k; k->AddRef(); k->get_CoreWebView2(&web); mide(); EventRegistrationToken t;
    ICoreWebView2_3 *w3; if (SUCCEEDED(web->QueryInterface(__uuidof(ICoreWebView2_3), (void **)&w3))) { w3->SetVirtualHostNameToFolderMapping(L"quimalia.example", carpeta().c_str(), COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY_CORS); w3->Release(); } else return falla(L"Actualiza Microsoft Edge para usar Quimalia.");
    auto *m = new Aviso<ICoreWebView2WebMessageReceivedEventHandler, ICoreWebView2 *, ICoreWebView2WebMessageReceivedEventArgs *>(this, [](void *c, ICoreWebView2 *, ICoreWebView2WebMessageReceivedEventArgs *a) -> HRESULT { LPWSTR u = 0, s = 0; a->get_Source(&u); bool nuestra = u && !wcsncmp(u, L"https://quimalia.example/", 25); CoTaskMemFree(u); if (nuestra && SUCCEEDED(a->TryGetWebMessageAsString(&s)) && s) { string x = utf8(s); CoTaskMemFree(s); ((Ventana *)c)->llega(x); } return S_OK; }); web->add_WebMessageReceived(m, &t); m->Release();
    auto *p = new Aviso<ICoreWebView2PermissionRequestedEventHandler, ICoreWebView2 *, ICoreWebView2PermissionRequestedEventArgs *>(this, [](void *, ICoreWebView2 *, ICoreWebView2PermissionRequestedEventArgs *a) -> HRESULT { LPWSTR u = 0; COREWEBVIEW2_PERMISSION_KIND k; a->get_Uri(&u); a->get_PermissionKind(&k); if (u && !wcsncmp(u, L"https://quimalia.example/", 25) && (k == COREWEBVIEW2_PERMISSION_KIND_CLIPBOARD_READ || k == COREWEBVIEW2_PERMISSION_KIND_LOCAL_FONTS || k == COREWEBVIEW2_PERMISSION_KIND_FILE_READ_WRITE)) a->put_State(COREWEBVIEW2_PERMISSION_STATE_ALLOW); CoTaskMemFree(u); return S_OK; }); web->add_PermissionRequested(p, &t); p->Release();
    web->Navigate(url.c_str()); k->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
  }
  void mide() { if (!ctl) return; RECT r; GetClientRect(h, &r); ctl->put_Bounds(r); }
  void envia(const wstring &s) { if (lista && web) web->PostWebMessageAsString(s.c_str()); else cola.push_back(s); }
  void llega(const string &s) {
    string c = s.substr(0, s.find('\n')); if (c == "listo") { lista = true; for (auto &x : cola) web->PostWebMessageAsString(x.c_str()); cola.clear(); return; }
    if (c == "copiar") { copia(s); return; } if (c == "titulo" && !o) { SetWindowTextW(h, (ancho(s.substr(std::min(s.size(), (size_t)7))) + L" - Quimalia").c_str()); return; } if (c == "cierra" && !o) { cerrando = true; DestroyWindow(h); return; }
    if (o && (c == "objeto" || c == "cerrar")) { o->mensaje(s); if (c == "cerrar") { cerrando = true; PostMessageW(h, WM_CLOSE, 0, 0); } }
  }
  void copia(const string &s);
  void fin() { if (muerta && !pend) { delete this; } }
  static LRESULT CALLBACK proc(HWND h, UINT m, WPARAM w, LPARAM l) {
    Ventana *v = (Ventana *)GetWindowLongPtrW(h, GWLP_USERDATA); if (m == WM_NCCREATE) { v = (Ventana *)((CREATESTRUCT *)l)->lpCreateParams; v->h = h; SetWindowLongPtrW(h, GWLP_USERDATA, (LONG_PTR)v); }
    if (v) switch (m) {
      case WM_SIZE: v->mide(); if (v->ctl) v->ctl->put_IsVisible(w != SIZE_MINIMIZED); return 0;
      case WM_MOVE: if (v->ctl) v->ctl->NotifyParentWindowPositionChanged(); break;
      case WM_DPICHANGED: { RECT *r = (RECT *)l; SetWindowPos(h, 0, r->left, r->top, r->right - r->left, r->bottom - r->top, SWP_NOZORDER | SWP_NOACTIVATE); return 0; }
      case WM_SETFOCUS: if (v->ctl) v->ctl->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); return 0;
      case WM_CLOSE: if (!v->cerrando && v->lista) { v->cerrando = v->o != 0; v->envia(L"pide"); if (v->o) SetTimer(h, 1, 4000, 0); return 0; } DestroyWindow(h); return 0; // la página manda lo último y se cierra
      case WM_TIMER: KillTimer(h, 1); DestroyWindow(h); return 0;
      case WM_DESTROY: { Oyente *o = v->o; v->o = 0; if (v->ctl) { v->ctl->Close(); v->ctl->Release(); v->ctl = 0; } if (v->web) { v->web->Release(); v->web = 0; } SetWindowLongPtrW(h, GWLP_USERDATA, 0); v->h = 0; v->muerta = true; ventanas--; if (o) o->cerrada(); v->fin(); baja(); return 0; }
    } return DefWindowProcW(h, m, w, l);
  }
};

// --- la molécula como objeto OLE ---
struct Objeto : IOleObject, IDataObject, IPersistStorage, Oyente {
  LONG n = 1; Mol m; bool sucio = false, mostrado = false; IOleClientSite *sitio = 0; IOleAdviseHolder *av = 0; IDataAdviseHolder *dv = 0; Ventana *v = 0; wstring en;
  Objeto() { sube(); } virtual ~Objeto() { if (sitio) sitio->Release(); if (av) av->Release(); if (dv) dv->Release(); baja(); }
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID r, void **p) override { *p = r == IID_IUnknown || r == IID_IOleObject ? (void *)(IOleObject *)this : r == IID_IDataObject ? (void *)(IDataObject *)this : r == IID_IPersist || r == IID_IPersistStorage ? (void *)(IPersistStorage *)this : 0; if (!*p) return E_NOINTERFACE; AddRef(); return S_OK; }
  ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&n); } ULONG STDMETHODCALLTYPE Release() override { LONG q = InterlockedDecrement(&n); if (!q) delete this; return q; }
  // edición
  void mensaje(const string &s) override { if (!m.deMensaje(s)) return; sucio = true; if (dv) dv->SendOnDataChange((IDataObject *)this, 0, 0); }
  void ultima() { if (dv) dv->SendOnDataChange((IDataObject *)this, 0, ADVF_DATAONSTOP); } // Word se queda con la última imagen
  void muestra() {
    if (v) { if (IsIconic(v->h)) ShowWindow(v->h, SW_RESTORE); ShowWindow(v->h, SW_SHOW); SetForegroundWindow(v->h); return; } CoLockObjectExternal((IOleObject *)this, TRUE, TRUE); mostrado = true; if (sitio) { sitio->ShowObject(); sitio->OnShowWindow(TRUE); }
    if (prueba) { AddRef(); string nueva = "objeto\n200\n100\n\n" + m.doc + "+editado"; string png = m.png; mensaje(nueva); m.png = png; cerrada(); Release(); return; }
    v = new Ventana(this, en.empty() ? wstring(TIPO) + L" - Quimalia" : wstring(TIPO) + L" en " + en, wstring(SITIO) + L"#obj"); if (!v->h) { v = 0; cerrada(); return; } v->envia(L"abrir\n" + ancho(m.doc));
  }
  void cerrada() override { // se guardan los cambios en el documento y se suelta
    v = 0; if (!mostrado) return; mostrado = false; AddRef(); ultima(); if (sitio) { if (sucio) sitio->SaveObject(); sitio->OnShowWindow(FALSE); } if (av) av->SendOnClose(); CoLockObjectExternal((IOleObject *)this, FALSE, TRUE); CoDisconnectObject((IOleObject *)this, 0); Release();
  }
  // IOleObject
  HRESULT STDMETHODCALLTYPE SetClientSite(IOleClientSite *s) override { if (s) s->AddRef(); if (sitio) sitio->Release(); sitio = s; return S_OK; }
  HRESULT STDMETHODCALLTYPE GetClientSite(IOleClientSite **s) override { *s = sitio; if (sitio) sitio->AddRef(); return S_OK; }
  HRESULT STDMETHODCALLTYPE SetHostNames(LPCOLESTR, LPCOLESTR d) override { en = d ? d : L""; return S_OK; }
  HRESULT STDMETHODCALLTYPE Close(DWORD g) override { if (v) { v->cerrando = true; if (g == OLECLOSE_NOSAVE) sucio = false; DestroyWindow(v->h); } else { AddRef(); if (g != OLECLOSE_NOSAVE) ultima(); if (sucio && g != OLECLOSE_NOSAVE && sitio) sitio->SaveObject(); if (av) av->SendOnClose(); CoDisconnectObject((IOleObject *)this, 0); Release(); } return S_OK; }
  HRESULT STDMETHODCALLTYPE SetMoniker(DWORD, IMoniker *) override { return S_OK; } HRESULT STDMETHODCALLTYPE GetMoniker(DWORD, DWORD, IMoniker **p) override { *p = 0; return E_NOTIMPL; }
  HRESULT STDMETHODCALLTYPE InitFromData(IDataObject *, BOOL, DWORD) override { return S_FALSE; } HRESULT STDMETHODCALLTYPE GetClipboardData(DWORD, IDataObject **p) override { *p = 0; return E_NOTIMPL; }
  HRESULT STDMETHODCALLTYPE DoVerb(LONG i, LPMSG, IOleClientSite *s, LONG, HWND, LPCRECT) override { if (i == OLEIVERB_HIDE) { if (v) ShowWindow(v->h, SW_HIDE); return S_OK; } if (i < OLEIVERB_HIDE) return E_NOTIMPL; if (s && !sitio) SetClientSite(s); muestra(); return i > 0 ? OLEOBJ_S_INVALIDVERB : S_OK; }
  HRESULT STDMETHODCALLTYPE EnumVerbs(IEnumOLEVERB **p) override { return OleRegEnumVerbs(CLSID_Mol, p); } HRESULT STDMETHODCALLTYPE Update() override { return S_OK; } HRESULT STDMETHODCALLTYPE IsUpToDate() override { return S_OK; }
  HRESULT STDMETHODCALLTYPE GetUserClassID(CLSID *c) override { *c = CLSID_Mol; return S_OK; } HRESULT STDMETHODCALLTYPE GetUserType(DWORD, LPOLESTR *p) override { return SHStrDupW(TIPO, p); }
  HRESULT STDMETHODCALLTYPE SetExtent(DWORD, SIZEL *) override { return E_FAIL; } HRESULT STDMETHODCALLTYPE GetExtent(DWORD a, SIZEL *s) override { if (a != DVASPECT_CONTENT) return E_FAIL; *s = m.t; return S_OK; }
  HRESULT STDMETHODCALLTYPE Advise(IAdviseSink *s, DWORD *c) override { if (!av) { HRESULT h = CreateOleAdviseHolder(&av); if (FAILED(h)) return h; } return av->Advise(s, c); } HRESULT STDMETHODCALLTYPE Unadvise(DWORD c) override { return av ? av->Unadvise(c) : OLE_E_NOCONNECTION; } HRESULT STDMETHODCALLTYPE EnumAdvise(IEnumSTATDATA **p) override { *p = 0; return av ? av->EnumAdvise(p) : S_OK; }
  HRESULT STDMETHODCALLTYPE GetMiscStatus(DWORD, DWORD *s) override { *s = OLEMISC_RENDERINGISDEVICEINDEPENDENT; return S_OK; } HRESULT STDMETHODCALLTYPE SetColorScheme(LOGPALETTE *) override { return E_NOTIMPL; }
  // IPersistStorage: todo se tiene en memoria
  HRESULT STDMETHODCALLTYPE GetClassID(CLSID *c) override { *c = CLSID_Mol; return S_OK; } HRESULT STDMETHODCALLTYPE IsDirty() override { return sucio ? S_OK : S_FALSE; }
  HRESULT STDMETHODCALLTYPE InitNew(IStorage *) override { sucio = true; return S_OK; } HRESULT STDMETHODCALLTYPE Load(IStorage *g) override { m.carga(g); sucio = false; return S_OK; }
  HRESULT STDMETHODCALLTYPE Save(IStorage *g, BOOL) override { HRESULT h = m.guarda(g); if (SUCCEEDED(h)) sucio = false; return h; } HRESULT STDMETHODCALLTYPE SaveCompleted(IStorage *) override { if (av) av->SendOnSave(); return S_OK; } HRESULT STDMETHODCALLTYPE HandsOffStorage() override { return S_OK; }
  // IDataObject
  HRESULT STDMETHODCALLTYPE QueryGetData(FORMATETC *f) override {
    if (f->dwAspect != DVASPECT_CONTENT && f->cfFormat != cfDesc) return DV_E_DVASPECT; struct { CLIPFORMAT c; DWORD t; } l[] = { { CF_ENHMETAFILE, TYMED_ENHMF }, { CF_METAFILEPICT, TYMED_MFPICT }, { cfEmbed, TYMED_ISTORAGE }, { cfDesc, TYMED_HGLOBAL }, { cfPng, TYMED_HGLOBAL } };
    for (auto &q : l) if (q.c == f->cfFormat) return f->tymed & q.t ? S_OK : DV_E_TYMED; return DV_E_FORMATETC;
  }
  static HGLOBAL global(const void *d, size_t n) { HGLOBAL g = GlobalAlloc(GMEM_MOVEABLE, n); if (g) { memcpy(GlobalLock(g), d, n); GlobalUnlock(g); } return g; }
  HRESULT STDMETHODCALLTYPE GetData(FORMATETC *f, STGMEDIUM *s) override {
    HRESULT h = QueryGetData(f); if (h != S_OK) return h; s->pUnkForRelease = 0;
    if (f->cfFormat == CF_ENHMETAFILE) { s->tymed = TYMED_ENHMF; s->hEnhMetaFile = hazEmf(mapaDe(m.png), m.t); return s->hEnhMetaFile ? S_OK : E_OUTOFMEMORY; }
    if (f->cfFormat == CF_METAFILEPICT) { s->tymed = TYMED_MFPICT; s->hMetaFilePict = hazPict(mapaDe(m.png), m.t); return s->hMetaFilePict ? S_OK : E_OUTOFMEMORY; }
    if (f->cfFormat == cfPng) { s->tymed = TYMED_HGLOBAL; s->hGlobal = global(m.png.data(), m.png.size()); return S_OK; }
    if (f->cfFormat == cfDesc) { wstring a = TIPO, b = L"Quimalia"; size_t c = sizeof(OBJECTDESCRIPTOR), x = (a.size() + 1) * 2, y = (b.size() + 1) * 2; vector<char> z(c + x + y); OBJECTDESCRIPTOR *o = (OBJECTDESCRIPTOR *)&z[0]; o->cbSize = (ULONG)z.size(); o->clsid = CLSID_Mol; o->dwDrawAspect = DVASPECT_CONTENT; o->sizel = m.t; o->dwStatus = OLEMISC_RENDERINGISDEVICEINDEPENDENT; o->dwFullUserTypeName = (DWORD)c; o->dwSrcOfCopy = (DWORD)(c + x); memcpy(&z[c], a.c_str(), x); memcpy(&z[c + x], b.c_str(), y); s->tymed = TYMED_HGLOBAL; s->hGlobal = global(&z[0], z.size()); return S_OK; }
    ILockBytes *k; h = CreateILockBytesOnHGlobal(0, TRUE, &k); if (FAILED(h)) return h; IStorage *g; h = StgCreateDocfileOnILockBytes(k, STGM_CREATE | STGM_READWRITE | STGM_SHARE_EXCLUSIVE, 0, &g); k->Release(); if (FAILED(h)) return h; h = m.guarda(g); if (FAILED(h)) { g->Release(); return h; } g->Commit(STGC_DEFAULT); s->tymed = TYMED_ISTORAGE; s->pstg = g; return S_OK;
  }
  HRESULT STDMETHODCALLTYPE GetDataHere(FORMATETC *f, STGMEDIUM *s) override { return f->cfFormat == cfEmbed && s->tymed == TYMED_ISTORAGE && s->pstg ? m.guarda(s->pstg) : DV_E_FORMATETC; }
  HRESULT STDMETHODCALLTYPE GetCanonicalFormatEtc(FORMATETC *, FORMATETC *o) override { o->ptd = 0; return DATA_S_SAMEFORMATETC; } HRESULT STDMETHODCALLTYPE SetData(FORMATETC *, STGMEDIUM *, BOOL) override { return E_NOTIMPL; }
  HRESULT STDMETHODCALLTYPE EnumFormatEtc(DWORD d, IEnumFORMATETC **p) override { *p = 0; if (d != DATADIR_GET) return E_NOTIMPL; FORMATETC l[] = { { cfEmbed, 0, DVASPECT_CONTENT, -1, TYMED_ISTORAGE }, { cfDesc, 0, DVASPECT_CONTENT, -1, TYMED_HGLOBAL }, { CF_ENHMETAFILE, 0, DVASPECT_CONTENT, -1, TYMED_ENHMF }, { CF_METAFILEPICT, 0, DVASPECT_CONTENT, -1, TYMED_MFPICT }, { cfPng, 0, DVASPECT_CONTENT, -1, TYMED_HGLOBAL } }; return SHCreateStdEnumFmtEtc(5, l, p); }
  HRESULT STDMETHODCALLTYPE DAdvise(FORMATETC *f, DWORD a, IAdviseSink *s, DWORD *c) override { if (!dv) { HRESULT h = CreateDataAdviseHolder(&dv); if (FAILED(h)) return h; } FORMATETC g = *f; if (!g.cfFormat && g.dwAspect == DVASPECT_CONTENT) { g.cfFormat = CF_METAFILEPICT; g.tymed = TYMED_MFPICT; } return dv->Advise((IDataObject *)this, &g, a, s, c); } /* sin formato: el normal */ HRESULT STDMETHODCALLTYPE DUnadvise(DWORD c) override { return dv ? dv->Unadvise(c) : OLE_E_NOCONNECTION; } HRESULT STDMETHODCALLTYPE EnumDAdvise(IEnumSTATDATA **p) override { *p = 0; return dv ? dv->EnumAdvise(p) : OLE_E_ADVISENOTSUPPORTED; }
};
void Ventana::copia(const string &s) { Objeto *x = new Objeto; if (x->m.deMensaje(s)) { OleSetClipboard((IDataObject *)x); OleFlushClipboard(); } x->Release(); } // queda en el portapapeles aunque se cierre Quimalia

struct Fabrica : IClassFactory {
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID r, void **p) override { if (r == IID_IUnknown || r == IID_IClassFactory) { *p = this; return S_OK; } *p = 0; return E_NOINTERFACE; } ULONG STDMETHODCALLTYPE AddRef() override { return 2; } ULONG STDMETHODCALLTYPE Release() override { return 1; }
  HRESULT STDMETHODCALLTYPE CreateInstance(IUnknown *u, REFIID r, void **p) override { *p = 0; if (u) return CLASS_E_NOAGGREGATION; Objeto *o = new Objeto; HRESULT h = o->QueryInterface(r, p); o->Release(); return h; } HRESULT STDMETHODCALLTYPE LockServer(BOOL b) override { b ? sube() : baja(); return S_OK; }
};
static LONG uso = 0; static DWORD hilo; static void sube() { InterlockedIncrement(&uso); CoAddRefServerProcess(); } static void baja() { CoReleaseServerProcess(); if (!InterlockedDecrement(&uso)) PostThreadMessageW(hilo, WM_QUIT, 0, 0); }

int WINAPI wWinMain(HINSTANCE hi, HINSTANCE, LPWSTR, int) {
  hInst = hi; hilo = GetCurrentThreadId(); if (FAILED(OleInitialize(0))) return 1; Gdiplus::GdiplusStartupInput gi; ULONG_PTR gt; Gdiplus::GdiplusStartup(&gt, &gi, 0); cfEmbed = (CLIPFORMAT)RegisterClipboardFormatW(L"Embed Source"); cfDesc = (CLIPFORMAT)RegisterClipboardFormatW(L"Object Descriptor"); cfPng = (CLIPFORMAT)RegisterClipboardFormatW(L"PNG"); prueba = GetEnvironmentVariableW(L"QUIMALIA_PRUEBA", 0, 0) > 0;
  WNDCLASSEXW c = { sizeof c }; c.lpfnWndProc = Ventana::proc; c.hInstance = hi; c.lpszClassName = CLASE; c.hCursor = LoadCursorW(0, (LPCWSTR)IDC_ARROW); c.hIcon = LoadIconW(hi, MAKEINTRESOURCEW(1)); c.hIconSm = c.hIcon; c.hbrBackground = (HBRUSH)GetStockObject(WHITE_BRUSH); RegisterClassExW(&c);
  int na = 0; LPWSTR *a = CommandLineToArgvW(GetCommandLineW(), &na); wstring arch; for (int i = 1; i < na; i++) { if (!_wcsicmp(a[i], L"/Embedding") || !_wcsicmp(a[i], L"-Embedding")) servidor = true; else if (a[i][0] != L'/') arch = a[i]; } LocalFree(a);
  static Fabrica f; DWORD reg = 0; if (servidor) { if (FAILED(CoRegisterClassObject(CLSID_Mol, &f, CLSCTX_LOCAL_SERVER, REGCLS_MULTIPLEUSE, &reg))) return 1; SetTimer(0, 0, 60000, 0); } // si nadie lo usa en un minuto, termina
  else { Ventana *v = new Ventana(0, L"Quimalia", SITIO); if (!arch.empty() && v->h) { HANDLE h = CreateFileW(arch.c_str(), GENERIC_READ, FILE_SHARE_READ, 0, OPEN_EXISTING, 0, 0); if (h != INVALID_HANDLE_VALUE) { DWORD t = GetFileSize(h, 0), l = 0; string s(t < 200000000 ? t : 0, 0); if (ReadFile(h, &s[0], (DWORD)s.size(), &l, 0) && l == s.size()) v->envia(L"archivo\n" + wstring(PathFindFileNameW(arch.c_str())) + L"\n" + ancho(s)); CloseHandle(h); } } }
  MSG m; while (GetMessageW(&m, 0, 0, 0) > 0) { if (!m.hwnd && m.message == WM_TIMER && servidor && !uso) break; TranslateMessage(&m); DispatchMessageW(&m); }
  if (reg) CoRevokeClassObject(reg); Gdiplus::GdiplusShutdown(gt); OleUninitialize(); return 0;
}
