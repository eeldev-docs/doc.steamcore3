---
sidebar_label: Multiplayer menu
sidebar_position: 1
format: md
---

# SteamCore Multiplayer UI

Ready-made multiplayer menus for your game: host a game, find games, join, leave. The same widgets work in the editor with several players on one computer, and in your packaged game with real Steam.

| You want | Use | C++ needed |
|---|---|---|
| A finished menu | **SteamCore Multiplayer Menu** in the UMG Palette, or the node **Show Steam Multiplayer Menu** | No |
| Our server list inside your own menu | **SteamCore Server Browser** | No |
| Our server list with your own rows | **Server Entry Widget Class** on the browser | No |
| A menu that is completely yours | The **SteamCore Multiplayer** subsystem | No |

You can start with the finished menu and replace one part at a time. Nothing has to be copied from an example project.

This guide covers the menu and the way to join a game directly. The rest has its own guides:

| Guide | About |
|---|---|
| [SteamCore Multiplayer Lobby](lobbies.md) | A lobby before the match, with Ready, chat, and public, friends-only and private games |
| [Friends and Invitations](friends-and-invitations.md) | The friends list, profile pictures and invites |
| [Parties](parties.md) | Friends form a group that goes from match to match together |
| [Quick Play](quick-play.md) | One button that finds a game and joins it, and hosts one if you allow it |
| [Reconnect and Rejoin](reconnect-and-rejoin.md) | Back into the game after a lost connection |
| [Party, Quick Play and reconnect in C++](party-in-cpp.md) | A complete class for a menu without our widgets |
| [Stats and Achievements](../steam-features/stats-and-achievements.md) | Save the player's progress and show achievements |
| [Leaderboards](../steam-features/leaderboards.md) | Submit scores and show a ready-made leaderboard |
| [Voice Chat](voice-chat.md) | Lobby, match, team and proximity voice, mute and volume per player |
| [Player Choices and Map Vote](player-choices-and-map-vote.md) | Teams, characters, colors and a vote for the map in the lobby, and the approved choices on the server |
| [Match Players and Chat](match-players-and-chat.md) | Who is in the match, ping, mute, remove a player, and chat during the match |
| [Cloud Saves](../steam-features/cloud-saves.md) | Save games on the player's computer and in Steam Cloud |
| [DLC and Demo](../steam-features/dlc-and-demo.md) | Show and sell DLC, lock maps that need one, and make a demo |
| [Authentication](authentication.md) | Verify who a player is, on your game server or your web service |
| [Dedicated Servers](dedicated-servers.md) | Run a server that players find on Steam |
| [LAN Multiplayer](lan-multiplayer.md) | Host and find games on the local network, with or without Steam |
| [Server List](server-list.md) | Find, filter and join dedicated servers |
| [Inventory](../steam-features/inventory.md) | Show and use the player's items |
| [Workshop](../steam-features/workshop.md) | Find, download and publish items that players made |
| [Steam Input](../steam-features/steam-input.md) | Controllers, action sets and button pictures |
| [Networking](../developer-tools/networking.md) | Direct calls to the networking interfaces of Steam |
| [More Steam Services](../steam-features/more-steam-services.md) | Web requests, a web browser, party beacons, Remote Play, Timeline, music and more |
| [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md) | Typed nodes, session properties, reserved places, kick and ban, player data |
| [Schema Manager](../developer-tools/schema-manager.md) | Choose achievements, stats, leaderboards and items from a list instead of typing their names |
| [Steam Online Subsystem](../developer-tools/online-subsystem.md) | Use Unreal's own online interfaces with Steam, from Blueprint and C++ |
| [Steam Diagnostics](../getting-started/diagnostics.md) | Find out in the editor why something did not work |
| [Diagnostics in the game](../getting-started/runtime-diagnostics.md) | Find out in a packaged test build why something did not work, and get a report from a tester |
| [Versions and Compatibility](../getting-started/versions-and-compatibility.md) | What an update can change, which C++ you can use, and which versions of your game play together |

This version has been built and tested in Unreal Engine 5.9. See section 12 for Unreal Engine 4.27.

## 1. Set up the project

1. Enable the **SteamCore 3** plugin under **Edit > Plugins** and restart the editor.
2. Open **Project Settings > Plugins > SteamCore 3**. Choose **Configure Project…** in **Project Setup** at the top of the page. You find the same page under **Tools > SteamCore 3 > Project Setup**.
3. Select **Local multiplayer in PIE**, and **Steam multiplayer** if the game will run on Steam. Enter your **Steam App ID** if you have one. You do not need it for local matches.
4. Review the changes, choose **Apply Changes** and restart the editor. The page then says that local multiplayer is **Ready to try**.
5. Add your menu map and every game map to **Project Settings > Packaging > Advanced > List of maps to include in a packaged build**. A map that is only chosen in a widget can otherwise be missing from the package. The wizard does not change that list. Section 9 has the whole list of what to check before you package.

The wizard keeps your own net drivers and all other settings, asks before it replaces an online service or a driver that you use, and saves a backup that you can restore. [SteamCore 3 Project Setup](../getting-started/project-setup.md) describes every step.

### By hand, without the wizard

1. Turn off Unreal's own plugins **Online Subsystem Steam** and **Steam Sockets**, because only one plugin can own Steam.
2. Set your **Steam App ID** and turn on **Enable Local Matchmaking in PIE** in **Project Settings > Plugins > SteamCore 3**.
3. Close the editor and add this to `Config/DefaultEngine.ini`:

```ini
[OnlineSubsystem]
DefaultPlatformService=SteamCore3

[/Script/Engine.Engine]
@NetDriverDefinitions=DefName
+NetDriverDefinitions=(DefName="GameNetDriver",DriverClassName="/Script/SteamCore3Sockets.SteamCore3SocketsNetDriver",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver")
```

