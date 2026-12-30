---
sidebar_label: Blueprint nodes and helpers
sidebar_position: 1
format: md
---

# Blueprint Nodes and Helpers

These are the nodes that make everyday Steam work short: react to a Steam callback, give a session your own values, search for them, read a stat, find a player's Steam ID, travel, and decide who may join.

| You want | Use | C++ needed |
|---|---|---|
| Run something when Steam reports an event | **Bind Steam Callback** | No |
| Give a session your own values, and search for them | **Make Session Property**, **Make Session Filter** and the session nodes | No |
| Read and write values of a lobby or a stat with the right type | **Get Lobby Value**, **Get Stat** and the nodes next to them | No |
| Get a player's Steam ID, ping or connection | The nodes under **SteamCore 3 > Steam ID**, **Players** and **Networking** | No |
| Kick, ban, keep places free, or keep data through a travel | **SteamCore Player Access** | No |
| Know the team and the character of a player before the first spawn | **Get Approved Choices** on **SteamCore Match**, see [Player Choices and Map Vote](../multiplayer/player-choices-and-map-vote.md) | No |
| Show who is in the match, chat, and let moderators remove a player | **SteamCore Match**, see [Match Players and Chat](../multiplayer/match-players-and-chat.md) | No |
| Do the same in C++ | Section 9 | Yes |

Do you come from SteamCore PRO? Section 10 has a table with every node and what to use instead.

The nodes are built and compiled in Unreal Engine 5.9. Their automatic tests use a stand-in for Steam. On real Steam, **Server Travel** has moved the host and a guest to a new map, with two accounts on two computers in a Development build on Windows. **Get Ping Data** has also been tested there. Our test called both from C++, not from a Blueprint. **Bind Steam Callback**, the nodes with a typed **Value**, **SteamCore Player Access** and most of the other nodes have not been tested on real Steam yet.

## 1. A first example

This graph lists every invite that the player gets while the game runs.

1. Open the Blueprint of your player controller.
2. Right-click in the event graph and search for `On Lobby Invite`. Choose **Bind Steam Callback: On Lobby Invite**.
3. Connect it:

```text
Event Begin Play
  > Bind Steam Callback        On Lobby Invite
      On Lobby Invite  >  Print String     In String: "You got an invite"
```

![Blueprint graph: A first example, Event Begin Play](images/bp-nodes-first.png)

The node has two white output pins. The upper one continues at once. The one with the name of the event runs every time Steam reports it, and the values of the event are on the pins below it.

There is nothing to clean up in this example. The binding ends by itself when the player controller is removed.

## 2. Bind Steam Callback

The node is in the menu under **SteamCore 3 > Events**, once for each event.

| Pin | What it is |
|---|---|
| The unnamed output | Continues at once, before Steam has reported anything |
| The name of the event | Runs every time Steam reports the event |
| The values below | The parameters of the event. Read them from the event's own pin |
| Binding | Remembers this binding, so that you can end it |
| World Context Object | Only shown in a Blueprint that does not know its world. Connect an actor, a widget or the game instance |

**It binds once.** If the node runs again in the same object, nothing is bound twice.

**It follows a new name.** If a later version of SteamCore renames an event, your saved nodes find the new name by themselves.

**It ends in four ways:** with **Unbind Steam Callback**, with **Unbind All Steam Callbacks**, when the object is removed or its level is unloaded, and when the game ends. An object that lives through a travel, for example the game instance, keeps its bindings.

```text
Event Construct
  > Bind Steam Callback        On Lobby Invite
  > Set Invite Binding         Binding

The player turns off invites
  > Unbind Steam Callback      Binding: Invite Binding
```

![Blueprint graph: Bind Steam Callback, Event Construct](images/bp-nodes-bind.png)

**Is Steam Callback Bound** tells you if a binding is still active.

**Each game instance has its own events.** With two players in Play In Editor, each player only gets its own.

### When Unreal's own Assign is enough

The events are also ordinary Blueprint events on subsystems. Get **SteamCore Matchmaking Events**, drag from it and choose **Assign On Lobby Invite**. That gives the same event.

| Use | When |
|---|---|
| **Bind Steam Callback** | You want one node, you want it to end by itself, or the graph can run more than once |
| **Assign** or **Bind Event** on the subsystem | You work in a function, you want a custom event that already exists, or you want to bind several events from one subsystem |

With **Assign** you unbind yourself. If you run it twice, the event runs twice.

**SteamCore's own events are there too.** The menu lists the events of the finished features next to Steam's own, for example **On Quick Play Finished** and **On Reconnect Finished** under **Multiplayer**. Two names are easy to mix up: **Player Party** has the events of the group in [Parties](../multiplayer/parties.md), and **Parties** has the events of Steam's party beacons.

## 3. Nodes with a typed Value

These nodes have one **Value** pin that takes the type you connect:

| Area | Nodes | Types |
|---|---|---|
| Sessions | **Make Session Property**, **Make Session Filter**, **Get Session Property**, **Get Current Session Property** | Integer, Integer64, Float, Boolean, Byte, Enum, Name, String |
| Lobbies | **Get Lobby Value**, **Set Lobby Value**, **Get Lobby Member Value**, **Set Lobby Member Value**, **Add Lobby List Filter** | The same. See the limits for filters below |
| Stats | **Get Stat**, **Set Stat**, **Add To Stat**, **Get User Stat** | Integer and Float |
| Players on your server | **Get Player Value**, **Set Player Value** | The same as sessions |

- Connect **Value** to a variable, and the node takes its type.
- Without a connection, right-click the node and choose **Value Type**. For an enum, choose **Value Enum** in the Details panel.
- A type that you choose yourself stays. A node that took its type from a connection waits for a new type when you disconnect it.
- When you change the type, a value that fits the new type is kept.
- A type that Steam cannot hold cannot be connected. The editor says which types work.

The nodes that read have a pin **Found**. It is false when the value is missing, and also when it cannot be read as the type you chose. The value is then 0, false or empty. Always check **Found** when 0 is a possible answer.

Stat names can be chosen from a list when you use the [Steam Schema Manager](schema-manager.md).

## 4. Sessions with your own values

```text
The player hosts
  > Create Session With Properties
        Options:     Public Slots 4
        Properties:  Make Array
                       Make Session Property   Name: Level    Value: 12
                       Make Session Property   Name: Ranked   Value: true
      On Success  >  Open Level (by Name)      Options: listen
      On Failure  >  Print String              Info > Message
```

![Blueprint graph: Sessions with your own values, The player hosts](images/bp-nodes-host.png)

```text
The player searches
  > Find Sessions With Filters
        Options:   Max Results 50
        Filters:   Make Array
                     Make Session Filter   Name: Level    Comparison: Greater or Equal   Value: 10
                     Make Session Filter   Name: Ranked   Comparison: Equal              Value: true
      On Success  >  For Each Loop (Results)
                       Get Session Property     Name: Level   Value > your list row
```

![Blueprint graph: Sessions with your own values, The player searches](images/bp-nodes-search.png)

Join with Unreal's own **Join Session** node, or with the finished menu. **Destroy Session** is also Unreal's own.

**Host while the game connects.** The player may choose Host while an earlier join still waits for its server. End the join first:

- Your own graph started it, for example with **Join Session** or **Join Server by Address**: call **Leave Game** on **SteamCore Multiplayer** and wait for **On Left**. It ends the connection and removes the session.
- **SteamCore Multiplayer** started it: call **Cancel**.
- C++: call `GEngine->CancelPending(World)` before you open the map.

**Destroy Session** removes the session but does not end the connection. If you open a map while the game connects, SteamCore 3 cancels the connection for you, so the map starts as it should.

**Turn off the button while a session node waits.** Unreal's own **Create Session** node does not know which call an answer belongs to. If it is called twice, the first node can get the refusal of the second. **Create Session With Properties** does not have this problem: the second call fails with "There is already a session with the name", and the first goes on.

| Node | What it does |
|---|---|
| **Update Session Properties** | Changes the values you name, removes the names in **Names to Remove**, and leaves everything else |
| **Get Session Options** | Reads the options that the session has now: places, LAN, visibility, invites and joining a match in progress |
| **Update Session Options** | Changes those options for a session that you host. **Use LAN** cannot be changed and is ignored |
| **Start Session**, **End Session** | Says that the match has started or ended |
| **Get Session Lobby ID** | The Steam ID of the session's lobby. False for a LAN session, on a dedicated server and when there is no session |
| **Get Current Session Property** | Reads a value of the session that this player is in |
| **Get All Session Properties**, **Get All Current Session Properties** | Lists all your values. SteamCore's own values are left out |
| **Has Session** | If there is a session with this name |
| **Is Player in Session**, **Get Session Players** | Who is registered in the session |
| **Can Use Session Filter** | Tells you if a filter can be used, and why not |

### Change the options of your session

```text
The host closes the match for new players
  > Get Session Options            Session Name: GameSession
  > Set members in SteamCore Session Options
                                   Allow Join In Progress: false
                                   Public Slots: 6
  > Update Session Options         Options: the changed options
      On Failure  >  Print String  Info > Message
```

![Blueprint graph: Change the options of your session, The host closes the match for new players](images/bp-nodes-options.png)

- Start with **Get Session Options**, and change only what you want. An option that you leave at its default value is also sent.
- The session cannot get fewer places than it has players.
- The number of places in the session is changed, not **Max Players** in Unreal's **Game Session**. If you raise it above that number, raise **Max Players** too.
- Do not use **Set Lobby Member Limit**, **Set Lobby Type** or **Set Lobby Joinable** on the lobby of a session. SteamCore writes them again when the session is updated, started or ended.

### Start and end the match

**Allow Join In Progress** only does something when the session has started. Who starts it depends on your game mode:

| Parent of your game mode | Who starts and ends the session |
|---|---|
| **Game Mode** | Unreal, when the match starts and ends |
| **Game Mode Base** | You, with **Start Session** and **End Session** on the host |

Call **Start Session** when everybody who was invited is in. If **Allow Join In Progress** is off, nobody can join from then on, until **End Session**.

### Which comparisons work

| Type | Equal, Not Equal | Greater, Less and so on | Near | In List, Not in List |
|---|---|---|---|---|
| Integer, Byte, Enum | Yes | Yes | Yes, for lobbies and on the local network | No |
| Integer64, Float | Yes | Yes | No | No |
| Boolean | Yes | No | No | No |
| String, Name | Yes | No | No | Yes |

For a list, write the texts with a semicolon between them: `Arena;Harbour`.

**Near** does not remove any session. The closest number comes first. It works for Steam lobbies and on the local network. It does not work in Steam's list of dedicated servers.

Steam itself compares Integer, Byte and Enum values, and texts and Booleans with **Equal** and **Not Equal**. SteamCore compares Integer64, Float and lists afterwards, in the sessions that Steam sent. Such a search can therefore miss a session when many are open. Use a filter that Steam compares for the most important value.

### How far away

**Distance** in the search options tells Steam how far from the player it searches for lobbies. **Worldwide** is the default. **Close** and **Default** search near the player, and **Far** searches about half the world. A dedicated server or a LAN game has no distance, so the option is not used there.

### Names

- A name can be 255 bytes. Upper and lower case do not matter.
- Names that start with `sc3_`, and names with the character `|`, belong to SteamCore.
- Every name can be used once in a session, and once in a search.

### In the finished menu

The host options have **Session Properties**, and **Find Games with Filters** on the multiplayer subsystem searches with filters. See [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md).

To search and join in one step, use **Quick Play**, or **Quick Play and Wait** when you want the result in the same graph. **Custom Filters** in the options takes the same filters. See [Quick Play](../multiplayer/quick-play.md).

## 5. Lobbies and stats

A session is one way to use a lobby. If you work with Steam lobbies directly, use the lobby nodes:

```text
The host changes the map
  > Set Lobby Value            Key: Map       Value: Harbour

The player opens the list of lobbies
  > Add Lobby List Filter      Key: Level     Comparison: Greater or Equal   Value: 10
  > Request Lobby List
```

![Blueprint graph: Lobbies and stats, The host changes the map](images/bp-nodes-lobby.png)

- Only the owner of the lobby can use **Set Lobby Value**. **Set Lobby Member Value** changes your own values.
- To use these nodes on the lobby of your session, get its ID with **Get Session Lobby ID**.
- **Get Lobby Value** reads what Steam has already sent. For a lobby that you are not in, call **Request Lobby Data** and wait for **On Lobby Data Update**.
- Steam's list can filter an Integer with every comparison except lists. It can filter a Boolean, String or Name with **Equal** and **Not Equal**. It cannot filter an Integer64 or a Float.
- A key can be 255 bytes and a value 8191 bytes.
- A lobby that you make or join with these nodes is yours to leave. Call **Leave Lobby** when the player is done, and in **Event Shutdown** of your Game Instance. Otherwise Steam keeps the player in the lobby until the program closes. In the editor that means until the editor closes, so an old lobby can still be there the next time you press Play. Sessions and the finished menu leave their lobby themselves.
- For friends who want to stay together from match to match, use **Create Party** and the other nodes under **SteamCore 3 > Party** instead of a lobby of your own. See [Parties](../multiplayer/parties.md).
- **Join Party** is not for that party. It joins one of Steam's party beacons, see [More Steam services](../steam-features/more-steam-services.md). The node that takes a member into the match of the party is **Join Party Game**.

```text
When the player wins
  > Add To Stat                Stat Name: NumWins     Value: 1
  > Store SteamCore Stats
```

![Blueprint graph: Lobbies and stats, When the player wins](images/bp-nodes-stats.png)

- **Set Stat** and **Add To Stat** change the value in the game. **Store SteamCore Stats** sends it to Steam. See [Stats and Achievements](../steam-features/stats-and-achievements.md).
- **Get User Stat** reads another player's stat. Call **Request User Stats** for that player first.

## 6. Players and their Steam IDs

| Node | What it gives |
|---|---|
| **Get Steam ID from Player State**, **from Player Controller**, **from Unique Net ID** | The Steam ID. It is not valid for a player without Steam |
| **Find Player State by Steam ID**, **Find Player Controller by Steam ID** | The player in this game. A client only finds its own player controller |
| **Is Player Steam ID**, **Is Lobby Steam ID**, **Is Game Server Steam ID** | What kind of ID it is |
| **Get Account ID from Steam ID**, **Make Player Steam ID from Account ID** | The short account number and back |
| **Get Account Type from Steam ID**, **Get Universe from Steam ID** | The parts of the ID |
| **Steam ID to Steam3 Text**, **Steam ID to Steam2 Text** | `[U:1:4]` and `STEAM_0:0:2` |
| **Read Steam ID from Text** | Reads the long number, Steam3 and Steam2 |
| **Make Unique Net ID from Steam ID** | For Unreal nodes that want a Unique Net ID |

