---
sidebar_label: Server list
sidebar_position: 7
format: md
---

# Server List

Find dedicated servers on Steam, show them in your game and join them. Players can filter, refresh, cancel, and look at who plays on a server before they join. Everything works in Blueprint and in C++.

| You want | Use | Section |
|---|---|---|
| A finished server list | **SteamCore Server Browser** with **Mode** set to **Dedicated Servers** | 2 |
| Lobbies and dedicated servers in the same list | The same component with **Lobbies and Dedicated Servers** | 2 |
| Games on the local network, without Steam | **Show LAN Games**, or **Mode** set to **LAN Games** | 2 |
| Our list with your own rows | **Server Entry Widget Class** on the browser | 4 |
| A game with a password | Nothing for games that players host. Your own check for dedicated servers | 5 |
| Your own check before a player joins | Turn off **Join Automatically** | 5 |
| The whole party on the same server | Nothing extra in the browser. **Join as Party** in your own menu | 2, 6 |
| A server list that is completely yours, with our way to join | The **SteamCore Multiplayer** subsystem | 6 |
| Only the servers, without our menus | **Find SteamCore Servers** or the **SteamCore Server List** subsystem | 7 |

This version is built in Unreal Engine 5.9. The list has been tested on real Steam with a real dedicated server and two accounts on two computers on one network, with **Source** set to **LAN**: searching, filters, details, joining, and going from one server to another. **Steam's Internet list between two different networks has not been tested yet.**

You need the **SteamCore 3** plugin and your Steam App ID. [SteamCore 3 Project Setup](../getting-started/project-setup.md) shows how to set them up. How to run a server that players can find is described in [Dedicated Servers](dedicated-servers.md).

## 1. Good to know first

### Lobby or dedicated server

| | Lobby | Dedicated server |
|---|---|---|
| Who runs the game | One of the players | A separate program without a player |
| Shown in | **SteamCore Server Browser** as **Lobbies** | **SteamCore Server Browser** as **Dedicated Servers** |
| Ping before joining | An estimate, when Steam has measured | Yes |
| Player list before joining | No | Yes |
| When the host leaves | The game ends | Does not apply |

**A row in the list is not a reservation.** The last free place can be taken while the player is on the way. The host or the server always decides.

[Quick Play](quick-play.md) looks for games that players host. It never joins a dedicated server.

The browser shows lobbies until you change **Mode**. A menu that you made before this version works as it did.

### Where you can test

| Where | What works |
|---|---|
| The Designer in UMG | Made-up servers marked **Preview**. Steam is never contacted |
| Play In Editor with **Enable Local Matchmaking in PIE** on | Games that players host, with **Direct Join**. There are no Steam lobbies. The page for dedicated servers says that it needs real Steam, and nothing is sent to Steam |
| Play In Editor with it off, and Steam running | Search, filters, ping, players and rules, with your own Steam account |
| The packaged game | Everything, also joining. Always test here before release |

You find the setting under **Project Settings > Plugins > SteamCore 3**. Turn it on again when you test matches with several players in the editor.

### What the server has to do

- It runs with the same App ID as the game, and its query port can be reached through the firewall.
- It says how players connect to it, with two rules. SteamCore's own game server publishes them for you.

| Rule | Value |
|---|---|
| `SteamCoreTransport` | `SteamSockets` when players connect through Steam, `IP` when they connect to its IP address |
| `SteamCorePort` | The port for players. It is needed when they connect through Steam. On IP it is used instead of the game port in Steam's list, because Unreal takes another port when the first one is busy |

The game and the server must use the same way to connect. SteamCore never changes from Steam to IP by itself. It says what is wrong instead.

## 2. A finished server list

1. Create a Widget Blueprint and drag **SteamCore Server Browser** from the Palette, category **SteamCore 3**.
2. Set **Mode** to **Dedicated Servers**, or to **Lobbies and Dedicated Servers**.
3. Add your widget to the viewport.

The list searches as soon as it is shown. A double click, or **Join**, connects the player.

The same options are in **Browser** on **SteamCore Multiplayer Menu**, so you can use the finished menu as well.