If a section already exists, add the lines to it instead of writing the section twice. Both the editor and the packaged game read these sections. The line with `@` makes Unreal replace only the entry named `GameNetDriver`. All other net drivers stay.

In a project that already has network settings, search the file for `NetDriverDefinitions` first:

- If there already is a line for `GameNetDriver`, change `DriverClassName` and `DriverClassNameFallback` in that line instead of adding a new one.
- If the list is in `[/Script/Engine.GameEngine]` too, make the same change there. The packaged game then ignores the list in `[/Script/Engine.Engine]`.
- Do not add `!NetDriverDefinitions=ClearArray`. It removes every net driver that is not listed after it. If your file already has that line, leave it where it is.

Keep `IpNetDriver` as the fallback. Local matchmaking uses it in older engines than 5.6. In a game on Steam the menu never continues over it.

4. Start the editor and choose **Validate Setup** to check the result. Then add your maps as in step 5 above.

## 2. The first match, with one node

You need two maps, one for the menu and one to play on. If you only have one, choose **File > New Level**, take **Basic** and save it, for example as `Arena`. The map that you play on needs a **Player Start**. **Basic** has one already.

1. Check that **Project Settings > Plugins > SteamCore 3 > Enable Local Matchmaking in PIE** is on. The wizard in section 1 turns it on. It is off in a new project.
2. Open the Level Blueprint of your menu map and add:

```text
Event BeginPlay
  > Show Steam Multiplayer Menu
      Owning Player   Get Player Controller (0)
      Map             the map to play on
      Max Players     4
```

![Blueprint graph: The first match, with one node, Event BeginPlay](images/bp-menu-first.png)

3. Open the menu next to the Play button. Set **Number of Players** to 2 and **Net Mode** to **Play Standalone**. In **Advanced Settings**, keep **Run Under One Process** on.
4. Press Play. In the first window: **Host Game**, then **Host**. In the second window: **Find Games**, select the game, **Join**.

[Local matchmaking](../getting-started/local-matchmaking.md) says what works without Steam and what needs it.

Both players are now on your map. Call the same node again in the game, for example from a pause key, and the menu shows **Leave Game**. The node returns the menu, so that you can bind its events or call **Close**. Calling it twice gives the same menu, not two.

The node uses the standard menu. To change it, call the setters on the menu that the node returns, for example **Set Return Map**, **Set Session Settings**, **Set Host Game Widget Class** or **Set Style**. If you want to change much, place the menu in a Widget Blueprint instead, as in section 3.

## 3. Drag and drop in UMG

1. Create a Widget Blueprint and drag **SteamCore Multiplayer Menu** from the Palette, category **SteamCore 3**.
2. Add at least one map to **Maps** and set **Max Players**. The host counts as a player.
3. Show your widget from the Level Blueprint of the menu map. The menu that you place yourself does not show the mouse cursor or change the input mode:

```text
Event BeginPlay
  > Create Widget                  Class: your widget
  > Add to Viewport
  > Set Input Mode Game And UI     Player Controller: Get Player Controller (0)
                                   In Widget to Focus: your widget
  > Set Show Mouse Cursor          on
```

![Blueprint graph: Drag and drop in UMG, Event BeginPlay](images/bp-menu-show.png)

4. Give the control back in the Level Blueprint of every map that you play on:

```text
Event BeginPlay
  > Set Input Mode Game Only       Player Controller: Get Player Controller (0)
  > Set Show Mouse Cursor          off
```

![Blueprint graph: Drag and drop in UMG, Event BeginPlay](images/bp-menu-gameonly.png)

Do not use **Set Input Mode UI Only** for the menu. Unreal keeps the input mode when the next map opens, and the player then stands in the match without being able to move. The node in section 2 handles all of this by itself.

You can also give the maps in a graph. **Maps** takes a list of **Steam Core Map Option**:

```text
Event Construct
  > Set Maps               Target: SteamCore Multiplayer Menu
                           In Maps: Make Array
                                      Make Steam Core Map Option   Map: Arena     Display Name: Arena
                                      Make Steam Core Map Option   Map: Harbour   Display Name: Harbour
```

![Blueprint graph: Drag and drop in UMG, Event Construct](images/bp-menu-maps.png)

