// Prueba del objeto OLE: hace de Word (crear, abrir con doble clic, guardar, volver a cargar y copiar)
#define UNICODE
#include <windows.h>
#include <ole2.h>
#include <cstdio>
#include <string>
static const CLSID C = { 0x7b1f0c52, 0x9a64, 0x4e0b, { 0x8c, 0x2d, 0x51, 0xa7, 0xe0, 0xd3, 0xc9, 0xf4 } };
static int guardo = 0, abrio = 0, cerro = 0, cambio = 0, fallas = 0; static IOleObject *obj; static IStorage *sto;
static void ok(const char *n, bool b) { printf("%s %s\n", b ? "ok   " : "FALLA", n); fflush(stdout); if (!b) fallas++; }
struct Sitio : IOleClientSite, IAdviseSink {
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID r, void **p) override { if (r == IID_IUnknown || r == IID_IOleClientSite) *p = (IOleClientSite *)this; else if (r == IID_IAdviseSink) *p = (IAdviseSink *)this; else { *p = 0; return E_NOINTERFACE; } return S_OK; } ULONG STDMETHODCALLTYPE AddRef() override { return 2; } ULONG STDMETHODCALLTYPE Release() override { return 1; }
  HRESULT STDMETHODCALLTYPE SaveObject() override { guardo++; IPersistStorage *p; HRESULT h = obj->QueryInterface(IID_IPersistStorage, (void **)&p); if (FAILED(h)) return h; h = OleSave(p, sto, TRUE); p->SaveCompleted(0); p->Release(); return h; }
  HRESULT STDMETHODCALLTYPE GetMoniker(DWORD, DWORD, IMoniker **) override { return E_NOTIMPL; } HRESULT STDMETHODCALLTYPE GetContainer(IOleContainer **p) override { *p = 0; return E_NOINTERFACE; } HRESULT STDMETHODCALLTYPE ShowObject() override { return S_OK; } HRESULT STDMETHODCALLTYPE OnShowWindow(BOOL b) override { b ? abrio++ : cerro++; return S_OK; } HRESULT STDMETHODCALLTYPE RequestNewObjectLayout() override { return E_NOTIMPL; }
  void STDMETHODCALLTYPE OnDataChange(FORMATETC *, STGMEDIUM *) override { cambio++; } void STDMETHODCALLTYPE OnViewChange(DWORD, LONG) override { cambio++; } void STDMETHODCALLTYPE OnRename(IMoniker *) override { } void STDMETHODCALLTYPE OnSave() override { } void STDMETHODCALLTYPE OnClose() override { }
};
static std::string lee(IStorage *g, const wchar_t *n) { IStream *s; if (FAILED(g->OpenStream(n, 0, STGM_READ | STGM_SHARE_EXCLUSIVE, 0, &s))) return "(no hay)"; char b[4096]; ULONG l = 0; s->Read(b, 4096, &l); s->Release(); return std::string(b, l); }
int main(int na, char **a) {
  OleInitialize(0); static Sitio s; HRESULT h = StgCreateDocfile(0, STGM_CREATE | STGM_READWRITE | STGM_SHARE_EXCLUSIVE | STGM_DELETEONRELEASE, 0, &sto);
  if (na > 1) { // un objeto hecho por Quimalia para el archivo de Word
    wchar_t w[300]; MultiByteToWideChar(CP_UTF8, 0, a[1], -1, w, 300); IStorage *g; h = StgOpenStorage(w, 0, STGM_READ | STGM_SHARE_DENY_WRITE, 0, 0, &g); ok("archivo del objeto", SUCCEEDED(h)); if (FAILED(h)) return 1; STATSTG t; g->Stat(&t, STATFLAG_NONAME); ok("clase del objeto", t.clsid == C); h = g->CopyTo(0, 0, 0, sto); g->Release();
    h = OleLoad(sto, IID_IOleObject, &s, (void **)&obj);
  } else { FORMATETC f = { CF_METAFILEPICT, 0, DVASPECT_CONTENT, -1, TYMED_MFPICT }; if (GetEnvironmentVariableA("EMF", 0, 0)) { f.cfFormat = CF_ENHMETAFILE; f.tymed = TYMED_ENHMF; } h = OleCreate(C, IID_IOleObject, OLERENDER_FORMAT, &f, &s, sto, (void **)&obj); }
  printf("crear/cargar %08lx\n", (long)h); ok("crear o cargar", SUCCEEDED(h)); if (FAILED(h)) return 1;
  std::string antes = na > 1 ? lee(sto, L"Quimalia") : ""; while (!antes.empty() && antes.back() == ' ') antes.pop_back(); obj->SetHostNames(L"Word", L"Tarea.docx"); IViewObject *vo = 0; if (SUCCEEDED(obj->QueryInterface(IID_IViewObject, (void **)&vo))) vo->SetAdvise(DVASPECT_CONTENT, 0, &s);
  h = obj->DoVerb(OLEIVERB_PRIMARY, 0, &s, 0, 0, 0); printf("doble clic %08lx\n", (long)h); MSG m; DWORD t = GetTickCount(); while (GetTickCount() - t < 1500) { while (PeekMessageW(&m, 0, 0, 0, PM_REMOVE)) DispatchMessageW(&m); Sleep(10); }
  ok("doble clic", SUCCEEDED(h)); ok("avisa que abre y cierra", abrio == 1 && cerro == 1); ok("pide guardar", guardo == 1); ok("Word se entera del cambio", cambio > 0); std::string d = lee(sto, L"Quimalia"); ok("queda lo editado", d.size() >= 8 && d.substr(d.size() - 8) == "+editado" && d.compare(0, std::min<size_t>(antes.size(), d.size() - 8), antes, 0, std::min<size_t>(antes.size(), d.size() - 8)) == 0);
  SIZEL z = { 0, 0 }; h = obj->GetExtent(DVASPECT_CONTENT, &z); printf("medida %ld x %ld\n", (long)z.cx, (long)z.cy); ok("medida nueva", labs(z.cx - 5292) < 40 && labs(z.cy - 2646) < 40); HDC dc = CreateCompatibleDC(0); BITMAPINFO bi = { { sizeof(BITMAPINFOHEADER), 200, -100, 1, 32, BI_RGB } }; DWORD *px; HBITMAP bm = CreateDIBSection(dc, &bi, 0, (void **)&px, 0, 0); SelectObject(dc, bm); memset(px, 255, 200 * 100 * 4); RECT r = { 0, 0, 200, 100 }; h = OleDraw(obj, DVASPECT_CONTENT, dc, &r); int neg = 0; for (int i = 0; i < 20000; i++) if ((px[i] & 255) < 128) neg++; printf("dibujo %08lx, puntos oscuros %d\n", (long)h, neg); ok("se dibuja en Word", SUCCEEDED(h) && (na < 2 || neg > 50));
  if (vo) vo->Release(); obj->Close(OLECLOSE_NOSAVE); obj->Release(); OleUninitialize(); printf("fallas %d\n", fallas); return fallas;
}
