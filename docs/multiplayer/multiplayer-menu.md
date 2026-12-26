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
| [Stats and Achievements](../steam-features/stats-and-achievements.md) | Save the player's progress and show achievements |
| [Leaderboards](../steam-features/leaderboards.md) | Submit scores and show a ready-made leaderboard |
| [Voice Chat](voice-chat.md) | Lobby, match, team and proximity voice, mute and volume per player |
| [Cloud Saves](../steam-features/cloud-saves.md) | Save games on the player's computer and in Steam Cloud |
| [Authentication](authentication.md) | Verify who a player is, on your game server or your web service |
| [Dedicated Servers](dedicated-servers.md) | Run a server that players find on Steam |
| [LAN Multiplayer](lan-multiplayer.md) | Host and find games on the local network, with or without Steam |
| [Server List](server-list.md) | Find, filter and join dedicated servers |
| [Inventory](../steam-features/inventory.md) | Show and use the player's items |
| [Workshop](../steam-features/workshop.md) | Find, download and publish items that players made |
| [Steam Input](../steam-features/steam-input.md) | Controllers, action sets and button pictures |
| [Networking](../developer-tools/networking.md) | Direct calls to the networking interfaces of Steam |
| [More Steam Services](../steam-features/more-steam-services.md) | Web requests, a web browser, parties, Remote Play, Timeline, music and more |
| [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md) | Typed nodes, session properties, reserved places, kick and ban, player data |
| [Schema Manager](../developer-tools/schema-manager.md) | Choose achievements, stats, leaderboards and items from a list instead of typing their names |
| [Steam Online Subsystem](../developer-tools/online-subsystem.md) | Use Unreal's own online interfaces with Steam, from Blueprint and C++ |
| [Steam Diagnostics](../getting-started/diagnostics.md) | Find out in the editor why something did not work |

This version has been built and tested in Unreal Engine 5.9. See section 12 for Unreal Engine 4.27.

## 1. Set up the project

1. Enable the **SteamCore 3** plugin under **Edit > Plugins** and restart the editor.
2. Open **Project Settings > Plugins > SteamCore 3**. Choose **Configure Project…** in **Project Setup** at the top of the page. You find the same page under **Tools > SteamCore 3 > Project Setup**.
3. Select **Local multiplayer in PIE**, and **Steam multiplayer** if the game will run on Steam. Enter your **Steam App ID** if you have one. You do not need it for local matches.
4. Review the changes, choose **Apply Changes** and restart the editor. The page then says that local multiplayer is **Ready to try**.
5. Add your menu map and every game map to **Project Settings > Packaging > List of maps to include in a packaged build**. A map that is only chosen in a widget can otherwise be missing from the package. The wizard does not change that list.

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

Keep `IpNetDriver` as the fallback. Local matchmaking in the editor uses it. In a game on Steam the menu never continues over it.

4. Start the editor and choose **Validate Setup** to check the result. Then add your maps as in step 5 above.

## 2. The first match, with one node

1. Check that **Project Settings > Plugins > SteamCore 3 > Enable Local Matchmaking in PIE** is on. The wizard in section 1 turns it on. It is off in a new project.
2. Open the Level Blueprint of your menu map and add:

```text
Event BeginPlay
  > Show Steam Multiplayer Menu
      Owning Player   Get Player Controller (0)
      Map             the map to play on
      Max Players     4
```

3. Open the menu next to the Play button. Set **Number of Players** to 2 and **Net Mode** to **Play Standalone**. In **Advanced Settings**, keep **Run Under One Process** on.
4. Press Play. In the first window: **Host Game**, then **Host**. In the second window: **Find Games**, select the game, **Join**.

Both players are now on your map. Call the same node again in the game, for example from a pause key, and the menu shows **Leave Game**. The node returns the menu, so that you can bind its events or call **Close**. Calling it twice gives the same menu, not two.

The node uses the standard menu. To change it, call the setters on the menu that the node returns, for example **Set Return Map**, **Set Session Settings**, **Set Host Game Widget Class** or **Set Style**. If you want to change much, place the menu in a Widget Blueprint instead, as in section 3.

## 3. Drag and drop in UMG

1. Create a Widget Blueprint and drag **SteamCore Multiplayer Menu** from the Palette, category **SteamCore 3**.
2. Add at least one map to **Maps** and set **Max Players**. The host counts as a player.
3. Add your widget to the viewport as usual.

