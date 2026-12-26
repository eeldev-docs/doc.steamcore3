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

**It ends in four ways:** with **Unbind Steam Callback**, with **Unbind All Steam Callbacks**, when the object is removed or its level is unloaded, and when the game ends. An object that lives through a travel, for example the game instance, keeps its bindings.

```text
Event Construct
  > Bind Steam Callback        On Lobby Invite
  > Set Invite Binding         Binding

The player turns off invites
  > Unbind Steam Callback      Binding: Invite Binding
```

**Is Steam Callback Bound** tells you if a binding is still active.

**Each game instance has its own events.** With two players in Play In Editor, each player only gets its own.

### When Unreal's own Assign is enough

The events are also ordinary Blueprint events on subsystems. Get **SteamCore Matchmaking Events**, drag from it and choose **Assign On Lobby Invite**. That gives the same event.

| Use | When |
|---|---|
| **Bind Steam Callback** | You want one node, you want it to end by itself, or the graph can run more than once |
| **Assign** or **Bind Event** on the subsystem | You work in a function, you want a custom event that already exists, or you want to bind several events from one subsystem |

With **Assign** you unbind yourself. If you run it twice, the event runs twice.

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

Join with Unreal's own **Join Session** node, or with the finished menu. **Destroy Session** is also Unreal's own.

| Node | What it does |
|---|---|
| **Update Session Properties** | Changes the values you name, removes the names in **Names to Remove**, and leaves everything else |
| **Get Current Session Property** | Reads a value of the session that this player is in |
| **Get All Session Properties**, **Get All Current Session Properties** | Lists all your values. SteamCore's own values are left out |
| **Has Session** | If there is a session with this name |
| **Is Player in Session**, **Get Session Players** | Who is registered in the session |
| **Can Use Session Filter** | Tells you if a filter can be used, and why not |

### Which comparisons work

| Type | Equal, Not Equal | Greater, Less and so on | Near | In List, Not in List |
|---|---|---|---|---|
| Integer, Byte, Enum | Yes | Yes | Yes, in Steam lobbies | No |
| Integer64, Float | Yes | Yes | No | No |
| Boolean | Yes | No | No | No |
| String, Name | Yes | No | No | Yes |

For a list, write the texts with a semicolon between them: `Arena;Harbour`.

**Near** does not remove any session. Steam puts the closest number first. It only works for lobbies, not for dedicated servers.

Steam itself compares Integer, Byte and Enum values, and texts and Booleans with **Equal** and **Not Equal**. SteamCore compares Integer64, Float and lists afterwards, in the sessions that Steam sent. Such a search can therefore miss a session when many are open. Use a filter that Steam compares for the most important value.

### How far away

**Distance** in the search options tells Steam how far from the player it searches for lobbies. **Worldwide** is the default. **Close** and **Default** search near the player, and **Far** searches about half the world. A dedicated server or a LAN game has no distance, so the option is not used there.

### Names

- A name can be 255 bytes. Upper and lower case do not matter.
- Names that start with `sc3_`, and names with the character `|`, belong to SteamCore.
- Every name can be used once in a session, and once in a search.

### In the finished menu

The host options have **Session Properties**, and **Find Games with Filters** on the multiplayer subsystem searches with filters. See [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md).

## 5. Lobbies and stats

A session is one way to use a lobby. If you work with Steam lobbies directly, use the lobby nodes:

```text
The host changes the map
  > Set Lobby Value            Key: Map       Value: Harbour

The player opens the list of lobbies
  > Add Lobby List Filter      Key: Level     Comparison: Greater or Equal   Value: 10
  > Request Lobby List
```

- Only the owner of the lobby can use **Set Lobby Value**. **Set Lobby Member Value** changes your own values.
- **Get Lobby Value** reads what Steam has already sent. For a lobby that you are not in, call **Request Lobby Data** and wait for **On Lobby Data Update**.
- Steam's list can filter an Integer with every comparison except lists. It can filter a Boolean, String or Name with **Equal** and **Not Equal**. It cannot filter an Integer64 or a Float.
- A key can be 255 bytes and a value 8191 bytes.

```text
When the player wins
  > Add To Stat                Stat Name: NumWins     Value: 1
  > Store SteamCore Stats
```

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
| **Get Connection Status** | Offline, connecting, connected, listen server or dedicated server. Also the address, the server's Steam ID, the ping, the number of players and if a travel is on its way |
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

**Server Travel** keeps a listen server open for its players. It uses seamless travel when your game mode has **Use Seamless Travel** on.

## 8. Decide who may join

Get **SteamCore Player Access** on the server. It works with your own game mode. You do not have to change its parent class.

```text
Event Init (your Game Instance)
  > Set Bans                   Bans: from your save game
  > Set Reserved Slots         Slots: 2
  > Set Players with Reserved Slot     your friends or moderators

On Bans Changed (SteamCore Player Access)
  > your save game             Bans: Get Bans
```

| Node | What it does |
|---|---|
| **Kick Player**, **Kick Player by Steam ID** | Removes a player and shows the reason. Only the server can do it, and the host cannot be removed |
| **Ban Player** | Keeps a player out. **Duration Minutes** 0 is for ever. **Kick** also removes the player now |
| **Unban Player**, **Is Player Banned**, **Get Bans**, **Set Bans** | The list of bans |
| **Set Reserved Slots**, **Set Players with Reserved Slot** | Keeps the last places for players in your list |
| **Set Join Rule**, **Clear Join Rule** | Your own check. Return an empty text to let the player in, or the reason to refuse |
| **On Player Refused**, **On Player Kicked** | Tells your server what happened |