To compare, print or save a Steam ID, use the ordinary nodes for the type: **Equal**, **To String**, **From String** and **Is Valid**.

## 7. Connection, ping and travel

| Node | What it gives |
|---|---|
| **Get Connection Status** | Offline, connecting, connected, listen server or dedicated server. Also the address, the server's Steam ID, the ping, the number of players and if a travel is on its way. While the game connects to a server it is **Connecting**. The server's address is there when the connection has begun |
| **Get Player Ping** | False when the ping is not known, for example for the host |
| **Ping to Text** | `45 ms`, or `Unknown` for a ping below 0 |
| **Can Server Travel** | If the server can travel to a map now, and why not |
| **Server Travel**, **Server Travel by Map Name** | Moves all players to another map |
| **Get Server Public IP** | The address of a dedicated server, from Steam. A player's address is never available, and SteamCore never asks another service |

For the ping before a match and between two players, use **Get Ping Data**, **Wait for Ping Data** and the nodes next to them. They are described in [Steam Networking](networking.md). For the relay network, use **Get Relay Network Status**.

To join a server by address, use **Join Server by Address**. See [Dedicated Servers](../multiplayer/dedicated-servers.md).

```text
The match is over (on the server)
  > Server Travel              Map: Harbour
      Return Value false  >  Print String    Problem
```

![Blueprint graph: Connection, ping and travel, The match is over (on the server)](images/bp-nodes-travel.png)

**Server Travel** keeps a listen server open for its players. It uses seamless travel when your game mode has **Use Seamless Travel** on. In Play In Editor, Unreal turns seamless travel off and writes a warning in the log. The players still follow, but in the ordinary way. To test seamless travel there, write `net.AllowPIESeamlessTravel 1` in the console before you travel.

Leave **Absolute** off. An absolute travel opens the map on the default port, so a server that runs on another port would lose its players. SteamCore refuses that travel, and **Problem** says why.

## 8. Decide who may join

Get **SteamCore Player Access** on the server. It works with your own game mode. You do not have to change its parent class.

To keep a list of bans, create a Blueprint with the parent class **SaveGame** and give it a variable named `Bans`. Its type is **SteamCore Ban**, as an **Array**. To write a Steam ID by hand, use **Read Steam ID from Text**.

```text
Event BeginPlay (your Game Mode)
  > load your save game        make a new one if there is none
  > Set Bans                   Bans: the list from your save game
  > Set Reserved Slots         Slots: 2
  > Set Players with Reserved Slot     your friends or moderators
  > Bind Event to On Bans Changed      Event: Save Bans

Save Bans (a custom event in the same Game Mode)
  > Get Bans
  > your save game             Bans: Return Value of Get Bans
```

![Blueprint graph: Decide who may join, Event BeginPlay (your Game Mode)](images/bp-nodes-bans.png)

**Target** on all of these nodes is **Get SteamCorePlayerAccessSubsystem**.

- **Use the Game Mode, not Event Init in the Game Instance.** Unreal runs **Event Init** before the subsystems of the game instance exist. **Get SteamCorePlayerAccessSubsystem** is then empty, the nodes do nothing, and a banned player gets in. A Game Mode exists only on the server, and its **Event BeginPlay** runs before other players can enter.
- **Set the list first, and bind the event after it.** Then the list in your save game is never replaced by an empty one.
- **Save each change.** **Event BeginPlay** runs again in every map and reads the save game again.
- In C++ you can do the same in your game instance's `Init()`, after `Super::Init()`.

| Node | What it does |
|---|---|
| **Kick Player**, **Kick Player by Steam ID** | Removes a player and shows the reason. Only the server can do it, and the host cannot be removed |
| **Ban Player** | Keeps a player out. **Duration Minutes** 0 is for ever. A negative number is an error: the node returns false and nobody is banned. **Kick** also removes the player now |
| **Unban Player**, **Is Player Banned**, **Get Bans**, **Set Bans** | The list of bans |
| **Set Reserved Slots**, **Set Players with Reserved Slot** | Keeps the last places for players in your list |
| **Set Join Rule**, **Clear Join Rule** | Your own check. Return an empty text to let the player in, or the reason to refuse |
| **On Player Refused**, **On Player Kicked** | Tells your server what happened. **Refusal** on the first one has the kind of reason |