| Property | What it does |
|---|---|
| Maps | The maps a player can choose when hosting. The display name is optional |
| Max Players | The largest number of players, including the host |
| Start Mode | **Direct Join** opens the map at once when a player hosts. **Lobby Before Match** opens a lobby first, see [SteamCore Multiplayer Lobby](lobbies.md). In local matchmaking the host page then also offers **Direct Join**. With **Direct Join** the players cannot choose a team on a page before the match. Use [Set Login Choice](player-choices-and-map-vote.md#9-choices-without-a-lobby) for that |
| Show Invites | The menu shows an invite from a friend, with **Accept** and **Decline**. Turn it off if you show invites yourself, see [Friends and Invitations](friends-and-invitations.md) |
| Show Quick Play, Show Quick Play Progress, Quick Play Options | The **Quick Play** button, what happens while it looks for a game, and what it looks for. Both are on from the start. It hosts only when you turn on **Host if No Games Found**. See [Quick Play](quick-play.md) |
| Show Party, Party Options, Party Widget Class, Party Member Widget Class | The page where friends form a party. It is on from the start. See [Parties](parties.md) |
| Show Rejoin Last Game, Show Reconnect | A button back to the last game, and the window that is shown after a lost connection. Both are on from the start. Automatic reconnect itself is off until you call **Set Reconnect Options**. See [Reconnect and Rejoin](reconnect-and-rejoin.md) |
| Show Password Option, Show Password Prompt, Password Prompt Widget Class | A match with a password, and the question to the players who join. The choice is off until the player turns it on. See [Match Passwords](match-passwords.md) |
| Show Workshop | Adds a page where players find and download items, see [Workshop](../steam-features/workshop.md). It is off from the start |
| Show Voice, Voice Widget Class | Adds a page with the voice settings, see [Voice Chat](voice-chat.md). It is off from the start |
| Show Player Choices, Choice Entry Widget Class | The players choose a team, a character and more on the lobby page. It is off from the start and needs **Lobby Before Match**. See [Player Choices and Map Vote](player-choices-and-map-vote.md) |
| Show Map Vote, Vote Options, Vote Entry Widget Class | The players vote for the map on the lobby page. It is off from the start and needs **Lobby Before Match**. See [Player Choices and Map Vote](player-choices-and-map-vote.md#5-the-map-vote) |
| Show DLC, DLC, DLC Widget Class | Adds a page with your DLC. It is off from the start. See [DLC and Demo](../steam-features/dlc-and-demo.md) |
| Show Diagnostics, Diagnostics Widget Class | Adds a **Diagnostics** button for your testers. It is off from the start, and it is never there in a Shipping build. See [Diagnostics in the game](../getting-started/runtime-diagnostics.md) |
| Show Close Button | Turn it off when the menu is the whole screen. The player then cannot close it, not even with Escape |
| Host Automatically | Turn it off to handle Host yourself, see section 6 |
| Return Map | Where players go when they leave. Empty means the map they came from |
| Host Game Widget Class, Server Browser Widget Class | Replace a whole page with your own widget, see below |
| Travel Options | Added to the map's address when hosting, for example `?game=/Game/MyMode.MyMode_C`. Also used when this player becomes the host of a lobby that somebody else created, so give every player's menu the same value |
| Session Settings | Extra texts that other players can read in their server list. For numbers, Booleans and search filters, use **Session Properties** in the host options, see section 7 |
| Max Results, Auto Search, Hide Full Sessions, Columns, Sort By | How the server list works |
| Mode, Start with, Dedicated Search | Shows dedicated servers instead of lobbies, or both. See [Server List](server-list.md) |
| Join Automatically | Turn it off to handle Join yourself, see section 6 |
| Title, Host Game Text, Find Games Text, Leave Game Text, Lobby Text, Workshop Text, Quick Play Text, Party Text, Rejoin Text, Voice Text, DLC Text, Diagnostics Text | Can be changed and localized. For the other texts, see [Translate the menu](#translate-the-menu) |

Close and Escape hide the menu and send **On Closed**. Your own widget is still on the screen then, so bind **On Closed**, remove your widget there and set your input mode and cursor back:

```text
On Closed (SteamCore Multiplayer Menu)
  > Remove from Parent         your own widget
  > Set Input Mode Game Only
  > Set Show Mouse Cursor      off
```

![Blueprint graph: Drag and drop in UMG, On Closed (SteamCore Multiplayer Menu)](images/bp-menu-closed.png)

**On Closed** only comes when the player closes the menu, or when you call **Close**. It does not come when the match opens. Unreal then removes your widget together with the old map, so do not wait for the event there.

If you show the same widget again later, call **Open** on the menu first. Turn off **Show Close Button** if the menu must always be visible.

The Designer shows made-up games marked **Preview**. They never appear in the game, and the Designer never contacts Steam.

**SteamCore Host Game** and **SteamCore Server Browser** can be used on their own, without the menu.

### Your own page in the menu

Choose any Widget Blueprint in **Host Game Widget Class** or **Server Browser Widget Class**. The menu keeps its title, its Back button and its other pages.

- The page can contain **SteamCore Host Game** or **SteamCore Server Browser** with your own graphics around it. The menu then finds the component, so Cancel goes back, and **On Host Requested**, **On Protected Host Requested** and **On Join Requested** on the menu still work.
- The page has its own settings. Set **Maps**, **Max Players**, **Style** and the other options on the component in your page. The values on the menu are only for the standard pages.
- **Host Automatically** and **Show Password Option** are such options too. The values on the component in your page decide, not the ones on the menu.
- Listen to the events on the menu or on the component in your page, not on both for the same thing. If both listen, both get the event. The second **Host Game** is ignored, so only the options of the first one count.
- A page without our components uses the subsystem, see section 7.

## 4. Change the look

Every component has a **Style** with fonts, colors, background, buttons, row height and padding. To use one style in several widgets, keep it in a variable of the type **SteamCoreMultiplayerStyle** and call **Set Style** on each of them.

For a different row layout, make your own row.

### Translate the menu

SteamCore 3 comes with English texts. You can translate them with your game's own texts:

1. Put the plugin in the `Plugins` folder of your project.
2. Open **Tools > Localization Dashboard** and choose your game target.
3. Turn on **Gather from Text Files** and add `Plugins/SteamCore3/Source/SteamCore3MultiplayerUI` to the folders to search.
4. Choose **Gather Text**, translate the texts and choose **Compile Text**.

The labels in **Host Game** and in the lobby settings get more room when a translation is longer. A very long label is cut off, so keep labels under about 20 characters.

## 5. Your own server row

1. Create a Widget Blueprint with the parent class **SteamCoreServerEntryWidget**.
2. Build the row. Set the texts in the event **On Server Changed**:

```text
On Server Changed (New Server)
  > Set Text (Name)      Get Server Name Text (New Server)
  > Set Text (Players)   Get Server Players Text (New Server)
On Selected Changed (Is Selected)
  > Set Brush Color      your highlight color when Is Selected
```

![Blueprint graph: Your own server row, On Server Changed (New Server)](images/bp-menu-serverrow.png)

3. Choose the class in **Server Entry Widget Class** on the menu or the browser.

- The list selects a row on click and joins on double click. For a Join button inside the row, call **Join Server**. To select from your own control, call **Select Server**.
- A button inside a row needs the mouse or Tab. The D-pad and the left stick only move the selection in the list. Put the same action outside the list too, for the selected row. **Join** and **Refresh** in the browser already work that way.
- Rows are reused when the list scrolls. Set everything the row shows in **On Server Changed**, and clean up in **On Released**.
- **Get Server Setting** reads your own **Session Settings**.
- The same row works for dedicated servers. **Get Server Status Text** says if a server is full, has a password or does not answer.
- A class with another parent gives an error in the Widget Blueprint, and the standard row is used.

You can also put **SteamCore Server Entry** inside your row. It shows the standard columns for that row's server.

## 6. Your own Join and Host

Turn off **Join Automatically**. The browser then only tells you what the player chose:

```text
On Join Requested (Server)
  > your own check, for example the player's level
  > Join Server            Target: Get SteamCoreMultiplayerSubsystem
                           Server: the same Server
```

![Blueprint graph: Your own Join and Host, On Join Requested (Server)](images/bp-menu-joinrequest.png)

In Blueprint you can use Unreal's own **Join Session** node instead, with **Session Result** from the server. That node joins and travels by itself, so do not call **Join Server** or open the map as well. The node only exists in Blueprint. In C++, call `JoinServer` on the subsystem, or `IOnlineSession::JoinSession` as in [LAN Multiplayer](lan-multiplayer.md), section 5.

Selecting a row never joins.

Host works the same way. Turn off **Host Automatically**, and the form only tells you what the player chose. Change the options and start the game yourself:

```text
On Host Requested (Options)
  > Set Session Settings or Travel Options in the options, for example your game mode
  > Host Game              Target: Get SteamCoreMultiplayerSubsystem
                           Options: the changed options
```

![Blueprint graph: Your own Join and Host, On Host Requested (Options)](images/bp-menu-hostrequest.png)

If the player chose a password, **On Protected Host Requested** comes instead, with the options and the password. Call **Host Game with Password** there. The form only offers a password when you listen to that event.

### Exactly when the form tells you

This holds for **SteamCore Host Game** on its own, in the finished menu and in your own page in the menu. One press on **Host** gives:

| Host Automatically | Password | What comes |
|---|---|---|
| Off | No | **On Host Requested**, once. Nothing is hosted until you do it |
| Off | Yes | **On Protected Host Requested**, once, with the password. Nothing is hosted until you do it |
| On | No | **On Host Requested**, once, and then the game is hosted. Do not host it again there |
| On | Yes | Neither of them. The game is hosted with the password |

- **On Host Requested never comes for a game with a password.** You can never host an open game by mistake when the player asked for a password.
- In the menu, bind the event on the menu or the one on the component in your page. Bind only one of them. Do not count on which of them comes first.
- You can bind the events at any time, also after the widget is on the screen. The form looks at who listens each time.
- **Off, and nobody listens:** **Host** does nothing, and the log says which event is missing. On the menu, a listener on the menu counts, and a listener on the component in the page counts.
- Nothing is sent while the player is in a game or another action goes on.

The password choice disappears if you turn off **Show Password Option**, or if **Host Automatically** is off and you stop listening to **On Protected Host Requested**. If the player had already chosen a password then, it is cleared. The next press on **Host** hosts nothing and tells the player that the password was removed. The press after that hosts an open game.

When a game could not be hosted, the form shows why. The text goes away when the player chooses another network. **Get Last Error Message** still has it.

**On Cancelled** exists in two places:

| Event | When |
|---|---|
| **On Cancelled** on **SteamCore Host Game** | The player pressed Cancel while no game was being created. It comes once. The menu then goes back to its first page |
| **On Cancelled** on the subsystem | A search, a host or a join was stopped. It comes once for each action that was stopped |

If the player presses Cancel while the game is being created, only the one on the subsystem comes, and the form stays.

## 7. A menu that is completely yours

The subsystem does the work, and the finished widgets use the same functions. Right-click in a graph and choose **Get SteamCoreMultiplayerSubsystem**. Then drag from its pin and search for the node that you want. If you search in an empty part of the graph instead, Unreal can offer a node with the same name from another class.

```text
Host button
  > Host Game              Options: Map, Max Players, Server Name

Search button
  > Find Games             Max Results 50
On Search Finished (Succeeded)
  > Get Servers            make one row for each server

Join button
  > Join Server            Server: the one the player chose

Leave button
  > Leave Game             Open Return Map: on
```

![Blueprint graph: A menu that is completely yours, Host button, part 1 of 2](images/bp-menu-own-1.png)

![Blueprint graph: A menu that is completely yours, Host button, part 2 of 2](images/bp-menu-own-2.png)

| Event | When |
|---|---|
| On State Changed | Any change: creating, waiting in a lobby, opening the map, hosting, joining, waiting for the host, connecting, connected, leaving |
| On Hosted | Your map is open and other players can join |
| On Connected | You are in the host's game |
| On Search Started, On Search Finished | A search, always in pairs |
| On Servers Updated | More dedicated servers were found while the search goes on. It never runs for lobbies |
| On Selection Changed | Another server is selected |
| On Error | Something failed. The message is short and meant for the player |
| On Cancelled | A search, a host or a join was stopped, once for each. It also comes when a new action replaces a search: first **On Search Finished** with **Succeeded** off, then **On Cancelled**, and then the new action starts |
| On Left | The player left the game |
| On Quick Play Changed, On Quick Play Finished | What Quick Play does, and how it ended. See [Quick Play](quick-play.md) |
| On Reconnect Changed, On Reconnect Finished | The same for automatic reconnect and **Rejoin Last Game**. See [Reconnect and Rejoin](reconnect-and-rejoin.md) |

- **Get Last Error Message** is for the player. When the host removes or refuses a player with a reason, for example with **Kick Player**, **Ban Player** or your join rule, the message is that reason. SteamCore does not write the reason in its own log or in Diagnostics, but Unreal's own log category `LogNet` has it. Do not put anything private in a reason.
- **Get Last Error Details** has the technical reason, for you and not for the player. It is also in the log, in the category `LogSteamCoreMultiplayer`.
- **A game can ask for a password.** If your menu does not use **SteamCore Password Prompt**, bind **On Password Required** of the match access subsystem, or give the password before with **Join Server with Password**. See [Match Passwords](match-passwords.md). If nothing asks the player, the join waits. After 5 seconds the log has a warning, and Steam Diagnostics shows the problem on **Overview**. Always show a **Cancel** button while **Is Busy** is true. **Cancel** stops the join, and the player can then try again.
- **Retry** repeats the action that failed. It never repeats a host with a password, because the password is not kept. Let the player choose Host again. **Cancel** stops a search, a host or a join. While the game creates, opens the map, joins, waits for the host or connects, **Leave Game** returns false and does nothing. Call **Cancel** then. The log category `LogSteamCoreMultiplayer` says `LeaveGame was ignored, because the state is` and the name of the state. An answer from Steam that comes later does not start a travel.
- **Rejoin Last Game** is not **Retry**. It goes back to the last game that the player was in, also after a lost connection, where **Retry** returns false.
- **Quick Play**, **Rejoin Last Game** and automatic reconnect do not send **On Error** or **On Cancelled** for their own attempts. The reason comes in **On Quick Play Finished** or **On Reconnect Finished**. When a connection breaks, **On Error** still comes first, also when a reconnect follows.
- **Get State** and **Is Busy** tell a new widget what is going on. The subsystem lives as long as the game, so it survives a map change.
- A server from an old search is refused. Always use the servers from the latest **On Search Finished**.
- To search for your own values, fill **Session Properties** in the host options and use **Find Games with Filters**. They hold numbers, Booleans and texts. **Get Session Property** reads them from the **Session Result** of a server. A filter that cannot work gives the error **Invalid Settings**, and Steam is not asked. See [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md).
- Closing or removing a widget never ends a game. **Leave Game** does. So does opening another map yourself, for example with **Open Level**: a guest then leaves the game, and a host ends it. A connection that is still waiting is cancelled.
- To change map together with your players, call **Server Travel** as the host. The game goes on in the new map, and the search shows the new map after about a second. If you have set your own map name with the session property `MAPNAME`, SteamCore leaves it alone.
- **Get Current Server** gives the game that the player is in, also when the session was made with session nodes instead of the menu. For a guest, **Players** is the number of players in the match now. Bots are not counted.

### A complete menu of your own

This is a small menu with a list of games and nothing from us in the Designer. It needs two Widget Blueprints. Every **Target** is **Get SteamCoreMultiplayerSubsystem**, unless something else is written.

**1. A row in the list.** Create a Widget Blueprint named `WBP_GameRow` with a **Text** named `NameText`, a **Text** named `PlayersText` and a **Button** named `JoinButton`. Turn on **Is Variable** for all three. Create a variable:

| Variable | Type | Turn on |
|---|---|---|
| `Server` | **Steam Core Server Info** | **Instance Editable** and **Expose on Spawn** |

```text
Event Construct
  > Set Text (NameText)       Get Server Name Text (Server)
  > Set Text (PlayersText)    Get Server Players Text (Server)

On Clicked (JoinButton)
  > Join Server               Server: Server
```

![Blueprint graph: A complete menu of your own, Event Construct](images/bp-gamerow.png)

**2. The menu.** Create a Widget Blueprint named `WBP_MyMenu` with three buttons, `HostButton`, `SearchButton` and `LeaveButton`, a **Vertical Box** named `Games` and a **Text** named `MessageText`. Turn on **Is Variable** in the Details panel for `Games` and `MessageText`. The buttons have it on already.

```text
Event Construct
  > Bind Event to On Search Finished    Event: Show Games
  > Bind Event to On Error              Event: Show Message
  > Set Text (MessageText)              Get Last Error Message

On Clicked (HostButton)
  > Host Game                 Options: Make Steam Core Host Options
                                         Map: Arena   Max Players: 4   Server Name: My game

On Clicked (SearchButton)
  > Clear Children            Target: Games
  > Find Games                Max Results: 50

On Clicked (LeaveButton)
  > Cancel
      Return Value False > Leave Game

Show Games (Succeeded)
  > Clear Children            Target: Games
  > Get Servers
  > For Each Loop
      > Create Widget         Class: WBP_GameRow   Server: Array Element
      > Add Child             Target: Games        Content: the new row

Show Message (Error, Message)
  > Set Text (MessageText)    Message
```

![Blueprint graph: A complete menu of your own, Event Construct, part 1 of 3](images/bp-mymenu-1.png)

![Blueprint graph: A complete menu of your own, Event Construct, part 2 of 3](images/bp-mymenu-2.png)

![Blueprint graph: A complete menu of your own, Event Construct, part 3 of 3](images/bp-mymenu-3.png)

**Get Last Error Message** in **Event Construct** is there for a player whose host has left. Unreal then opens the menu map again and makes a new menu, after the error has come. Without this line the player never reads why the match ended.

**3. Show it.** Use the nodes in section 3, step 3, with `WBP_MyMenu`, and step 4 in the map that you play on. That map has no menu then. To let the player leave the match, open `WBP_MyMenu` with a key in that map, with the same nodes.

If your matches can have a password, the player also needs a place to write it. Drag **SteamCore Password Prompt** into `WBP_MyMenu`. See [Match Passwords](match-passwords.md), section 2, or section 3 for a box of your own.

To add more to this menu, see [Parties](parties.md), section 7 of [Quick Play](quick-play.md#7-your-own-menu-with-events) and section 7 of [Reconnect and Rejoin](reconnect-and-rejoin.md#7-your-own-window).

### The same in C++

Calling the subsystem is the **recommended way** to do multiplayer in C++. It creates or joins the session, checks the net driver, opens the map, and cleans up when something fails or the host disappears. [Versions and Compatibility](../getting-started/versions-and-compatibility.md), section 4, compares it with the other ways.

This is a complete example without a menu. It is a game instance with four console commands. `MyGame` is the name of your module, and `MYGAME_API` is that name in capitals.

`Source/MyGame/MyGame.Build.cs`

```csharp
using UnrealBuildTool;

public class MyGame : ModuleRules
{
	public MyGame(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		PublicDependencyModuleNames.AddRange(new string[]
		{
			"Core",
			"CoreUObject",
			"Engine",
			"OnlineSubsystem",
			"OnlineSubsystemUtils",
			"SteamCore3MultiplayerUI"
		});
	}
}
```

`SteamCore3MultiplayerUI` is the only module from SteamCore that this needs. `OnlineSubsystem` and `OnlineSubsystemUtils` are there because a server in the list holds Unreal's search result, so code that copies one uses them too.

`Source/MyGame/MyGameInstance.h`

```cpp
#pragma once

#include "CoreMinimal.h"
#include "Engine/GameInstance.h"
#include "SteamCoreMultiplayerTypes.h"
#include "MyGameInstance.generated.h"

class USteamCoreMultiplayerSubsystem;
class UWorld;

UCLASS(config = Game)
class MYGAME_API UMyGameInstance : public UGameInstance
{
	GENERATED_BODY()

public:
	virtual void Init() override;

	UFUNCTION(Exec)
	void HostMatch(bool bLan);

	UFUNCTION(Exec)
	void FindMatches(bool bLan);

	UFUNCTION(Exec)
	void JoinMatch(int32 Index);

	UFUNCTION(Exec)
	void LeaveMatch();

	UPROPERTY(config)
	TSoftObjectPtr<UWorld> MatchMap;

private:
	UFUNCTION()
	void OnHosted();

	UFUNCTION()
	void OnSearchFinished(bool bSucceeded);

	UFUNCTION()
	void OnConnected();

	UFUNCTION()
	void OnLeft();

	UFUNCTION()
	void OnCancelled();

	UFUNCTION()
	void OnError(ESteamCoreMultiplayerError Error, const FText& Message);

	USteamCoreMultiplayerSubsystem* GetMultiplayer() const;
};
```

`Source/MyGame/MyGameInstance.cpp`

```cpp
#include "MyGameInstance.h"
#include "Engine/World.h"
#include "SteamCoreMultiplayerSubsystem.h"

DEFINE_LOG_CATEGORY_STATIC(LogMyGame, Log, All);

void UMyGameInstance::Init()
{
	Super::Init();
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->OnHosted.AddDynamic(this, &UMyGameInstance::OnHosted);
		Multiplayer->OnSearchFinished.AddDynamic(this, &UMyGameInstance::OnSearchFinished);
		Multiplayer->OnConnected.AddDynamic(this, &UMyGameInstance::OnConnected);
		Multiplayer->OnLeft.AddDynamic(this, &UMyGameInstance::OnLeft);
		Multiplayer->OnCancelled.AddDynamic(this, &UMyGameInstance::OnCancelled);
		Multiplayer->OnError.AddDynamic(this, &UMyGameInstance::OnError);
	}
}

USteamCoreMultiplayerSubsystem* UMyGameInstance::GetMultiplayer() const
{
	return GetSubsystem<USteamCoreMultiplayerSubsystem>();
}

void UMyGameInstance::HostMatch(bool bLan)
{
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		FSteamCoreHostOptions Options;
		Options.Map = MatchMap;
		Options.MaxPlayers = 4;
		Options.ServerName = TEXT("My match");
		Options.bLan = bLan;
		Multiplayer->HostGame(Options);
	}
}

void UMyGameInstance::FindMatches(bool bLan)
{
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		if (bLan)
		{
			Multiplayer->FindLanGames();
		}
		else
		{
			Multiplayer->FindGames();
		}
	}
}

void UMyGameInstance::JoinMatch(int32 Index)
{
	USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer();
	if (Multiplayer != nullptr && Multiplayer->GetServers().IsValidIndex(Index))
	{
		Multiplayer->JoinServer(Multiplayer->GetServers()[Index]);
	}
}

void UMyGameInstance::LeaveMatch()
{
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		if (!Multiplayer->Cancel())
		{
			Multiplayer->LeaveGame();
		}
	}
}

void UMyGameInstance::OnHosted()
{
	UE_LOG(LogMyGame, Log, TEXT("The match is open, and other players can join"));
}

void UMyGameInstance::OnSearchFinished(bool bSucceeded)
{
	const USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer();
	if (!bSucceeded || Multiplayer == nullptr)
	{
		return;
	}
	const TArray<FSteamCoreServerInfo>& Servers = Multiplayer->GetServers();
	for (int32 Index = 0; Index < Servers.Num(); ++Index)
	{
		UE_LOG(LogMyGame, Log, TEXT("%d: %s, %d of %d players"), Index, *Servers[Index].ServerName, Servers[Index].Players, Servers[Index].MaxPlayers);
	}
}

void UMyGameInstance::OnConnected()
{
	UE_LOG(LogMyGame, Log, TEXT("The player is in the host's match"));
}

void UMyGameInstance::OnLeft()
{
	UE_LOG(LogMyGame, Log, TEXT("The player left the match"));
}

void UMyGameInstance::OnCancelled()
{
	UE_LOG(LogMyGame, Log, TEXT("The player stopped the search, the host or the join"));
}

void UMyGameInstance::OnError(ESteamCoreMultiplayerError Error, const FText& Message)
{
	const USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer();
	const FString Details = Multiplayer != nullptr ? Multiplayer->GetLastErrorDetails().ToString() : FString();
	UE_LOG(LogMyGame, Warning, TEXT("%s (error %d). %s"), *Message.ToString(), static_cast<int32>(Error), *Details);
}
```

Choose the class in **Project Settings > Maps & Modes > Game Instance Class**, and the map in `Config/DefaultGame.ini`. Use your own map:

```ini
[/Script/MyGame.MyGameInstance]
MatchMap=/Engine/Maps/Templates/Template_Default.Template_Default
```

The rest of `Config/DefaultEngine.ini` is in section 1. The map must be in the package, see step 5 there.

| Write in the console | What happens |
|---|---|
| `HostMatch false` | Hosts on Steam. In the editor with local matchmaking, only on this computer |
| `HostMatch true` | Hosts on the local network, also without Steam |
| `FindMatches false`, `FindMatches true` | Searches, and writes the games with their numbers in the log |
| `JoinMatch 0` | Joins the first game in the list |
| `LeaveMatch` | Stops what is going on, or leaves the match |

- Call the subsystem from the game thread. Its events come on the game thread too.
- If a function returns false, nothing was started. **On Error** has the reason. `QuickPlay` and `RejoinLastGame` give it in `OnQuickPlayFinished` and `OnReconnectFinished` instead. If another action is already going on, there is no error, and the log says that the call was ignored.
- Join only servers from the latest `GetServers()`. When a new search starts, the old list is gone.
- A dedicated server has no `USteamCoreMultiplayerSubsystem`, so check the pointer as above.
- The Slate widgets are in `Public/Slate`.
- [Party, Quick Play and reconnect in C++](party-in-cpp.md) has a complete class for those parts.

## 8. Input and focus

- **Show Steam Multiplayer Menu** puts the menu above your own widgets, shows the mouse cursor and gives the menu focus. When the menu closes, your input mode, cursor and focus are restored. If you show another widget and set **Input Mode UI Only** while the menu is open, set your input mode again after the menu has closed.
- A component that you place in your own widget never changes the input mode or the cursor. Show the cursor yourself, and call **Focus First Control** on the component if players use a gamepad or a keyboard.
- Arrows, Tab, the D-pad and the left stick move between the controls. Enter, Space and the gamepad's accept button press them. Escape and the gamepad's back button go back.
- Buttons in your own rows are not reached with the D-pad or the left stick, see section 5.
- A text that is longer than its place can be read without a mouse. Arrows and the D-pad scroll it step by step. **Page Up**, **Page Down**, **Home**, **End** and the right stick also work.
- In Steam's Big Picture and on a Steam Deck, the text fields open Steam's own keyboard when they get the focus. For your own text fields, use **SteamCore Text Box**, see [Steam Utilities](../steam-features/utilities-and-screenshots.md).

## 9. In the editor and on Steam

| | Play In Editor, local matchmaking on | Packaged game |
|---|---|---|
| Players | One for each window, for example **Player 3F2A** | The Steam accounts |
| Sessions | Local, only on this computer | Real Steam lobbies |
| Dedicated servers | Not shown. The list says that they need real Steam | The servers on Steam |
| Game traffic | `IpNetDriver` on this computer | `SteamCore3SocketsNetDriver` through Steam |
| Ping | Measured on this computer. Often 0 ms, and higher when the editor runs slowly | An estimate, see section 11 |
| Full games | In the list | Steam leaves them out |
| Party, **Quick Play**, **Rejoin Last Game** | Yes, when **Run Under One Process** is on | Yes. Not tested with real Steam accounts yet |
| Shows that | Your menus, maps, RPCs and replication work | Steam works |

**A match in the editor does not show that your game works on Steam.** Test the packaged game with two Steam accounts on two computers before release. The App ID must have the type **Game** in Steamworks, or Steam refuses the connection even though the lobby works.

Local matchmaking is never used in a packaged game.

### Before you package

- [ ] **Project Settings > Maps & Modes > Game Default Map** is your menu map. Otherwise the packaged game can start on another map, for example the one you play on.
- [ ] **Project Settings > Packaging > Advanced > List of maps to include in a packaged build** has your menu map and every map that you play on. Open **Advanced** to see the list.
- [ ] **Set Input Mode Game Only** is in every map that you play on, if you show the menu yourself. See section 3.
- [ ] **Steam App ID** is your own.
- [ ] Choose **Platforms > Package Project**, choose **Windows** there and then **Package Project**.

### Start the packaged game

A Shipping build must be started from the Steam library. Steam gives it the App ID. If you start the file directly, the player reads that Steam is not available, even though Steam is running. For a test outside the library, put a file named `steam_appid.txt` with your App ID in `<Project>/Binaries/Win64` next to the real program, and do not ship that file. A Development build sets the App ID itself.

## 10. When something does not work

Open **Tools > SteamCore 3 > Diagnostics** in the editor. It shows how far a player came and what to do next, see [Steam Diagnostics](../getting-started/diagnostics.md).

You can also open the Output Log and search for `LogSteamCoreMultiplayer`. In the editor and in Development builds, the menu shows the technical reason below the message.

In a packaged test build there is no Tools menu. Turn on **Show Diagnostics** there, so that a tester can see the same kind of answers and send you a report. See [Diagnostics in the game](../getting-started/runtime-diagnostics.md).

| Message | Usual reason |
|---|---|
| Multiplayer is not available right now. | `DefaultPlatformService` is not `SteamCore3`. Choose **Validate Setup** in Project Setup, see section 1 |
| Steam is not available. | Steam is not running or not signed in, a Shipping build was not started from the Steam library (section 9), or local matchmaking is off in the editor |
| Multiplayer is not set up correctly. | The `GameNetDriver` line is missing or changed. SteamCore refuses to continue over IP in a Steam game. The error is **Wrong Transport**, and it also comes when a game that is meant to use IP opens an online match with the finished menu. **Configure Project…** in Project Setup adds it |
| The map cannot be opened. | No map is chosen, or the map is not in the package. See step 5 in section 1 |
| The game could not be created. Try again. | Steam did not create the lobby. If Steam answers that it took too long, SteamCore waits 2 seconds and asks once more, so the player can wait for about 25 seconds. The message comes when the second try has failed too, or at once for any other error |
| No games found. | The host's map is not open yet, the game is full, or the two games have different build numbers. A different **Project Version** alone does not hide a game. See [Versions and Compatibility](../getting-started/versions-and-compatibility.md), section 5 |
| The host is not ready yet. | The host did not open the map in time, or left. SteamCore waits 15 seconds. Change it with `JoinSessionAddressTimeout` under `[OnlineSubsystemSteamCore3]` in `DefaultEngine.ini` |
| The game is no longer in the list. | The list is old. Refresh |
| The game no longer exists. | It may have been closed, or its host has another version of the game. Both players need the same build. A host that still runs an old version with SteamCore PRO or Unreal's own Steam service is also another version |
| The connection to the game was lost. | The host closed the game, or one of the two lost the network. The player is back on the return map |
| Could not connect to the game. | The host left, or Steam refused the connection. The log has Steam's own text |
| You and the host have different versions of the game. | **Project Version** is different. Give both players the same version of the game. The error is **Version Mismatch**, and **Try Again** is not shown. See [Versions and Compatibility](../getting-started/versions-and-compatibility.md#5-keep-versions-of-your-game-apart) |
| Dedicated servers need real Steam. | Local matchmaking is on. See [Server List](server-list.md) |
| The server does not answer. | The dedicated server stopped, or a firewall blocks its query port |
| The host did not let you in. | The player gave a wrong password too many times, or the password was not confirmed. The line below says which, see [Match Passwords](match-passwords.md) |
| No matching games were found. | **Quick Play** found no game that fits **Quick Play Options**. See [Quick Play](quick-play.md#11-when-something-does-not-work) |
| The search took too long. | **Quick Play** reached one of its time limits, or a player in the party did not reach the game in time |
| The last game can no longer be joined. | See [Reconnect and Rejoin](reconnect-and-rejoin.md#why-a-rejoin-can-be-refused) |
| Only the party leader can do this. | A member tried to change the party or start a game for it. See [Parties](parties.md) |
| Your party is starting a game. | Wait, or cancel the start |

If the player starts Steam after the game, **Retry** connects to Steam and repeats the action. It does not start Steam when **Initialize Steam** is off in the project settings. In your own menu, call **Initialize Steam Client**. It returns true when Steam is ready.

| Problem | Do this |
|---|---|
| Every window shows the same player, or the second window finds nothing | Turn on **Enable Local Matchmaking in PIE**. The menu then shows **(local matchmaking)** after the player's name. Then check that **Net Mode** is **Play Standalone** and that **Run Under One Process** is on |
| The checkbox makes no difference | A change during play is used the next time you press Play |
| Host is disabled | Add a map to **Maps**, or choose **Map** on **Show Steam Multiplayer Menu** |
| The menu has buttons that your game does not need | Turn off **Show Quick Play**, **Show Party** or **Show Rejoin Last Game** |
| The gamepad does nothing | Call **Focus First Control** on the component after you have added your widget |
| The server list does not search by itself after a lost connection | This is on purpose, so that the player can read the message. **Refresh** searches again |

## 11. Good to know

- A game that a player hosts has one host who also plays. Games on dedicated servers have their own guides: [Server List](server-list.md) and [Dedicated Servers](dedicated-servers.md).
- Hosting on the local network, also without Steam, has its own guide: [LAN Multiplayer](lan-multiplayer.md).
- A game that a player hosts can have a password: [Match Passwords](match-passwords.md).
- Split screen with several Steam accounts is not supported.
- With **Direct Join**, every game is public. Friends-only and private games need **Lobby Before Match**.
- The **Ping** column is an estimate for a game that a player hosts. The host's game publishes its place in Steam's network in the lobby, and Steam compares it with the player's own. The column shows `-` until Steam has measured on both sides, so the first search can lack it. Search again after some seconds. It also shows `-` for a host with an older version of SteamCore. In local matchmaking the number says nothing about a real connection. It is often 0 ms, and higher when the editor runs slowly.
- Steam does not list full games. Local matchmaking in the editor does, so use **Hide Full Sessions** or **Is Server Full** if your menu should look the same in both.
- If you never use the widgets or the subsystem, the module does nothing: no calls, no tick, no Slate widgets. A dedicated server does not create the subsystem.
- When the host closes the game, the other players return to their menu map with a message. The console command `disconnect` gives the same message, because Unreal does not tell them apart.
- Host migration does not exist. When the host leaves, the match is over for everyone.
- Automatic reconnect is off until your game turns it on, see [Reconnect and Rejoin](reconnect-and-rejoin.md).
- Names of players and games come from other players. The finished widgets show them on one line, without control characters. A name that is longer than 64 characters is cut, except the names of the players in a lobby. If you show names in your own widgets, use an ordinary **Text** widget and give it a limited width.

## 12. Unreal Engine 4.27

Unreal Engine 4.27 is not supported yet. The plugin builds there in a Development build, but no game has been played with this version. See [Known limitations](../getting-started/known-limitations.md#1-only-unreal-engine-59-has-been-tested). These things are different in 4.27:

- There is no page for SteamCore 3 in Project Settings. The settings are in `Config/DefaultEngine.ini`, and the editor must be restarted after a change:

```ini
[SteamCore3]
SteamAppId=<your App ID>
bSimulateInPIE=True
```

  `bSimulateInPIE` is the key for **Enable Local Matchmaking in PIE**. The name is old. It turns on local matchmaking.

- For your own server row, create a normal Widget Blueprint, open it, choose **File > Reparent Blueprint** and pick **SteamCoreServerEntryWidget**.
