---
sidebar_label: Dedicated servers
sidebar_position: 6
format: md
---

# Dedicated Servers

Run a server for your game that players find on Steam, join through Steam and leave without trouble. A dedicated server is a separate program without a player and without graphics. Everything works in Blueprint and in C++.

| You want | Use | Section |
|---|---|---|
| A server that starts by itself | The setting **Start Game Server Automatically** | 3 |
| To decide yourself when the server starts | **Wait For Game Server** and **Start SteamCore Game Server** | 4 |
| To change the name, rules or password while the server runs | The **SteamCore Game Server** subsystem | 5 |
| Unreal's own sessions on the server | `CreateSession` and `FindSessions` in C++ | 8 |
| Players who join | **Join Server**, or the finished server list | 7 |
| A server for the local network, without Steam | `-SteamCoreLan` | 8 |

This version is built in Unreal Engine 5.9. It has been run as a real dedicated server, in a Development build on Windows, on the local network and on real Steam with two accounts on two computers. The server logged on with and without a token, both players found it in Steam's LAN list, joined, changed maps, moved between two servers and talked to each other. It has also been run on Linux, in a Development build on Ubuntu 22.04, with two players on Windows. **The Internet list between two different networks, Shipping builds and VAC are not tested yet**, so test well before you release.

You need the **SteamCore 3** plugin and your Steam App ID. [SteamCore 3 Project Setup](../getting-started/project-setup.md) shows how to set them up. The list where players choose a server is described in [Server List](server-list.md).

If your server used SteamCore PRO before: **SteamCore 3 starts no Steam game server until you turn it on**, see section 3 and [Moving from SteamCore PRO](../getting-started/moving-from-steamcore-pro.md).

## 1. Good to know first

### Dedicated server or a player who hosts

| | A player hosts | Dedicated server |
|---|---|---|
| Needs | Nothing more than the game | A program and a computer that is always on |
| Found through | A lobby | Steam's list of servers |
| Steam account | The player's | The server's own. Nobody signs in |
| When the host leaves | The match ends | Does not apply |

A game that a player hosts never becomes a Steam game server. If you try, you get a clear message. Both kinds can be used in the same game.

### The client and the server need the same way to connect

Both read the net driver from `Config/DefaultEngine.ini`. [Project Setup](../getting-started/project-setup.md) writes it for you:

```ini
[/Script/Engine.Engine]
@NetDriverDefinitions=DefName
+NetDriverDefinitions=(DefName="GameNetDriver",DriverClassName="/Script/SteamCore3Sockets.SteamCore3SocketsNetDriver",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver")

[OnlineSubsystem]
DefaultPlatformService=SteamCore3
```

**Have you pasted these lines under `[/Script/Engine.GameEngine]` before?** An earlier version of this guide said so. Move them to `[/Script/Engine.Engine]` and delete the lines about `NetDriverDefinitions` under `[/Script/Engine.GameEngine]`. A list there replaces the whole list in `[/Script/Engine.Engine]` in the packaged game and the server, and the drivers for replays and beacons then disappear. The editor does not read that section, so the problem is only seen in the packaged game.

