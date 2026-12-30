---
sidebar_label: Versions and compatibility
sidebar_position: 5
format: md
---

# Versions and Compatibility

What stays the same when you update SteamCore 3, which headers your C++ code can use, and which versions of your game can play together.

| You want to know | Section |
|---|---|
| If an update of the plugin can break your Blueprints or your C++ code | 2 and 3 |
| Which headers and types you can use in C++ | 4 |
| How to keep an old and a new version of your game apart | 5 |
| Which defaults you may want to change before release | 6 |
| How to update the plugin | 7 |

What does not work or has not been tested is in [Known Limitations](known-limitations.md), and what is new in each version is in the [Release notes](release-notes.md).

This guide is about the product **SteamCore 3**. The first release of the plugin has the version **1.0.0**. The 3 belongs to the product name, so the first releases are 1.0.0, 1.0.1, 1.1.0 and so on.

## 1. Four different versions

| Version | Where you find it | Who changes it | What it decides |
|---|---|---|---|
| **Plugin version** | **Edit > Plugins > SteamCore 3**, and `VersionName` in `SteamCore3.uplugin` | We do | What you can expect from an update, see sections 2 and 3 |
| **Project Version** | **Project Settings > Project > Description > Version** | You do | If a player can **enter** a game. Unreal compares it |
| **Build number** | `BuildIdOverride` in `Config/DefaultEngine.ini`. Without it, a number from the engine | You do | If a player **finds** a game. SteamCore compares it |
| **Engine version** | Your Unreal Engine | You do | Unreal compares it together with Project Version |

The plugin version is not compared between players. A new plugin can still change how data is sent, see section 3. So ship a new plugin as a new version of your game, for all players at once.

## 2. What stays the same in 1.x

This holds for every version that starts with 1. A larger change has to wait for 2.0.0.

1. **Blueprint names.** Classes, nodes, pins, structs, their fields, enums and events keep their names. If a name must change, a Core Redirect comes with it, so your Blueprints find the new one. A Core Redirect does not work for the events in **Bind Steam Callback**, so they are not renamed.
2. **Pins.** A pin keeps its type. A node does not get or lose its white execution pins, and an outcome does not move from one output to another. A new outcome comes as a new value in **State** or **Result**.
3. **Removal.** A node or a function is marked as deprecated, with the name of its replacement, at least one version before it is removed. The exception is what Valve itself removes from Steamworks.
4. **C++ source code.** Code that uses the supported headers in section 4 builds again without changes. Delegates keep their parameters.
5. **Settings.** The keys under `[SteamCore3]` and `[OnlineSubsystemSteamCore3]`, the path of the net driver `/Script/SteamCore3Sockets.SteamCore3SocketsNetDriver` and the name `SteamCore3` of the online service keep working. If a key gets a new name, the old one is still read.
6. **Defaults.** A default changes only when there is a strong reason, and the release notes say so. Section 6 has the most important ones.
7. **Saved files.** A newer version reads the cloud saves of an older 1.x version. An older version does not write over a save that it does not understand. It answers **Newer Version**.
8. **IDs.** `FSteamID` and the way it is written as text do not change. You can save a Steam ID as text.

## 3. What can change

