---
sidebar_label: Moving from SteamCore PRO
sidebar_position: 7
format: md
---

# Moving from SteamCore PRO

What you have to change when a game with SteamCore PRO starts to use SteamCore 3.

**Nothing is moved automatically.** Blueprints, settings and C++ code must be changed by hand. SteamCore 3 has no redirects from PRO and does not read PRO's settings. The order in this guide comes from reading both plugins. It has not been tested on a complete PRO project, so work in a copy.

| Part | Section |
|---|---|
| Four things that stop working without an error | 1 |
| The order to work in | 2 |
| Settings | 3 |
| Modules and C++ | 4 |
| Nodes | 5 |
| Sessions and players | 6 |
| Saved data | 7 |
| What PRO can do and SteamCore 3 cannot | 8 |

**Both plugins cannot be on in the same project.** Both connect to Steam, and some of their types have the same names. Turn off SteamCore PRO and turn on SteamCore 3 in the same step. You cannot replace the nodes one by one with both of them on.

**Old and new versions of your game cannot play together.** A game with PRO and a game with SteamCore 3 do not find each other or cannot connect. Release the new version for all players and all servers at the same time.

## 1. Four things that stop working without an error

SteamCore 3 starts with other values than PRO. Decide each of these before you release.

| What | In SteamCore PRO | In SteamCore 3 | What you do |
|---|---|---|---|
| **App ID** | `SteamAppId` and `SteamDevAppId` under `[OnlineSubsystemSteamCore]` | One **Steam App ID** for all builds. Without it, 480 is used, Valve's test app | Set **Steam App ID** in **Project Settings > Plugins > SteamCore 3** |
| **Restart through Steam** | A Shipping game that is started from its folder starts again through Steam, unless `bDisableSteamRelaunchInShipping` is on | Off | Turn on **Restart Through Steam** |
| **Ownership** | A packaged game closes if the account does not own it | No check | Add the check below, if you want to keep it |
| **Steam game server** | A dedicated server logs on to Steam by itself | Off | Turn on **Start Game Server Automatically** |

The same settings in `Config/DefaultEngine.ini`. Use your own App ID instead of 1234560, and leave out the last line if you have no dedicated server:

```ini
[SteamCore3]
SteamAppId=1234560
bRestartThroughSteam=True
bStartGameServer=True
```

### Check that the player owns the game

Put this in the Level Blueprint of your first map. Do not use **Event Init** in the Game Instance, because Steam is not ready there.

```text
Event BeginPlay
  > Branch                 Condition: Is Steam Ready
      False > tell the player to start Steam
      True
        > Branch           Condition: BIs Subscribed
            False > Quit Game
```

![Blueprint graph: Check that the player owns the game, Event BeginPlay](images/bp-start-owner.png)

In the editor with local matchmaking there is no Steam account to ask, so only do the check in a packaged game. **Is Packaged for Distribution** is true in a Shipping game.

A changed copy of your game can leave out the check. To check the players on a server, see [Authentication](../multiplayer/authentication.md).

## 2. The order to work in

**While PRO is still on**

1. Put the project in source control, and work in a copy.
2. Export the data tables with achievements and stats as JSON. [Schema Manager](../developer-tools/schema-manager.md) can import them.
3. Write down which Blueprints, variables, structures and save games use PRO's types. The types are gone when PRO is off.
4. Change the parent class of every Blueprint that has `ASteamCoreProGameMode` as parent. Use Unreal's **Game Mode**.
5. Keep a copy of `[OnlineSubsystemSteamCore]`, `NetDriverDefinitions`, `[PacketHandlerComponents]` and the command line of your server.

**Change the plugin**