| Option | What it does |
|---|---|
| Mode | **Lobbies**, **Dedicated Servers**, both, or **LAN Games**. With more than one kind, the player gets a button for each above the list |
| Show LAN Games | Adds the button **Local Network** for games without Steam. Off from the start |
| Start with | Which kind is shown first |
| Dedicated Search | Where to search, which servers, how many and for how long. See section 8 |
| Hide Empty Servers | The checkbox **Hide empty servers** is on from the start |
| Hide Password Servers | The checkbox **Hide servers with a password** is on from the start. It works for every kind of game |
| Hide Full Sessions | The checkbox **Hide full servers** is on from the start |
| Show Server Details | The player can open a page with players and rules. On from the start |
| Auto Search | Searches when the list is shown and when the player changes between the two kinds |
| Join Automatically | Turn it off to handle Join yourself, see section 5 |
| Play with Party | On from the start, on **SteamCore Server Browser**. When the player leads a [party](parties.md), **Join** takes the whole party along. The other members cannot join a game alone. Without a party it changes nothing |
| Columns, Sort by, Sort Ascending | How the list looks. The player can sort by any column |
| Server Entry Widget Class | Your own row, see section 4 |

**Local Network** shows games that players host with **LAN** on, and servers started with `-SteamCoreLan`. It has nothing to do with **Source** = **LAN** in **Dedicated Search**, which asks Steam about Steam servers on the local network. See [LAN Multiplayer](lan-multiplayer.md).

**Max Results** is for lobbies and LAN games. Dedicated servers have their own **Max Results** inside **Dedicated Search**.

**Maps** gives maps a readable name. A map that is not in the list is shown with the name that the server sends.

## 3. What the player sees

| Shown | Meaning |
|---|---|
| `-` instead of a number | Not known. Zero is shown as 0, so an empty server and a silent server never look the same |
| **Full** | There is no free place. **Join** is off |
| **Password** and a lock | The game or the server needs a password, see section 5 |
| **No answer** | The server is in Steam's list but did not answer. The player can still try to join |

- The number of players is people. Bots are not counted, and a server with only bots is empty and never full.
- **Refresh** asks again. **Cancel** stops a search and keeps the servers that were already found.
- When the player searches again, late answers from the search before are dropped. They never end up in the new list.
- **Details** shows the address, map, players, bots, ping, password, Valve Anti-Cheat, how players connect, tags, the players on the server with score and time, friends who play there, and the rules of the server.
- When a join fails, the player reads why, and the list stays.

### Keyboard and gamepad

| Input | Does |
|---|---|
| Arrows, D-pad or left stick up and down | Moves in the list and selects |
| Right, in the list | Goes to **Details**, or to **Join** when details are turned off |
| Left, in the list | Goes to the two buttons for lobbies and dedicated servers |
| Right, on **Hide servers with a password** | Goes to **Hide full servers** |
| Enter, Space or the accept button | Joins the selected server |
| Escape or the back button, in the details | Goes back to the list |
| Tab | Goes through every control |

Call **Focus First Control** on the component after you have added your widget, if players use a gamepad or a keyboard.

## 4. Your own server row

A row that you made for lobbies also works for dedicated servers. [SteamCore Multiplayer UI](multiplayer-menu.md) describes how to make one. These functions help you with dedicated servers:

| Node | Gives |
|---|---|
| **Get Server Host Text** | The host's name for a lobby, the address for a dedicated server |
| **Get Server Players Text**, **Get Server Ping Text** | The number, or `-` when it is not known |
| **Get Server Status Text** | **No answer**, **Full**, **Password** or nothing |
| **Server Needs Password** | If the game or the server needs a password |
| **Server Uses Match Password**, **Get Server Password Status** | If SteamCore asks for the password, see section 5 |
| **Kind** in the server | **Lobby**, **Dedicated Server** or **LAN Game** |
| **Dedicated Server** in the server | Everything that Steam said about it: tags, version, bots and so on |

If you show numbers yourself, check for `-1`. It means that the number is not known.

## 5. Passwords and your own checks

There are two kinds of passwords. The list shows both with a lock and the word **Password**.

| The game is | Who checks the password | What the player sees |
|---|---|---|
| Hosted by a player, in a lobby or on LAN | SteamCore, in the host's game, before the player enters | **Join** asks for the password. See [Match Passwords](match-passwords.md) |
| A dedicated server | Your game, in your own way | Only the lock. SteamCore does not ask, because it does not know how your server checks it |

