---
sidebar_label: Steam Publisher
sidebar_position: 5
format: md
---

# Steam Publisher

Packages, checks and uploads a game to Steam from Unreal Editor. It opens from **Tools > SteamCore 3 > Steam Publisher** and is part of the SteamCore 3 plugin. It is native C++. No .NET, Python or other plugin has to be installed. SteamCMD from Valve is the only extra program, and only SteamPipe Preview and Upload need it. The setup wizard finds an installed SteamCMD or installs it.

## First use

1. Open **Tools > SteamCore 3 > Steam Publisher**. The setup wizard starts if the project has no profile.
2. Step 1 finds SteamCMD, or installs it from Valve in a folder outside the project.
3. Step 2 takes the name of the Steam account for builds. Log In opens SteamCMD in its own window, where you type the password and the Steam Guard code.
4. Step 3 takes the App ID and the depots and saves a profile in `Config/SteamPublisher`.
5. Package builds the game. Validate and Local Preview show what would be uploaded.
6. SteamPipe Preview lets Valve's own tool build the manifest without uploading, and compares it with the local preview.
7. Upload shows the build, the depots and every warning, and has to be confirmed. Upload Only is chosen from the start. Setting a beta branch live is a separate choice.

If the project already has a profile but SteamCMD or the account is missing on this computer, choose **Set Up** beside SteamCMD at the top. It shows only the steps for SteamCMD and the account, and the chosen profile stays as it is. **Setup Wizard** always makes a new profile.

## The window

The top shows the project, version, App ID, platform, configuration, depots, files and size of the packaged build, and whether SteamCMD is ready. Below are the actions and five tabs.

| Tab | Shows |
|---|---|
| Overview | The next step, and the state of the Steam App ID, the packaged build, the validation, the SteamPipe preview and the last upload |
| Depots | Folder, files, size, largest files and exclusions for each depot |
| Validation | The results of the latest check, grouped. Equal messages are shown once with their files |
| Manifest | Whether the manifest from the latest SteamPipe Preview matches the local preview, and the differences |
| History | Every SteamPipe Preview and upload from this computer, with links to the report and the log |

The upload window shows which players are affected by the choice, and the button says what will happen. If the packaged files or the profile change while the window is open, the upload stops before SteamCMD starts. Setting a branch live without a SteamPipe Preview that matches the build needs one more checkbox. This applies when no preview has been run, when it is out of date and when its manifest differs.

The profile list shows the name of each profile. The full path is in its tooltip. While SteamCMD works, a percentage is shown only when SteamCMD reports one. SteamCMD reports no speed, and its amounts do not match the size on disk, so they are not shown.

## Steam App ID

A build is uploaded as the app in the profile. SteamCore 3 starts Steam with `SteamAppId` under `[SteamCore3]` in `Config/DefaultEngine.ini`. If they differ, the game runs as another app, and ownership, achievements, stats and lobbies do not work. Without a valid `SteamAppId`, SteamCore 3 uses 480, Valve's test app.

A build that is not Shipping always uses the value it was packaged with, also when it is started from Steam. A Shipping build gets its App ID from Steam. A wrong value is therefore an error for the first and a warning for the second. For a demo it is always an error.

The Overview shows three values: the profile's App ID, the project's App ID and the App ID in the packaged game. For a demo it shows the App ID of the full game instead of the project's.

