; おはなし(ohanashi-ollama)の Windows のインストーラー(Inno Setup 6)。#109
; Windows の流れが作った pkg\ohanashi-ollama(exe・DLL・画面)を入れ、要るものを取ってきて入れる:
;   - Ollama: 入っていなければ、公式の OllamaSetup.exe を取ってきて、黙って入れる
;   - Podman: 「砂場と検索を使う」に印があり、Podman も Docker もなければ、公式の MSI を取ってきて、黙って入れる(Podman 6 は利用者ごとに入り、管理者は要らない)
;   - WSL: Podman を入れて WSL がなければ、wsl --install --no-distribution(管理者の確認が1回)。再起動が要るので、再起動のあとにアプリが1回動くようにする(RunOnce)
; Podman の仮想マシン(podman machine init/start)・砂場のイメージ・SearXNG・モデルは、アプリが起動のときと「はじめる準備」で用意する。
; 試すとき(CI)は /skipdeps=1 で、取ってくる・入れるのを飛ばす。アプリの ⚙ から更新するときは /VERYSILENT /relaunch=1 で動かす(#110)。
; 黙って入れるときの細かい動き(Podman の MSI の入る場所など)は、出す前に Windows の機械で確かめる。

#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#ifndef SourceDir
  #define SourceDir "..\pkg\ohanashi-ollama"
#endif
#ifndef OutputDir
  #define OutputDir "..\pkg"
#endif
#define OllamaURL "https://ollama.com/download/OllamaSetup.exe"
#define PodmanURL "https://github.com/containers/podman/releases/latest/download/podman-installer-windows-amd64.msi"
; ショートカットと、入れたあとに動かすときの引数(#104)。会話と作業フォルダは入れた場所の外にしまうので、入れ直し・更新しても消えない
; --update-from-releases で、画面(⚙)から GitHub Releases の新しい版に更新できる(#110)。更新のあとに動かし直すときは、ブラウザを開き直さない(--open なし)
#define RunArgs '--update-from-releases --screen ""{app}\画面"" --db ""{localappdata}\ohanashi\ohanashi.db"" --work ""{localappdata}\ohanashi\作業""'
#define AppArgs '--open ' + RunArgs

[Setup]
AppId={{8E3C6F7A-0B57-4C1E-9D3B-5A2F1C7D9E41}
AppName=おはなし
AppVerName=おはなし {#AppVersion}
AppVersion={#AppVersion}
AppPublisher=suru-lang
AppPublisherURL=https://github.com/suru-lang/ohanashi-ollama
AppSupportURL=https://github.com/suru-lang/ohanashi-ollama/issues
DefaultDirName={localappdata}\Programs\ohanashi
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir={#OutputDir}
OutputBaseFilename=ohanashi-setup-{#AppVersion}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
UninstallDisplayIcon={app}\ohanashi-ollama.exe
UninstallDisplayName=おはなし
; 更新のとき、動いているアプリを閉じてから入れる(アプリの ⚙ からの更新は /FORCECLOSEAPPLICATIONS を付ける)
CloseApplications=force
RestartApplications=no

[Languages]
Name: "ja"; MessagesFile: "compiler:Languages\Japanese.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
ja.TaskPodman=砂場と検索を使う(Podman を入れる。WSL がなければ、管理者の確認が1回と再起動が要ります)
en.TaskPodman=Use the sandbox and search (install Podman; without WSL, one admin prompt and a restart)
ja.Group=使うもの:
en.Group=Use:
ja.Launch=おはなしを始める
en.Launch=Start ohanashi
ja.Downloading=Ollama と Podman を取ってきています
en.Downloading=Downloading Ollama and Podman
ja.DownloadFailed=取ってこられませんでした: %1%n%nおはなしは入れます。Ollama や Podman は、あとで自分で入れてください。
en.DownloadFailed=Could not download: %1%n%nohanashi will be installed. Please install Ollama and Podman yourself later.
ja.Installing=%1 を入れています…
en.Installing=Installing %1...
ja.KeepData=会話と作業フォルダ(%1)も消しますか?%n%n「いいえ」なら残します(入れ直すと続きから使えます)。
en.KeepData=Also delete conversations and work folders (%1)?%n%nChoose No to keep them (reinstalling continues from them).

[Tasks]
Name: "podman"; Description: "{cm:TaskPodman}"; GroupDescription: "{cm:Group}"; Check: not ContainerEngineInstalled
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Dirs]
Name: "{localappdata}\ohanashi"

[Icons]
Name: "{userprograms}\おはなし"; Filename: "{app}\ohanashi-ollama.exe"; Parameters: "{#AppArgs}"; WorkingDir: "{app}"; Flags: runminimized
Name: "{userdesktop}\おはなし"; Filename: "{app}\ohanashi-ollama.exe"; Parameters: "{#AppArgs}"; WorkingDir: "{app}"; Flags: runminimized; Tasks: desktopicon

[Run]
Filename: "{app}\ohanashi-ollama.exe"; Parameters: "{#AppArgs}{code:EngineArg}"; WorkingDir: "{app}"; Description: "{cm:Launch}"; Flags: nowait postinstall skipifsilent runminimized; Check: not WslPending
; アプリの ⚙ から更新したとき(/relaunch=1)は、黙って入れたあとに動かし直す
Filename: "{app}\ohanashi-ollama.exe"; Parameters: "{#RunArgs}"; WorkingDir: "{app}"; Flags: nowait runminimized; Check: Relaunch

[UninstallRun]
Filename: "{cmd}"; Parameters: "/c taskkill /im ohanashi-ollama.exe /f"; Flags: runhidden; RunOnceId: "StopApp"

[Code]
var
  DownloadPage: TDownloadWizardPage;
  WslPendingFlag: Boolean;
  PodmanPath: String;

function SkipDeps: Boolean;
begin
  Result := ExpandConstant('{param:skipdeps|0}') = '1';
end;

function Relaunch: Boolean;
begin
  Result := ExpandConstant('{param:relaunch|0}') = '1';
end;

function OllamaInstalled: Boolean;
begin
  Result := FileExists(ExpandConstant('{localappdata}\Programs\Ollama\ollama.exe')) or (FileSearch('ollama.exe', GetEnv('PATH')) <> '');
end;

// PATH に加えて、利用者の環境変数の PATH(MSI が足したばかりで、この setup にはまだ届いていないもの)も探す
function FindInUserPath(Name: String): String;
var
  UserPath: String;
begin
  Result := FileSearch(Name, GetEnv('PATH'));
  if (Result = '') and RegQueryStringValue(HKCU, 'Environment', 'Path', UserPath) then
    Result := FileSearch(Name, ExpandConstant(UserPath));
  if (Result = '') and FileExists(ExpandConstant('{commonpf64}\RedHat\Podman\') + Name) then
    Result := ExpandConstant('{commonpf64}\RedHat\Podman\') + Name;
end;

function ContainerEngineInstalled: Boolean;
begin
  Result := (FindInUserPath('podman.exe') <> '') or (FileSearch('docker.exe', GetEnv('PATH')) <> '') or
    FileExists(ExpandConstant('{commonpf64}\Docker\Docker\resources\bin\docker.exe'));
end;

function WslPending: Boolean;
begin
  Result := WslPendingFlag;
end;

function NeedRestart: Boolean;
begin
  Result := WslPendingFlag;
end;

// 入れたばかりの Podman は、この setup の PATH にないので、入れたあとに動かすときだけ道を渡す
function EngineArg(Param: String): String;
begin
  if PodmanPath <> '' then
    Result := ' --container-engine "' + PodmanPath + '"'
  else
    Result := '';
end;

function NeedOllama: Boolean;
begin
  Result := (not SkipDeps) and (not OllamaInstalled);
end;

function NeedPodman: Boolean;
begin
  Result := (not SkipDeps) and WizardIsTaskSelected('podman') and (not ContainerEngineInstalled);
end;

procedure InitializeWizard;
begin
  DownloadPage := CreateDownloadPage(CustomMessage('Downloading'), '', nil);
end;

// 「入れる」を押したら、要るものを取ってくる(取ってこられなくても、おはなしは入れる)
function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if (CurPageID = wpReady) and (NeedOllama or NeedPodman) then begin
    DownloadPage.Clear;
    if NeedOllama then DownloadPage.Add('{#OllamaURL}', 'OllamaSetup.exe', '');
    if NeedPodman then DownloadPage.Add('{#PodmanURL}', 'podman-installer.msi', '');
    DownloadPage.Show;
    try
      try
        DownloadPage.Download;
      except
        SuppressibleMsgBox(FmtMessage(CustomMessage('DownloadFailed'), [GetExceptionMessage]), mbError, MB_OK, IDOK);
      end;
    finally
      DownloadPage.Hide;
    end;
  end;
end;

// 黙って入れるとき(/VERYSILENT)は頁がないので、ここで取ってくる
procedure DownloadIfMissing(Url, Name: String);
begin
  if not FileExists(ExpandConstant('{tmp}\') + Name) then
    try
      DownloadTemporaryFile(Url, Name, '', nil);
    except
      Log('download failed: ' + Url + ': ' + GetExceptionMessage);
    end;
end;

procedure RunInstaller(Title, FileName, Params: String);
var
  Code: Integer;
begin
  WizardForm.StatusLabel.Caption := FmtMessage(CustomMessage('Installing'), [Title]);
  if not Exec(FileName, Params, '', SW_SHOW, ewWaitUntilTerminated, Code) then
    Log(Title + ': could not start')
  else
    Log(Title + ': exit code ' + IntToStr(Code));
end;

function WslInstalled: Boolean;
var
  Code: Integer;
begin
  Result := Exec(ExpandConstant('{sys}\wsl.exe'), '--status', '', SW_HIDE, ewWaitUntilTerminated, Code) and (Code = 0);
end;

procedure InstallWsl;
var
  Code: Integer;
begin
  WizardForm.StatusLabel.Caption := FmtMessage(CustomMessage('Installing'), ['WSL']);
  if ShellExec('runas', ExpandConstant('{sys}\wsl.exe'), '--install --no-distribution', '', SW_SHOW, ewWaitUntilTerminated, Code) and (Code = 0) then begin
    WslPendingFlag := True;
    // 再起動のあとに1回だけ、おはなしを動かす(Podman の仮想マシンなどは、アプリが続きを用意する)
    RegWriteStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\RunOnce', 'ohanashi',
      '"' + ExpandConstant('{app}\ohanashi-ollama.exe') + '" ' + ExpandConstant('--open --update-from-releases --screen "{app}\画面" --db "{localappdata}\ohanashi\ohanashi.db" --work "{localappdata}\ohanashi\作業"'));
  end else
    Log('wsl --install: exit code ' + IntToStr(Code));
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep <> ssPostInstall then Exit;
  if NeedOllama then begin
    DownloadIfMissing('{#OllamaURL}', 'OllamaSetup.exe');
    if FileExists(ExpandConstant('{tmp}\OllamaSetup.exe')) then
      RunInstaller('Ollama', ExpandConstant('{tmp}\OllamaSetup.exe'), '/VERYSILENT /NORESTART /SUPPRESSMSGBOXES');
  end;
  if NeedPodman then begin
    DownloadIfMissing('{#PodmanURL}', 'podman-installer.msi');
    if FileExists(ExpandConstant('{tmp}\podman-installer.msi')) then begin
      RunInstaller('Podman', 'msiexec.exe', '/i "' + ExpandConstant('{tmp}\podman-installer.msi') + '" /quiet /norestart');
      PodmanPath := FindInUserPath('podman.exe');
      if not WslInstalled then InstallWsl;
    end;
  end;
end;

// 消すとき: 会話と作業フォルダは、聞いてから消す(黙って消すときは残す)
procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  Data: String;
begin
  if CurUninstallStep <> usPostUninstall then Exit;
  Data := ExpandConstant('{localappdata}\ohanashi');
  if (not UninstallSilent) and DirExists(Data) then
    if MsgBox(FmtMessage(CustomMessage('KeepData'), [Data]), mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES then
      DelTree(Data, True, True, True);
end;