**Server Needs Password** is true for both. **Server Uses Match Password** is true only for the first kind.

For a dedicated server with a password of your own, or any other check before a player joins, turn off **Join Automatically**:

```text
On Join Requested (Server)
  > Server Needs Password (Server) and not Server Uses Match Password (Server)
      False > Join Server             Target: Get SteamCoreMultiplayerSubsystem
      True  > your own way to join your server
```

![Blueprint graph: Passwords and your own checks, On Join Requested (Server)](images/bp-servers-password.png)

**Never put a password in Travel Options.** They become a part of the address, and Unreal writes the address to the log on both computers. [Dedicated Servers](dedicated-servers.md#a-password-on-the-server) describes what a server with its own check needs.

## 6. Your own menu with our way to join

The browser uses the subsystem **SteamCore Multiplayer**, and so can you. Right-click in a graph and choose **Get SteamCoreMultiplayerSubsystem**.

```text
Search button
  > Find Dedicated Servers     Search: Make SteamCoreServerListSearch
On Servers Updated
  > Get Servers                show the servers found so far
On Search Finished (Succeeded)
  > Get Servers                show the final list

Join button
  > Join Server                Server: the one the player chose
On Error (Error, Message)
  > show Message
```

![Blueprint graph: Your own menu with our way to join, Search button, part 1 of 2](images/bp-servers-menu-1.png)

![Blueprint graph: Your own menu with our way to join, Search button, part 2 of 2](images/bp-servers-menu-2.png)

- **On Servers Updated** runs while the search goes on, at most once per frame. It never runs for lobbies.
- **Join Server** asks the server how to connect, checks the answer and opens the connection. **Cancel** stops it at any time.
- **Join Dedicated Server** does the same with your own travel options.
- **Join as Party** does it for the whole party. The target is **Get SteamCorePartySubsystem**, and only the leader can call it. It has no travel options, and **On Party Error** has the reason when it returns false. See [Parties](parties.md).
- [Reconnect and Rejoin](reconnect-and-rejoin.md) does not send the travel options from **Join Dedicated Server** again.
- **Make Dedicated Server Info** turns a server from section 7 into one that **Join Server** accepts. You can use it for a server that you did not find in a search, for example one with a fixed address.
- **Get Server Kind** says if the servers are lobbies or dedicated servers.

There is one list for the whole game. A search for lobbies stops a search for dedicated servers, and the other way around. **Find LAN Games** fills the same list with games on the local network.

| Error | Message to the player | Usual reason |
|---|---|---|
| **Dedicated Servers Need Steam** | Dedicated servers need real Steam. Local matchmaking cannot show them. | **Enable Local Matchmaking in PIE** is on |
| **Server Not Answering** | The server does not answer. Try again, or choose another server. | The server stopped, or its query port is closed |
| **Server Not Joinable** | The reason, for example that the game and the server connect in different ways | See section 12 |

## 7. Only the servers

Nothing here needs our widgets.

### The first search, with one node

```text
Event BeginPlay
  > Find SteamCore Servers
      Search       Make SteamCoreServerListSearch
      On Success (Info, Servers)
        > For Each Loop (Servers)
            > Print String (Server.Server Name)
      On Failure (Info, Servers)
        > Print String (Info.Message)
```

![Blueprint graph: The first search, with one node, Event BeginPlay](images/bp-servers-first.png)

Finding no servers is a success with an empty list. It is not a failure.

### Join a server that you found

```text
Join pressed
  > Get SteamCore Server Address
      Server       one of the Servers
      On Success (Info, Address)
        > Join Server              the one in SteamCore Server Join
            Address          Address
            Travel Options   empty, or for example ?Name=Anna
              Return Value False > show Problem
      On Failure (Info, Address)
        > show Address.Message
```

![Blueprint graph: Join a server that you found, Join pressed](images/bp-servers-join.png)

**Get SteamCore Server Address** asks the server for its rules and builds the address:

| Status | Meaning |
|---|---|
| **Ready** | The address can be used |
| **No Answer** | The server did not answer |
| **Not Published** | The game connects through Steam, but the server does not say how to connect |
| **Wrong Driver** | The game and the server connect in different ways |
| **Invalid** | The rules of the server are wrong, or the server has no Steam ID |
| **Unavailable** | The game could not ask, for example because Steam closed |

**Can Join Server** gives the same answer as **Join Server** without joining. **Join Server by Address** joins an address that you already know.

### A list that lives longer

The node above gives you one answer. The **SteamCore Server List** subsystem keeps a list that fills up while the servers answer. Choose **Get SteamCoreServerListSubsystem**.

| Node | Does |
|---|---|
| **Start Search** | Empties the list and starts a new search. A search that is running is cancelled first |
| **Refresh Servers** | Asks the servers in the list again and keeps the list. If the list is empty, or the last search ended with **Limit Reached**, **Timed Out** or **Cancel Search**, a new search starts instead. The list is then emptied and the search gets a new number |
| **Refresh Server** | Asks one server again. **Server Id** says which one |
| **Cancel Search** | Stops the search. Servers that were found stay in the list |
| **Clear Servers** | Stops the search and empties the list |
| **Get Servers**, **Get Server** | The whole list, or one server by its **Server Id** |
| **Get Server List Status** | State, result, progress and how many servers were asked, answered, silent and left out |
| **Is Server List Available** | If a search can be started now, and the reason if it cannot |

| Event | When |
|---|---|
| **On Search Started** | A search or a refresh starts |
| **On Server Updated** | One server is new or has new values |
| **On Servers Changed** | The list changed. At most once per frame. Update your widget here |
| **On Search Progress** | Numbers for a progress bar. **Progress** is -1 until Steam has given any servers |
| **On Search Finished** | Runs once for each search, also when it was cancelled or could not start |

Every search has a **Search Number**. It is in the events and in each server, so you can always see which search a server belongs to.

If you start a new search from **On Search Finished**, check **Result** first. Starting one when the result is **Cancelled** makes a cancel button that does not work.

### Stop waiting

**Find SteamCore Servers**, **Get SteamCore Server Details** and **Get SteamCore Server Address** have the output **Async Action**. Promote it to a variable and call **Cancel** on it when the player closes your widget. The node then ends through **On Failure** with **Info > State** set to **Cancelled**.

If you do not cancel, the nodes still end by themselves. Nothing runs after the game instance has ended.

## 8. Which servers to search for

**Search** has these settings, on the nodes and in **Dedicated Search** on the browser:

| Setting | What it does |
|---|---|
| Source | **Internet**, **LAN** (your local network), **Friends** (where friends play), **Favorites**, **History** or **Spectator** |
| Filters | See below |
| Max Results | The search stops when the list has this many servers. 200 from the start, at most 10000 |
| Timeout Seconds | How long to wait without any news from Steam, 1 to 300 seconds |
| Include Silent Servers | Also shows servers that did not answer, with unknown values |
| App ID | 0 means your own game |

| Filter | Keeps servers that |
|---|---|
| Maps | run one of these maps. Write the name as the server sends it |
| Not Full, Has Players, Empty | have a free place, have people, or have none |
| No Password, Secure, Dedicated, Linux | have no password, use Valve Anti-Cheat, are dedicated, run on Linux |
| Required Tags | have all of these tags |
| Any Tags | have at least one of them |
| Excluded Tags | have none of them |
| Required, Any and Excluded Game Data | the same, for the game data that your server publishes |
| Query Address, Game Address | have this address, for example `203.0.113.7` or `203.0.113.7:27015` |
| Popular Among Friends | are popular among the player's friends |
| Game Directory | have this game directory |
| More Filters | match your own keys and values, sent to Steam as they are |

Good to know about filters:

- A search can have 16 filters. Every map, and every tag in **Any Tags**, counts as one, and a list with several of them uses one more. The other lists count as one each. This limit is SteamCore's own, because Steam does not say how many it accepts.
- Every text can be 255 bytes. A letter outside English can take two bytes or more. A tag cannot contain a comma.
- **Has Players** and **Empty** cannot be used together.
- **Not Full**, **Has Players** and **Empty** are checked twice: first by Steam, then by SteamCore, which does not count bots. Steam may count bots, and can then leave out a server that has only bots.
- A search that breaks a rule is refused before anything is sent, and the message says which rule.
- Steam does not filter servers on the local network. SteamCore checks what it can by itself. **Dedicated**, **Linux**, **Popular Among Friends**, **Game Data** and **More Filters** cannot be checked there, and the message of the search says so.
- Servers for another App ID are left out.

More filters means fewer answers to wait for. Prefer a filter over a very high **Max Results**, because every server in the list costs time when the list is drawn.

### How a search ends

| Result | Meaning |
|---|---|
| **Succeeded** | Steam has given all servers |
| **No Servers** | No server matches. This is also a success |
| **Limit Reached** | The list is full. This is also a success |
| **No Answer** | Steam's server list did not answer |
| **Timed Out** | There was no news for too long. The servers that were found stay |
| **Cancelled** | You cancelled it, or a new search replaced it |
| **Invalid Search** | A setting is wrong. **Message** says which one |
| **Needs Real Steam** | The game runs in the editor with **Enable Local Matchmaking in PIE** on. See section 1 |
| **Unavailable** | Steam is not running, or went away |
| **Rejected** | Steam did not start the search |

## 9. Players, rules and other details

```text
Details pressed
  > Get SteamCore Server Details
      Server       one of the Servers
      On Success (Info, Details)
        > Players Known   True  > show Details.Players
                          False > show "not known"
        > Get Server Rule (Details, "Mode")
      On Failure (Info, Details)
        > show Info.Message
```

![Blueprint graph: Players, rules and other details, Details pressed](images/bp-servers-details.png)

The node asks four things at the same time: ping, players, rules and friends. A server can answer some and not others. That is still **On Success**, so look at **Players Known**, **Rules Known** and **Friends Known** before you show something. An empty list with **Players Known** on means that nobody plays.

**Details > Address** has the finished address, so you can go straight to **Join Server** from here.

**Make Server from Address** makes a server from its query address, for example `203.0.113.7:27016`. Use it to look at a server that is not in any list.

What a server says about itself can be wrong on purpose. Do not trust a name, a tag or a rule for anything that matters, and never show such a text as rich text.

## 10. Favorites and history

| Node | Does |
|---|---|
| **Set Server Favorite** | Adds the server to the player's favorites, or removes it |
| **Is Server Favorite** | If the server is a favorite |
| **Add Server to History** | Adds the server to the player's history |

Search with **Source** set to **Favorites** or **History** to show them. Steam keeps the lists on the player's computer. SteamCore never changes them by itself, so call **Add Server to History** when a player has joined if you want a history.

When the player has no saved servers, Steam never says that the search is finished. SteamCore therefore reads the player's lists itself, and the search ends as **No Servers** with an empty list after about half a second. If SteamCore cannot be sure that the list is empty, for example because the player is offline, the normal search runs and can end as **Timed Out**.

A search of **Favorites** or **History** asks every saved server. Servers that are turned off do not answer, so the search takes a few seconds and can also end as **No Servers**. The text in **Message** says how many servers did not answer.

To search another **Source** while a search is running, call **Start Search** with it. It replaces the search that is running. In the ready-made browser, call **Cancel** before you change **Source**, because **Refresh** does nothing while a search is running.

Steam needs both ports of the server. A server from **Make Server from Address** has only one, so use **Details > Server** from **Get SteamCore Server Details** for it instead.

For example, in your own server browser:

```text
On Clicked (FavoriteButton)
  > Set Server Favorite     Target: Get SteamCoreServerListSubsystem, Server, Favorite: on

On Clicked (ShowFavoritesButton)
  > Start Search            Search: Make SteamCore Server List Search, Source: Favorites

When the player has joined
  > Add Server to History   Server
```

![Blueprint graph: On Clicked (FavoriteButton)](images/bp-more-favorites.png)

## 11. C++

Add `SteamCoreAPI` to your `Build.cs`.

```cpp
#include "GameServer/SteamCoreServerJoin.h"
#include "Runtime/SteamCoreOperations.h"
#include "ServerList/SteamCoreServerListSubsystem.h"

void UMyServerList::Search()
{
	FSteamCoreServerListSearch Search;
	Search.Filters.bNotFull = true;
	Search.Filters.RequiredTags = { TEXT("ranked") };

	const TWeakObjectPtr<UMyServerList> WeakThis(this);
	SearchOperation = FSteamCoreServerListAsync::FindServers(this, Search, [WeakThis](const FSteamCoreCallInfo& Info, const TArray<FSteamCoreServerListEntry>& Servers)
	{
		if (UMyServerList* const Self = WeakThis.Get())
		{
			Self->ShowServers(Servers, Info.bSucceeded ? FString() : Info.Message);
		}
	});
}

void UMyServerList::StopSearch()
{
	FSteamCoreOperations::Cancel(SearchOperation);
}

void UMyServerList::Join(const FSteamCoreServerListEntry& Server)
{
	const TWeakObjectPtr<UMyServerList> WeakThis(this);
	FSteamCoreServerListAsync::GetServerAddress(this, Server, [WeakThis](const FSteamCoreCallInfo& Info, const FSteamCoreServerAddress& Address)
	{
		UMyServerList* const Self = WeakThis.Get();
		FString Problem;
		if (Self != nullptr && !USteamCoreServerJoin::JoinServer(Self, Address, FString(), Problem))
		{
			Self->ShowProblem(Problem);
		}
	});
}
```

- `SearchOperation` is an `int64`. `this` must belong to a world, for example a widget or an actor.
- Call everything from the game thread. The answers also come there.
- `Server.Server.CountPeople()` gives the players without bots, or -1 when the number is not known. `HasPing()`, `HasPlayers()` and `IsFull()` are there too.
- For a list that fills up, use `USteamCoreServerListSubsystem::Get(this)` and its `On…Native` events. `StartSearchNative` also gives the search number, or the reason when the search does not start.
- For the browser and **SteamCore Multiplayer**, add `SteamCore3MultiplayerUI` to your `Build.cs`.

### The Steamworks functions one to one

Every function in `ISteamMatchmakingServers` is available under **SteamCore > Matchmaking Servers**, with the names from Valve's documentation: **Request Internet Server List**, **Get Server Details**, **Refresh Query**, **Ping Server** and so on. In C++ they are in `USteamCoreMatchmakingServers` and `FSteamCoreMatchmakingServersAsync`. Use them when you port existing code. You then own the request, and you call **Release Request** when you are done with it. If you forget, SteamCore releases it when the game instance ends.

## 12. When something does not work

Open **Tools > SteamCore 3 > Diagnostics** in the editor, see [Steam Diagnostics](../getting-started/diagnostics.md). It has a part about the server list. In the Output Log, search for `LogSteamCore` and `LogSteamCoreMultiplayer`.

| Problem | Do this |
|---|---|
| Dedicated servers need real Steam | Turn off **Enable Local Matchmaking in PIE**, start Steam and press Play again |
| No servers are found | Try without filters. Then check that the server is logged on to Steam, uses the same App ID and advertises itself, see [Dedicated Servers](dedicated-servers.md) |
| A server is found on LAN but not on the Internet | The query port of the server is closed in its firewall or router |
| The server is shown with **No answer** | The same, or the server has just stopped |
| The rule `SteamCoreTransport` is missing | The server was not started with SteamCore's game server. Start it that way, or publish both rules in section 1 yourself |
| The game connects through Steam but the server over IP, or the other way around | Use the same `GameNetDriver` in both. The messages name the driver |
| The server has no Steam ID | It has not logged on to Steam yet |
| The list does not search by itself after an error | This is on purpose, so that the player can read the message. **Refresh** searches again |
| The number of players differs from Steam's own list | Steam counts bots as players. SteamCore shows people |

## 13. Limits

- Every game instance has one server list and one browser list. Two browsers on the screen at the same time share their search, so use one browser with **Lobbies and Dedicated Servers** instead of two with different modes.
- The list is for players. A dedicated server has no server list.
- Servers are found by IPv4 address.
- Steam decides how many servers it gives. A search does not promise to find every server.
- **LAN** finds servers on the local network only.
- The browser shows one source at a time, the one in **Dedicated Search**. For tabs with favorites and history, call **Set Options** with another **Source**, or build your own list.

## 14. Leave it out

Nothing happens until you search. The subsystems do not contact Steam, and there is nothing to turn off.

- Keep **Mode** on **Lobbies**, and players never see dedicated servers.
- If you do not use the widgets in C++, leave `SteamCore3MultiplayerUI` out of your `Build.cs`. The server list in `SteamCoreAPI` works without it. This only removes the dependency from your own module. Unreal still loads the module when the plugin is on, and packages it with the game.