- **The ban list is not saved for you.** Save **Get Bans** in **On Bans Changed** and give it back with **Set Bans** in **Event BeginPlay** of your Game Mode, as above.
- **Reserved places also count players who are on their way in.** A player who has been let in but is still loading the map takes a place. If the player never arrives, the place is free again when the connection ends. **Players** in your join rule is the number of players who are already in the match.
- **A kicked player can join again.** Use **Ban Player** to keep the player out. In C++, `USteamCorePlayerAccessSubsystem` also has `RemovePlayer`, which keeps the player out until the host leaves the match, and its lobby if it has one. An invitation from the host with **Invite Friend** or **Invite Player**, or a call to `LetPlayerReturn`, lets the player back earlier. When a removed player tries to come back, **On Player Refused** comes with **Refusal** set to **Removed**. A dedicated server never leaves its match, so call `LetPlayerReturn` or `ForgetRemovedPlayers` there. **Begin Match** on **SteamCore Match** also lets removed players back, except when a player hosts and the lobby is still there.
- **Your join rule must answer at once.** It cannot wait for a web server. The player sees the text that you return.
- **Let the server decide.** When a player presses a kick button, send it to the server with a Server event, and check there that this player may do it. **Request Kick** and **Set Kick Rule** on **SteamCore Match** do this for you, see [Match Players and Chat](../multiplayer/match-players-and-chat.md#6-remove-a-player).
- The checks run before Unreal lets the player in. Your game mode's own **PreLogin** still runs, and so does Unreal's check for a full server.
- **If your game mode is written in C++ and overrides `PreLogin`, call `Super::PreLogin`.** Bans, reserved places and the join rule are checked there. Without the call, SteamCore checks them just after the player has entered and removes a player who may not be there, and the log says so once. The Steam check before entry does not depend on it.
- With **SteamCore3SocketsNetDriver**, Steam has already proved which account the connection belongs to. With Unreal's IP driver, a changed game can say another Steam ID. Turn on **Verify Players Before Entry on IP** there. See [Steam Authentication](../multiplayer/authentication.md).
- A player without a Steam ID, for example in a game on the [local network](../multiplayer/lan-multiplayer.md) or in local matchmaking in the editor, cannot be banned. **Ban Player** then gives false, and **Problem** says that *the Steam ID does not belong to a player*. **Kick Player** works. Test bans on real Steam.

### Keep data through a travel

**Set Player Value** and **Get Player Value** remember values for a Steam ID on the server. They are kept through every kind of travel, also when Unreal makes a new player state.

```text
The match is over (on the server)
  > Set Player Value           Steam ID: Get Steam ID from Player State
                               Key: Score     Value: 1200

On Post Login in the next map
  > Get Player Value           Key: Score     Value > your new player state
```

![Blueprint graph: Keep data through a travel, The match is over (on the server)](images/bp-nodes-travelkeep.png)

The values are only on the server and are not sent to the players. They are gone when the game closes. Use **Clear Player Values** when a player leaves for good, and **Clear All Player Values** when a new match series begins.

If you use seamless travel and your player state copies its own values, you do not need this.

## 9. In C++

Add the modules that you use to your `Build.cs`:

```csharp
PrivateDependencyModuleNames.AddRange(new string[] { "SteamCoreAPI", "OnlineSubsystem", "OnlineSubsystemSteamCore3", "OnlineSubsystemUtils" });
```

Find sessions with a filter:

```cpp
#include "SteamCoreSessionActions.h"
#include "SteamCoreSessionLibrary.h"

void UMyGameInstance::FindRankedGames()
{
	const TArray<FSteamCoreSessionFilter> Filters = {
		USteamCoreValueLibrary::MakeSessionFilter(TEXT("Level"), ESteamCoreFilterComparison::GreaterOrEqual, FSteamCoreValue::FromInteger(10)),
		USteamCoreValueLibrary::MakeSessionFilter(TEXT("Ranked"), ESteamCoreFilterComparison::Equal, FSteamCoreValue::FromBoolean(true))
	};
	USteamCoreFindSessionsAction* Search = USteamCoreFindSessionsAction::FindSessionsWithFilters(this, FSteamCoreSessionSearchOptions(), Filters);
	Search->OnSuccess.AddDynamic(this, &UMyGameInstance::HandleFound);
	Search->OnFailure.AddDynamic(this, &UMyGameInstance::HandleFailed);
	Search->Activate();
}

void UMyGameInstance::HandleFound(const FSteamCoreCallInfo& Info, const TArray<FBlueprintSessionResult>& Results)
{
	for (const FBlueprintSessionResult& Result : Results)
	{
		FSteamCoreValue Level;
		int32 Number = 0;
		if (USteamCoreSessionLibrary::GetSessionProperty(Result, TEXT("Level"), Level) && Level.ReadInteger(Number))
		{
			ShowGame(Result, Number);
		}
	}
}
```

`HandleFound` and `HandleFailed` have the same parameters, and both must be `UFUNCTION()`. Exactly one of them runs, and never inside `Activate`. The values are ordinary Unreal session settings, so `SessionSettings.Get(TEXT("Level"), Number)` reads the same value.

Decide who may join:

```cpp
#include "Engine/GameInstance.h"
#include "Players/SteamCorePlayerAccessSubsystem.h"

void AMyGameMode::BeginPlay()
{
	Super::BeginPlay();
	USteamCorePlayerAccessSubsystem* Access = GetGameInstance()->GetSubsystem<USteamCorePlayerAccessSubsystem>();
	FSteamCoreJoinRuleDelegate Rule;
	Rule.BindDynamic(this, &AMyGameMode::CheckPlayer);
	Access->SetJoinRule(Rule);
}

FString AMyGameMode::CheckPlayer(const FSteamCoreJoinRequest& Request)
{
	return bMatchHasStarted ? TEXT("The match has already started.") : FString();
}
```

`CheckPlayer` must be a `UFUNCTION()`.

In C++ you bind Steam's events with `AddDynamic` on the event subsystem, for example `GetGameInstance()->GetSubsystem<USteamCoreMatchmakingEvents>()->OnLobbyInvite`. Each event also has a native delegate with the ending `Native`.

## 10. From SteamCore PRO

Everything here is a new name. SteamCore 3 has no redirects from PRO, so an old Blueprint does not change by itself. Add the new node and connect it.

Settings, modules, the order to work in, and nodes that have the same name but do something else are in [Moving from SteamCore PRO](../getting-started/moving-from-steamcore-pro.md).

### Special nodes

| SteamCore PRO | SteamCore 3 | Difference |
|---|---|---|
| Bind Steam Callback | **Bind Steam Callback** | Can be unbound, never binds twice, ends with the object, and each game instance has its own events |
| Typed value nodes for stats, lobby data and session settings | The nodes in section 3 | You can choose the type without a connection, and it stays. **Found** is false when a stored value has another type |
| Make Search String, Make Search Integer | **Make Session Filter** | All types, and an error when you compile a comparison that cannot work |
| Make String, Make Integer | **Make Session Property** | All types |
| Get String, Get Integer, Get Type | **Get Session Property**, **Get SteamCore Value Type** | |

### IDs and handles

| SteamCore PRO | SteamCore 3 | Difference |
|---|---|---|
| Make and Break for Steam ID, Game ID, Published File ID, UGC Handle, item instance, inventory update and ticket | **From String** and **To String** for each type | The long number is a text in Blueprint, because Integer64 cannot hold every value |
| The Is Valid nodes, also those with exec pins | **Is Valid** for each type, and Unreal's **Branch** | |
| The Equal and Not Equal nodes, also those with exec pins | **Equal** for each type, and **NOT Boolean** | |
| Get Steam ID from Player State | **Get Steam ID from Player State** | Not valid for a player from another service, instead of a wrong number |
| Get Account ID, Get Account Type, Is Lobby | **Get Account ID from Steam ID**, **Get Account Type from Steam ID**, **Is Lobby Steam ID** | |
| Set Steam ID 64, Set Local Host and Set Xbox/PSN ID on a networking identity | **Identity From Steam ID**, **Identity From IP Address**, **Identity From Generic String** | Xbox and PlayStation are not included. Steam does not use them in a game on Steam |

### Sessions, servers and travel

| SteamCore PRO | SteamCore 3 | Difference |
|---|---|---|
| Is Player in Session | **Is Player in Session** | Takes any Steam ID and session, not only the local player in GameSession |
| Server Travel, Server Travel String | **Server Travel**, **Server Travel by Map Name** | Say why a travel did not start |
| Try Join Server | **Join Server by Address** | Uses the travel of the right player instead of a console command |
| Kick Player | **Kick Player** | Says why it failed, and refuses to remove the host |
| Construct Server Filter | The filters in **Find SteamCore Servers** | A struct. There is no object to remember to destroy |
| Get Public IP | **Get Server Public IP** | Only for a dedicated server. PRO asked a web service outside Steam |
| Listen for Session Invite Accepted and Received, and the nodes that stop | **Bind Steam Callback** with **On Lobby Invite** or **On Game Lobby Join Requested**, or the finished [invitations](../multiplayer/friends-and-invitations.md) | The finished invitations also handle a player who starts the game from an invite |
| Get Friends List, Read Friend List | **Get Friends** and **Refresh Friends** on **SteamCore Friends** | Updates by itself when a friend changes |
| The ping nodes | **Get Ping Data**, **Get Ping to Host**, **Get Ping Between Hosts**, **Is Measuring Ping**, **Refresh Ping Data**, **Wait for Ping Data** | |
| Is Using P2P Relays | **Get Relay Network Status** | Shows the state of the relay network. For a connection in use, see Diagnostics |

### Voice

| SteamCore PRO | SteamCore 3 | Difference |
|---|---|---|
| Mute, Unmute, Is Player Muted | **Set Player Voice Muted by Player State**, **Is Player Voice Muted by Player State** | Mutes for the local player and is remembered |
| Remove All Remote Talkers | Not needed | Players who leave are removed by themselves. To silence everybody, use **Set Voice Output Volume** |
| Is Remote Player Talking, Is Local Player Talking | **Is Player Talking by Player State**, or **Is Player Talking** with a Steam ID | |
| Get Audio Input Devices, Update and Get Voice Input Device | **Get Microphones**, **Set Microphone**, **Get Microphone** | Windows only. The change works at once |
| Set and Get Microphone Input Gain | **Set Microphone Gain**, **Get Microphone Gain** | For a microphone chosen in the game. Steam has no gain for its own |
| Microphone Level Meter | **Start Microphone Test**, and **Input Level** and **Input Peak** in **Get Status** | Both use the scale -60 dB to 0. The floor and the fall time cannot be changed |

More about voice is in [SteamCore Voice Chat](../multiplayer/voice-chat.md).

### Everything else

| SteamCore PRO | SteamCore 3 | Difference |
|---|---|---|
| Is Steam Available | **Is Steam Ready** | Asks for this game instance |
| Is Steam Server Initialized | **Is Server Logged on** on **SteamCore Game Server** | |
| Listen for Steam Messages | **Get Steam Status**, and [Steam Diagnostics](../getting-started/diagnostics.md) in the editor | The text says what is wrong and what to do |
| Steam Editable Text Box | **SteamCore Text Box** in the UMG Palette | See [Steam Utilities](../steam-features/utilities-and-screenshots.md) |
| Listen for Controller Change | **Bind Steam Callback** with **On Steam Input Device Connected** and **Disconnected** | The events only come while Steam Input runs, and only for controllers that Steam handles. SteamCore PRO used Unreal's own list and saw every controller. See [Steam Input](../steam-features/steam-input.md) |
| From Unix Timestamp | Unreal's own **From Unix Timestamp** | Times on the SteamCore subsystems are already dates, in UTC. Steam's own calls give an Integer64 with seconds since 1970, see section 11 |
| String to Bytes, Bytes to String | **Text To Networking Message**, **Networking Message To Text** | UTF-8, so all languages work. The bytes can be used everywhere, not only in messages |
| Hex to Bytes, Hex to String | **Get Ticket As Hex Text** for tickets | There is no general node. In C++, use `BytesToHex` and `HexToBytes` |
| Encrypt String | Not included | It made an MD5 sum. That is not encryption, and it does not protect a password |
| Read File to Bytes, Write Bytes to File | Not included | They could read and write any file on the player's computer. Use Unreal's save games, or [Steam Cloud](../steam-features/cloud-saves.md) |
| Get Game Engine Initialized | Not included | A Blueprint only runs when the engine has started |
| Construct and Destroy SteamCore Pro Voice | The voice subsystem | Nothing to create or destroy |

### The game mode

You do not need a special game mode. Keep your own.

| `ASteamCoreProGameMode` | SteamCore 3 |
|---|---|
| Its own **PreLogin**, which leaves out Unreal's check of the type of the player's ID | Not included. Unreal's check protects your server. SteamCore 3 works with it |
| Disable Seamless Travel Persistent Actors | Not included. It lost the player states in a travel. Use seamless travel in the ordinary way, or **Set Player Value** |

## 11. Pins that are good to know

**Lists.** **Get Servers**, **Get Friends**, **Find Friends**, **Get Invites**, **Filter Friends**, **Get Members**, **Get Messages**, **Get Party Members**, **Get Party Invites**, **Get Invitable Players** and **Get Bans** have white execution pins. Run the node once, right before the loop. The loop then reads the same list for every row, also when something changes while the loop runs.

```text
On List Changed
  > Get Friends
  > For Each Loop              Array: Return Value
      > make one row
```

![Blueprint graph: Pins that are good to know, On List Changed](images/bp-nodes-pins.png)

**Times.**

| Where | What you get | In the graph |
|---|---|---|
| SteamCore subsystems, for example **Time** in a lobby message | A date in UTC | To show it in the player's own time, use **As Time (from UTC)** or **As DateTime (from UTC)** |
| Steam's own calls, for example **Get Server Real Time** or **Unlock Time** in **Get Achievement and Unlock Time** | Seconds since January 1, 1970 in UTC, as an Integer64 | **From Unix Timestamp**, and then as above |

A time that you send to Steam must be from 0 to 4294967295. SteamCore refuses other numbers, and the log says why.

**Steam ID and Game ID.** Every ID in an event or an answer from Steam has its own type, so it can be connected directly to a node that wants a **Steam ID** or a **Game ID**. **To String** makes it a text.

**Choices.** In most places where Steam has a list of values, the pin is an enum. Some values are still a number. **Entry Type** of a chat message is 1 for text and 2 while the other player is writing. The chat entry type in **Lobby Chat Msg** and the answer in **Lobby Enter** are numbers too. The status code of a web answer, the button that a controller action comes from, and flags are numbers because they have no fixed list or are several values in one.

## 12. When something does not work

**Error when you compile**

| Text | What to do |
|---|---|
| does not know the type of Value | Connect **Value** to a variable, or right-click the node and choose **Value Type** |
| uses the type … for Value, but … is … | Choose the same type on both sides, or put a conversion between them |
| cannot work: the comparison … does not work with the type … Use one of: … | Choose one of the comparisons that the text lists. The table in section 4 shows all of them |
| cannot work: Steam's lobby list cannot use the comparison … with the type … Use one of: … | Choose one of the comparisons that the text lists. For lists of texts, use **Find Sessions With Filters** |
| has no enum | Select the node and choose **Value Enum** in the Details panel |
| only works in an event graph | Move **Bind Steam Callback** to the event graph, or use **Bind Event** in the function |
| was made for other parameters | Right-click the node, choose **Refresh Nodes** and check the connections |
| needs a World Context Object | Connect an actor, a widget or the game instance |
| was made for another version of SteamCore 3 | A pin is missing. Right-click the node, choose **Refresh Nodes** and check the connections |
| This blueprint (self) is not a PlayerState, therefore 'Player State' must have a connection | Connect the player's Player State. Only a Player State Blueprint can leave the pin empty. The same applies to **Player Controller** |

**In the game**

| What you see | What to do |
|---|---|
| The event never runs | Did the bind node run? Open **Tools > SteamCore 3 > Diagnostics** and choose **Features > Bind Steam Callback**. It shows how many bindings are active and the last problem |
| "There is already a session with the name GameSession" | Use **Destroy Session** first, or change the session with **Update Session Properties** or **Update Session Options** |
| "The session ... is not started, so it cannot end" | Call **Start Session** first. To leave or close the session, use **Destroy Session** |
| "The session ... cannot be made smaller than that" | There are more players in the session than the places you asked for |
| "The session filter … which is not possible" | Choose one of the comparisons that the text lists |
| "The project has no online service with sessions" | Add `DefaultPlatformService=SteamCore3` under `[OnlineSubsystem]` in `DefaultEngine.ini`. [SteamCore 3 Project Setup](../getting-started/project-setup.md) does it for you |
| "… uses Near, which only works when you search Steam lobbies or the local network" | Use **Greater or Equal** and **Less or Equal** for dedicated servers on Steam |
| **Found** is false for a value that exists | It was saved with another type. A text such as `Arena` is not a number |
| A banned player gets in, or **Get Bans** is empty although you call **Set Bans** | The nodes are in **Event Init** in the Game Instance, where the subsystem does not exist yet. The log says *Accessed None*. Move them to **Event BeginPlay** in your Game Mode, see section 8 |
| **Set Lobby Value** gives false | Only the owner of the lobby can change it. The log says if the key or the value was too long |
| **Kick Player** gives false | **Problem** has the reason. Most often it was called on a client |
| **Server Travel** gives false | **Problem** has the reason. Most often it was called on a client, or a travel is already on its way |
| A banned player still gets in | The ban list is empty after a restart until you call **Set Bans**. Also check the net driver, see section 8 |
| **Get Server Public IP** says that Steam has not found it | Wait for **On Server Logged on** and try again after a few seconds |
| **Get Server Public IP** says that a LAN server does not log on | Steam only knows the address of a server that uses Steam. Players on the local network use the address of the server's computer |

A session node always ends once: **On Success** or **On Failure**. **Info > Message** has the reason, also when the online service or Steam refused the call. When Steam gave a result code, it is in **Info > Result Code** and **Info > Result Name**. A message that ends with "Nothing was sent to Steam" means that the input was wrong. An answer that never comes ends the node after three minutes.

Every session node has the output **Async Action**. Save it in a variable and call **Cancel** on it when the player changes their mind. **On Failure** then runs with **Info > State** set to **Cancelled**.

- **Create Session With Properties**: the session is taken back, also if Steam says yes later. You can create a new session at once.
- **Find Sessions With Filters**: the search stops. If another node waits for the same search, that node still gets its answer.
- **Update Session Properties**, **Update Session Options**, **Start Session** and **End Session**: only the waiting stops. A change that was sent stays.

The same happens when the three minutes run out. A node that has already ended cannot be cancelled. Use **Destroy Session** then.

## 13. Settings and Steamworks

There are no settings of their own. The session nodes use the online service that your project has chosen.

Nothing special is needed in Steamworks for sessions, filters, bans and travel. Stats must exist under **Stats & Achievements** and be published.

## 14. Limits

- **Bind Steam Callback** works in event graphs and in macros that are used there, not in functions.
- With **Enable Local Matchmaking in PIE** on, events from Steam never come, because Steam is not used. Test **Bind Steam Callback** with that setting off and Steam running, or in the packaged game. SteamCore's own events, for example those under **Multiplayer** and **Player Party**, do come.
- A search gives at most 500 sessions.
- There is room for 10,000 bans and 10,000 players with a reserved place. Values are kept for 2,048 players, with 128 values each. After that, the values of the player who has been unused for the longest time are forgotten.
- A reason can be 256 characters.
- A server can only ban a player whose Steam ID it knows.

## 15. Leave it out

Do not use the nodes, and nothing happens. **SteamCore Player Access** lets everybody in until you give it a ban, a reserved place or a rule.

The special nodes only exist in the editor. When you package the game, they have become ordinary function calls, and nothing from the editor is included.
