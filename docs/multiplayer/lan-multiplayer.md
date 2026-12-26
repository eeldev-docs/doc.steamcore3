---
sidebar_label: LAN multiplayer
sidebar_position: 5
format: md
---

# LAN Multiplayer

Let players on the same local network find each other and play together without Steam. Nobody needs a Steam account, an internet connection or a running Steam client. Everything works in Blueprint and in C++.

| You want | Use | Section |
|---|---|---|
| A finished menu | **SteamCore Multiplayer Menu** with **Show Network Choice** and **Show LAN Games** | 2 |
| Your own menu with our way to host and join | The **SteamCore Multiplayer** subsystem | 3 |
| Unreal's own session nodes | **Create Session**, **Find Sessions** and **Join Session** with **Use LAN** on | 4 |
| C++ | `IOnlineSession` with `bIsLANMatch` and `bIsLanQuery` | 5 |
| A dedicated server on the local network | `-SteamCoreLan` | 6 |

This version is built in Unreal Engine 5.9. It has automatic tests with a made-up network, and it has been run as separate processes on one computer, with a player who hosts and with the editor started as a dedicated server. Matches where a player hosts, open and with a password, have also been run between two real computers on one network. **A dedicated server has not been run between two computers yet**, so test it well before you release.

You need the **SteamCore 3** plugin with **DefaultPlatformService** set to `SteamCore3`. [SteamCore 3 Project Setup](../getting-started/project-setup.md) sets it up.

## 1. Good to know first

### Steam or LAN

| | Steam | LAN |
|---|---|---|
| Players are | Anywhere | On the same local network |
| Needs Steam | Yes | No |
| Found through | Lobbies, or Steam's list of servers | A question on the local network |
| Travels through | The net driver of your project, usually Steam's network | Unreal's IP net driver, always |
| Who a player is | Proved by Steam | A made-up ID that **nobody has checked** |
| Invitations, presence, friends, voice, lobby page | Yes | No |

A game instance is in a Steam session or in a LAN session, never in both. SteamCore never moves a player from one to the other by itself. If one does not work, you get the reason and decide what to do.

### LAN is not a protection

A LAN player has an ID like `LAN-` followed by 32 characters. It is random and new each time the game starts. It can never be mistaken for a Steam ID, and a Steam session never accepts it.

But it proves nothing. Everybody on the network can join, and the traffic can be read by others on the network. Do not use the ID for bans, purchases or saved progress.

A host who wants to choose who comes in can use a password. It works on LAN without Steam, and it is never sent over the network. The game itself is still not encrypted. See [Match Passwords](match-passwords.md).

### What works where

| Where | What works |
|---|---|
| Play In Editor, with **Enable Local Matchmaking in PIE** on or off | Hosting, searching and joining between the windows |
| Several games on one computer | Everything. Each host takes its own ports |
| Two computers | Everything, when the firewall lets the game through. See section 7 |

## 2. The finished menu

1. Add **SteamCore Multiplayer Menu** as in [SteamCore Multiplayer UI](multiplayer-menu.md).
2. Under **Host Game**, turn on **Show Network Choice**.
3. Under **Server Browser**, turn on **Show LAN Games**.

The player now chooses **Online** or **Local network** before hosting, and gets the button **Local Network** above the list of games.

Both are off from the start, so a menu that you made before this version looks and works as it did.

| Option | Where | What it does |
|---|---|---|
| **Show Network Choice** | Menu and **SteamCore Host Game** | Shows the choice **Online** or **Local network** |
| **Host on LAN** | The same | The first value of the choice. When the choice is hidden, every game is hosted this way |
| **Show LAN Games** | Browser options | Adds **Local Network** to the kinds in the list |
| **Mode** = **LAN Games** | Browser options | The list shows LAN games only |

For a game without Steam, turn on **Host on LAN** and set **Mode** to **LAN Games**. The player then sees no choice at all.

- A LAN game starts at once. **Start Mode** = **Lobby Before Match** needs a Steam lobby, so **SteamCore Host Game** uses a direct start for LAN and keeps the chosen game mode.
- **Set Network Choice** changes both values in Blueprint.

## 3. Your own menu

Right-click in a graph and choose **Get SteamCoreMultiplayerSubsystem**.

```text
Host button
  > Host Game                  Options: Make SteamCoreHostOptions
      Map            your map
      Max Players    4
      Server Name    Friday LAN
      Lan            True

Search button
  > Find LAN Games             Max Results 50, Host Address empty
On Search Finished (Succeeded)
  > Get Servers                show them

Join button
  > Join Server                Server: the one the player chose
Leave button
  > Leave Game
On Error (Error, Message)
  > show Message
```

These are the same nodes and events as for Steam. Only **LAN** and **Find LAN Games** are new.