| Property | What it does |
|---|---|
| Maps | The maps a player can choose when hosting. The display name is optional |
| Max Players | The largest number of players, including the host |
| Start Mode | **Direct Join** opens the map at once when a player hosts. **Lobby Before Match** opens a lobby first, see [SteamCore Multiplayer Lobby](lobbies.md) |
| Show Invites | The menu shows an invite from a friend, with **Accept** and **Decline**. Turn it off if you show invites yourself, see [Friends and Invitations](friends-and-invitations.md) |
| Show Password Option, Show Password Prompt, Password Prompt Widget Class | A match with a password, and the question to the players who join. The choice is off until the player turns it on. See [Match Passwords](match-passwords.md) |
| Show Workshop | Adds a page where players find and download items, see [Workshop](../steam-features/workshop.md). It is off from the start |
| Show Close Button | Turn it off when the menu is the whole screen. The player then cannot close it, not even with Escape |
| Host Automatically | Turn it off to handle Host yourself, see section 6 |
| Return Map | Where players go when they leave. Empty means the map they came from |
| Host Game Widget Class, Server Browser Widget Class | Replace a whole page with your own widget, see below |
| Travel Options | Added to the map's address when hosting, for example `?game=/Game/MyMode.MyMode_C`. Also used when this player becomes the host of a lobby that somebody else created, so give every player's menu the same value |
| Session Settings | Extra texts that other players can read in their server list. For numbers, Booleans and search filters, use **Session Properties** in the host options, see section 7 |
| Max Results, Auto Search, Hide Full Sessions, Columns, Sort By | How the server list works |
| Mode, Start with, Dedicated Search | Shows dedicated servers instead of lobbies, or both. See [Server List](server-list.md) |
| Join Automatically | Turn it off to handle Join yourself, see section 6 |
| Title, Host Game Text, Find Games Text, Leave Game Text | Can be changed and localized. The other texts can be changed through Unreal's localization |

Close and Escape hide the menu and send **On Closed**. Your own widget is still on the screen then, so bind **On Closed**, remove your widget there and set your input mode and cursor back:

```text
On Closed (SteamCore Multiplayer Menu)
  > Remove from Parent         your own widget
  > Set Input Mode Game Only
  > Set Show Mouse Cursor      off
```

If you show the same widget again later, call **Open** on the menu first. Turn off **Show Close Button** if the menu must always be visible.

The Designer shows made-up games marked **Preview**. They never appear in the game, and the Designer never contacts Steam.

**SteamCore Host Game** and **SteamCore Server Browser** can be used on their own, without the menu.

### Your own page in the menu

Choose any Widget Blueprint in **Host Game Widget Class** or **Server Browser Widget Class**. The menu keeps its title, its Back button and its other pages.

- The page can contain **SteamCore Host Game** or **SteamCore Server Browser** with your own graphics around it. The menu then finds the component, so Cancel goes back, and **On Host Requested** and **On Join Requested** on the menu still work.
- The page has its own settings. Set **Maps**, **Max Players**, **Style** and the other options on the component in your page. The values on the menu are only for the standard pages.
- A page without our components uses the subsystem, see section 7.

## 4. Change the look

Every component has a **Style** with fonts, colors, background, buttons, row height and padding. To use one style in several widgets, keep it in a variable of the type **SteamCoreMultiplayerStyle** and call **Set Style** on each of them.

For a different row layout, make your own row.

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

3. Choose the class in **Server Entry Widget Class** on the menu or the browser.

- The list selects a row on click and joins on double click. For a Join button inside the row, call **Join Server**. To select from your own control, call **Select Server**.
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

You can use Unreal's own **Join Session** node instead, with **Session Result** from the server. That node joins and travels by itself, so do not call **Join Server** or open the map as well.

Selecting a row never joins.

Host works the same way. Turn off **Host Automatically**, and the form only tells you what the player chose. Change the options and start the game yourself:

```text
On Host Requested (Options)
  > Set Session Settings or Travel Options in the options, for example your game mode
  > Host Game              Target: Get SteamCoreMultiplayerSubsystem
                           Options: the changed options
```

If the player chose a password, **On Protected Host Requested** comes instead, with the options and the password. Call **Host Game with Password** there. The form only offers a password when you listen to that event.

