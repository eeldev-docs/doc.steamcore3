---
sidebar_label: Reconnect and Rejoin
sidebar_position: 1.7
format: md
---

# Reconnect and Rejoin

There are two ways back into a game that a player has left:

- **Automatic reconnect** starts by itself when the connection breaks. It is off until your game turns it on.
- **Rejoin Last Game** is a button for the player. It works from the start, also after the player chose to leave.

| You want | Use | C++ needed |
|---|---|---|
| Turn on automatic reconnect | **Set Reconnect Options**, once | No |
| A finished window with the countdown | Nothing extra. **SteamCore Multiplayer Menu** shows it | No |
| The same window in your own menu | **SteamCore Reconnect Dialog** in the UMG Palette | No |
| A **Rejoin Last Game** button | Nothing extra. The menu shows it when there is a game to return to | No |
| Your own window | The nodes and events in section 7 | No |
| The same from C++ | [Party, Quick Play and reconnect in C++](party-in-cpp.md) | Yes |

Set up the project first, as in section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md). This version is built for Unreal Engine 5.9. It has automatic tests with several players in local matchmaking and with a stand-in for Steam. **It has not been tested with real Steam accounts yet.**

Both ways need the host to be there still. **Host migration does not exist.** When the host leaves, the match is over for everyone.

## 1. Turn on automatic reconnect

Add this to the Level Blueprint of your menu map. The target is **Get SteamCoreMultiplayerSubsystem**.

```text
Event BeginPlay
  > Set Reconnect Options
      Options    Make Steam Core Reconnect Options
                   Enabled   on
```

![Blueprint graph: Turn on automatic reconnect, Event BeginPlay](images/bp-reconnect-on.png)

The options stay when the map changes, until the game closes. Calling the node again does not disturb a reconnect that is going on. Do not use **Event Init** in the Game Instance. Unreal runs it before the subsystems exist, so the node does nothing there.

**Show Reconnect** in the menu shows the window. It does not turn on automatic reconnect. Only **Set Reconnect Options** does.

| Option | Default | What it does |
|---|---|---|
| Enabled | **Off** | Automatic reconnect |
| Max Attempts | 5 | How many times to try, 1 to 50 |
| First Wait | 3 seconds | The wait before the first attempt, 0.5 to 120 |
| Longest Wait | 15 seconds | The wait doubles after each failed attempt, up to this, 0.5 to 120. It is never shorter than **First Wait** |
| Time Limit | 90 seconds | When to give up, counted from the first countdown, 5 to 900 |

With the default values the waits are 3, 6, 12, 15 and 15 seconds. A number outside its range is moved to the nearest allowed value.

Turning **Enabled** off while an automatic reconnect runs cancels it.

## 2. When it starts, and when it does not

Automatic reconnect starts only when all of this is true:

- **Enabled** is on.
- The player was a guest, and had come all the way into the game.
- The connection broke without a word from the host. That is a time-out, a network that went away, or Steam that stopped on this computer. A change of map that failed on the way for this player also counts.
- SteamCore 3 can check that it is the same game, see section 8.
- In a game that a player hosts on Steam: the lobby of the match was not lost first while Steam still worked, see below.

It never starts in these cases:

| What happened | Why not |
|---|---|
| The player chose **Leave Game** or **Cancel** | The player wanted out. **Rejoin Last Game** still works |
| The host removed or banned the player | The host has decided |
| The host closed the game, or left | There is nothing to come back to |
| The host refused the player at the door, for example a wrong password | The host has decided |
| The host has another version of the game | It would fail again |
| The player was the host | Nobody else has the match |
| The first join never succeeded | There was no game to return to. Use **Retry** |
| The match ended, and everyone went back to the lobby | The match is over |
| Steam works, and says that the player is no longer in the lobby of the match | The player leaves the match with **Connection Lost**, see below. **Rejoin Last Game** can still work |
| The lobby has a new owner | It is no longer the same host |
| The server is known only by its address | Another server can have taken the address |
| The player hosted, joined or accepted an invitation before the countdown started | The player has chosen something else |