| Code | Meaning | What to do |
|---|---|---|
| `steam.appid.missing` | `SteamAppId` is not set, so 480 is used | Set the App ID |
| `steam.appid.invalid` | `SteamAppId` is not a number above 0, so 480 is used | Set the App ID |
| `steam.appid.mismatch` | The project has another App ID than the profile | Set the App ID, or choose the right profile |
| `steam.appid.packaged` | The project is right, but the packaged game has another value | Package again |
| `steam.appid.unverified` | The project is right, but the value in the packaged game could not be read. For a demo this is an error, also when a depot of the type `Other` holds a packaged game | Package again to be sure |
| `steam.appid.demo` | The package is a demo but the profile is not, or the App ID of the full game is wrong. See [The App ID check](../steam-features/dlc-and-demo.md#the-app-id-check) | Package again with the right profile |

"Set App ID" writes the profile's App ID to the project. A dialog first shows the file, the setting, the old and the new value, and which other profiles use another App ID. Nothing is written without a yes, or if the file was changed after the dialog opened. The validation then runs again. The change is part of the game only after it has been packaged again. Restart the editor to use the new App ID when you play in it.

The settings of the game are in **Project Settings > Plugins > SteamCore 3**. The SteamCMD path, the Steam account and the profile that Steam Publisher opens with are your own and are not shared with your team. They are in **Editor Preferences > Plugins > SteamCore 3**. **Tools > SteamCore 3** has a shortcut to each page: **Project Settings...** and **Personal Settings...**.

### Main game, demo, Playtest and dedicated server

A demo has its own App ID in Steam, but a project has one `SteamAppId`. Make one more profile for the demo, and turn on **This profile is for the demo of the game**. The demo then gets its own App ID and the App ID of the full game when it is packaged from Steam Publisher. The project keeps the App ID of the full game, so **Set App ID** is not shown for this profile. The demo has its own depots, its own folder for the package and its own work folder. [DLC and Demo](../steam-features/dlc-and-demo.md#9-package-the-demo-in-steam-publisher) has every step, and [every code](../steam-features/dlc-and-demo.md#the-app-id-check) that is only for a demo.

A Playtest also has its own App ID. Set `SteamAppId` again before you package for it, or package it with its own `Config/Custom/<name>` folder and `CustomConfig`. Steam Publisher reads the custom folder that was packaged.

A dedicated server may have its own App ID of the type Tool. Its `steam_appid.txt` holds the App ID of the game, not of the server. Steam Publisher gives a warning, not an error, when they differ for this reason.

### Settings in the packaged game

A corrected project does not correct a game that is already packaged. Steam Publisher reads the packaged settings from loose ini files, from the copies that Unreal's packaging leaves in `Saved/Temp`, or from the project's own files. The last two are used only if their modified time is exactly the one in the build's file list. The App IDs of a demo are read in the same way from the cooked files in its work folder.

After packaging from Steam Publisher, the Steam settings of the build are saved in `Packages` in the work folder, `Saved/SteamPublisher/Packages` by default, together with a hash of the build's file list. They are used only for that build. Values that are not numbers or true/false are saved as a hash. `build.outdated.steam` lists the Steam settings that have changed since the build was packaged.

## Results

| Severity | Meaning |
|---|---|
| Error | Stops an upload |
| Warning | Does not stop an upload, but is probably a mistake |
| Information | Normal, or good to know. For example that no branch is set live |

### Upload and beta branch

An upload has two results: the build, and the beta branch. A build ID from SteamCMD always counts as uploaded, even if the run is cancelled afterwards, the editor is closed or SteamCMD ends with an error code. The build ID is then kept in the window, the report, the history and the commandlet.

SteamCMD never writes that a branch was set live. It only reports a finished build. The branch state is therefore one of these:

| `liveState` | Meaning |
|---|---|
| `none` | No branch was chosen, or the run was a preview |
| `reported` | Setting the branch live was requested, and SteamCMD finished without errors, an error code or a cancel. Steam does not confirm the activation itself, so it is shown as "set live requested", never as confirmed |
| `unconfirmed` | The build is uploaded, but SteamCMD was stopped or reported an error after it. Check the branch in Steamworks under Builds |
| `failed` | SteamCMD reported that the branch could not be set. The build is uploaded, but the branch is unchanged. Set the build live in Steamworks |

Every upload with a build ID links to the Builds page in Steamworks, `https://partner.steamgames.com/apps/builds/<App ID>`, where the branch can be verified. The window shows the link under the result and in the history, the commandlet prints it, and the report has it as `upload.steamworksBuilds`. The same words are used in all of them. A `reported` branch also gives the information `steamcmd.setlive.requested`.

`unconfirmed` and `failed` give an error (`steamcmd.setlive.unconfirmed`, `steamcmd.setlive.failed`) and exit code 5, but the outcome in the history is still `succeeded` with the build ID. Without a branch, an error code or an error line after the build ID gives a warning only.

After an upload, Steam Publisher reads the content folders again. If files changed while SteamCMD was uploading, the warning `build.changed.upload` names them, because Steam may have received a mix of old and new files. The build ID is kept. You can cancel this check too. The information `build.changed.unchecked` then says that the files were not checked again, and the build still counts as uploaded.

## When a SteamPipe Preview is out of date

Each SteamPipe Preview saves a fingerprint of the content. It is made from the path, size and modified time of every file that would be uploaded, and from the depot's settings. Files are not read, so large builds are quick to compare. The comparison runs on a background thread when the window opens, when the editor becomes active again and before every upload.

| State | Meaning |
|---|---|
| `verified` | The manifest matched, and nothing has changed since |
| `differs` | The manifest was not the same as the local preview |
| `outdated` | Files or depot settings have changed since the preview |
| `none` | No SteamPipe Preview has been run for the profile |

A build that is packaged again counts as changed even if the files are the same. A file that is changed without a new size or a new modified time is not seen.

## Security

- No password, token or Steam Guard code is stored, asked for, read or passed as an argument. SteamCMD handles the login in its own window and keeps its own login in its own folder. That folder is never read or copied, and it may not be inside the project.
- A profile with a key that looks like a credential is refused. The packaged build is scanned before every upload.
- The account name and Steam IDs are removed from the output that is saved or shown.
- `SetLive` is empty unless a beta branch is chosen for that upload. The branch `default` is always refused. A preview never sets anything live.
- Scripts for previews and for real uploads are written to different folders, and each run gets a folder of its own.
- SteamCMD's output is read before the account name is removed, so an account named like a word in the output does not hide the build ID. Only the masked text is saved or shown.
- Both modules have the type `Editor`, so they are not part of a packaged game or server.

## Two previews

| | Local Preview | SteamPipe Preview |
|---|---|---|
| Needs SteamCMD and a Steam account | No | Yes |
| Shows | Files, sizes and exclusions as Steam Publisher calculates them | The manifest from SteamPipe, compared with the local one |
| Uploads content | No | No |

## Modules

| Module | Content |
|---|---|
| `SteamCore3Publisher` | All rules and work: profiles, files, validation, scripts, SteamCMD. Does not use Slate |
| `SteamCore3PublisherEditor` | The window, the wizard, the profile editor, the upload dialog, packaging through the engine's own task |

`FPublisherSession::Run` does the work and returns an `FPublisherResult`. `FPublisherTask` runs it on a background thread and calls back on the game thread. `Cancel` returns at once and stops SteamCMD with all its child processes. Callbacks do not run after their owner is destroyed. When the module shuts down, all tasks are cancelled and waited for.

## Commandlet

For build machines. The commandlet does not use Slate.

```
UnrealEditor-Cmd.exe C:/MyGame/MyGame.uproject -run=SteamPublisher -Command=validate -Config=Config/SteamPublisher/Windows.json -Output=C:/MyGame/Saved/report.json -unattended -nullrhi
```

The program is called `UE4Editor-Cmd.exe` in UE 4.27.

| Command | Does |
|---|---|
| `init` | Writes a new profile |
| `validate` | All checks |
| `preview` | All checks and the list of files. `-Files` adds every file, `-Top=<n>` sets how many of the largest are listed |
| `package-plan` | Shows the `RunUAT BuildCookRun` arguments for the profile. Starts nothing. Add `-pak -iostore` when you run the command yourself, and your other choices from **Project Settings > Packaging**. The window adds them |
| `generate -Mode=preview` or `-Mode=upload` | Writes the SteamPipe scripts |
| `status` | Reads the files and shows whether the latest SteamPipe Preview still applies. Checks nothing else |
| `history` | Lists the runs on this computer |
| `upload -Mode=preview -Confirm` | SteamPipe Preview. Uploads nothing |
| `upload -Mode=upload -Confirm` | Uploads the build. `-SetLive` also sets the profile's beta branch live |
| `steamcmd` | Shows which SteamCMD is used |
| `install-steamcmd -Folder=<folder> -Confirm` | Installs SteamCMD |
| `server-files` | Shows if the project has `steamclient.so` for dedicated servers on Linux. `-Confirm` downloads it with SteamCMD. See [Dedicated Servers](../multiplayer/dedicated-servers.md#a-server-on-linux) |
| `login -Check` | Checks the saved login |
| `login` | Opens SteamCMD's window for a login. Not with `-unattended` |
| `profile` | Reads a profile |
| `set-appid` | Shows how `SteamAppId` in the project would change. `-Confirm` writes it. Refused for the profile of a demo |
| `save -Input=<file> -Revision=<revision>` | Checks and writes a profile. The revision comes from `profile` |

`upload` without `-Confirm` only shows what would be uploaded.

| Option | Meaning |
|---|---|
| `-Config=` | Profile. A short path starts in the project: the one in `-ProjectPath`, or the open project |
| `-ProjectPath=` | Another project than the open one. The profile, the version and the settings are then read from that project, and nothing is written in the open one |
| `-Output=` | File for the JSON report, also when the command fails. Format: [steampublisher-report.v1.schema.json](/files/steampublisher-report.v1.schema.json) |
| `-SteamCmd=` | SteamCMD program. Otherwise `STEAMCMD`, `PATH` and the usual folders are searched |
| `-Account=` | Account name |
| `-Description=` | Build description |

Write full paths for `-ProjectPath`, `-Output`, `-Folder`, `-Input` and `-SteamCmd`. A short path for these starts in the folder where you started the command, not in the project. Only `-Config` starts in the project.

The command stops with exit code 2 and does nothing if an option is misspelled, if an option that needs a value has none, or if `-Check`, `-Confirm`, `-SetLive` or `-Files` is given a value. Write `-Confirm`, not `-Confirm=true`. The message says what to change.

Use the environment variable `STEAMPUBLISHER_ACCOUNT` for the account name on build machines. Unreal writes its own command line to its log, so a name given with `-Account=` can be read there.

| Exit code | Meaning |
|---|---|
| 0 | Success, possibly with warnings |
| 1 | Validation errors |
| 2 | Wrong command or option |
| 3 | Profile missing, unreadable or not valid |
| 4 | SteamCMD not found or not started |
| 5 | SteamCMD failed |
| 6 | SteamCMD needs a login |
| 7 | A file or folder could not be read or written |
| 8 | Cancelled |

Before UE 5.3 the engine decides the exit code of a commandlet itself. Read `exitCode` in the report there.

## Files

Profiles are JSON files in `Config/SteamPublisher` and belong in source control. `vdfOutput` is the work folder, `Saved/SteamPublisher` by default. A demo has a work folder of its own, `Saved/SteamPublisherDemo/<profile>`.

| Folder | Content |
|---|---|
| Preview | Scripts for previews, one folder for each run |
| Upload | Scripts for real uploads, one folder for each run |
| Output | SteamCMD's logs, manifests and cache (`buildOutput`), one folder for each run |
| Reports | The latest result of `generate` and `upload` |
| Packages | The Steam settings of each build that was packaged from Steam Publisher |
| Cooked | Only for a demo. The cooked files, which the package is made from |
| History | One JSON file for each SteamPipe Preview and upload: time, profile, App ID, depots, version, description, files, size, preview result, outcome, build ID and beta branch. `Reports` has the full report and the SteamCMD log of each run |

The history never contains the account name, a Steam ID or a password. The build ID is saved only when SteamCMD has confirmed it. A run that was interrupted is listed without a result. History is not deleted automatically. The window shows the latest 500 runs. History from earlier versions has no `liveState`: an upload with a branch and the outcome `succeeded` is read as `reported`.

A run folder is named after the run, for example `20261220T181543973Z-upload`. It holds a `run.lock` file while the run is going. Run folders older than seven days are deleted at the start of the next run, unless their run is still going. Other folders and the history are never deleted. `generate` writes to `Preview` and `Upload` directly, as before.

Only one run at a time can use the same SteamCMD, from the window or the commandlet. Another run gets `steamcmd.busy` and starts nothing. Runs with different SteamCMD installations can run at the same time.

If SteamCMD writes nothing for two minutes, the window says so. The upload is not stopped, because large uploads can be quiet for a long time.

The path to SteamCMD, the account name and the last used profile are saved for each user under `Saved`, never in the project's `Config`.

## Profile

Unknown keys give a warning. Profiles from the earlier command line tool work unchanged.

| Key | Meaning |
|---|---|
| `appId` | Steam App ID |
| `version` | Version of the release, compared with the project |
| `configuration` | Expected configuration: `Shipping`, `Test`, `Development`, `DebugGame` or `Debug` |
| `description` | Build description in Steamworks |
| `setLive` | Beta branch that can be chosen at upload. Empty for none |
| `demo.fullGameAppId` | Only in a profile for a demo. The App ID of the full game. `appId` is then the App ID of the demo |
| `buildOutput`, `vdfOutput` | Folders, see above |
| `defaultExclude` | Exclusions for every depot |
| `depots[].depotId`, `name` | Depot ID and label |
| `depots[].type` | `Game`, `Client`, `Server` or `Other`. Empty means that it is read from the executable |
| `depots[].platform` | `Win64`, `Linux` or `LinuxArm64` |
| `depots[].contentRoot` | Packaged game folder |
| `depots[].include` | `**`, `Folder/**` or one file |
| `depots[].exclude` | Extra exclusions |
| `depots[].installScript` | Optional install script in the depot |

| Exclusion | Matches |
|---|---|
| `*.pdb`, `steam_appid.txt` | File name at every level |
| `Folder/**` | That folder directly under the content root |
| `**/Folder/**` | Every folder with that name |

## Release checks

`validate`, `preview`, `generate` and `upload` check the packaged build and the project's settings. Each check ends as `passed`, `warning`, `error` or `skipped`. An error stops the upload. `skipped` means that there was nothing to compare with.

| Check | What is compared | Error | Warning |
|---|---|---|---|
| `config` | The profile itself: the App ID, the depots, the content root and the settings for packaging. For a demo also the project and your other profiles | A value is missing or not valid, or a demo has the App ID, a depot or a folder of the full game, or a content root that is one folder too high | An unknown setting, Valve's example App ID 480, a depot with the App ID as its number, or a content root that is one folder too high |
| `steam.appid` | The App ID of the profile, and `SteamAppId` under `[SteamCore3]` in the project and in the packaged game. In a build with Unreal's own Steam plugin, also its `SteamDevAppId`. For a demo also `FullGameAppId` | The build would run as another app, or the profile is for the demo and the package is not, or the other way around | Only a Shipping build has the wrong value, or the value in the packaged game could not be read |
| `build.configuration` | The packaged program, and the platform and the configuration of the profile | Another platform or configuration than the profile, or builds with different configurations in one folder | Not a Shipping build |
| `build.files` | The list of files from the packaging, and which `.pak`, `.utoc` and `.ucas` files belong together | The folder is not a packaged game, or game content is missing, excluded or cannot be read. In a project with a profile for a demo, also when the game's own program or content is from two packagings | The project or its Steam settings have changed since the packaging, or a depot has no program |
| `steam.library` | `steam_api64.dll` or `libsteam_api.so` in the upload | The game uses Steam, but the library is missing | |
| `steam.sdk` | The library in the build and in the project's plugin | | Two versions in the build, or another version than the plugin has now |
| `steam.plugins` | The plugins in the build | | SteamCore 3 together with an engine plugin that also starts Steam |
| `server.files` | The files of a dedicated server that uses Steam | `steam_appid.txt` has the wrong App ID | `steam_appid.txt` or Steam's libraries for servers are missing, or the file has the App ID of the game that the server belongs to |
| `credentials` | See the next section | | |
| `content.unneeded` | Debug symbols, crash dumps, files from Unreal Editor, `Content/Developers`, and folders such as Saved in the upload | | Found |
| `project.startupmap` | **Game Default Map**, or **Server Default Map** for a server | The map does not exist, or is not in the build | A map from the engine is used |
| `project.version` | **Version** in the project's description, and the profile | | Not the same as in the profile |
| `steampipe` | The latest SteamPipe Preview, and the files that would be uploaded now | | The manifest is not the same, or the preview is out of date |

Depots with the same content root are checked together. In a dedicated server, `steam_appid.txt` is kept, because [Valve asks for it](https://partner.steamgames.com/doc/sdk/uploading/distributing_gs). In a game it is always excluded.

## Credential scan

| Files | How they are checked |
|---|---|
| `.json`, `.uproject`, `.uplugin` | As JSON. Keys and values in all levels are checked |
| `.ini`, `.txt`, `.cfg`, `.xml`, `.yaml`, `.bat` and other text files | Line by line |
| Files from SteamCMD, login files, keys and certificates, build scripts, and a SteamPublisher folder | Never allowed in a depot |

| Code | Severity | Meaning |
|---|---|---|
| `content.secret` | Error | A clear credential |
| `content.forbidden` | Error | A file that must never be uploaded |
| `content.unscanned` | Error | A file that could not be read, so it has not been checked |
| `config.secret` | Error | The profile has a key that looks like a credential |
| `content.secret.possible` | Warning | A key such as `token` with an ordinary value |
| `content.toolarge` | Warning | A text file that is larger than 2 MB. Check it yourself |
| `content.json` | Information | JSON that is not valid. It was checked as text |

A report names the file, the line and the type, never the value. Files inside `.pak`, `.utoc` and `.ucas` are not checked.

## Checks that are only information

Steam Publisher lists the following checks as informational.

| Code | Why |
|---|---|
| `app.setlive.skipped` | It is normal to upload without setting a branch live |
| `app.description` | An empty description does not affect the build |
| `project.version.missing` | Not every project uses a version |
| `content.json` | The file is not valid JSON, but it is still checked for credentials as text |
| `content.appidfile` | `steam_appid.txt` is already excluded |
| `steam.library.unused` | A game without Steam features does not need the Steamworks library |
| `content.noexecutable` | Only for depots of type `Other`, such as a soundtrack |

## Limits

- Linux and macOS: the backend compiles for Linux but has not been run there. Nothing has been built for macOS. On both, the wizard cannot install SteamCMD or open its login window. Install it by hand and log in once in a terminal.
- A Mac build gets only the general checks.
- The content of `.pak`, `.utoc` and `.ucas` files is not scanned. If a game was packaged outside Steam Publisher and the project's settings have changed since, its App ID may not be readable. The result is then `steam.appid.unverified`, never passed.
- Folder links inside a content root are refused.
- The credential scan looks for known names and patterns. It cannot prove that a build has no secrets. In text files such as `.ini`, `.txt` and `.yaml`, a line such as `WebApiKey=...` or `api_key: ...` stops the upload. If the value is a sentence or a variable, such as `API_KEY=%1`, it is only a warning. Values between XML tags and in columns of a CSV file are not recognized.
- A `.pem` file is refused, because it can hold a private key. A file with only public certificates, such as Unreal's own `cacert.pem`, is allowed.
- Whether a beta branch was set live is never confirmed by SteamCMD. `reported` means that the activation was requested and nothing went wrong. Verify the branch in Steamworks after an important release.
- Progress is read from SteamCMD's `console_log.txt`. If SteamCMD is started outside Steam Publisher at the same time, the progress shown can mix both. Results are read from SteamCMD's own output and are not affected.
- If the editor is closed during packaging, the packaging stops. If only the Steam Publisher tab is closed, packaging goes on and is validated when it is done.