| Node | Use it for |
|---|---|
| **Find LAN Games** | The search. Write an IP address in **Host Address** to ask one computer, for a network where the search does not reach everybody |
| **Is LAN Game** | If the current game is a LAN game |
| **Check LAN Service** | If LAN can be used, and the reason if it cannot. Use it to turn a button off |
| **Kind** in a server | **LAN Game** for a game on the local network |

| Error | Message to the player | Usual reason |
|---|---|---|
| **LAN Unavailable** | Games on the local network are turned off. | **Enable LAN** is off, see section 8 |
| **Lobby Needs Steam** | A lobby needs Steam. Host a game without a lobby on the local network. | **LAN** together with **Lobby Before Match** |

### The player's name

**Set LAN Player Name** gives the player a name for LAN games, for example from your own options menu. It can have 32 characters. Without it, SteamCore uses the Steam name when Steam runs, and otherwise a made-up name.

## 4. Unreal's session nodes

**Create Session**, **Find Sessions** and **Join Session** work with **Use LAN** on. They need a player with an ID, and without Steam there is none. Call **Use LAN Identity** first:

```text
Event BeginPlay (the player controller of your menu map)
  > Use LAN Identity           Use: True

Host button
  > Create Session             Public Connections 4, Use LAN True
      On Success > Open Level (by Name)      Options: listen

Search button
  > Find Sessions              Max Results 20, Use LAN True
      On Success > For Each Loop (Results)

Join button
  > Join Session               Search Result: the one the player chose
```

- **LAN Identity At Start** in the project settings does the same for the whole game, when Steam does not run.
- While Steam runs, **Use LAN Identity** makes `GetUniquePlayerId` give the LAN ID until you call it with **Use** off. Turn it off before you use Steam sessions again.
- The nodes in section 3 do not need it.

## 5. C++

Add `OnlineSubsystem` and `OnlineSubsystemUtils` to your `Build.cs`, and `OnlineSubsystemSteamCore3` if you want the helpers in `SteamCoreLan.h`.

```cpp
#include "GameFramework/PlayerController.h"
#include "Interfaces/OnlineSessionInterface.h"
#include "Kismet/GameplayStatics.h"
#include "OnlineSessionSettings.h"
#include "OnlineSubsystemUtils.h"

void UMyGameInstance::Host()
{
	const IOnlineSessionPtr Sessions = Online::GetSessionInterface(GetWorld());
	Sessions->ClearOnCreateSessionCompleteDelegates(this);
	Sessions->AddOnCreateSessionCompleteDelegate_Handle(FOnCreateSessionCompleteDelegate::CreateUObject(this, &UMyGameInstance::OnCreateSessionComplete));
	FOnlineSessionSettings Settings;
	Settings.NumPublicConnections = 4;
	Settings.bIsLANMatch = true;
	Settings.bShouldAdvertise = true;
	Settings.bAllowJoinInProgress = true;
	Settings.Set(FName(TEXT("Mode")), FString(TEXT("Duel")), EOnlineDataAdvertisementType::ViaOnlineService);
	Sessions->CreateSession(0, NAME_GameSession, Settings);
}

void UMyGameInstance::OnCreateSessionComplete(FName SessionName, bool bSucceeded)
{
	if (bSucceeded)
	{
		UGameplayStatics::OpenLevel(this, TEXT("Arena"), true, TEXT("listen"));
	}
}

void UMyGameInstance::Find()
{
	Search = MakeShared<FOnlineSessionSearch>();
	Search->bIsLanQuery = true;
	Search->MaxSearchResults = 50;
	Search->QuerySettings.Set(FName(TEXT("Mode")), FString(TEXT("Duel")), EOnlineComparisonOp::Equals);
	Online::GetSessionInterface(GetWorld())->FindSessions(0, Search.ToSharedRef());
}

void UMyGameInstance::Join(const FOnlineSessionSearchResult& Result)
{
	const IOnlineSessionPtr Sessions = Online::GetSessionInterface(GetWorld());
	Sessions->ClearOnJoinSessionCompleteDelegates(this);
	Sessions->AddOnJoinSessionCompleteDelegate_Handle(FOnJoinSessionCompleteDelegate::CreateUObject(this, &UMyGameInstance::OnJoinSessionComplete));
	Sessions->JoinSession(0, NAME_GameSession, Result);
}

void UMyGameInstance::OnJoinSessionComplete(FName SessionName, EOnJoinSessionCompleteResult::Type Result)
{
	FString Address;
	const IOnlineSessionPtr Sessions = Online::GetSessionInterface(GetWorld());
	if (Result == EOnJoinSessionCompleteResult::Success && Sessions->GetResolvedConnectString(SessionName, Address))
	{
		GetFirstLocalPlayerController()->ClientTravel(Address, TRAVEL_Absolute);
	}
}
```