1. **Play between different versions.** All players need the same version of your game. The data for LAN searches, match passwords, parties, player checks, player choices, match chat and voice can change in any version of SteamCore 3. The settings in the category **Match** must also be the same in the game and on the server, see [Player Choices and Map Vote](../multiplayer/player-choices-and-map-vote.md#12-where-it-works). Section 5 shows how to keep versions apart.
2. **Built files.** Build your C++ project again after each update. A DLL that was built with another version of the plugin does not work.
3. **Additions.** A struct can get new fields, and an enum can get new values. Handle a value that you do not know as a failure, and give a `switch` a `default`.
4. **Texts.** What **Message**, the log and Diagnostics say can change. Compare **State**, **Result**, **Error** or **Result Code** instead.
5. **The direct nodes** in the category **SteamCore** follow Valve's SDK. If Valve changes a function or a value, the node can change too. The release notes say so.
6. **Internal code**, see section 4.
7. **Looks.** Menu categories, the order of the pins and how the widgets look.

## 4. Which C++ you can use

Your code can use everything in the `Public` folders of these five modules, except what is listed as internal below.

| Module in your `Build.cs` | What it has |
|---|---|
| `SteamCore3MultiplayerUI` | The multiplayer menu, its subsystem, the subsystem for parties and all other widgets |
| `OnlineSubsystemSteamCore3` | The online service, LAN and the session nodes |
| `SteamCoreAPI` | Everything else: Steam's interfaces, authentication, cloud, input, inventory, workshop and more |
| `SteamCore3Voice` | Voice chat |
| `SteamCore3Sockets` | The net driver |

- Write the path from the `Public` folder, as the guides do: `#include "Auth/SteamCoreAuthSubsystem.h"`.
- Add each module that your own code uses, also when another module already brings its headers. If you make or copy session results, that also means Unreal's `OnlineSubsystem` and `OnlineSubsystemUtils`.
- You do not need Valve's SDK or the module `SteamCore3SDK`.
- Each supported header can be the first include in a file. They are tested one by one, with the strict build settings of Unreal Engine 5.9 and without precompiled headers.
- The functions work on the game thread, unless their guide says something else.

The modules for the editor (`SteamCore3Editor`, `SteamCore3Nodes`, `SteamCore3Schema`, `SteamCore3Publisher` and `SteamCore3PublisherEditor`) are not made for your code. Their nodes and windows are covered by section 2, but their C++ is not.

### Internal headers

These headers are in a `Public` folder because other parts of SteamCore need them. They are not supported and can change or disappear in any version.

| Header in `SteamCoreAPI` | What it is |
|---|---|
| `Runtime/SteamCoreNative.h` | Brings in Valve's own `steam_api.h` |
| `API/SteamCoreInterfaces.h` | Pointers to Valve's interfaces |
| `Runtime/SteamCoreProviderTypes.h` | The connection between SteamCore and Steam |
| `Runtime/SteamCoreSimulatedIds.h` | Made-up IDs for tests |
| `Runtime/SteamCoreInternalTools.h`, `Runtime/SteamCoreJournal.h` | Tools behind Diagnostics |
| `Runtime/SteamCoreSimulatorControl.h`, `Simulation/SteamCoreSimulation.h`, `Simulation/SteamCoreProjectStats.h`, `Simulator/SteamCoreSimulatorLibrary.h` | Tools for our own tests in the editor |

Five of them, `Runtime/SteamCoreNative.h` and the headers that include it, do not even build in an ordinary game module. The compiler says that `WITH_STEAMCORE3_SDK` is not defined (`C4668`). Remove the include. No supported header needs any of them.

### Functions that give you an internal type

A few public functions give or take a type whose definition is private. SteamCore uses them itself. Do not call them.

| Function | Internal type |
|---|---|
| `FOnlineSubsystemSteamCore3::GetLanIdentity`, `GetSessions` | `FSteamCoreLanIdentity`, `FOnlineSessionSteamCore3` |
| `USteamCore3SocketsNetConnection::GetSteamSocket`, `SetSteamSocket` | `FSocketSteamCore3` |
| `USteamCoreAuthSubsystem::GetService`, `GetJoinValidation` | `FSteamCoreAuthService`, `FSteamCoreJoinValidation` |
| `USteamCoreCloudSubsystem::GetService` | `FSteamCoreCloudService` |
| `USteamCoreGameServerSubsystem::GetHost` | `FSteamCoreGameServerHost` |
| `USteamCoreMatchAccessSubsystem::GetAccess` | `FSteamCoreMatchAccess` |
| `USteamCoreMatchSubsystem::GetServer`, `GetClient` | `FSteamCoreMatchServer`, `FSteamCoreMatchClient` |
| `USteamCoreItemActionsWidget::GetActions` | `FSteamCoreItemActions` |
| The constructor of `FSteamCoreEncryptedTicketReader` that takes a table of functions | `FSteamCoreEncryptedTicketFunctions` |

For sessions, use Unreal's `IOnlineSession` from `GetSessionInterface()`.

Everything in a `Private` folder is internal too.

### Which way to choose for multiplayer

| Way | When |
|---|---|
| `USteamCoreMultiplayerSubsystem` | **Recommended.** It creates or joins the session, checks the net driver, opens the map, travels, and cleans up when something fails. The finished menu uses it too. A complete example is in [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md), section 7 |
| `IOnlineSession` | You have code for Unreal's online interfaces already, or you want to do the travel yourself. See [LAN Multiplayer](../multiplayer/lan-multiplayer.md) and [Dedicated Servers](../multiplayer/dedicated-servers.md) |
| `USteamCoreMatchmaking` and the other direct classes | You want Valve's functions one by one, and do everything else yourself |

Do not use two of them for the same match.

`USteamCorePartySubsystem` is not a fourth way. It keeps a group of players together between matches and uses `USteamCoreMultiplayerSubsystem` for each match, so use them together. Quick Play, automatic reconnect and Rejoin Last Game are functions on `USteamCoreMultiplayerSubsystem`. See [Parties](../multiplayer/parties.md), [Quick Play](../multiplayer/quick-play.md) and [Reconnect and Rejoin](../multiplayer/reconnect-and-rejoin.md).

## 5. Keep versions of your game apart

Finding a game and entering a game are two different checks:

| Between two players | They find each other in a search | The player gets in |
|---|---|---|
| Same build number, same Project Version | Yes | Yes |
| Same build number, **different Project Version** | **Yes** | **No.** The player reads *You and the host have different versions of the game.* The error is **Version Mismatch**, and **Get Last Error Details** has `OutdatedClient` |
| **Different build number**, same Project Version | **No** | A friend's invitation on Steam still leads into the game, because Unreal only compares Project Version. On LAN the join fails |
| Both different | No | No |

Without your own build number, the number comes from the engine. Two versions of your game that are made with the same engine then have **the same number**. Their players see each other's games, but cannot get in if Project Version differs. If you forgot to change Project Version too, the players get in, and the match can behave strangely or crash.

A [party](../multiplayer/parties.md) compares the build number too. An invitation from a game with another build number does not show up in the player's game. A player who accepts it in Steam's own window reads *You and the host have different versions of the game.* With the same build number and different Project Version the player comes into the party, but not into the match.

### For each new version that must not meet the old one

1. Raise **Version** under **Project Settings > Project > Description**, for example from `1.0.0` to `1.1.0`. It is this line in `Config/DefaultGame.ini`:

```ini
[/Script/EngineSettings.GeneralProjectSettings]
ProjectVersion=1.1.0
```

2. Raise `BuildIdOverride` in `Config/DefaultEngine.ini`. Any new whole number above 0 works. The number is used only when `bUseBuildIdOverride` is True:

```ini
[OnlineSubsystem]
DefaultPlatformService=SteamCore3
bUseBuildIdOverride=True
BuildIdOverride=2
```

3. Package the game and the dedicated server from the same project, and publish both.

Old and new players now do not see each other, and nobody gets into the wrong version through an invitation.

- **A small update that can play with the old version:** leave both values as they are. This is safe only when nothing that is sent between players has changed: no replicated variables, no RPCs, no maps and no new version of SteamCore 3 or Unreal.
- The program reads the values once, when it starts. For a quick test, start the packaged game with `-BuildIdOverride=2`.
- The dedicated servers in **Find Dedicated Servers** and in the [Server List](../multiplayer/server-list.md) come directly from Steam and are not hidden by the build number. A search for dedicated servers through `FindSessions` hides them. Project Version decides about the entry in both cases.
- **Game Server Version** for a dedicated server is a third thing. Steam compares it with the version on the Steamworks website, to tell old servers to restart. See [Dedicated Servers](../multiplayer/dedicated-servers.md).

## 6. Defaults to know before release

These values apply when your project has no line of its own for them. Section 2, point 6, says when a default can change.

| Setting | Key under `[SteamCore3]` | Default | What it means |
|---|---|---|---|
| **Verify Players Before Entry on IP** | `bVerifyPlayersBeforeEntry` | Off | On Unreal's IP driver, a player enters without a check of who it is, and can claim any Steam ID. Turn it on if bans, progress or items on your server depend on the Steam ID. With the Steam net driver, Steam already knows who connects. See [Steam Authentication](../multiplayer/authentication.md) |
| **Enable LAN** | `bEnableLan` | On | Your game can host and search on the local network. Nothing is opened on the network until a player does it. Turn it off if your game must only use Steam |
| **Search Port** | `LanDiscoveryPort` | 14020 | The first UDP port for LAN searches. A host uses the first free port from 14020 to 14027. All versions that should find each other need the same value |
| **Lobby Message Channel** | `VoiceLobbyMessageChannel` | 3303 | The channel in Steam Networking Messages for voice in the lobby. It is only used when voice is on. Do not use the same number for your own messages. All players need the same value. See [Voice Chat](../multiplayer/voice-chat.md) |
| **Match Player List**, **Match Chat** | `bMatchPlayerList`, `bMatchChat` | Off | The list of the players and the chat in the match. The game and the server need the same values. See [Match Players and Chat](../multiplayer/match-players-and-chat.md) |
| **Require Text Filter** | `bRequireTextFilter` | Off | Only with **Match Chat**. Without Steam's text filter, for example on a LAN, chat is shown as it was written. Turn it on to hide it instead |
| **Choice Rules** | `ChoiceRules` | Empty | The game has no player choices. See [Player Choices and Map Vote](../multiplayer/player-choices-and-map-vote.md) |
| **Choice Return Time** | `ChoiceReturnSeconds` | 120 | How many seconds the server remembers the choices of a player who left |
| **Content Rules** | `ContentRules` | Empty | No map needs a DLC. See [DLC and Demo](../steam-features/dlc-and-demo.md) |
| **Enable Runtime Diagnostics** | `bEnableRuntimeDiagnostics` | Off | The panel for testers. It is never in a **Test** or **Shipping** build, whatever the value is. See [Diagnostics in the game](runtime-diagnostics.md) |

If one of them must not change for your game, write your own line for it. Your line always wins over the default.

### Defaults for playing together

These are not in an ini file. You set them on the finished menu or in the options of a node.

| Option | Where | Default | What it means |
|---|---|---|---|
| **Show Quick Play**, **Show Party**, **Show Rejoin Last Game** | **SteamCore Multiplayer Menu** | On | The menu has the buttons. **Rejoin Last Game** is there only when the player has a match to go back to. Turn off the ones that your game does not want |
| **Show Player Choices**, **Show Map Vote**, **Show DLC**, **Show Diagnostics** | **SteamCore Multiplayer Menu** | Off | The menu does not have these parts until you turn them on |
| **Host if No Games Found** | Options of **Quick Play** | Off | Quick Play ends with **No Games Found** when there is no match. Turn it on, and choose the map in **Host Options**, to let the player host instead |
| **Enabled** | Options of **Set Reconnect Options** | Off | A player who loses the connection stays in the menu until the game or the player does something |
| **Everyone Must be Ready** | Options of **Create Party** | On | The leader can start only when all members are ready |
| **Members Can Invite** | Options of **Create Party** | Off | Only the leader can invite |
| **Max Members** | Options of **Create Party** | 4 | From 2 to 16. Check that your matches have room for a whole party |

## 7. Update the plugin

1. Read the release notes, and save a copy of your project or commit it to source control.
2. Close the editor and replace the whole folder `Plugins/SteamCore3`. Do not copy the new files over the old ones, because files that no longer exist would stay.
3. In a C++ project, build again.
4. Open the project and choose **Validate Setup** under **Tools > SteamCore 3 > Project Setup**.
5. Open the Output Log and search for `deprecated`. The message has the name of the replacement.
6. Before you publish, raise the values in section 5.