## 7. A menu that is completely yours

The subsystem does the work, and the finished widgets use the same functions. Right-click in a graph and choose **Get SteamCoreMultiplayerSubsystem**.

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

| Event | When |
|---|---|
| On State Changed | Any change: creating, waiting in a lobby, opening the map, hosting, joining, waiting for the host, connecting, connected, leaving |
| On Hosted | Your map is open and other players can join |
| On Connected | You are in the host's game |
| On Search Started, On Search Finished | A search, always in pairs |
| On Servers Updated | More dedicated servers were found while the search goes on. It never runs for lobbies |
| On Selection Changed | Another server is selected |
| On Error | Something failed. The message is short and meant for the player |
| On Cancelled, On Left | The player cancelled or left |

- **Get Last Error Message** is for the player. When the host removes or refuses a player with a reason, for example with **Kick Player**, **Ban Player** or your join rule, the message is that reason. SteamCore does not write the reason in its own log or in Diagnostics, but Unreal's own log category `LogNet` has it. Do not put anything private in a reason.
- **Get Last Error Details** has the technical reason, for you and not for the player. It is also in the log, in the category `LogSteamCoreMultiplayer`.
- **Retry** repeats the action that failed. **Cancel** stops a search, a host or a join. While the game creates, opens the map, joins, waits for the host or connects, **Leave Game** returns false and does nothing. Call **Cancel** then. The log category `LogSteamCoreMultiplayer` says `LeaveGame was ignored, because the state is` and the name of the state. An answer from Steam that comes later does not start a travel.
- **Get State** and **Is Busy** tell a new widget what is going on. The subsystem lives as long as the game, so it survives a map change.
- A server from an old search is refused. Always use the servers from the latest **On Search Finished**.
- To search for your own values, fill **Session Properties** in the host options and use **Find Games with Filters**. They hold numbers, Booleans and texts. **Get Session Property** reads them from the **Session Result** of a server. A filter that cannot work gives the error **Invalid Settings**, and Steam is not asked. See [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md).
- Closing or removing a widget never ends a game. **Leave Game** does. So does opening another map yourself, for example with **Open Level**: a guest then leaves the game, and a host ends it.
- To change map together with your players, call **Server Travel** as the host. The game goes on in the new map.

In C++, add `SteamCore3MultiplayerUI` to your `Build.cs`, include `SteamCoreMultiplayerSubsystem.h` and call `GetGameInstance()->GetSubsystem<USteamCoreMultiplayerSubsystem>()`. The Slate widgets are in `Public/Slate`.

## 8. Input and focus

- **Show Steam Multiplayer Menu** puts the menu above your own widgets, shows the mouse cursor and gives the menu focus. When the menu closes, your input mode, cursor and focus are restored. If you show another widget and set **Input Mode UI Only** while the menu is open, set your input mode again after the menu has closed.
- A component that you place in your own widget never changes the input mode or the cursor. Show the cursor yourself, and call **Focus First Control** on the component if players use a gamepad or a keyboard.
- Arrows, Tab, the D-pad and the left stick move between the controls. Enter, Space and the gamepad's accept button press them. Escape and the gamepad's back button go back.
- In Steam's Big Picture and on a Steam Deck, the text fields open Steam's own keyboard when they get the focus. For your own text fields, use **SteamCore Text Box**, see [Steam Utilities](../steam-features/utilities-and-screenshots.md).

## 9. In the editor and on Steam

| | Play In Editor, local matchmaking on | Packaged game |
|---|---|---|
| Players | Alice, Bob, Charlie and so on, one for each window | The Steam accounts |
| Sessions | Local, only on this computer | Real Steam lobbies |
| Dedicated servers | Not shown. The list says that they need real Steam | The servers on Steam |
| Game traffic | `IpNetDriver` on this computer | `SteamCore3SocketsNetDriver` through Steam |
| Shows that | Your menus, maps, RPCs and replication work | Steam works |

**A match in the editor does not show that your game works on Steam.** Test the packaged game with two Steam accounts on two computers before release. The App ID must have the type **Game** in Steamworks, or Steam refuses the connection even though the lobby works.

Local matchmaking is never used in a Shipping build.

A Shipping build must be started from the Steam library. Steam gives it the App ID. If you start the file directly, the player reads that Steam is not available, even though Steam is running. For a test outside the library, put a file named `steam_appid.txt` with your App ID in `<Project>/Binaries/Win64` next to the real program, and do not ship that file. A Development build sets the App ID itself.