`Search` is a `TSharedPtr<FOnlineSessionSearch>` in your class. When `OnFindSessionsComplete` comes, `Search->SearchResults` has the games. Without Steam, call `USteamCoreLanLibrary::UseLanIdentity(this, true)` first, as in section 4.

**Create the session before the map opens.** SteamCore then opens the map with the IP net driver. A map that already listens through Steam cannot be used, and `CreateSession` says so.

### Session settings

| Setting | On LAN |
|---|---|
| `bIsLANMatch` | Makes it a LAN session. It cannot be changed afterwards |
| `bShouldAdvertise` | Off: searches do not show it. A player who already has a result can still join |
| `bAllowJoinInProgress` | Off: nobody finds or joins it between `StartSession` and `EndSession` |
| `NumPublicConnections`, `NumPrivateConnections` | Added together. There are no invitations on LAN, so a private place is an ordinary place |
| `bIsDedicated` | Follows the program. A game that says it is a server is refused |
| `bUsesPresence`, `bAllowInvites`, `bAllowJoinViaPresence`, `bUseLobbiesIfAvailable`, `bAntiCheatProtected` | Turned off, because they need Steam |
| Your own settings | Sent when they are advertised, with their type |

### Search filters

| Comparison | Works with |
|---|---|
| `Equals`, `NotEquals`, `In`, `NotIn` | Every type |
| `GreaterThan`, `GreaterThanEquals`, `LessThan`, `LessThanEquals` | Numbers. Text is compared in alphabetical order |
| `Near` | Numbers. It sorts the results and hides nothing |

- `SEARCH_DEDICATED_ONLY`, `SEARCH_EMPTY_SERVERS_ONLY`, `SEARCH_NONEMPTY_SERVERS_ONLY`, `SEARCH_MINSLOTSAVAILABLE`, `SEARCH_USER` and `SEARCH_EXCLUDE_UNIQUEIDS` work.
- `SEARCH_SECURE_SERVERS_ONLY` is refused, because a LAN session has no Valve Anti-Cheat.
- `SEARCH_STEAMCORE_LAN_ADDRESS` (`SC3_LANADDRESS`) asks one address instead of the whole network.
- `TimeoutInSeconds` is not used on LAN. **Search Time** in the project settings decides.

### Matchmaking and ping

- `StartMatchmaking` works for LAN and for Steam: it searches, joins the first session with a free place, and hosts one if there is none. `GetNamedSession(...)->bHosting` tells which it became. The search and the settings must both be LAN or both be Steam.
- `PingSearchResults` asks one LAN host again. Steam cannot do it for a lobby, and the call then fails with a reason.

## 6. A dedicated server on the local network

```text
MyGameServer.exe Arena -log -SteamCoreLan -Port=7777
```

With `-SteamCoreLan` the server listens with the IP net driver and does not start a Steam game server, also when **Start Game Server Automatically** is on. One server process uses either LAN or Steam.

Create the session in `RegisterServer` as in [Dedicated Servers](dedicated-servers.md), section 8, with `bIsLANMatch` on. No player is needed. Players find the server with an ordinary LAN search.

## 7. Two computers

Both computers need the same version of the game. Then check this:

| Check | Why |
|---|---|
| Both are on the same network | A search does not go through a router. A guest network and a wired network are often separate |
| The network lets devices see each other | Some Wi-Fi networks have **client isolation**. Turn it off, or use a cable |
| The host's firewall lets the game in | See the table below |
| The network is **Private** in Windows | Windows blocks more on a **Public** network |

| Port on the host | From the start | Used for |
|---|---|---|
| Game port, UDP | 7777 | The game. If it is busy, Unreal takes the next one |
| Search ports, UDP | 14020 to 14027 | Questions from players who search |

Windows asks about the firewall the first time a game listens. The player has to answer **Allow**. Your installer can add the rule instead. A player who only joins does not have to open anything.

If the search finds nothing but the network works, try the host's IP address in **Host Address**. **Get LAN Addresses** gives the addresses of the computer, so that the host can read it aloud.

### A VPN

SteamCore talks only to local addresses: `10.x.x.x`, `172.16.x.x` to `172.31.x.x`, `192.168.x.x` and `169.254.x.x`. Some VPN programs use others. Add their network under **Allowed Networks**, for example `25.0.0.0/8`.

## 8. Settings

**Project Settings > Plugins > SteamCore 3 > LAN**

| Setting | What it does |
|---|---|
| **Enable LAN** | On from the start. When it is off, LAN is refused with a clear message and Steam is not affected |
| **Search Port** | The first search port, 14020 from the start. Change it if another game uses it |
| **Number Of Search Ports** | How many hosts one computer can have, 8 from the start |
| **Search Time** | How long a search waits for answers, 2 seconds from the start |
| **LAN Identity At Start** | Signs the player in with a LAN ID when the game starts without Steam. Off from the start |
| **Game Name** | Only games with the same name and App ID find each other. Empty uses the project's name |
| **Allowed Networks** | See section 7 |