6. Turn off **SteamCore PRO**, turn on **SteamCore 3** and change the modules in `Build.cs`, see section 4.
7. Run [Project Setup](project-setup.md). It writes the online service, the net driver and the App ID. PRO's values count as another online service and another net driver, so select the boxes that replace them. They are not selected from the start.
8. Look at the net driver. PRO wrote its list under `[/Script/Engine.GameEngine]`. Move the line for `GameNetDriver` to `[/Script/Engine.Engine]` and delete the old block, see [Project Setup](project-setup.md#10-do-it-by-hand). Otherwise the packaged game has no net drivers for replays and beacons.
9. Move the settings in section 3, and then delete `[OnlineSubsystemSteamCore]`.

**Change the game**

10. Replace the nodes, see section 5. Then compile every Blueprint.
11. Run **Check Blueprints** in Schema Manager. It compares the names of achievements, stats and leaderboards.
12. Play with two windows in the editor, and then with two Steam accounts on two computers.
13. Package a Shipping game. Start it from its folder and from the Steam library, and check that it starts through Steam with the right App ID.
14. Start your dedicated server and check that it has a Steam ID with **Get Server State**.

## 3. Settings

PRO's settings are under `[OnlineSubsystemSteamCore]` in `Config/DefaultEngine.ini`. SteamCore 3 reads `[SteamCore3]` and `[OnlineSubsystemSteamCore3]`. Lines that are left from PRO do nothing, and nothing warns about them.

PRO's button **Apply Recommended Settings** changed several values. Look in your own file, not only in this table.

| In SteamCore PRO | In SteamCore 3 | What you do |
|---|---|---|
| `DefaultPlatformService=SteamCore` | `DefaultPlatformService=SteamCore3` | Project Setup writes it |
| `/Script/SteamCoreSockets.SteamCoreSocketsNetDriver` | `/Script/SteamCore3Sockets.SteamCore3SocketsNetDriver` | Project Setup writes it. Move your own values for the driver to the section with the new name |
| `SteamAppId`, `SteamDevAppId` | `SteamAppId` | One value for all builds |
| `bDisableSteamRelaunchInShipping` | `bRestartThroughSteam` | The opposite: `False` in PRO is `True` here |
| `bRelaunchInSteam` | None | Delete it. Only Shipping games are started again |
| `bEnabled` | `bEnabled` under `[OnlineSubsystemSteamCore3]` | Move it only if it is `False` |
| `bInitSteamWithoutOnlineSubsystem` | `bInitializeSteam`, on from the start | Delete it. Steam starts without the online service too |
| `bUseSteamNetworking` | None. The line for `GameNetDriver` decides | If it was `False`, your game used ordinary IP. See below |
| `bAllowP2PPacketRelay`, and `SteamCoreSocketsRelays` on the command line | None | Delete it. The Steam net driver only takes Steam addresses. See below |
| `bVACEnabled` | `bGameServerVAC` | Move it if it was `True` |
| `bInitServerOnClient` | None. A player who hosts never becomes a Steam game server | Use a lobby or a dedicated server |
| `GameServerQueryPort` | `GameServerQueryPort` | Move it if you changed it |
| `GameVersion` | `GameServerVersion` | Move it. Four numbers with dots |
| `GameServerProductName` | None. It is always the App ID | Delete it |
| `GameServerGameDescription` | `GameServerDescription` | Move it |
| `DefaultLinkedAccountAuthTokenType`, `DefaultRemoteServiceIdentity` | The same names under `[OnlineSubsystemSteamCore3]` | Move them |
| `[PacketHandlerComponents]` with PRO's component | **Verify Players Before Entry on IP** | Delete PRO's line. Turn on the setting if your server uses IP |
| `bRunCallbacksOnGameThread` | None. Always on the game thread | Delete it |
| `bCopySteamDlls` | None | Turn on **Dedicated Server Redistributables** in Steamworks, see [Dedicated Servers](../multiplayer/dedicated-servers.md) |
| `bOverrideMinHandshakeVersion`, `MinHandshakeVersion`, `bOverrideCurrentHandshakeVersion`, `CurrentHandshakeVersion` | None. Unreal's own values are used | Delete them |
| `Achievement_0_Id` and so on | None. The list is read from Steam | Delete them |
| `VoiceInput`, `MicInputGain` for each player | **Set Microphone**, **Set Microphone Gain** | Let the player choose again |
| `WebApiKey` in your editor settings | None | Delete the key from the file |

| Command line in PRO | In SteamCore 3 |
|---|---|
| `-nosteamcore` | `-SteamCoreNoSteam` |
| `-SteamServerName=` | `-SteamCoreServerName=`, or the setting **Game Server Name** |
| `-QueryPort=`, `-MULTIHOME=` | The same |
| `-force_steamclient_link`, `-dllerrors` | None |

### Which network did your game use?

| In your PRO project | Use this in SteamCore 3 |
|---|---|
| `bUseSteamNetworking` and `bAllowP2PPacketRelay` were both `True` | **SteamCore3SocketsNetDriver**. The traffic goes through Steam as before |
| `bUseSteamNetworking` was `False` or missing | The traffic used ordinary IP. A dedicated server can keep Unreal's **IpNetDriver**. For games that players host, use **SteamCore3SocketsNetDriver**, because players outside the host's network cannot reach an ordinary address |
| Only `bAllowP2PPacketRelay` was `False` | Steam's sockets with IP addresses. SteamCore 3 does not have this. Use Steam addresses, or **IpNetDriver** |

If you have raised `ConfiguredInternetSpeed`, also raise `MaxClientRate` and `MaxInternetClientRate` for the net driver. They are 100000 in SteamCore 3 and were much higher in PRO.

### The file steam_appid.txt

PRO wrote `steam_appid.txt` in development builds, and also in Shipping when `bDisableSteamRelaunchInShipping` was on. SteamCore 3 never writes the file. A development build tells Steam the App ID directly. A Shipping game gets it from Steam when it is started from the library.

- Delete an old `steam_appid.txt` in the folder of the game. Do not ship it with the game.
- A dedicated server in Shipping that is not started by Steam needs the file next to its program. [Dedicated Servers](../multiplayer/dedicated-servers.md) describes servers.

## 4. Modules and C++

| In SteamCore PRO | In SteamCore 3 | In your `Build.cs` |
|---|---|---|
| `SteamCoreShared`, `SteamCorePro` | `SteamCoreAPI` | Yes, if your C++ code uses the types |
| `OnlineSubsystemSteamCore` | `OnlineSubsystemSteamCore3` | Only if your code uses the plugin's own classes. Unreal's interfaces need `OnlineSubsystem` and `OnlineSubsystemUtils` |
| `SteamCoreSockets` | `SteamCore3Sockets` | Only if your code uses its classes |
| Voice in `SteamCoreShared` and `OnlineSubsystemSteamCore` | `SteamCore3Voice` | Yes, if your code controls voice |
| `SteamCoreProNodes`, `SteamCoreProEditor` | `SteamCore3Nodes`, `SteamCore3Editor` | No |

Rewrite code that casts to `FOnlineSubsystemSteamCore`. [Versions and Compatibility](versions-and-compatibility.md), section 4, lists what your code can use.

## 5. Nodes

Most of PRO's nodes have a node with the same name in SteamCore 3, but the pins are often different. Every node must be added again. [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md#10-from-steamcore-pro) has the nodes that got a new name.

### Differences in almost every Blueprint

| Difference | What you do |
|---|---|
| Get Steam Friends, Get Steam User and the other nodes that give an object are gone | Remove them. The nodes need no **Target** |
| Events on those objects | **Bind Steam Callback** |
| Many nodes that only read have no white execution pins | Connect the white line past the node. Such a node reads the value again each time it is used, so save the value in a variable if it must stay the same |
| The pin **Timeout** is gone | The setting **Async Timeout Seconds** holds for all calls. It is 60 seconds from the start |
| The pin **Callback** is gone | Connect what you had there to **On Success** and **On Failure** |
| IDs, handles, structures and enums have other types | Connect the pins again and change the type of your variables. **To String** and **From String** go between an ID and text |
| Sizes and times are often **Integer64** | Change the type of your variables |

### Nodes with the same name that do something else

These are easy to miss, because the Blueprint compiles. The list is not complete.

| Node | In SteamCore PRO | In SteamCore 3 |
|---|---|---|
| **Join Lobby**, **Join Clan Chat Room** | A refusal comes as a success | A full or closed lobby goes to **On Failure**. Move that part of your graph |
| **Send Message to User** | The receiver is a Steam ID | The receiver is an identity. Use **Identity From Steam ID** |
| **Download Item** | Waits until the file is there | Answers when the download has started. Use **Download SteamCore Workshop Item**, which waits |
| **Request User Information** | Waits for the name | Answers at once. Wait for **On Persona State Change** |
| **Show Gamepad Text Input**, also with **Floating** | Waits until the player is done | Answers if the keyboard was shown. Wait for **On Gamepad Text Input Dismissed**, and always set **Char Max** |
| **Create Query User UGC Request** | Takes a Steam ID, and **Page** is 1 from the start | Takes an account ID, and **Page** is 0 from the start. Use **Get Account ID from Steam ID**, and write 1 in **Page** |
| **File Read**, **UGC Read** | Give the number of bytes | Give true or false. Read the length of **Data** |
| **Get Friend Message**, **Get Clan Chat Message** | Give the length of the text | Give true or false |
| **User Has License for App** | Says that the player has no license when Steam is missing | Says **Result No Auth** then. Only let in a player who **has** a license |
| **Receive Messages on Channel** | 0 when Steam is missing | -1 when Steam is missing or a value is refused. Check for more than 0 |
| **Set Volume** for music, **Set Mouse Position** | Every value is sent | Only 0 to 1. Divide a scale of 0 to 100 by 100 |
| **Is Player in Session** | Takes the number of a local player | Takes a Steam ID |
| **Init**, **Shutdown** | Belong to Steam Input | Belong to web pages and older controllers. For Steam Input, use **Start Steam Input** and **Stop Steam Input** |

## 6. Sessions and players

| In SteamCore PRO | In SteamCore 3 |
|---|---|
| **Create SteamCore PRO Session** makes five places when you write nothing | **Create Session With Properties** makes four. Always set the number yourself |
| **Create SteamCore PRO Session** also starts the session | The session is created but not started. With **Game Mode** as parent class, Unreal starts it when the match begins. With **Game Mode Base** it is never started, and then **Allow Join In Progress** has no effect |
| **Find**, **Join** and **Destroy SteamCore PRO Session** | **Find Sessions With Filters**, and Unreal's **Join Session** and **Destroy Session**. Or the finished [menu](../multiplayer/multiplayer-menu.md) |
| **Update SteamCore PRO Session** | **Update Session Properties** |
| **Session Name** is the name of the match | Save the name in a session property of your own, for example `MatchName`. **Get Server Name** gives the name of the host |
| Unreal's **Find Sessions** with **Use Lobbies** off finds servers | It finds lobbies. Use **Find SteamCore Servers** for servers |
| A session property in the lobby has a key with an ending for the type, for example `GAMEMODE_s` | The key is the name in capital letters, without the ending |
| The password is a checksum that all players can read, and the player's own game compares it | The host checks the password before the player gets in, see [Match Passwords](../multiplayer/match-passwords.md) |
| **Kick Lobby Member** | **Kick Player** in the match, or **Remove Player** in the menu's lobby |
| **Destroy Session** on a dedicated server logs it off from Steam | The server is hidden but stays on Steam, so it can create a new session at once |
| An invitation to a server has the text `+connect` | `+connect_server`, see [Dedicated Servers](../multiplayer/dedicated-servers.md#friends-follow-to-the-server) |

For some time, players with your old version can still have lobbies in Steam. Give the new version a session property of its own and use it as a filter in every search. Then the old lobbies are not shown.

## 7. Saved data

- **Steam IDs in old save games are empty.** PRO's type never saved its value. Ask Steam for the ID again.
- **Files in Steam Cloud** are found under their old names, see [Cloud Saves](../steam-features/cloud-saves.md).
- **Achievements through the online service:** write 100 in `WriteAchievements` to unlock, not 1.0, see [Stats and Achievements](../steam-features/stats-and-achievements.md#8-differences-from-steamcore-pro).
- **Achievements that follow a leaderboard can stop.** PRO also wrote each column in a stat. SteamCore 3 does not, see [Leaderboards](../steam-features/leaderboards.md#if-your-game-used-pros-online-service).

## 8. What PRO can do and SteamCore 3 cannot

| In SteamCore PRO | In SteamCore 3 |
|---|---|
| Ordinary IP addresses through Steam's sockets | Not there. The Steam net driver only takes Steam addresses |
| Unreal's Online Beacons through Steam's sockets | Not there. Beacons use ordinary IP |
| A player who hosts can be in Steam's list of servers | Not there. A player always hosts a lobby |
| A picture of Steam's state on the screen with `showdebug steamcore` | [Diagnostics](diagnostics.md) in the editor, and the console command `SteamCore.Mode` |
| Read achievements and stats from Steamworks with a Web API key | [Schema Manager](../developer-tools/schema-manager.md) reads files, and needs no key |

[Known Limitations](known-limitations.md) has the rest.

More differences for each feature: [Blueprint nodes](../developer-tools/blueprint-nodes-and-helpers.md#10-from-steamcore-pro), [online subsystem](../developer-tools/online-subsystem.md#12-differences-from-steamcore-pro), [authentication](../multiplayer/authentication.md#if-you-come-from-steamcore-pro), [LAN](../multiplayer/lan-multiplayer.md#12-differences-from-steamcore-pro), [stats and achievements](../steam-features/stats-and-achievements.md#8-differences-from-steamcore-pro), [leaderboards](../steam-features/leaderboards.md#14-differences-from-steamcore-pro), [cloud saves](../steam-features/cloud-saves.md#if-you-come-from-steamcore-pro), [Workshop](../steam-features/workshop.md#if-you-come-from-steamcore-pro) and [Schema Manager](../developer-tools/schema-manager.md#10-differences-from-steamcore-pro).
