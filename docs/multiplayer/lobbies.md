---
sidebar_label: Lobbies
sidebar_position: 2
format: md
---

# SteamCore Multiplayer Lobby

Let your players meet in a lobby before the match. They see each other, choose Ready and chat, while the host chooses the map and starts the game for everyone. The lobby stays during the match, so the players can come back to it and play again.

| You want | Use | C++ needed |
|---|---|---|
| A finished menu with a lobby | **SteamCore Multiplayer Menu** with **Start Mode** set to **Lobby Before Match** | No |
| Only the lobby, inside your own menu | **SteamCore Lobby** in the UMG Palette | No |
| Our lobby with your own player rows | **Lobby Member Widget Class** on the menu or the lobby | No |
| A lobby that is completely yours | The **SteamCore Lobby** subsystem | No |

Set up the project first, as in section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md). This version is built for Unreal Engine 5.9 and tested in the editor with a stand-in for Steam. The lobby, the match, a change of host and removing a player have also been tested on real Steam with two accounts on two computers. More than two players have not been tested on real Steam.

A menu without a lobby works as before. **Start Mode** is **Direct Join** until you change it.

**A lobby is not a party.** A lobby belongs to one host and that host's matches. A [party](parties.md) is a group of players who go to games together, with or without a lobby, and it stays when the lobby is gone. A player can be in both at the same time.

## 1. The first lobby, with nodes

A lobby is a Steam lobby. To try it you need a packaged game and two Steam accounts on two computers. In local matchmaking in the editor the menu offers **Direct Join** instead, see [Local matchmaking](../getting-started/local-matchmaking.md).

1. Open the Level Blueprint of your menu map and add:

```text
Event BeginPlay
  > Show Steam Multiplayer Menu
      Owning Player   Get Player Controller (0)
      Map             one of your maps
      Max Players     4
  > Set Start Mode    Lobby Before Match
  > Set Maps          the maps the host can choose
  > Set Game Modes    the game modes the host can choose
```

![Blueprint graph: The first lobby, with nodes, Event BeginPlay](images/bp-lobby-menu.png)

The last three nodes have the menu from the first node as **Target**. Leave out **Set Game Modes** if your game has only one mode, and **Set Maps** if it has only one map.