If you have other lines of your own for `NetDriverDefinitions` in `[/Script/Engine.GameEngine]`, keep them and make the same change of `GameNetDriver` there, see [Project Setup](../getting-started/project-setup.md#10-do-it-by-hand).

| Net driver | Address of the server | Good to know |
|---|---|---|
| **SteamCore3SocketsNetDriver** | `steam.<the server's Steam ID>:<port>` | The traffic goes through Steam. Players do not see each other's IP address, and Steam proves who each player is |
| Unreal's **IpNetDriver** | `<IP address>:<port>` | The port must be open in the firewall. Turn on **Verify Players Before Entry on IP**, see [Steam Authentication](authentication.md) |

SteamCore never changes from Steam to IP by itself. If the server and the game differ, the player reads why.

## 2. Build the server

### The target file

A project needs one file for the server. For a project called `MyGame` it is `Source/MyGameServer.Target.cs`:

```csharp
using UnrealBuildTool;

public class MyGameServerTarget : TargetRules
{
	public MyGameServerTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Server;
		DefaultBuildSettings = BuildSettingsVersion.V8;
		IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
		ExtraModuleNames.Add("MyGame");
	}
}
```

### The engine

Unreal Engine from the Epic Games Launcher cannot build servers. It answers *Server targets are not currently supported from this engine distribution.* You need Unreal Engine built from source code.

Build the game and the server with the same engine. Unreal compares the engine's version number when a player joins, and an engine from the launcher and one you built yourself have different numbers. The player is then refused.

### The server's computer

The Steam client does not have to be installed there, but the server needs Steam's files for servers. If you give out the server through Steam, turn on **Dedicated Server Redistributables** for the server's app on the Steamworks website, and Steam adds them. Valve describes how in [Distributing Your Dedicated Game Server](https://partner.steamgames.com/doc/sdk/uploading/distributing_gs).

### A server on Linux

Build the server for Linux with Unreal Engine built from source code and Epic's toolchain for Linux. On Linux, the file that Steam needs is `steamclient.so`. SteamCore can get it for you:

1. Open **Tools > SteamCore 3 > Project Setup** and expand **Dedicated server on Linux**.
2. Choose **Get Steam Server Files**. SteamCMD downloads the file from Valve without a Steam account, and SteamCore saves it in `SteamServerFiles/Linux` in your project. The file is about 45 MB.
3. Package the server. The file is placed beside the server's executable file, and you install nothing on the server's computer.

You do this once for each project. Choose the button again when you want a newer file. You do not need it if players download the server through Steam and **Dedicated Server Redistributables** is on for its app.

Run the server as a normal user, not as root. Stop it with Ctrl+C or `SIGTERM`. Unreal then ends with exit code 130 or 143, which is normal. If you run it as a systemd service, add `SuccessExitStatus=130 143` so that systemd does not see it as a failure.

## 3. The first server

**Project Settings > Plugins > SteamCore 3 > Game Server**

1. Turn on **Start Game Server Automatically**.
2. Write a **Game Server Name**.
3. Write a **Game Server Version** with four numbers, for example `1.0.0.0`.
4. Build and start the server:

```text
MyGameServer.exe /Game/Maps/Arena -log -Port=7777 -QueryPort=27015
```

This is all. The log says when the server has got its Steam ID:

```text
SteamCore Game Server: Steam gave the server the Steam ID ...
SteamCore Game Server: The Steam game server is logged on to Steam: The server is shown in the server browser.
```

The log shows only the last four digits of the ID. Use **Get Server Steam ID** if you need the whole ID, or turn on **Verbose** for `LogSteamCore`.

**A Shipping server writes no log.** Unreal removes the log from Shipping builds, so none of these lines come there. Read the state in the game instead, and write it to a file or show it in your own tool:

```text
Event BeginPlay (your Game Mode)
  > Bind Event to On Server State Changed    Target: Get SteamCoreGameServerSubsystem
                                             Event: On Server State Changed
  > Report State

On Server State Changed (State, Status)      a custom event
  > Report State

Report State (a custom event in the same Game Mode)
  > Get Server State           Target: Get SteamCoreGameServerSubsystem
      Return Value             for example Logged On, Reconnecting or Failed
      Status                   what happened, in words
  > save or show Status
```

![Blueprint graph: The first server, Event BeginPlay (your Game Mode)](images/bp-server-state.png)

In C++, `GetReport().ToString()` gives a longer text, also in Shipping. If you want Unreal's log in a Shipping server, add this to `MyGameServer.Target.cs`. It needs an engine that you build from source code, and so does a server:

```csharp
bUseLoggingInShipping = true;
BuildEnvironment = TargetBuildEnvironment.Unique;
```

The map opens before Steam has answered. The server waits with letting players in until it is logged on, usually a few seconds.

You do not have to report players or maps. SteamCore reads the map, the players, their scores and the number of bots from the game, and sends changes to Steam once a second.

### The App ID of the server

When Steam starts the server, Steam also gives it the App ID. You do not have to do anything, and SteamCore never changes an App ID that Steam gave.

When you start the server yourself, a **Shipping** server needs a small file:

1. Go to the folder of the server's real program. In a packaged server it is `MyGame/Binaries/Win64`, where `MyGameServer-Win64-Shipping.exe` is. It is not the folder at the top.
2. Create the file `steam_appid.txt` there.
3. Write only your App ID in it, for example `1234560`. Save it as plain text, for example with Notepad and the encoding **UTF-8**. Do not create it with `>` in Windows PowerShell, because that saves the text in another format.
4. Start the server again.

Packaging the server again can remove the file, so add it to your own script for the server. Do not put it in the game that players download.

A **Development** server uses the App ID in Project Settings when Steam gave none and the file is missing. The log then says that a Shipping server cannot do that. So test with a Shipping server before you release.

If the App ID is missing, the server does not start. The log and **Get Server State** then say where the file must be, and if it is missing, empty or has wrong content. [Project Setup](../getting-started/project-setup.md) shows the same for the server builds that it finds in your project.

### All settings

| Setting | What it does |
|---|---|
| **Start Game Server Automatically** | A dedicated server starts its Steam game server by itself. Off from the start |
| **Wait For Game Server** | Your game starts it, see section 4 |
| **Game Server Name** | Shown in the list. Empty gives the project's name and the word Server |
| **Game Server Description** | The name of the game. Empty gives the project's name |
| **Game Server Version** | Four numbers. Steam compares it with the version on the Steamworks website |
| **Game Server Query Port** | The port that the server list asks. 27015 from the start |
| **Share Game Server Query Port** | For games that handle Steam's packets themselves, see section 6 |
| **Game Server Max Players** | Shown in the list. 0 uses the number from the game session |
| **Show Server In Browser** | The server is in the list. On from the start |
| **Show Game Server Player Names** | Off shows every player as *Player* |
| **Use VAC** | Valve Anti-Cheat. It must also be on for your app on the Steamworks website |
| **Game Server Region** | A region code. Empty means the whole world |
| **Game Server Tags** | Words that players can filter on, with commas between them |
| **Exit When Steam Asks For Restart** | The server ends when a newer version exists and it has been empty for one minute |

**Game Server Max Players** is only what the list shows. Who gets in is decided by **Max Players** in Unreal's game session.

### Different servers with the same files

These options on the command line go before the settings:

| Option | Changes |
|---|---|
| `-Port=7777` | The port for players. This is Unreal's own option |
| `-QueryPort=27015` | The query port |
| `-SteamCoreServerName="Server 2"` | The name |
| `-MULTIHOME=203.0.113.5` | The IPv4 address that the server uses, when the computer has several |
| `-SteamCoreTokenFile=D:/Secrets/Server2.txt` | The file with the server's token, see below |
| `-SteamCoreLan` | The server is for the local network and does not use Steam, see section 8 |

### A server that keeps its Steam ID

Without a token the server logs on **anonymously**. Steam then gives it a new Steam ID every time it starts, and sometimes when its connection comes back. Favorites and saved addresses stop working.

With a **token** the server always has the same Steam ID:

1. Create a token for your App ID at [steamcommunity.com/dev/managegameservers](https://steamcommunity.com/dev/managegameservers). Every server needs its own.
2. Save it in a text file on the server, with nothing else in it. The file must be outside the game's folder.
3. Start the server with `-SteamCoreTokenFile=` and the full path.

A token is a password. **Never** put it in the project, in a config file, in a Blueprint or directly on the command line. SteamCore has no setting for the token itself, and never writes it to the log.

If your tokens are kept somewhere else, for example in a secret store, call **Set Token Provider** with a function that returns the token. In C++ it is `SetTokenProviderNative`. Then set **Logon** to **Token** in the config from section 4.

## 4. Start the server yourself

Use this when the server first has to do something else, for example ask your own service for its name.

1. Turn **Start Game Server Automatically** off and **Wait For Game Server** on.
2. Start it in Blueprint, for example in the game mode:

```text
Event BeginPlay
  > Is Dedicated Server                               True
  > Get Server State = Stopped                        True, so that it does not start again on the next map
        > Make Game Server Config from Settings       Target: Get SteamCoreGameServerSubsystem
        > Set members in SteamCoreGameServerConfig    Server Name, Tags, Rules ...
        > Start SteamCore Game Server
            Config       the config
            On Success (Info, Server Steam ID)
              > Print String (Server Steam ID)
            On Failure (Info, Server Steam ID)
              > Print String (Info.Message)
```

![Blueprint graph: Start the server yourself, Event BeginPlay](images/bp-server-start.png)

Do not use **Event Init** in the game instance. Unreal runs it before its subsystems exist, so **Get SteamCoreGameServerSubsystem** gives nothing there.

The map waits and lets players in as soon as the server is logged on. **Wait For Game Server** matters: without it the map finds no Steam server when it opens, and Unreal uses its fallback net driver, so nobody can join through Steam. The log and the server's address both say so.

In C++, add `SteamCoreAPI` to the modules in your `.Build.cs`. In your own `Init()`, call this after `Super::Init()`:

```cpp
#include "GameServer/SteamCoreGameServerSubsystem.h"

void UMyGameInstance::StartSteamServer()
{
	USteamCoreGameServerSubsystem* const GameServer = USteamCoreGameServerSubsystem::Get(this);
	if (GameServer == nullptr || !IsDedicatedServerInstance())
	{
		return;
	}
	FSteamCoreGameServerConfig Config = USteamCoreGameServerSubsystem::MakeGameServerConfigFromSettings();
	Config.ServerName = TEXT("Arena 1");
	Config.Rules.Add(TEXT("Mode"), TEXT("Duel"));
	GameServer->StartServerWithResult(Config, [](const FSteamCoreCallInfo& Info, const FSteamID& ServerSteamID)
	{
		if (!Info.bSucceeded)
		{
			UE_LOG(LogTemp, Error, TEXT("The server did not start. %s"), *Info.Message);
		}
	});
}
```

**Start Server** without *SteamCore* in the name does the same without waiting. It returns false with a **Problem** when a value is wrong. Then follow the events:

| Event | When |
|---|---|
| **On Server State Changed** | Every change: Stopped, Starting, Logging On, Logged On, Reconnecting or Failed |
| **On Server Logged on** | Steam has given the server its Steam ID |
| **On Server Logon Failed** | Steam said no. **Retrying** tells if Steam tries again by itself |
| **On Server Disconnected** | The connection to Steam was lost. Steam connects again by itself |
| **On Restart Requested** | Steam has a newer version of the server |
| **On VAC Changed** | VAC became active or stopped |

**Start SteamCore Game Server** has the output **Async Action**. Save it and call **Cancel** to stop waiting. The server itself goes on, so call **Stop Server** if it should stop.

## 5. Change values while the server runs

All of these are on **Get SteamCoreGameServerSubsystem**. They return false with a **Problem** when Steam would not accept the value, and then nothing is changed.

| Node | Changes |
|---|---|
| **Set Server Name** | The name in the list |
| **Set Max Players** | The number in the list |
| **Set Password Protected** | The sign that the server wants a password |
| **Set Server Tags**, **Set Server Game Data**, **Set Server Region** | What players can filter on |
| **Set Server Advertised** | Shows or hides the server |
| **Set Server Rule**, **Remove Server Rule**, **Set Server Rules** | Your own values, for example `Mode` = `Duel` |

| Node | Gives |
|---|---|
| **Get Server State** | The state and a text that explains it |
| **Get Server Steam ID**, **Is Server Logged on** | The server's own Steam ID |
| **Get Server Address** | What a player needs to join, or the reason why there is no address yet |
| **Get Server Config**, **Get Player Count** | The current values |

This changes the name, the size and one value of your own when the server changes what it plays:

```text
When the server changes mode
  > Set Server Rule        Key: Mode, Value: Duel
      Return Value False   > Print String    Problem
  > Set Server Name        Server Name: Arena 1 - Duel
  > Set Max Players        Max Players: 8
```

![Blueprint graph: When the server changes mode](images/bp-server-change.png)

### A password on the server

Steam only shows that there is one. SteamCore does not check it, and [Match Passwords](match-passwords.md) never turn themselves on for a dedicated server. A server that already has its own check keeps it, unchanged.

- **Set Password Protected** only shows the lock in the list.
- Your server decides who comes in, for example with your own web service, a list of accounts, or a join rule. Use a verified Steam account when you can, see [Steam Authentication](authentication.md).
- A password in the address of the server, which **PreLogin** can read, is written to the log by Unreal and is not encrypted over IP. Use it only if that is good enough for your game.
- Players who join from the finished list get no question from SteamCore. Ask in your own menu, see [Server List](server-list.md), section 5.

**Two rules belong to SteamCore:** `SteamCoreTransport` and `SteamCorePort`. They tell players how to join, and you cannot change them.

| Limit | Bytes |
|---|---|
| Name, description | 63 each |
| Tags | 127 |
| Game data | 2047 |
| One rule | 64 for the name, 512 for the value |
| All rules | 128 rules and 8192 bytes together |

A letter outside English can take two bytes or more. Everybody can read rules, tags and game data, so never put secrets there.

## 6. Ports and firewall

| Port | From the start | Open it in the firewall |
|---|---|---|
| Game port | 7777 | Needed with Unreal's IP driver. With Steam's network it is only a number in the address |
| Query port | 27015, UDP | Needed. Without it the server is in the list but does not answer |

The server also has to reach the internet itself to log on to Steam.

### Several servers on one computer

One process is one server. Give each its own ports, name and token:

```text
MyGameServer.exe Arena -log -Port=7777 -QueryPort=27015 -SteamCoreServerName="Arena 1"
MyGameServer.exe Arena -log -Port=7778 -QueryPort=27016 -SteamCoreServerName="Arena 2"
```

If the game port is busy, Unreal takes the next one without asking. SteamCore then warns in the log and tells players the port that is really used.

### One port for everything

With **Share Game Server Query Port** on, Steam opens no port of its own. Your game has to pass Steam's packets on:

- Give every packet that starts with the four bytes `FF FF FF FF` to **Handle Incoming Packet**, with the address that it came from.
- Each frame, call **Get Next Outgoing Packet** until it returns false, and send each packet from your socket.

In C++ you can use `USteamCoreGameServerNetwork::HandleIncomingPacketNative` and `GetNextOutgoingPacketNative`. Unreal's net drivers do not do this for you, so it only suits a game with its own socket. It is not used with **SteamCore3SocketsNetDriver**. Use two ports if you are not sure.

## 7. Players who join

The easiest way is **SteamCore Server Browser** with **Mode** set to **Dedicated Servers**. It finds the servers, shows them and joins them. See [Server List](server-list.md).

With your own list:

```text
Join pressed
  > Get SteamCore Server Address
      Server       the one the player chose
      On Success (Info, Address)
        > Join Server
            Address          Address
            Travel Options   empty, or for example ?Team=1
              Return Value False > show Problem
      On Failure (Info, Address)
        > show Address.Message
```

![Blueprint graph: Players who join, Join pressed](images/bp-server-join.png)

If you already have an address, for example from your own service, use **Join Server by Address**:

| Pin | Value |
|---|---|
| **Connect String** | `steam.<Steam ID>:<port>` or `<IP address>:<port>` |
| **Transport** | `SteamSockets`, `IP`, or empty to let the address decide |
| **Problem** | Why the player cannot join |

- **Can Join Server** gives the same answer without joining. Use it to turn a button off.
- **Return Value** True means that the journey started. If the server then does not answer, Unreal tells it through its own events **Network Error** and **Travel Error**.
- Do not put secrets in **Travel Options**. Unreal writes the whole address to its log.

### Teams, player list and chat

[Player choices](player-choices-and-map-vote.md), the [player list and the match chat](match-players-and-chat.md) work on a dedicated server too. Think of this:

- **The server and the game need the same settings in Project Settings > Plugins > SteamCore 3 > Match, and the same Choice Rules.** A player with an older game reads *Your game needs to be updated before you can join this server.* Update the server and the game at the same time.
- There is no lobby. Call [Set Login Choice](player-choices-and-map-vote.md#9-choices-without-a-lobby) in the player's game before the player joins. The server gives the value if it is free.
- The server has no host player, so nobody can remove players from the player list before you have set a [kick rule](match-players-and-chat.md#6-remove-a-player).
- The first match begins by itself when the first player comes. **Call Begin Match on the server for each new match on the same map.** Without it, removed players stay out, and the choices and the chat go on from the match before.

### Friends follow to the server

The finished menu does this by itself for a player on a dedicated server:

- The player can invite friends, with the friends list or with the Steam overlay.
- Friends see **Join Game** in Steam's friends list.
- A friend who accepts joins the server. If the friend is in another game, the menu asks before it leaves it.

The server decides if this is allowed. A server with one of Unreal's own sessions follows `bAllowInvites` in the session settings. A server without a session allows it. A player who joined with only an address, for example through an invitation, does not know the server's choice, and SteamCore then allows invites. The server still decides who may enter.

With your own menu, use these nodes:

```text
Invite pressed
  > Can Invite to Server         Address: the server the player is on
      Return Value False > show Problem
      Return Value True
        > Invite User to Game    Connect String: Make Server Invite (Address)

On Rich Presence Join Requested (Connect)
  > Read Server Invite           Connect Text: Connect
      Return Value True  > Join Server (Address)
      Return Value False > the text is your own, or not valid
```

![Blueprint graph: Friends follow to the server, Invite pressed, part 1 of 2](images/bp-server-invite-1.png)

![Blueprint graph: Friends follow to the server, Invite pressed, part 2 of 2](images/bp-server-invite-2.png)

- With the finished menu, do not join in **On Rich Presence Join Requested**. The menu already does it. To join yourself, call **Set Join Accepted Invites** with off.
- A server with an IP address on the local network cannot be offered through Steam. Friends find it with a LAN search. A server with **SteamCore3SocketsNetDriver** has a Steam address and can be offered from any network.
- An invitation never has a password. A server with a password of its own refuses the friend, and its text is shown. SteamCore's password box is for matches that players host, see [Match Passwords](match-passwords.md). For your server, ask in your own menu, see [Server List](server-list.md), section 5.
- Local matchmaking in the editor cannot join a real server. Test this on Steam with two accounts.

**Join Game in Steam.** With the finished menu or Unreal's own sessions, SteamCore sets the presence value `connect` while the player is connected to the server, and removes it when the player leaves or loses the connection. If your game moves the player to another server without the menu, the first server is no longer offered. If your menu uses **Join Server**, do it yourself: **Set Presence Value** with the key `connect` and the text from **Make Server Invite**, and an empty text when the player leaves.

Your game always wins:

| Your game | What SteamCore does |
|---|---|
| Has not set `connect` | Sets it to the server, if the server allows invites and does not have an IP address on the local network |
| Has set `connect` | Leaves your value alone |
| Sets `connect` to an empty text with **Set Presence Value** | Keeps it empty, until your game sets a value again |
| Uses all 30 presence values | Gives up its own value to make room for yours |

### A party that joins together

In the finished menu, the leader of a [party](parties.md) chooses the server and the others follow. In your own menu, the leader calls **Join as Party** with a server from **Get Servers**.

- The party needs a free place for everyone. No places are reserved, and the server decides. If one player cannot get in, the whole party leaves the server.
- **Join as Party** has no **Travel Options**. If your server needs them, each player must join with **Join Dedicated Server**.
- [Quick Play](quick-play.md) never joins a dedicated server.

### A player who comes back

[Reconnect and Rejoin](reconnect-and-rejoin.md) also works for dedicated servers. The server is asked again, and its Steam ID must be the same as before.

- It does not work when the player knows only an IP address, for example after **Join Server by Address**. It is the same for party members who followed their leader to a server with an IP address. Another server could have that address now.
- The **Travel Options** of the player are not sent again.
- The earlier connection stays on the server until it times out: about 10 to 18 seconds through Steam, and up to about 60 seconds over IP. Until then the server can refuse the player, and the old place is still taken.
- Over IP, the server gives back the player's [choices](player-choices-and-map-vote.md#10-a-player-who-leaves-and-comes-back) only when it checks the players with Steam, see section 9.

## 8. Unreal's own sessions

If your game already uses Unreal's Online Subsystem, the same calls work on a server. This part is for C++, because Unreal's session nodes need a player and a dedicated server has none. Add `OnlineSubsystem` and `OnlineSubsystemUtils` to your `Build.cs`.

### On the server

```cpp
#include "OnlineSubsystemUtils.h"
#include "Interfaces/OnlineSessionInterface.h"
#include "OnlineSessionSettings.h"

void AMyGameSession::RegisterServer()
{
	const IOnlineSessionPtr Sessions = Online::GetSessionInterface(GetWorld());
	if (!Sessions.IsValid() || !IsRunningDedicatedServer())
	{
		return;
	}
	FOnlineSessionSettings Settings;
	Settings.NumPublicConnections = 16;
	Settings.bIsDedicated = true;
	Settings.bShouldAdvertise = true;
	Settings.bAllowJoinInProgress = true;
	Settings.bAllowInvites = true;
	Settings.Set(FName(TEXT("Mode")), FString(TEXT("Duel")), EOnlineDataAdvertisementType::ViaOnlineService);
	Sessions->CreateSession(0, NAME_GameSession, Settings);
}
```

Unreal calls `RegisterServer` on your game session when the map starts. If the server is not logged on yet, SteamCore waits and creates the session as soon as it is. Listen to `OnCreateSessionComplete` for the answer.

- **Turn off Show Server In Browser** when you use sessions. The session shows and hides the server.
- `UpdateSession` sends new values. `StartSession` and `EndSession` change the state. With `bAllowJoinInProgress` off, the server is hidden while the match runs.
- `DestroySession` hides the server and removes the session's values. The Steam game server keeps running, so you can create a new session.
- `bUseLobbiesIfAvailable` does not choose what you get. A player who hosts always gets a lobby, and a dedicated server always gets a server session. With `bIsDedicated` on in a game that a player hosts, `CreateSession` fails and says why.
- A server has one session at a time.
- Use either the session or the nodes in section 5 for the name, tags and visibility. The session sends its own values when it is created and updated.
- Up to 100 settings are sent. A name can be 64 bytes and a value 512. The log names the ones that were left out.
- Unreal registers the players by itself. A player whose Steam ID does not match the connection, or whom Steam refused, is not registered.

### On the local network, without Steam

Start the server with `-SteamCoreLan` and create the session with `bIsLANMatch` on. Everything else in the code above stays the same.

```text
MyGameServer.exe Arena -log -SteamCoreLan -Port=7777
```

The server then uses Unreal's IP net driver and starts no Steam game server. It needs no token and no internet. Without `-SteamCoreLan`, a LAN session is refused while the Steam game server runs, because one server uses either LAN or Steam. Ports, firewall and settings are in [LAN Multiplayer](lan-multiplayer.md).

It does not matter if **Start Game Server Automatically** or **Wait For Game Server** is on. Unreal calls `RegisterServer` once when the map starts, and the server can be found on the local network. **Start Server** and **Start SteamCore Game Server** do not start Steam on such a server. They answer *This server was started with -SteamCoreLan, so it is for the local network and does not use Steam*. If your game starts the Steam server itself, treat that answer as normal on a LAN server. The list shows the map that is open. To show another name, set `SETTING_MAPNAME` in the session settings.

### In the game

```cpp
#include "Interfaces/OnlineSessionInterface.h"
#include "Online/OnlineSessionNames.h"
#include "OnlineSessionSettings.h"
#include "OnlineSubsystemUtils.h"

const IOnlineSessionPtr Sessions = Online::GetSessionInterface(GetWorld());
const TSharedRef<FOnlineSessionSearch> Search = MakeShared<FOnlineSessionSearch>();
Search->MaxSearchResults = 50;
Search->TimeoutInSeconds = 20.0f;
Search->QuerySettings.Set(SEARCH_DEDICATED_ONLY, true, EOnlineComparisonOp::Equals);
Search->QuerySettings.Set(FName(TEXT("Mode")), FString(TEXT("Duel")), EOnlineComparisonOp::Equals);
if (Sessions.IsValid())
{
	Sessions->FindSessions(0, Search);
}
```

`FindSessions` with `SEARCH_DEDICATED_ONLY` always asks Steam's Internet list. A server on your own network is listed there, but it may not answer, because many routers do not send a question to your own public address back into the network. To test on one network, use **Find SteamCore Servers** with **Source** set to **LAN**, or test from another network. `bIsLanQuery` is something else: it finds games without Steam.

`JoinSession` with a result gives the address through `GetResolvedConnectString`, and your game travels there as usual.

- `SEARCH_DEDICATED_ONLY` is what makes it a search for servers. Without it you search lobbies, also when you leave out `SEARCH_LOBBIES`.
- Unreal's Blueprint node **Find Sessions** cannot set it. Use **Find SteamCore Servers** in Blueprint.
- The setting `SC3_PASSWORDPROTECTED` in a result says that the server wants a password.
- `SEARCH_SECURE_SERVERS_ONLY`, `SEARCH_EMPTY_SERVERS_ONLY`, `SEARCH_NONEMPTY_SERVERS_ONLY` and `SEARCH_MINSLOTSAVAILABLE` are sent to Steam. Your own values are checked in the game, after each server has been asked.
- Steam cannot look up one server by its ID.
- When the match starts, each player's game tells Steam who the other players are. They then appear under recent players in Steam. This happens in `StartSession`, and in `RegisterPlayer` for a player who comes later.

### Invite friends to the server

A player who has joined the session can invite friends to the same server. The server decides: turn on `bAllowInvites` in its session settings.

```cpp
#include "Interfaces/OnlineExternalUIInterface.h"
#include "OnlineSubsystemUtils.h"

const IOnlineExternalUIPtr Windows = Online::GetExternalUIInterface(GetWorld());
if (Windows.IsValid())
{
	Windows->ShowInviteUI(0, NAME_GameSession);
}
```

`SendSessionInviteToFriend` invites one friend without a window. When the friend accepts, your game gets Unreal's event `OnSessionUserInviteAccepted` with a result to join:

```cpp
#include "Interfaces/OnlineSessionInterface.h"
#include "OnlineSessionSettings.h"
#include "OnlineSubsystemUtils.h"

void UMyGameInstance::OnInviteAccepted(const bool bSucceeded, const int32 LocalUserNum, FUniqueNetIdPtr UserId, const FOnlineSessionSearchResult& Result)
{
	const IOnlineSessionPtr Sessions = Online::GetSessionInterface(GetWorld());
	if (bSucceeded && Sessions.IsValid())
	{
		Sessions->JoinSession(LocalUserNum, NAME_GameSession, Result);
	}
}
```

- After `JoinSession`, travel to the address from `GetResolvedConnectString`, as after a search. Destroy the player's old session first if there is one.
- The result has only the address of the server. Its number of places, its settings and its ping are not known until the player is there.
- If the game is not running, Steam starts it with `+connect_server` and the address. The event comes when the player is signed in and your game has bound it.
- The address comes from outside your game. SteamCore only accepts a complete Steam or IP address, never a map or an option. A server with a password still checks it.
- The finished menu joins such an invitation too. It joins without an Unreal session. If your game joins with `JoinSession`, call **Set Join Accepted Invites** with off when your first menu opens. Otherwise both try to join.
- A player who came with an invitation does not know if the server allows invites, because the result has only the address. SteamCore then allows them. To stop that, turn off `bAllowInvites` in the result before you call `JoinSession`.
- While the player is in the session and connected to the server, SteamCore sets the presence value `connect`, so that friends see **Join Game** in Steam. Your game's own value always wins, see [section 7](#friends-follow-to-the-server).
- An invitation text that does not start with `+connect_server` is left to your game, in **On Rich Presence Join Requested**. SteamCore never joins `+connect` and an address by itself.
- Friends cannot be invited to a LAN session. Steam cannot reach it.

## 9. Let only real players in

With **SteamCore3SocketsNetDriver**, Steam proves which account each connection belongs to, and SteamCore refuses a player who claims another one. With **Verify Player Tickets** the server also learns if the player owns the game or has a ban. The number of verified players in the server's report only counts checked tickets, so it is 0 when that setting is off, even though Steam has proved who the players are.

With Unreal's **IpNetDriver**, turn on **Verify Players Before Entry on IP**. The server then keeps the login until Steam has verified the player, and your game mode never sees a player who is not verified. The Steam game server must run, so keep **Start Game Server Automatically** on, or start it before players come. A player who comes while the server is still logging on to Steam waits, and is refused if it takes longer than **Player Ticket Timeout**. Before the game server has started, players are refused at once.

Both settings are described in [Steam Authentication](authentication.md).

To kick or ban players, keep places free for your friends, or decide yourself who may join, use **SteamCore Player Access**. See [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md#8-decide-who-may-join).

To let your moderators remove a player from a list in the game, use **Set Kick Rule**. See [Match Players and Chat](match-players-and-chat.md#6-remove-a-player).

**Statistics and achievements.** A server can write them for the players with the nodes in **SteamCore > GameServerStats**: **Request User Stats** first, then for example **Set User Stat Int 32**, and **Store User Stats** last. On the Steamworks website, each one must be set to be written by game servers. A player can then not change it from the game.

## 10. Stop, restart and update

| What happens | What SteamCore does |
|---|---|
| **Stop Server**, or the server program ends | Takes the server out of the list, closes the players' connections through Steam, ends their ticket checks and logs off, in that order |
| Players on the server | With Steam's network their connections are closed. With Unreal's IP driver they stay until the map or the program ends, but players who were verified before entry are removed, because Steam no longer follows them |
| **Start Server** again in the same process | Works with the same ports, version, network address and VAC setting. Restart the program to change those |
| The internet connection is lost | The state becomes **Reconnecting**. Steam connects again by itself, and players come back when they can |
| Steam has a newer version | **On Restart Requested** runs. With **Exit When Steam Asks For Restart** the program ends when it has been empty for one minute. Players who are on their way back after a map change have time to return. Update it with SteamCMD and start it again |

Tell your players before you stop a server, and wait until they have left if you can. End the program with Ctrl+C or `quit`, not by killing it. Do not start the server with `-unattended` if you use Ctrl+C: Unreal then ends the program at once, without closing the game. A server that is killed can stay in the list for a while.

## 11. Set up in Steamworks

- Your own App ID. The server uses the same App ID as the game.
- An app of the type **Tool** if players should be able to download the server.
- The version number of the server, if you want Steam to ask old servers to restart.
- VAC, if you use it.
- Statistics that game servers may write.

## 12. Problems

In a Development build, the log category `LogSteamCore` says what happened and what to do. A Shipping build writes no log from the start, see section 3. `LogSteamCore3Sockets` is about the connections through Steam. In C++, `GetReport().ToString()` gives a short report of the server without tokens, names or addresses.

| Message or symptom | What to do |
|---|---|
| This process is not a dedicated server | Start a Server build, or start with `-server` |
| Steam is blocked: SteamCore runs without Steam in this process | Start the server without `-SteamCoreNoSteam` |
| … local matchmaking in PIE runs without Steam … | The editor plays with local players. Test the server with real Steam |
| The Steam game server was not started before the map | Turn on **Start Game Server Automatically** or **Wait For Game Server** |
| The server has no steamclient.so | A server on Linux needs Valve's file. Choose **Get Steam Server Files** in Project Setup and package the server again, see section 2. You can also put Valve's 64-bit `steamclient.so` beside the server's executable file |
| Steam did not start the server | Check that the ports are free, that the App ID is set and that no other plugin starts Steam |
| The server has no App ID | Read the rest of the text. It names the file `steam_appid.txt`, and says if it is missing, empty or has wrong content. See section 3 |
| Steam started the game server without an App ID | Set **Steam App ID** in Project Settings, or add `steam_appid.txt` as in section 3 |
| This server was started with -SteamCoreLan | Normal on a LAN server. Start it without `-SteamCoreLan` to use Steam |
| Steam refused the token of the server | Create a new token for this App ID |
| Another server uses the same token | Give every server its own token |
| The token file cannot be used, because ... | The rest of the text says why: wrong path, inside the game's folder, empty or not readable |
| The version is not four numbers with dots | Write for example `1.0.0.0` |
| The game port and the query port are both ... | Use two different ports |
| The map listens on port ..., but Steam was told ... | Another program uses the port. Give the server a free one with `-Port=` |
| VAC is not active on the server | Turn on VAC on the Steamworks website and start the server again |
| The server is in the list but does not answer | Open the query port in the firewall |
| The server is not in the list | Look at **Get Server State**. Check **Show Server In Browser**, the App ID, and the player's filters |
| The server takes players through Steam, but this game's network driver does not | Use the same net driver in the game and on the server |
| Players are refused although the server is up | With Steam's network the server needs a certificate from Steam. SteamCore asks again every ten seconds and writes the reason to the log |

## 13. Limits

- One process can be one Steam game server.
- Only IPv4 for **-MULTIHOME** and for the public address that Steam knows.
- Steam's server list shows at most 255 players for a server.
- A server that logs on anonymously can get a new Steam ID when it connects again. Players who search again find it, but an old address does not work.
- The server cannot start again in the same process after all of Steam has been shut down.
- Not tested yet: Steam's Internet list between two different networks, a player on another computer joining a server logged on with a token, VAC, Steam's request for a restart, a Fake IP, and Shipping builds.
- **Mac is not verified yet.** The plugin has the files for it, but no server has been packaged and run there. On Linux, the server has only been tested in a Development build on one computer.

## 14. Leave the feature out

Keep **Start Game Server Automatically** and **Wait For Game Server** off and do not use the nodes. Then a dedicated server never contacts Steam, and games that players host work exactly as before.
