---
sidebar_label: Diagnostics
sidebar_position: 3
format: md
---

# SteamCore 3 Diagnostics

Diagnostics shows what happens in a local multiplayer game while it runs in the editor: who is in the party, who is in the lobby, who is connected to the match, which net driver is used and what Steam answered. When something goes wrong it says where it stopped and what to do.

This window is only in the editor. For a packaged test build there is a panel in the game itself, see [section 8](#8-diagnostics-in-a-packaged-test-build).

This version is built and tested in Unreal Engine 5.9 on Windows. It has not been tested on real Steam yet.

## 1. Quick start

1. Choose **Tools > SteamCore 3 > Diagnostics**.
2. Press **Play**. The players appear as **Player 1**, **Player 2** and so on, with their names.
3. Look at **Overview**. The most important problem is at the top, with **Reason** and **To do**.
4. Choose **Follow what happened** to see the steps of that attempt, or **Open Project Setup** when a setting is the cause.

Diagnostics only reads. It does not start Steam, log in, change your settings, create sessions or fix anything by itself. The window updates at most four times a second, and only while it is visible.

## 2. The pages

| Page | What it answers |
|---|---|
| Overview | What is wrong? Which mode, App ID, Steam library, online service and net driver are used? Where is each player? |
| Players & Sessions | Who is in the party, who is in the lobby, who is in the match, who is ready, who is the host? Does Quick Play or a reconnect run? |
| Network | Which net driver is used? Do the Steam sockets listen, or what do they wait for? Which route, ping, packet loss and send queue does each connection have? Why did the last one end? |
| Operations | What happened, and in which order? |
| Stats & Achievements | Are the stats ready, what waits to be stored, and what did Steam answer? |
| Features | Which of voice chat, cloud saves, cloud files, authentication, match password, game server, server list, inventory, leaderboards, Workshop, Steam Input, HTTP, the HTML browser, friends, Unreal's online service, the local network, bound Steam events, player access and the networking calls does the game use, and in what state are they? |

Choose a player above the page, or **Everyone**. Operations can also be filtered by category, by name and with **Only problems**. The categories include Party, Friends, Leaderboards, Cloud, Workshop, Voice and Overlay. **Other** holds the events that your own game writes with free names.

**Features** shows a section for each feature that the game has started. The first line is **State**. A feature that has a problem also has **Last problem** and **What to do**. After them come the numbers that matter for the feature. The sections always have the same order, so a feature with a problem can be further down. **Overview** shows the same problem at the top, with **Reason** and **To do**. The features that the game has not used are listed on one row at the bottom. Diagnostics never starts a feature: it does not turn on a microphone, read a file from the cloud or ask Steam for an inventory.

| Feature | What the section shows |
|---|---|
| Voice chat | If the microphone is on, which channels are ready, how many listen and talk, muted players, and packets that were sent, received, lost, too late or refused |
| Cloud saves | If Steam Cloud can be used and why not, the number of saves, saves that wait for the cloud, conflicts, damaged saves and the space that is left |
| Cloud files | If Steam Cloud can be used and why not, the number of files and their size, the bytes written and read, shared files, operations that failed or were cancelled, and the space that is left. File names are never shown |
| Authentication | How this server verifies players, logins that wait before entry, and tickets and players that are waiting, verified, refused or timed out. On an IP server that lets anybody claim any Steam ID, the section says which setting to turn on |
| Match password | If the player's own match is open, protected or waits for a new password, the net driver, players who wait, were let in or were refused, blocked players, the latest reason and the time it took. For a player who joins: how far the question has come and why it ended. Never the password |
| Game server | The state of the login, if the server is listed and listens through Steam, players, rules and failed logins |
| Server list | The state of the search, servers in the list, servers that answered, that were silent or that the filter left out |
| Inventory | If the items are loaded, the number of items and definitions, requests that wait or failed, and icons that failed |
| Leaderboards | The leaderboards that were found, reads in progress and reads that shared an answer, scores that wait to be sent, uploads in the last 10 minutes and the time until Steam takes the next one |
| Workshop | If the Workshop can be used and why not, open searches, subscribed items, items that are ready, downloads that run or failed, the state of publishing, and items that were created without content. No titles, IDs, paths or file names |
| Steam Input | If Steam Input runs, controllers and local players, actions, names that Steam does not know and icons that are missing |
| HTTP | Requests, answers with an error, network failures and requests that were never sent |
| HTML browser | Browsers that are open or failed, and questions that wait for an answer from the game |
| Friends, presence and overlay | The number of friends, names that Steam has not loaded, presence values and questions that wait or got no answer, and if the Steam overlay can be used and is open |
| Unreal's online service | Which of Unreal's online interfaces are ready, their running calls and the latest problem |
| Local network | If the game hosts, searches or plays on LAN, the net driver that is really in use, if the game is shown in searches, the ports, players and places, questions and answers, games found, and packets that were refused and why |
| Bind Steam Callback | How many Steam events your Blueprints listen to, how many objects listen, bindings that ended or were refused, and the latest problem |
| Player access | Banned players, reserved places, if the game has a join rule, players that were checked, refused and removed, and the latest reason. Steam IDs and your reasons are not shown |
| Networking calls | The relay network, connections, listen sockets, message sessions and received messages of the game's own calls. SteamCore's own connections are counted on a row of their own |

In local Play In Editor some of these need real Steam. The section then says so as information, and it is not counted as a problem. The text says which setting to turn off when you want to test with Steam. Sound, file contents, tickets, passwords, web addresses and the names of saves and items are never shown here.

## 3. The lobby is not the match

Being in the lobby and being connected to the match are two different things. A player can lose the match and still be in the lobby. Players & Sessions therefore has two rows under **Lobby and match**:

| Lobby | Match | What it means |
|---|---|---|
| In the lobby | In the match | The player plays |
| In the lobby | Connecting | The player is on the way to the host |
| In the lobby | Not in the match | The match has not started, the player has not joined it, or the connection was lost |
| Not in a lobby | Not in the match | The player is not in a game |

**Players in the lobby** shows the same for every member. **Match connection unknown** means that the host is not in this editor, so nobody here can tell.

When a player loses the match, Overview names the player: **Player 2 (Player 3F2A) lost the connection to the match and is still in the lobby**.

When a player is not let in to a match with a password, the title and **To do** follow the reason. A wrong password, a lost connection, a late answer and a game without support for passwords each have their own text.

### Party, match and connection

A player can also be in a [party](../multiplayer/parties.md). The party, the match and the connection to it each have their own lifetime. The party stays together when a match ends, and also when one player loses the connection to the match. Under **Party, match and connection**, Players & Sessions shows them one by one for each player:

| Part | What it shows |
|---|---|
| **Party** | If the player is in a party, the role, the number of members, **Goal**, open invitations, **Last start**, which is the latest try to play together, and **Last party error** when there is one. Then one row for each member: who leads, who is ready, who is in the menu or in a match, and who has lost the connection to the party |
| **Match** | What kind of match it is, if the player is in it, the role, the number of players, and **Belongs to the party** |
| **Connection** | The net mode and the state of the connection, how far **Quick Play** has come, and **Reconnect**. While a reconnect waits, the row has the number of the attempt and the seconds that are left |

**Goal** is what the party is going to play: the name of the map and the game mode that the leader has chosen. It says **Not chosen** when the leader has chosen neither. When only one of them is chosen, the other is shown as **Any map** or **any mode**. It changes when the leader changes the goal.

**Last start** also has the name of the match or the server when the party has one to go to, after **Target**.

On a dedicated server, **Party** says **Not used on a dedicated server**.

When Quick Play finds no match, that is information and not an error. Overview lists it under **Also worth knowing**.

## 4. Follow an attempt

Everything from the button to the connection is one attempt. For a player who joins, the steps are:

1. Request from the game
2. Online service joins the session
3. In the lobby
4. Address of the host
5. Travel to the host
6. Connected to the match

Each step is **Done**, **In progress**, **Failed**, **Stopped**, **Not used** or **Not reached**. The first failed step is where to look. The list below the steps shows the events and Steam calls of the attempt, with their result codes.

Only hosting, joining, leaving and starting a match have these steps. Work with other features, such as a leaderboard or a cloud save, is listed as one line with its result. A failed score does not hide a lost match, and both can be shown on Overview.

A party, Quick Play and a reconnect are also listed as lines, for example **Create party**, **Start game together**, **Quick Play** and **Reconnect to the match**. When they host or join a match, that attempt is listed too and has the steps above. In the filter, **Party** has the work of the party, **Session** has Quick Play, and **Network** has the reconnect.

A failed store of stats can be followed in the same way. Choose **Follow** at **Last store**.

## 5. Common problems

| What you see | What to do |
|---|---|
| The online service is missing or is another one | Open Project Setup and let it set `DefaultPlatformService` to `SteamCore3`. Restart the editor |
| The net driver cannot carry this game | Open Project Setup and let it set `GameNetDriver`. Restart the editor |
| The lobby is full | Wait for a free place, or host again with room for more players |
| The host has not published an address | Check that the host has opened its map as a listen server |
| The other side stopped answering | Check if the other player's game stopped or lost its internet connection, then try again |
| The dedicated server does not answer | Check that the server is running and that its firewall lets the game port and the query port through, then refresh the list |
| This game cannot join the dedicated server | Read the reason. Check that the server and the game use the same net driver and the same App ID |
| Something else in the editor controls Steam | Turn off the other Steam plugin and restart the editor |
| Store stats failed | Check that the name and type exist and are published in Steamworks for this App ID |
| **Last start** of a party failed | Look at the rows of the members under **Party**. The member who did not arrive has the reason |
| **Quick Play** found no match | Host a match, or turn on **Host if No Games Found** in the Quick Play options. If there is a match that it should find, see [Quick Play](../multiplayer/quick-play.md) for what it leaves out |
| A player lost the connection and **Reconnect** says **Off** | Automatic reconnect is off from the start. Turn on **Enabled** with **Set Reconnect Options**, see [Reconnect and Rejoin](../multiplayer/reconnect-and-rejoin.md) |

## 6. Pause, Clear, Copy and Export JSON

| Button | What it does |
|---|---|
| Pause | Stops the view. The game keeps running. **Resume** shows what has happened since |
| Clear | Empties the history in this window, with the last result of a party start, Quick Play and a reconnect. Calls that still wait for an answer stay. Nothing changes in the game |
| Copy | Copies the page you see as text |
| Export JSON... | Saves all pages to a file that you choose |

Copy and Export JSON replace personal data with names such as **Player 1**, **Lobby 1**, **Party 1** and **Address 1**. The same player has the same name in the whole file. Another export can use other names. Steam IDs are left out also when the log is set to **Verbose**.

| Included | Left out |
|---|---|
| App ID, mode and versions | Steam IDs, player names and lobby names |
| Names of known services and net drivers | IP addresses, map names and file paths |
| Steps, results, result codes and times | Messages in free text and chat |
| Ping, packet loss and queues | Stat names and values |
| The state of the party, Quick Play and a reconnect, with numbers | The names of the members, the name of the match or the server, and the goal of the party with its map and game mode |
| Names of Steam functions | Keys, tokens, tickets, passwords and the command line |
| For each feature: its state, numbers and yes or no | Voice, the content of files, save names, item names, server names, web addresses and the text of a problem |

The window itself shows names, the goal of a party and addresses, and the last four digits of Steam IDs, lobby IDs and session IDs. Think of that before you share a picture of it.

## 7. Limits

- Only games that run inside the editor process are shown. Turn on **Run Under One Process** in the play settings. Packaged games and players in their own process are not shown. A packaged test build can show its own state, see [section 8](#8-diagnostics-in-a-packaged-test-build).
- SteamCore 3 keeps the latest 512 events and 128 Steam calls. Older ones disappear.
- Stopped players stay in the list with their last known values until a new play session starts, as long as no more than eight players are listed.
- **Unknown** as route means that Steam or the net driver has not reported one. It does not mean that the connection is bad.
- A local game in the editor shows that your game follows the right steps. It does not show that Steam works. Try that with a packaged game and two Steam accounts.

## 8. Diagnostics in a packaged test build

Your testers have no editor. Give them the panel in the game instead:

1. Turn on **Project Settings > Plugins > SteamCore 3 > Diagnostics > Enable Runtime Diagnostics**. It is off from the start.
2. Turn on **Show Diagnostics** on **SteamCore Multiplayer Menu**, or place **SteamCore Diagnostics Panel** in your own menu.
3. Package a **Development** or **DebugGame** build. In a **Test** or **Shipping** build the panel is never there.

The panel shows only the player's own game: Steam, the lobby, the match, the connection, the latest problems and what to do about them. **Create Support Report** makes a text that the tester can read first and then copy to you. SteamCore never sends it by itself.

| In the report | Never in the report |
|---|---|
| Versions, build and platform | Names of players, lobbies and servers |
| States, phases, counts, ping and the kind of transport | Steam IDs, lobby IDs, session IDs and IP addresses |
| Kinds of errors, and what to do | Passwords, tickets, keys and file paths |
| Names of known events, and how long ago they came | Chat, map names, your own texts and the text of an error |

**An example.** A tester writes: *I joined, and then I was back in the menu.* The report has `state=Connected` 21 seconds ago and `error=ConnectionLost` 4 seconds ago. The join worked, so the net driver and the login are right, and the connection was lost in the match. Ask the host for a report from the same time. If it has `Leaving`, the host ended the match. If the host's connection is still **Active**, look at the tester's network.

[Diagnostics in the game](runtime-diagnostics.md) is the whole guide, with your own view, C++ and dedicated servers.