- **The ban list is not saved for you.** Save **Get Bans** and give it back with **Set Bans** when the server starts.
- **Your join rule must answer at once.** It cannot wait for a web server. The player sees the text that you return.
- **Let the server decide.** When a player presses a kick button, send it to the server with a Server event, and check there that this player may do it.
- The checks run before Unreal lets the player in. Your game mode's own **PreLogin** still runs, and so does Unreal's check for a full server.
- **If your game mode is written in C++ and overrides `PreLogin`, call `Super::PreLogin`.** Bans, reserved places and the join rule are checked there. Without the call, SteamCore checks them just after the player has entered and removes a player who may not be there, and the log says so once. The Steam check before entry does not depend on it.
- With **SteamCore3SocketsNetDriver**, Steam has already proved which account the connection belongs to. With Unreal's IP driver, a changed game can say another Steam ID. Turn on **Verify Players Before Entry on IP** there. See [Steam Authentication](../multiplayer/authentication.md).
- A player without a Steam ID, for example in a game on the [local network](../multiplayer/lan-multiplayer.md), cannot be banned by Steam ID.

### Keep data through a travel

**Set Player Value** and **Get Player Value** remember values for a Steam ID on the server. They are kept through every kind of travel, also when Unreal makes a new player state.

```text
The match is over (on the server)
  > Set Player Value           Steam ID: Get Steam ID from Player State
                               Key: Score     Value: 1200

On Post Login in the next map
  > Get Player Value           Key: Score     Value > your new player state
```

The values are only on the server and are not sent to the players. They are gone when the game closes. Use **Clear Player Values** when a player leaves for good, and **Clear All Player Values** when a new match series begins.

If you use seamless travel and your player state copies its own values, you do not need this.

## 9. In C++

Add the modules that you use to your `Build.cs`:

```csharp
PrivateDependencyModuleNames.AddRange(new string[] { "SteamCoreAPI", "OnlineSubsystemSteamCore3", "OnlineSubsystemUtils" });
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
| Listen for Controller Change | **Bind Steam Callback** with **On Steam Input Device Connected** and **Disconnected** | See [Steam Input](../steam-features/steam-input.md) |
| From Unix Timestamp | Unreal's own **From Unix Timestamp** | Times from SteamCore 3 are already dates |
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

## 11. When something does not work

**Error when you compile**

| Text | What to do |
|---|---|
| does not know the type of Value | Connect **Value** to a variable, or right-click the node and choose **Value Type** |
| uses the type … for Value, but … is … | Choose the same type on both sides, or put a conversion between them |
| cannot work: The session filter … which is not possible | Choose a comparison from the table in section 4 |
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
| "There is already a session with the name GameSession" | Use **Destroy Session** first, or **Update Session Properties** |
| "The project has no online service with sessions" | Add `DefaultPlatformService=SteamCore3` under `[OnlineSubsystem]` in `DefaultEngine.ini`. [SteamCore 3 Project Setup](../getting-started/project-setup.md) does it for you |
| "… uses Near, which only works when you search Steam lobbies" | Use **Greater or Equal** and **Less or Equal** for dedicated servers |
| **Found** is false for a value that exists | It was saved with another type. A text such as `Arena` is not a number |
| **Set Lobby Value** gives false | Only the owner of the lobby can change it. The log says if the key or the value was too long |
| **Kick Player** gives false | **Problem** has the reason. Most often it was called on a client |
| **Server Travel** gives false | **Problem** has the reason. Most often it was called on a client, or a travel is already on its way |
| A banned player still gets in | The ban list is empty after a restart until you call **Set Bans**. Also check the net driver, see section 8 |
| **Get Server Public IP** says that Steam has not found it | Wait for **On Server Logged on** and try again after a few seconds |

A session node always ends once: **On Success** or **On Failure**. **Info > Message** has the reason. A message that ends with "Nothing was sent to Steam" means that the input was wrong. An answer that never comes ends the node after three minutes.

## 12. Settings and Steamworks

There are no settings of their own. The session nodes use the online service that your project has chosen.

Nothing special is needed in Steamworks for sessions, filters, bans and travel. Stats must exist under **Stats & Achievements** and be published.

## 13. Limits

- **Bind Steam Callback** works in event graphs and in macros that are used there, not in functions.
- For local test players in Play In Editor, sessions, lobbies and stats are simulated. An event that the simulation does not have never comes there.
- A search gives at most 500 sessions.
- There is room for 10,000 bans and 10,000 players with a reserved place. Values are kept for 2,048 players, with 128 values each. After that, the values of the player who has been unused for the longest time are forgotten.
- A reason can be 256 characters.
- A server can only ban a player whose Steam ID it knows.

## 14. Leave it out

Do not use the nodes, and nothing happens. **SteamCore Player Access** lets everybody in until you give it a ban, a reserved place or a rule.

The special nodes only exist in the editor. When you package the game, they have become ordinary function calls, and nothing from the editor is included.