Games find each other only when the App ID, the game name and the build are the same. Two versions of your game never see each other. Unreal decides the build ID. You can set your own with `bUseBuildIdOverride` and `BuildIdOverride` under `[OnlineSubsystem]` in `DefaultEngine.ini`.

## 9. The net driver

A LAN session chooses its own net driver when its map opens. Your `GameNetDriver` is never changed, so a Steam game started in another window, or later in the same window, uses Steam as before. The LAN driver is in Unreal's list only while the game opens, so it is never saved in your `Engine.ini` or in a player's saved settings.

- Map changes with **Open Level** and `ServerTravel` keep the choice, also seamless travel.
- If your `GameNetDriver` is an IP driver, or has one as `DriverClassNameFallback`, that class is used. Otherwise Unreal's `IpNetDriver` is.
- To use your own IP driver, add a definition with the name `SteamCoreLanNetDriver`. A Steam driver there is refused.
- Do not call `UWorld::Listen` yourself. It goes around the choice.

SteamCore looks at the driver that is **really** in use when the map is open. If it is not an IP driver, the game says so and is not shown in searches.

**Tools > SteamCore 3 > Diagnostics** shows it under **Local network**, see [Steam Diagnostics](../getting-started/diagnostics.md): the net driver in use, the ports, the players, the questions and answers, and why packets were refused. **Get LAN Report** gives the same values in your game.

## 10. Back to Steam

The player leaves the LAN game with **Leave Game** or `DestroySession`. After that:

1. The player has the Steam ID again. If you called **Use LAN Identity**, call it with **Use** off.
2. The next map opens with the net driver of your project.
3. Host with **LAN** off, or search with **Find Games**.

There is nothing to restart. A LAN session must be closed before a Steam session is created, and the other way around. Otherwise the call is refused with the reason.

## 11. Security

- SteamCore's own packets have a fixed form with a version, a game and a random number for each search. A packet that is too long, wrong or not asked for is dropped and counted.
- The address of a host is always the one that the answer came from. An address inside a packet is never used.
- A host answers a limited number of questions per second.
- Text from the network is only shown, never run as a command. Do not show it as rich text.
- A LAN map lets in only players with a LAN ID from a local address. A Steam map never does.
- The answer to a search says that a game has a password, and nothing more about it.
- **Verify Players Before Entry on IP** and **Verify Player Tickets** are about Steam players and do not apply to LAN games. A LAN game works without Steam, so nobody proves who a player is. **Get Player Check** then says **Lan Without Steam**. See [Steam Authentication](authentication.md).

## 12. Differences from SteamCore PRO

| SteamCore PRO | SteamCore 3 |
|---|---|
| LAN hosts without Steam share one fixed Steam ID | Every host and player has an own LAN ID |
| Uses Unreal's `FLANSession` with one port | An own protocol with several ports, so several hosts can run on one computer |
| The net driver of the project is used | The LAN session chooses an IP driver for itself |
| `StartMatchmaking`, `CancelMatchmaking` and `PingSearchResults` are not supported | They work, see section 5 |

Games made with SteamCore PRO and SteamCore 3 do not find each other on LAN.

## 13. When something does not work

Search for `LogOnlineSession` and `LogSteamCoreMultiplayer` in the log, and open Diagnostics.

| Problem | Do this |
|---|---|
| No games are found | Go through section 7. Then try **Host Address** |
| Found on the same computer but not on another | The host's firewall, or the network is **Public** in Windows |
| Found, but the player cannot connect | The game port is closed in the host's firewall |
| LAN is turned off | Turn on **Enable LAN** |
| The current map already listens through another driver | Create the session before you open the map with `listen` |
| Every search port is busy | Raise **Number Of Search Ports**, or change **Search Port** |
| A player is refused because the address is not local | Add the network under **Allowed Networks** |
| The game is full, although a player just left | Unreal takes some seconds to notice a player who disappeared without leaving |

## 14. Limits

- IPv4 only.
- **Unreal Engine 5.5 and older** cannot choose a net driver for one session. LAN works there only when `GameNetDriver` is an IP driver. If it is not, LAN is refused with this reason.
- With Iris, your `IpNetDriver` settings are used for LAN too. An `ini` section for a driver definition with another name is not.
- A search shows at most 256 games, and a game sends about 8 kilobytes of settings. The log says if something was left out.
- No voice through Steam, no invitations and no lobby page.

## 15. Leave it out

Nothing is opened on the network until you host or search on LAN. To be sure, turn off **Enable LAN**.