## 10. When something does not work

Open **Tools > SteamCore 3 > Diagnostics** in the editor. It shows how far a player came and what to do next, see [Steam Diagnostics](../getting-started/diagnostics.md).

You can also open the Output Log and search for `LogSteamCoreMultiplayer`. In the editor and in Development builds, the menu shows the technical reason below the message.

| Message | Usual reason |
|---|---|
| Multiplayer is not available right now. | `DefaultPlatformService` is not `SteamCore3`. Choose **Validate Setup** in Project Setup, see section 1 |
| Steam is not available. | Steam is not running or not signed in, a Shipping build was not started from the Steam library (section 9), or local matchmaking is off in the editor |
| Multiplayer is not set up correctly. | The `GameNetDriver` line is missing or changed. SteamCore refuses to continue over IP in a Steam game. The error is **Wrong Transport**, and it also comes when a game that is meant to use IP opens an online match with the finished menu. **Configure Project…** in Project Setup adds it |
| The map cannot be opened. | No map is chosen, or the map is not in the package. See step 5 in section 1 |
| No games found. | The host's map is not open yet, the game is full, or the two games have different versions |
| The host is not ready yet. | The host did not open the map in time, or left. SteamCore waits 15 seconds. Change it with `JoinSessionAddressTimeout` under `[OnlineSubsystemSteamCore3]` in `DefaultEngine.ini` |
| The game is no longer in the list. | The list is old. Refresh |
| Could not connect to the game. | The host left, or Steam refused the connection. The log has Steam's own text |
| Dedicated servers need real Steam. | Local matchmaking is on. See [Server List](server-list.md) |
| The server does not answer. | The dedicated server stopped, or a firewall blocks its query port |
| The host did not let you in. | The player gave a wrong password too many times, or the password was not confirmed. The line below says which, see [Match Passwords](match-passwords.md) |

| Problem | Do this |
|---|---|
| Every window shows the same player, or Bob finds nothing | Turn on **Enable Local Matchmaking in PIE**. The menu then shows **(local matchmaking)** after the player's name. Then check that **Net Mode** is **Play Standalone** and that **Run Under One Process** is on |
| The checkbox makes no difference | A change during play is used the next time you press Play |
| Host is disabled | Add a map to **Maps**, or choose **Map** on **Show Steam Multiplayer Menu** |
| The gamepad does nothing | Call **Focus First Control** on the component after you have added your widget |
| The server list does not search by itself after a lost connection | This is on purpose, so that the player can read the message. **Refresh** searches again |

## 11. Good to know

- A game that a player hosts has one host who also plays. Games on dedicated servers have their own guides: [Server List](server-list.md) and [Dedicated Servers](dedicated-servers.md).
- Hosting on the local network, also without Steam, has its own guide: [LAN Multiplayer](lan-multiplayer.md).
- A game that a player hosts can have a password: [Match Passwords](match-passwords.md).
- Split screen with several Steam accounts is not supported.
- With **Direct Join**, every game is public. Friends-only and private games need **Lobby Before Match**.
- The **Ping** column is an estimate for a game that a player hosts. The host's game publishes its place in Steam's network in the lobby, and Steam compares it with the player's own. The column shows `-` until Steam has measured on both sides, so the first search can lack it. Search again after some seconds. It also shows `-` for a host with an older version of SteamCore, and in local matchmaking.
- Steam does not list full games.
- If you never use the widgets or the subsystem, the module does nothing: no calls, no tick, no Slate widgets. A dedicated server does not create the subsystem.
- When the host closes the game, the other players return to their menu map with a message. The console command `disconnect` gives the same message, because Unreal does not tell them apart.

## 12. Unreal Engine 4.27

Unreal Engine 4.27 is not supported yet. The components work there, but the plugin's socket module does not compile. These things are different in 4.27:

- There is no page for SteamCore 3 in Project Settings. The settings are in `Config/DefaultEngine.ini`, and the editor must be restarted after a change:

```ini
[SteamCore3]
SteamAppId=<your App ID>
bSimulateInPIE=True
```

- For your own server row, create a normal Widget Blueprint, open it, choose **File > Reparent Blueprint** and pick **SteamCoreServerEntryWidget**.