To Unreal, a host who closes the game and a player who writes `disconnect` in the console look the same. Neither starts a reconnect.

**On Steam, the lobby can be lost before the connection.** Every game that a player hosts on Steam has a lobby, also with **Direct Join**. SteamCore 3 checks once each second that the player is still in it. If not, the player leaves the match. What happens then depends on Steam on the player's computer:

- Steam is offline or has stopped. The connection was lost, so automatic reconnect starts and waits until Steam is back.
- Steam is online. The player was taken out of the lobby, and automatic reconnect does not start.

How often the lobby is lost before the time-out has not been tested with real Steam accounts. So always show **Rejoin Last Game** too.

## 3. The countdown

While automatic reconnect waits, the player stands in the return map, as after every lost connection. The match opens again when an attempt succeeds.

| Node | What it does |
|---|---|
| **Reconnect Now** | Makes the next attempt at once. It works only during the countdown and returns false otherwise. The limits stay the same |
| **Cancel Reconnect** | Stops. The game is still remembered, so **Rejoin Last Game** works afterwards |
| **Leave Game**, **Cancel** | Stop it too |
| **Cancel Party Start** | Stops it when the party still starts the game together. The player leaves the game and its lobby |

If the player hosts, joins, searches, starts Quick Play, or accepts an invitation to a game or a party during the countdown, the reconnect is cancelled and the new action goes on. An invitation that only arrives changes nothing. A player who is still in a lobby is asked before leaving it for a friend's game, as always.

- If your game opens another map during the countdown, the reconnect is cancelled too.
- A search that was already running when the connection broke is finished first. The countdown starts after it.
- **Retry** changes nothing here when there is nothing to retry.

## 4. Attempts and limits

It gives up when **Max Attempts** have failed, or when **Time Limit** is reached, also in the middle of an attempt. After the time limit, the message is *The connection to the game could not be restored in time.* After the last attempt, the message says why that attempt failed.

| The attempt failed because | What happens |
|---|---|
| The game is full, does not answer, is not ready, or cannot be found right now | The next attempt, after a longer wait |
| The host still has the player's earlier connection | Tried again. **It does not count as an attempt**, and the wait does not grow |
| Steam or the network is not available on this computer | Looked at once each second. It does not count as an attempt |
| Steam says that the game is gone, or it has another host | It stops. On a LAN, a game that is gone looks like one that does not answer, so all attempts are used |
| The host says no, for example with a reason of its own | It stops |
| The lobby is there, but the match has ended | It stops with *The match has ended.* |
| The account or the online service has changed | It stops |

The time limit stands still while the player types a password.

### The earlier connection

The host does not notice at once that a player is gone. Until it does, the player's earlier connection stays in the game and the first attempts can be refused.

| Connection | How long |
|---|---|
| Steam | About 10 to 18 seconds |
| LAN, or a server that is joined by its IP address | Up to about 60 seconds |
| In the editor | Until the connection is closed. The editor does not use network time-outs |

