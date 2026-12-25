; DipDesk installer. Build from the project folder, after building dist/DipDesk.exe:
;   makensis -DVERSION=x.y.z installer/dipdesk.nsi
; Installs for the current user only, so Windows does not ask for an administrator.

Target amd64-unicode
!ifndef VERSION
  !error "Pass the version: makensis -DVERSION=x.y.z installer/dipdesk.nsi"
!endif
!define UNINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\DipDesk"
!define HOME "https://github.com/myqrplife/DipDesk"

Name "DipDesk"
OutFile "../dist/DipDesk-${VERSION}-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\DipDesk"
InstallDirRegKey HKCU "${UNINST}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "DipDesk ${VERSION}"
ManifestDPIAware true

!searchreplace VERNUM "${VERSION}" ".es" "."
VIProductVersion "${VERNUM}"
VIAddVersionKey "ProductName" "DipDesk"
VIAddVersionKey "FileDescription" "DipDesk setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "GNU GPL v3 or later"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!include "FileFunc.nsh"

!define MUI_ICON "dipdesk.ico"
!define MUI_UNICON "dipdesk.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Instalar DipDesk ${VERSION} (español)"
!define MUI_WELCOMEPAGE_TEXT "DipDesk es un analizador de antenas para el NanoVNA. Esta es una versión en español no oficial.$\r$\n$\r$\nSi DipDesk está abierto, ciérralo antes. Si ya tenías la versión en inglés, esta la sustituye y conserva las calibraciones, los resultados guardados y los ajustes.$\r$\n$\r$\nPulsa Siguiente para continuar."
!insertmacro MUI_PAGE_WELCOME
!define MUI_LICENSEPAGE_BUTTON "&Siguiente >"
!define MUI_LICENSEPAGE_TEXT_BOTTOM "DipDesk es software libre. No hace falta aceptar la licencia para usarlo, solo para compartirlo o modificarlo."
!insertmacro MUI_PAGE_LICENSE "../LICENSE"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\DipDesk.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir DipDesk"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

; A running program cannot be replaced: wait until it is closed
!macro WAITCLOSED un
Function ${un}WaitClosed
  retry:
  ${If} ${FileExists} "$INSTDIR\DipDesk.exe"
    ClearErrors
    FileOpen $0 "$INSTDIR\DipDesk.exe" a
    ${If} ${Errors}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "DipDesk sigue abierto. Ciérralo y pulsa Reintentar." /SD IDCANCEL IDRETRY retry
      SetErrorLevel 2
      Abort "DipDesk sigue abierto."
    ${EndIf}
    FileClose $0
  ${EndIf}
FunctionEnd
!macroend
!insertmacro WAITCLOSED ""
!insertmacro WAITCLOSED "un."

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "DipDesk necesita Windows 10 u 11 de 64 bits." /SD IDOK
    SetErrorLevel 3
    Abort
  ${EndIf}
FunctionEnd

Section "DipDesk" SecMain
  SectionIn RO
  Call WaitClosed
  SetOutPath "$INSTDIR"
  File "../dist/DipDesk.exe"
  File /oname=LICENSE.txt "../LICENSE"
  File /oname=README.txt "../README.md"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\DipDesk.lnk" "$INSTDIR\DipDesk.exe" "" "$INSTDIR\DipDesk.exe" 0 SW_SHOWNORMAL "" "Analizador de antenas para el NanoVNA"
  WriteRegStr HKCU "${UNINST}" "DisplayName" "DipDesk"
  WriteRegStr HKCU "${UNINST}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST}" "DisplayIcon" "$INSTDIR\DipDesk.exe"
  WriteRegStr HKCU "${UNINST}" "Publisher" "myqrplife"
  WriteRegStr HKCU "${UNINST}" "URLInfoAbout" "${HOME}"
  WriteRegStr HKCU "${UNINST}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINST}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINST}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNINST}" "EstimatedSize" "$0"
SectionEnd

Section "Acceso directo en el escritorio" SecDesk
  CreateShortcut "$DESKTOP\DipDesk.lnk" "$INSTDIR\DipDesk.exe" "" "$INSTDIR\DipDesk.exe" 0 SW_SHOWNORMAL "" "Analizador de antenas para el NanoVNA"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain} "El programa, con un acceso en el menú Inicio."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesk} "Un icono de DipDesk en el escritorio."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  Call un.WaitClosed
  ; Only what was installed: never a whole folder the user may have chosen
  Delete "$INSTDIR\DipDesk.exe"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\README.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\DipDesk.lnk"
  Delete "$DESKTOP\DipDesk.lnk"
  DeleteRegKey HKCU "${UNINST}"
  ; Measurements are the user's own work, so they stay unless asked for
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "¿Borrar también tus calibraciones, resultados guardados y ajustes?$\r$\n$\r$\nElige No para conservarlos por si lo instalas otra vez. Los archivos exportados a Documentos se conservan en cualquier caso." /SD IDNO IDNO keep
    RMDir /r "$APPDATA\DipDesk"
  keep:
SectionEnd