2. Check your maps and your menu in the editor first, with **Direct Join** and two windows, as in section 2 of [SteamCore Multiplayer UI](multiplayer-menu.md).
3. Package the game, as in [Before you test on Steam](../getting-started/project-setup.md#9-before-you-test-on-steam). Copy it to the second computer, and start Steam on both with different accounts.
4. In the first game: **Host Game**, then **Create Lobby**. In the second game: **Find Games**, select the game, **Join**, then **Ready**. In the first game: **Start Game**.

Both players are now on your map. Show the menu again in the game with the same nodes, for example from a pause key, and choose **Lobby**. There the host can choose **Return To Lobby**, which takes everyone back.

The menu map opens again after the match. The nodes above then show the menu, and it opens on the lobby page by itself.

## 2. Drag and drop in UMG

Place **SteamCore Multiplayer Menu** in a Widget Blueprint, as in section 3 of [SteamCore Multiplayer UI](multiplayer-menu.md). The lobby has its own category, **Lobby**:

| Property | What it does |
|---|---|
| Start Mode | **Direct Join** opens the map at once. **Lobby Before Match** opens a lobby first |
| Game Modes | The game modes the host can choose. Leave it empty if you have only one |
| Lobby Visibility | Who can find a new lobby. The host can change it |
| Everyone Must be Ready | The host can start only when all other players are ready |
| Min Players to Start | The smallest number of players in a match, including the host |
| Allow Join During Match | New players can join while a match is running |
| Lobby Widget Class | Replace the whole lobby page with your own widget, see section 4 |
| Lobby Member Widget Class | Replace the player rows, see section 5 |
| Show Player Choices | The players choose a team, a character and more here. It is off from the start. See [Player Choices and Map Vote](player-choices-and-map-vote.md) |
| Show Map Vote | The players vote for the map here. It is off from the start. See [Player Choices and Map Vote](player-choices-and-map-vote.md#5-the-map-vote) |

**Maps** and **Max Players** work as before. The host can change the map and the number of players in the lobby too.

Each game mode has three values:

| Value | What it is |
|---|---|
| Id | A short name that you never change, for example `Teams` |
| Display Name | The name the player reads. It can be localized |
| Travel Options | Added to the map's address when the match starts, for example `?game=/Game/Modes/BP_Teams.BP_Teams_C`. The **Travel Options** of the menu itself come first, from the menu of the player who hosts the match |

The menu does the rest:

- **Host Game** also shows **Mode** and **Visibility**, and its button is called **Create Lobby**.
- **Find Games** shows **In Lobby**, **Playing** or **Full** for each lobby. If a running match takes no more players, **Join** is disabled and the reason is shown.
- The lobby page opens by itself when the player has created or joined a lobby.
- **Back** goes to the main page and keeps the lobby. The button **Lobby** goes back to it, and **Leave Lobby** leaves it.

Give every menu in your game the same **Maps** and **Game Modes**, also a menu that you show during the match. The lobby uses the lists from the latest menu. A menu where both lists are empty changes nothing.

## 3. What the players can do

| | Host | Other players |
|---|---|---|
| Map, mode, visibility, number of players and the rule for Ready | Chooses | See the choice |
| **Ready**, **Not Ready** | Not needed. **Start Game** is the host's answer | Yes |
| **Start Game**, **Cancel Start** | Yes | No |
| **Join Match** | Not needed | While a match is running |
| **Return To Lobby** | Takes everyone back to the lobby | Takes only this player back |
| **Make Host**, **Remove Player** | Yes, see section 7 | No |
| Chat, **Invite Friends**, **Leave Lobby** | Yes | Yes |

- When a button is disabled, the lobby shows the reason, for example "1 player is not ready."
- The other players wait in the lobby until the host's map is open. Then they join the match by themselves. **Return To Lobby** also stops a connection that takes too long.
- A new map, a new mode, a new host and a finished match set everyone to **Not Ready**. A new player starts as **Not Ready**.
- With [player choices](player-choices-and-map-vote.md), a new choice sets only that player to **Not Ready**. **Start Game** waits until everybody has chosen what is required, also when **Everyone Must be Ready** is off.
- While a [map vote](player-choices-and-map-vote.md#5-the-map-vote) runs, the host cannot change the map or start. A vote for the map that is already chosen changes nothing for **Ready**.
- **Ready** in the lobby and **Ready** in the [party](parties.md) are two different answers. Players who come as a party choose **Ready** in the lobby again.
- If the start fails, everyone is still in the lobby and the host reads why.
- If a player loses the connection to the match but not to the lobby, the player is back in the lobby and can choose **Join Match**.
- If the host leaves a lobby, another player becomes the host. In a lobby with a password, only a player who has been let in can, see [Match Passwords](match-passwords.md), section 6. If the host leaves during a match, that match ends for everyone. The other players are still in the lobby, and the new host can start again.

| Visibility | In Find Games | Friends can join from the friends list | By invitation |
|---|---|---|---|
| Public | Yes | Yes | Yes |
| Friends Only | No | Yes | Yes |
| Private | No | No | Yes |

A lobby can also have a password, whatever its visibility is. A player who has not given it is shown as **Waiting for approval** and stays outside the match. When the host changes, the new host chooses a new password or opens the lobby. See [Match Passwords](match-passwords.md), section 6.

The finished menu shows an incoming invitation between its title and its pages, and **Accept** leads to the lobby page, unless you turn off **Show Invites** on the menu. [Friends and invitations](friends-and-invitations.md) describes the rest.

## 4. The lobby inside your own menu

Drag **SteamCore Lobby** from the Palette, category **SteamCore 3**. It shows the lobby that the player is in, no matter how the player got there.

| Property | What it does |
|---|---|
| Maps, Game Modes | What the host can choose |
| Max Players | The largest number of players the host can choose |
| Show Settings, Show Chat, Show Free Slots, Show Invite Friends | Turn off the parts that you do not want |
| Invite Automatically | Turn it off to show your own invite page in **On Invite Requested** |
| Lobby Member Widget Class | Your own player rows, see section 5 |
| Show Player Choices, Choice Entry Widget Class | The choices of the players. Off from the start. You can also place **SteamCore Player Choices** anywhere on your page and leave this off |
| Show Map Vote, Vote Options, Vote Entry Widget Class | The vote. Off from the start. You can also place **SteamCore Map Vote** anywhere on your page and leave this off |

**SteamCore Host Game** has the same category **Lobby** as the menu. **SteamCore Server Browser** needs no settings for lobbies.

Show your lobby page when the player enters a lobby, and go back when the player has left it:

```text
Event Construct
  > Bind Event to On Entered   Target: Get SteamCoreLobbySubsystem
  > Branch                     Condition: Is in Lobby, from Get SteamCoreLobbySubsystem
      True                     > show your lobby page
On Entered
  > show your lobby page
On Lobby Left (SteamCore Lobby)
  > show your main page        Reason: Left, Removed by Host or Connection Lost
```

![Blueprint graph: The lobby inside your own menu, Event Construct, part 1 of 2](images/bp-lobby-enter-1.png)

![Blueprint graph: The lobby inside your own menu, Event Construct, part 2 of 2](images/bp-lobby-enter-2.png)

**Is in Lobby** is needed because the player can still be in a lobby when your menu is made, for example after a match.

If players use a gamepad or a keyboard, call **Focus First Control** on the lobby when you show it.

### Your own lobby page in the finished menu

Choose any Widget Blueprint in **Lobby Widget Class**. The menu keeps its title, its Back button and its other pages, and it still opens the page by itself.

- The page can contain **SteamCore Lobby** with your own graphics around it. The component uses its own settings, so set **Maps**, **Game Modes**, **Max Players** and **Style** in your page. Use the same lists as on the menu.
- A page without our component uses the subsystem, see section 6.

## 5. Your own player row

1. Create a Widget Blueprint with the parent class **SteamCoreLobbyMemberWidget**.
2. Build the row. Set what it shows in these events:

```text
On Member Changed (New Member)
  > Set Text (Name)            Name, from New Member
  > Set Text (Status)          Get Lobby Member Status Text (New Member)
  > Set Visibility (Crown)     visible when Is Host, from New Member
On Avatar Changed (New Avatar)
  > Is Valid (New Avatar)
      Is Valid                 > Set Brush from Texture (Picture)   New Avatar
      Is Not Valid             > show your own placeholder
On Selected Changed (Is Selected)
  > Set Brush Color            your highlight color when Is Selected
```

![Blueprint graph: Your own player row, On Member Changed (New Member), part 1 of 2](images/bp-lobby-row-1.png)

![Blueprint graph: Your own player row, On Member Changed (New Member), part 2 of 2](images/bp-lobby-row-2.png)

3. Choose the class in **Lobby Member Widget Class** on the menu or the lobby.

- A click selects the row, and the host then finds **Make Host** and **Remove Player** in the lobby. For buttons inside the row, call **Make Host** and **Remove Member**, and show them only when **Can Manage Member** is true. To select from your own control, call **Select Member**. A button inside the row needs the mouse or Tab. **Make Host** and **Remove Player** in the lobby work with a gamepad for the selected player.
- **Get Lobby Member Status Text** gives **Ready**, **Not Ready** or **Asked to leave**. It is empty for the host.
- To show what the player has chosen, use **On Choices Changed** and **Get Choices Text**. **Has Choices** is false when your game has no choices. See [Player Choices and Map Vote](player-choices-and-map-vote.md).
- The picture often comes later than the name. **On Avatar Changed** then runs again.
- Rows are reused. Set everything the row shows in these events, and clean up in **On Released**.
- Show the name in an ordinary **Text** widget, never in a **Rich Text Block**. A player can write anything in a Steam name.
- You can put our row, **SteamCore Lobby Member**, inside your own. It follows the player of the row. Outside a row it shows nothing until you call **Set Member**.
- A class with another parent gives an error in the Widget Blueprint, and the standard row is used.

## 6. A lobby that is completely yours

The subsystem does the work, and the finished widgets use the same functions. Right-click in a graph and choose **Get SteamCoreMultiplayerSubsystem** or **Get SteamCoreLobbySubsystem**.

The first one creates, finds and joins, as in section 7 of [SteamCore Multiplayer UI](multiplayer-menu.md). Only the options for **Host Game** are new:

```text
Create Lobby button
  > Host Game                  Target: Get SteamCoreMultiplayerSubsystem
      Map, Max Players, Server Name
      Start Mode               Lobby Before Match
      Lobby                    Visibility, Everyone Must be Ready, Min Players to Start,
                               Allow Join During Match, Maps, Game Modes, Game Mode
```

![Blueprint graph: A lobby that is completely yours, Create Lobby button](images/bp-lobby-create.png)

**Maps** and **Game Modes** are what the host can choose later. **Game Mode** is the **Id** of the first choice. **Join Server** joins a lobby in the same way as any other game.

The second one has everything that happens in the lobby:

```text
Event Construct
  > Set Allowed Choices        Maps, Game Modes: the same lists as above
  > Bind Event to On Entered, On Changed, On Message, On Left and On Error

On Entered, On Changed
  > Get Lobby                  map, mode, visibility, phase, players, host
  > Get Members                run it once, then a loop makes one row for each player
  > Can Start Game             enable your Start button, or show the Reason

Ready button
  > Set Ready                  on
Start button
  > Start Game
Send button
  > Send Chat Message          the player's text
On Message (Message)
  > add a line with Sender Name and Text
Leave button
  > Leave Lobby

On Left (Reason)
  > show your main page
On Error (Error, Message)
  > show the Message
```

![Blueprint graph: A lobby that is completely yours, Event Construct, part 1 of 4](images/bp-lobby-page-state-1.png)

![Blueprint graph: A lobby that is completely yours, Event Construct, part 2 of 4](images/bp-lobby-page-state-2.png)

![Blueprint graph: A lobby that is completely yours, Event Construct, part 3 of 4](images/bp-lobby-page-state-3.png)

![Blueprint graph: A lobby that is completely yours, Event Construct, part 4 of 4](images/bp-lobby-page-buttons.png)

Call **Set Allowed Choices** in every player's game, because another player can become the host.

Call **Set Host Travel Options** in every player's game too, if your matches need travel options that are not in a game mode. They are used only if that player becomes the host of a lobby that somebody else created. The player who creates the lobby uses **Travel Options** in the options for **Host Game**. The options of the earlier host are never sent to anyone. The finished menu does this by itself with its own **Travel Options**.

| The player wants to | Call | Ask first |
|---|---|---|
| Be ready, or not | **Set Ready** | **Can Set Ready** |
| Change the lobby | **Set Map**, **Set Game Mode**, **Set Visibility**, **Set Max Players**, **Set Everyone Must be Ready** | **Can Change Settings** |
| Start, or stop a start | **Start Game**, **Cancel Start** | **Can Start Game** |
| Join a running match | **Join Match** | **Can Join Match** |
| Go back from a match | **Return to Lobby** | **Can Return to Lobby** |
| Invite a friend | **Invite Player** | **Can Invite** |
| Choose a password, or open the lobby | **Set Password**, **Open Lobby** | **Is Local Player Host** and **Waits for New Password**, from **Get Lobby**. If **Host Not Approved** is true, show only **Leave Lobby** |
| Manage another player | **Make Host**, **Remove Player** | **Is Local Player Host**, from **Get Lobby** |

Every **Can** node gives a **Reason** that you can show to the player. Ask again in **On Changed**, and in **On State Changed** on the multiplayer subsystem.

| Event | When |
|---|---|
| On Entered | The player is in a lobby |
| On Changed | Something about the lobby or its players changed |
| On Member Joined, On Member Left | Another player came or left |
| On Host Changed | Another player is the host. It is not sent for a player that is refused as the host, see **Host Not Approved** |
| On Message | A chat message, also from the player |
| On Error | Something failed. The message is short and meant for the player. If the host removed or refused the player with a reason, the message is that reason |
| On Left | The player is no longer in the lobby. **Reason** is **Left**, **Removed by Host** or **Connection Lost** |
| On Player Choices Changed, On Choice Refused, On Vote Changed, On Vote Finished and more | Only with choices or a vote. See [Player Choices and Map Vote](player-choices-and-map-vote.md#7-a-view-that-is-completely-yours) |

- A function that returns false did nothing. **Get Last Error Details** has the technical reason, for you and not for the player. It is also in the log, in the category `LogSteamCoreMultiplayer`.
- **Get Last Error Message** has the text for the player. It is the same text as in **On Error**.
- An error disappears when the player does something that works, for example **Set Ready**, and when the next match begins. A change by another player does not remove it. **Clear Error** removes it at once.
- The subsystem lives as long as the game. A new widget can read everything at once with **Get Lobby**, **Get Members** and **Get Messages**. The latest 100 messages are kept.
- **Get Members** and **Get Messages** have white execution pins. Run the node once and let the loop use its answer.
- **Time** in a chat message is in UTC, like all times in SteamCore. Use **As Time (from UTC)** to show it in the player's own time. In C++, use `FText::AsTime`.
- Closing or removing a widget never leaves a lobby. **Leave Lobby** does. **Leave Game** on the multiplayer subsystem leaves both the match and the lobby. None of them leaves the [party](parties.md). **Leave Party** on the **SteamCore Player Party** subsystem does.
- **Uses Lobby** on the multiplayer subsystem stays true during the whole match. **Get State** tells whether the player waits in the lobby, opens the map, connects or plays.
- While the map opens or the game connects, **Leave Lobby**, **Return to Lobby** and **Leave Game** return false. Call **Cancel** on the multiplayer subsystem first. The player is then back in the lobby.
- A chat message can have 1000 bytes in UTF-8. That is 1000 English letters, or about 330 Chinese characters. A longer message is not sent.
- Show chat in an ordinary **Text** widget, never in a **Rich Text Block**, and never use it as a command. Another player wrote it.
- **On Message** and **Get Messages** have the text as it was written, without a word filter and without mute. If **Match Chat** is on, the finished lobby shows filtered text and hides muted and blocked players. Your own view gets the same from **Get Chat History**, see [Match Players and Chat](match-players-and-chat.md#the-lobby-and-the-match-share-one-history).
- For pictures, choose **Get SteamCoreAvatarSubsystem** and call **Get Avatar**. It gives nothing until Steam has loaded the picture. Then **On Avatar Changed** tells you to call it again.

In C++, add `SteamCore3MultiplayerUI` to your `Build.cs`, include `SteamCoreLobbySubsystem.h` and call `GetGameInstance()->GetSubsystem<USteamCoreLobbySubsystem>()`. The Slate widgets `SSteamCoreLobby` and `SSteamCoreLobbyMember` are in `Public/Slate`.

## 7. Remove Player and Make Host

Steam has no function that throws a player out of a lobby. **Remove Player** therefore works like this:

| | What happens |
|---|---|
| In the lobby | The player's game is asked to leave. An ordinary copy of your game leaves at once, and the player reads "The host removed you from the game." Until then the row shows **Asked to leave** |
| In a match | The host's game disconnects the player |
| Afterwards | The player cannot join the same lobby again, and the host's game refuses the player in every match from it |

The host can also remove a player during the match, from the [match player list](match-players-and-chat.md#6-remove-a-player). The player is then removed from the lobby too.

A changed copy of your game can ignore the request and stay in the Steam lobby. It then uses a slot and can still read and write in the chat, but it does not get into the match. If that happens, create a new lobby.

**Make Host** gives the lobby to another player, who then chooses the map and starts the game. It works only between matches, because a match runs on the host's computer.

Both are one node on the lobby, with the player's ID from the row:

```text
On Clicked (RemoveButton)
  > Remove Player          Target: Get SteamCoreLobbySubsystem, Player Id: the player of the row

On Clicked (HostButton)
  > Make Host              Target: Get SteamCoreLobbySubsystem, Player Id: the player of the row
```

![Blueprint graph: On Clicked (RemoveButton)](images/bp-more-lobbyhost.png)

## 8. In the editor and on Steam

| | Play In Editor, local matchmaking | Packaged game |
|---|---|---|
| Players | **Player** and four characters, one for each window | The Steam accounts |
| Lobby and chat | None. The match starts with **Direct Join** | A real Steam lobby |
| Player choices and map vote | Not in a lobby. Test your Game Mode with [Set Login Choice](player-choices-and-map-vote.md#9-choices-without-a-lobby) | In the lobby |
| Friends and pictures | None | The player's Steam friends |
| The match | `IpNetDriver` on this computer | `SteamCore3SocketsNetDriver` through Steam |
| Shows that | Your menus, rules, maps and game modes work | The lobby and Steam work |

**A match in the editor does not show that your lobby works on Steam.** Test the packaged game with two Steam accounts on two computers before release. Use Create Lobby, Join, Ready, chat, Start Game, Return To Lobby and Invite Friends, with each account as the host once.

Add your menu map and every map in **Maps** to **Project Settings > Packaging > Advanced > List of maps to include in a packaged build**.

## 9. When something does not work

Open the Output Log and search for `LogSteamCoreMultiplayer`.

| Message | Usual reason |
|---|---|
| The match could not be started. You are back in the lobby. | The map did not open, or the lobby did not get the address of the host's game. The log says which |
| That map or game mode is not allowed in this game. | A menu has other **Maps** or **Game Modes** than the menu that created the lobby. Use the same lists everywhere |
| The map cannot be opened. | The map is not in the package, see section 8 |
| The match has not started yet. | **Join Match** was chosen before the host's map was open |
| The match has already started and no more players can join. | **Allow Join During Match** is off |
| The host removed you from the game. | See section 7 |
| The lobby could not be changed. Try again. | Steam did not accept the change. The log category `LogOnlineSession` gives the reason |
| Choose a new password, or open the lobby for everyone. | The host has changed in a lobby with a password. See [Match Passwords](match-passwords.md) |
| Enter the password first. | The host has not approved this player yet |
| The host left, and the lobby went to a player who was not let in with the password. Leave the lobby. | See [Match Passwords](match-passwords.md), section 6 |
| The connection to the game was lost. | The host left, or the player lost the connection to Steam. If the host gave a reason, the lobby shows that reason instead |

| Problem | Do this |
|---|---|
| There is no lobby, and the map opens at once | Set **Start Mode** to **Lobby Before Match**. If you use your own page in **Host Game Widget Class**, set it on the component in your page |
| **Start Game** is disabled | The reason is shown in the lobby. Check **Everyone Must be Ready** and **Min Players to Start** |
| The host cannot change the map or the mode | There must be at least two in **Maps** or **Game Modes** |
| Nobody finds the lobby in **Find Games** | The lobby is **Friends Only** or **Private**, or it is full |
| The lobby is not shown after a match | Show the menu again in the menu map. It opens on the lobby page by itself |
| The match starts in the wrong mode | Check **Travel Options** of the game mode, and **Travel Options** in the menu of the player who is the host now. The class name ends with `_C` |

## 10. Good to know

- The players stay in one Steam lobby from **Create Lobby** until they leave, also between matches. Your own **Session Settings** stay in it.
- A [party](parties.md) stays together when its players leave the lobby. When the party leader chooses **Return to Party**, all players in the party leave the lobby and the match.
- A match does not move to another computer when the host disappears. The other players return to the lobby and can start a new match.
- In a narrow window or with large text, the lobby puts its parts below each other and scrolls.
- Arrows, Tab, the D-pad and the left stick move between the controls. Enter sends the chat message.
- All texts can be translated, see [Translate the menu](multiplayer-menu.md#translate-the-menu).
- The Designer shows made-up players marked **Preview**. They never appear in the game, and the Designer never contacts Steam.