- **On a LAN, keep Time Limit at 90 seconds or more.**
- In a full game, the earlier connection takes the player's own place until then.
- On Steam, a host that does not check player tickets can have the player twice for that time. If your Game Mode saves or gives out things when a player joins, check the player's ID there. [Authentication](authentication.md) describes the tickets.
- To Unreal, the player leaves and a new player joins. A Game Mode that is based on **Game Mode** keeps the old Player State for five minutes and gives it back to the same player. One that is based on **Game Mode Base** does not. **Your game must restore the rest, such as the character, its position and its items.**
- With [player choices](player-choices-and-map-vote.md#10-a-player-who-leaves-and-comes-back), the server gives back the team, the character and the other choices if they are still free. It remembers them for **Choice Return Time**, 120 seconds from the start.
- With [match chat](match-players-and-chat.md#8-when-the-connection-is-lost-and-when-the-map-changes), the chat is paused meanwhile and opens again. Messages that were sent while the player was away do not come afterwards.

## 5. The order of the events

A connection that breaks and comes back:

1. **On State Changed** with **Leaving**. **On Error** with **Connection Lost**. **Is Reconnecting** is still false.
2. The return map opens. **On State Changed** with **Idle**. After a match from a lobby, it is **In Lobby**, because the player is back in the lobby.
3. **On Reconnect Changed** with **Waiting**, **Attempt** 1 and **Seconds to Next Attempt**. It comes again for each second.
4. **On Reconnect Changed** with **Joining**. Then **On State Changed** and **On Join Started**, as for every join. **On Join Started** does not come when the player goes back from the lobby.
5. **On Connected**.
6. **On Reconnect Changed** with **Succeeded**. **On Reconnect Finished** with **Succeeded** on.

- A failed attempt gives **On Reconnect Changed** with **Waiting**, and the reason in **Error** and **Message**. **Attempt** grows only when the attempt counted, see section 4. **On Error** and **On Cancelled** do not come for it.
- When it gives up or is cancelled, **On Reconnect Finished** comes once, with **Succeeded** off.
- **On Error comes first, before anybody knows if a reconnect starts.** If your menu shows a box for each error, show nothing for **Connection Lost** when automatic reconnect is on. Use **On Reconnect Finished** for the final answer. When no reconnect starts, that event does not come. The menu then opens as usual, and **Get Last Error Message** still has the text.

## 6. The finished window

**SteamCore Multiplayer Menu** shows it by itself. Turn it off with **Show Reconnect** if you make your own. In a menu that you build yourself, drag **SteamCore Reconnect Dialog** from the Palette, category **SteamCore 3**. It is invisible until it is needed.

It shows the reason, the name of the game, the countdown, which attempt it is, and the buttons **Retry Now** and **Cancel**. When it is over without success, it shows why, with **Return to Menu** (or **Return to Party**) and, if it still can work, **Rejoin**. **Rejoin Last Game** uses the same window, without the countdown and **Retry Now**. **Retry Now** does what the node **Reconnect Now** does.

The window must be in the widget that you show in the **return map**, because the match map is gone at that time.

| Property | Default | What it does |
|---|---|---|
| Take Focus | On | The window takes the focus when it appears, so that gamepad and keyboard work |

| Node or event | |
|---|---|
| **Is Shown** | If the window is visible |
| **Cancel** | The same as the button |
| **Dismiss** | The same as **Return to Menu**. It works only when there is a result |
| **On Shown**, **On Hidden** | When it appears and disappears |
| **On Return Requested** | The player pressed **Return to Menu** or **Return to Party**. Show your first page here |

## 7. Your own window

Every **Target** is **Get SteamCoreMultiplayerSubsystem**. The match and the menu are different maps, so read the status when your widget is created. It can have missed the first events.

```text
Event Construct
  > Bind Event to On Reconnect Changed      Event: Show Reconnect
  > Bind Event to On Reconnect Finished     Event: Hide Reconnect
  > Get Reconnect Status                    call Show Reconnect with it if Is Reconnecting is true

Show Reconnect (Status)
  > Set Text (CountText)                    Status.Seconds to Next Attempt
  > Set Text (ReasonText)                   Status.Reason

On Clicked (NowButton)
  > Reconnect Now

On Clicked (CancelButton)
  > Cancel Reconnect

Hide Reconnect (Succeeded, Status)
  > Set Text (ReasonText)                   Status.Message
```

![Blueprint graph: Your own window, Event Construct, part 1 of 2](images/bp-reconnect-window-1.png)

![Blueprint graph: Your own window, Event Construct, part 2 of 2](images/bp-reconnect-window-2.png)

| Value in Status | Means |
|---|---|
| Phase | **Waiting**, **Joining**, and then **Succeeded**, **Failed** or **Cancelled**. **None** before the first time |
| Run Number | Grows by one each time, so that you can tell two reconnects apart |
| Attempt, Max Attempts | Which attempt is next or going on, and how many there can be |
| Seconds to Next Attempt | Whole seconds, 0 while it joins |
| Is Manual | On for **Rejoin Last Game**, off for automatic reconnect |
| Server Name | The game |
| Reason | Why the connection broke. Empty for **Rejoin Last Game** |
| Error, Message | Why the last attempt failed. **Message** can be shown to the player |

## 8. Rejoin Last Game

```text
On Clicked (RejoinButton)
  > Rejoin Last Game      Target: Get SteamCoreMultiplayerSubsystem
```

![Blueprint graph: Rejoin Last Game, On Clicked (RejoinButton)](images/bp-reconnect-rejoin.png)

It makes one attempt, without a countdown. It works when automatic reconnect is off, and also after **Leave Game**. The player cannot be in a game or a lobby.

| Node | Gives |
|---|---|
| **Can Rejoin Last Game** | If the button can be used now, and the reason if not |
| **Get Last Game** | The name, the map, the time in UTC, and if it used a lobby or a password. False when there is none |
| **Forget Last Game** | Removes it, for example when the match has ended |
| **Rejoin Last Game** | True when the attempt started |

The events are **On Reconnect Changed** with **Joining** and **On Reconnect Finished**, with **Is Manual** on. **When the node returns false, look at On Reconnect Finished, not at On Error.** It has come before the node returns, with the reason in **Message**. If a rejoin or a reconnect is already going on, no event comes.

**Can Rejoin Last Game** looks at what this computer knows. It does not ask the host. The game can be full or gone when the player presses the button, and **Message** then says so.

### Rejoin is not Retry

| | **Retry** | **Rejoin Last Game** |
|---|---|---|
| Repeats | The last action that failed: host, join or search | The last game that the player was in |
| After a failed join | Works, if the same join can be tried again | Works only if there was an earlier game |
| After a lost connection | Returns false | Works |
| After **Leave Game** | Returns false | Works |

### What is remembered

- Only the last game that the player joined and came all the way into.
- Only in memory. **When the player closes the game, it is forgotten.**
- **Never the password**, tickets, or the **Travel Options** from **Join Dedicated Server**. If a server needs its own travel options, join it with **Join Dedicated Server** again.
- It stays after **Leave Game**, after a lost connection, and when the host closed the game. In the last case the rejoin fails.
- A new game replaces it. It is removed when the player hosts, when Steam says that the game is gone or has another host, and by **Forget Last Game**.
- It is also removed when the host refuses or removes the player with a reason, as **Kick Player** and **Ban Player** do. When the host removes a player without a reason, for example with Unreal's own kick, the game stays and the button can be shown. Your game's own rules then decide if the player gets in.

### Is it the same game?

Another match can have the same name or the same address. SteamCore 3 therefore compares an identity, and stops when it is another one.

| Game | What is compared |
|---|---|
| Hosted on Steam with **Direct Join** | The lobby on Steam and its owner |
| Hosted on Steam with **Lobby Before Match** | The lobby on Steam and its owner. When automatic reconnect goes back from the lobby, it must also be the same match. If the next match has started, the reconnect ends and the player follows the lobby as usual |
| LAN and local matchmaking | The ID of the session and the host. If the host starts a new match, it is another game |
| Dedicated server | The server is asked again, and its Steam ID must be the same |
| A server that is known only by its address | Cannot be checked, so there is no reconnect and no rejoin. Join it again from [Server List](server-list.md) or by its address |

### Why a rejoin can be refused

| Message | Do this |
|---|---|
| There is no earlier game to rejoin. | Hide the button. The finished menu does |
| The last server has no identity that can be checked. Join it again from the server list or by its address. | See the table above |
| The last game was played with another account or online service. | The player signed in to another account |
| Leave the current game first. | The player is in a game or a lobby |
| Your party is starting a game. Cancel that first. | Wait, or cancel |
| Quick Play is looking for a game. Cancel it first. | Wait, or cancel |
| The game no longer exists. | The host has left |
| The last game can no longer be joined. | The game has another host now |
| The game is full. | Another player took the place. Places are not kept for players who come back |

### Password

When the match has a password, the player is asked for it again, also when automatic reconnect runs. Be sure that your menu in the return map can ask: the finished menu does, and [Match Passwords](match-passwords.md) shows how to do it yourself.

### With a party

Reconnect and Rejoin are for one player. The party stays as it is, and the others play on.

- **The leader cannot start a new game while a member reconnects.** The reason is *Still in a game:* and the name. The member can cancel the reconnect, or the leader waits until it is over.
- **Return to Party** cancels the reconnect of the player who calls it. When the leader calls it during the party's match, it cancels the reconnect of every member.
- A member who fell out of the party's game can also use **Join Party Game**, see [Parties](parties.md).

## 9. In the editor and on Steam

| | Local matchmaking | Steam | LAN |
|---|---|---|---|
| **Rejoin Last Game** after **Leave Game** | Yes, try it here | Yes | Yes |
| Automatic reconnect | Yes, but the editor has no network time-outs, so a lost connection is hard to cause | Yes. When the lobby is lost first, it depends on Steam, see section 2 | Yes |
| Back to a match from a lobby | No lobbies | Yes | No lobbies |

Try this in the editor with two players: join a game, choose **Leave Game**, and then **Rejoin Last Game**.

To test automatic reconnect, use a packaged game on two computers. Turn off the network of the guest, wait until the return map opens and the countdown starts, and turn the network on again. The wait is as long as in the table in section 4, so on a LAN it takes about a minute. If no countdown starts on Steam, look for `LobbyLost` in the log, see section 2.

## 10. When something does not work

Search the log for `LogSteamCoreMultiplayer`. When a connection breaks, it says why it ended and `Automatic reconnect starts` or `Automatic reconnect does not start`.

| Problem | Do this |
|---|---|
| It never starts | Is **Enabled** on? Then look at the table in section 2. The most common reason is that the host closed the game. `LobbyLost` in the log means that Steam took the player out of the lobby. `ServiceStopped` means that Steam itself went away, and then it does start |
| It starts, but nothing is shown | The menu or the window is not in the return map, or **Show Reconnect** is off |
| Two messages for one lost connection | Your menu shows **On Error** too, see section 5 |
| It gives up too early on a LAN | The host still had the earlier connection. Make **Time Limit** longer, see section 4 |
| **Rejoin Last Game** is not in the menu | There is no game to return to. **Can Rejoin Last Game** gives the reason |
| The player comes back without score or items | Unreal sees a new player, see section 4. Your game must restore them |
| The player comes back in another team | Another player has taken the place, or **Choice Return Time** is over. See [Player Choices and Map Vote](player-choices-and-map-vote.md#10-a-player-who-leaves-and-comes-back) |

## 11. Good to know

- Automatic reconnect runs only while the game runs. A game that crashed or was closed cannot reconnect or rejoin.
- No place is kept for a player who is away. The server remembers the player's team and other choices for a while, but another player can take them.
- **Get Last Error** says **Connection Lost** during the countdown. For the final answer, read **Get Reconnect Status**.
- A dedicated server never reconnects to anything. The nodes are for players.
- Automatic reconnect to a dedicated server does not send the **Travel Options** from **Join Dedicated Server** again. If your server needs them, let the player join with **Join Dedicated Server** instead.
- If you turn off **Show Rejoin Last Game** and never call the nodes, nothing here changes how your game works.
