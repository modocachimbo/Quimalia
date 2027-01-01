Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!define CLSID "{7B1F0C52-9A64-4E0B-8C2D-51A7E0D3C9F4}"
!define DESINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\Quimalia"
Name "Quimalia"
OutFile "${SALIDA}"
InstallDir "$LOCALAPPDATA\Programs\Quimalia"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "Nyxel Studio"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=3082 "ProductName" "Quimalia"
VIAddVersionKey /LANG=3082 "CompanyName" "Nyxel Studio"
VIAddVersionKey /LANG=3082 "FileDescription" "Instalador de Quimalia"
VIAddVersionKey /LANG=3082 "FileVersion" "1.0.0"
VIAddVersionKey /LANG=3082 "LegalCopyright" "Nyxel Studio"
!define MUI_ICON "quimalia.ico"
!define MUI_UNICON "quimalia.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Instalar Quimalia"
!define MUI_WELCOMEPAGE_TEXT "Quimalia se instala solo para ti, sin permiso de administrador.$\r$\n$\r$\nCierra Word antes de seguir, para que reconozca las moléculas."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Quimalia.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir Quimalia"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

!macro Objeto ; los datos que Word busca para abrir una molécula
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}" "" "Molécula de Quimalia"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\LocalServer32" "" '"$INSTDIR\Quimalia.exe"'
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\InprocHandler32" "" "ole32.dll"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\ProgID" "" "Quimalia.Molecula.1"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\VersionIndependentProgID" "" "Quimalia.Molecula"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\DefaultIcon" "" "$INSTDIR\Quimalia.exe,0"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\Insertable" "" ""
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\Verb\0" "" "&Editar,0,2"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\AuxUserType\2" "" "Molécula"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\AuxUserType\3" "" "Quimalia"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\MiscStatus" "" "512"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\DataFormats\GetSet\0" "" "14,1,64,1"
  WriteRegStr HKCU "Software\Classes\CLSID\${CLSID}\DataFormats\GetSet\1" "" "3,1,32,1"
!macroend

!macro Cerrada UN
Function ${UN}cerrada
  otra:
  FindWindow $0 "QuimaliaVentana"
  StrCmp $0 0 listo
  IfSilent 0 +2
  Abort
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Quimalia está abierta. Guarda tu trabajo, ciérrala y pulsa Reintentar." IDRETRY otra
  Abort
  listo:
FunctionEnd
!macroend
!insertmacro Cerrada ""
!insertmacro Cerrada "un."

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Quimalia necesita Windows de 64 bits."
    Abort
  ${EndIf}
FunctionEnd

Section
  Call cerrada
  SetOutPath "$INSTDIR"
  File "/oname=Quimalia.exe" "${ARMADO}/quimalia.exe"
  File "${ARMADO}/WebView2Loader.dll"
  File "${ARMADO}/programa.html"
  File "/oname=Licencia WebView2.txt" "${ARMADO}/LICENSE.txt"
  SetRegView 64
  !insertmacro Objeto
  SetRegView 32
  !insertmacro Objeto
  SetRegView 64
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula" "" "Molécula de Quimalia"
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula\CurVer" "" "Quimalia.Molecula.1"
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula.1" "" "Molécula de Quimalia"
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula.1\CLSID" "" "${CLSID}"
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula.1\Insertable" "" ""
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula.1\protocol\StdFileEditing\server" "" "$INSTDIR\Quimalia.exe"
  WriteRegStr HKCU "Software\Classes\Quimalia.Molecula.1\protocol\StdFileEditing\verb\0" "" "&Editar"
  WriteRegStr HKCU "Software\Classes\.quim" "" "Quimalia.Hoja"
  WriteRegStr HKCU "Software\Classes\Quimalia.Hoja" "" "Hoja de Quimalia"
  WriteRegStr HKCU "Software\Classes\Quimalia.Hoja\DefaultIcon" "" "$INSTDIR\Quimalia.exe,0"
  WriteRegStr HKCU "Software\Classes\Quimalia.Hoja\shell\open\command" "" '"$INSTDIR\Quimalia.exe" "%1"'
  CreateShortCut "$SMPROGRAMS\Quimalia.lnk" "$INSTDIR\Quimalia.exe"
  CreateShortCut "$DESKTOP\Quimalia.lnk" "$INSTDIR\Quimalia.exe"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "${DESINST}" "DisplayName" "Quimalia"
  WriteRegStr HKCU "${DESINST}" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "${DESINST}" "Publisher" "Nyxel Studio"
  WriteRegStr HKCU "${DESINST}" "DisplayIcon" "$INSTDIR\Quimalia.exe"
  WriteRegStr HKCU "${DESINST}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${DESINST}" "NoModify" 1
  WriteRegDWORD HKCU "${DESINST}" "NoRepair" 1
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd

Section "Uninstall" ; los documentos y las hojas guardadas no se tocan
  Call un.cerrada
  Delete "$INSTDIR\Quimalia.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\programa.html"
  Delete "$INSTDIR\Licencia WebView2.txt"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Quimalia.lnk"
  Delete "$DESKTOP\Quimalia.lnk"
  SetRegView 32
  DeleteRegKey HKCU "Software\Classes\CLSID\${CLSID}"
  SetRegView 64
  DeleteRegKey HKCU "Software\Classes\CLSID\${CLSID}"
  DeleteRegKey HKCU "Software\Classes\Quimalia.Molecula"
  DeleteRegKey HKCU "Software\Classes\Quimalia.Molecula.1"
  DeleteRegKey HKCU "Software\Classes\Quimalia.Hoja"
  ReadRegStr $0 HKCU "Software\Classes\.quim" ""
  StrCmp $0 "Quimalia.Hoja" 0 +2
  DeleteRegKey HKCU "Software\Classes\.quim"
  DeleteRegKey HKCU "${DESINST}"
SectionEnd
