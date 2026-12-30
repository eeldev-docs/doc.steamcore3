---
sidebar_label: Known Limitations
sidebar_position: 6
format: md
---

# Known Limitations

What SteamCore 3 does not do, or what has not been tested, in version 1.0.0. Read this before you decide how to build your game.

Each part says who it is about, when it happens, what you can do and what you can use instead. The guide for each feature has more details and smaller limits.

| Area | Limitation | Section |
|---|---|---|
| Engine and platforms | Only Unreal Engine 5.9 on Windows | 1 |
| | Games for Mac and Linux are not verified yet | 2 |
| | The package has no files for Shipping games | 3 |
| Connections | Unreal's Online Beacons do not go through Steam | 4 |
| | An ordinary IP address does not work with the Steam net driver | 5 |
| | A host with a VPN can give the players the wrong IP address | 6 |
| Sessions | Lobby membership is only checked for matches that start from the lobby of the menu | 7 |
| | One session at a time, and Unreal's **Join Session** node may never answer if the map changes | 8 |
| | A player who was removed can still have the step **Granted** | 9 |
| Steamworks | Matches and voice need an app of the type **Game** | 10 |
| | Presence texts must be added in Steamworks, and Steam does not always deliver them | 11 |
| Other | Cookies in web pages | 12 |
| | **Set Game Render Resolution** and two other calls are only in C++ | 13 |
| Playing together | A party does not work on a local network and ends when the game closes | 14 |
| | Quick Play does not reserve places, and two groups can both become hosts | 15 |
| | Automatic reconnect is off from the start, and a match never moves to a new host | 16 |

## 1. Only Unreal Engine 5.9 has been tested

| | |
|---|---|
| Who | Projects in another version of Unreal Engine |
| When | When you build or run the project. In Unreal Engine 4.27 the plugin builds for the editor and the game in a Development build on Windows, and the editor loads it. No game has been played there, and Steam, Shipping and packaging have not been tried. Versions 5.0 to 5.8 have not been built |
| What you can do | Use Unreal Engine 5.9 |
| Alternatives | None in this version. Some guides describe differences in other engine versions. They prepare for later support and are not a promise |

## 2. Games for Mac and Linux are not verified yet

| | |
|---|---|
| Who | Games for Mac or Linux, and dedicated servers for Mac |
| When | When you build for them. The plugin allows both platforms and has Valve's library for them, but no game has been built or run there with this version. A dedicated server for Linux has been built and run, in a Development build. See [Dedicated Servers](../multiplayer/dedicated-servers.md#a-server-on-linux) |
| What you can do | Plan for your own tests before you promise a Mac or Linux version to your players. In a Mac game, also turn off Unreal's own Steam plugins. They put a file with the same name in the same folder, and the build can stop |
| Alternatives | The Windows version of your game |

## 3. The package has no files for Shipping games

| | |
|---|---|
| Who | Everybody who releases a game |
| When | When the plugin is installed in the engine folder and you package a Shipping game. Unreal then says that the plugin has no precompiled files. The package has files for the editor and for Development games on Windows |
| What you can do | Install the plugin in the project, see [Installation](installation.md), section 2. Unreal then compiles it for Shipping. You need Visual Studio, also in a Blueprint project. This way has not been tested with the finished package, so try it early |
| Alternatives | A Development game, for tests |

## 4. Unreal's Online Beacons do not go through Steam

| | |
|---|---|
| Who | Games that use `AOnlineBeaconHost` and `AOnlineBeaconClient`, for example to reserve places before a player travels |
| When | When a beacon should connect through `SteamCore3SocketsNetDriver`. It has not been built for that and has not been tested |
| What you can do | Keep `BeaconNetDriver` on Unreal's `IpNetDriver`. The beacon then needs an IP address and an open port, and Steam does not prove who the player is there |
| Alternatives | [Parties](../multiplayer/parties.md) for a group before the match, **Set Reserved Slots** in [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md#8-decide-who-may-join), or your own messages with [Networking](../developer-tools/networking.md) |

**Create Beacon** and **Join Party** are something else. They are Steam's party beacons, and they work. They have nothing to do with the group in [Parties](../multiplayer/parties.md). The node that takes a member into the match of that group is **Join Party Game**.

## 5. An ordinary IP address does not work with the Steam net driver

| | |
|---|---|
| Who | Games and servers that use `SteamCore3SocketsNetDriver` and connect with an address such as `203.0.113.5:7777` |
| When | When the player travels to the address. The connection is refused, and the text says that it is not a Steam address |
| What you can do | Use the address that the session, the server list or **Get Server Address** gives. It looks like `steam.<Steam ID>:7777` |
| Alternatives | `IpNetDriver` in both the game and the server, with **Verify Players Before Entry on IP** on, see [Authentication](../multiplayer/authentication.md). On the local network, use [LAN Multiplayer](../multiplayer/lan-multiplayer.md), which needs no change of driver |

## 6. A host with a VPN can give the players the wrong IP address

| | |
|---|---|
| Who | Players who host a Steam session with Unreal's `IpNetDriver` |
| When | When the host's computer uses a VPN for its traffic to the internet. The other players then get the address in the VPN and cannot connect. This has been read in the code and not tested with a VPN |
| What you can do | Start the host with `-MULTIHOME=` and the right address, or turn off the VPN |
| Alternatives | `SteamCore3SocketsNetDriver`. It uses the host's Steam ID and no IP address |

## 7. Lobby membership is only checked for matches from the menu's lobby

| | |
|---|---|
| Who | Games with private or friends-only sessions that do not start the match from the lobby in [Lobbies](../multiplayer/lobbies.md) |
| When | When somebody who is not in the lobby knows the address of the host. With the Steam net driver the address is the host's Steam ID, so it is not a secret. The server checks the Steam ID, bans, password and your join rule, but not that the player is in the Steam lobby |
| What you can do | Protect the match with a [password](../multiplayer/match-passwords.md), or decide with **Set Join Rule** in [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md#8-decide-who-may-join) |
| Alternatives | Start the match with **Lobby Before Match** in the finished menu or with the **SteamCore Lobby** subsystem. The host then refuses a player who is not in the lobby |

## 8. One session at a time

| | |
|---|---|
| Who | Everybody who hosts and joins, most of all games that use Unreal's own **Join Session** node |
| When | A player can be in one session at a time. If the game calls Unreal's **Join Session** for another session before the first call has answered, the second call fails and the first one goes on. If the map changes during the wait, the node may never answer |
| What you can do | Turn off the Join button until the node has answered. Leave the old session before you join a new one. Call **Destroy Session** if the node never answers |
| Alternatives | **Join Server** on the **SteamCore Multiplayer** subsystem. It keeps track of the attempt, and **Cancel** stops it. See [Multiplayer menu](../multiplayer/multiplayer-menu.md), section 7 |

A party is not a session. A player can be in one party and one match at the same time, and leaves each of them separately. See [Parties](../multiplayer/parties.md).

## 9. A removed player can still have the step Granted

| | |
|---|---|
| Who | Games that read **Step** in the answer from **Get Password Request** in the game of the player who joined |
| When | For a while after the host has removed the player from a match with a password. The step says that the player was let in earlier. It does not say that the player is still in the match |
| What you can do | Use **Get State** and **On Left** or **On Error** on the **SteamCore Multiplayer** subsystem to know if the player is in the match |
| Alternatives | In your own server code, look at the player states in the match |

## 10. Matches and voice need an app of the type Game

| | |
|---|---|
| Who | Everybody with an App ID of their own |
| When | When the App ID has another type in Steamworks, for example **Tool** or **Application**. Lobbies work, but Steam refuses the connection to the match, and voice does not work |
| What you can do | Check the type of the app in Steamworks before you test with two accounts |
| Alternatives | None for the game. A dedicated server can have an app of its own with the type Tool, but it runs with the App ID of the game |

## 11. Presence texts

| | |
|---|---|
| Who | Games that show friends what the player does |
| When | A text that starts with `#` is only shown when it has been added under **Community > Rich Presence Localization** in Steamworks. Steam shows nothing otherwise, and it does not tell the game. Steam also sometimes never delivers a friend's values to a running game |
| What you can do | Add the texts, and test them with a second account. Let the game work without the values |
| Alternatives | Lobby values or your own messages for everything that the game must know. See [Online subsystem](../developer-tools/online-subsystem.md), section 3 |

## 12. Cookies in web pages

| | |
|---|---|
| Who | Games that show web pages with **SteamCore Browser** or **SteamCore Web Browser** and sign the player in there |
| When | Steam keeps the cookies of web pages between two runs of the game, so a player can still be signed in the next time. A cookie from **Set Cookie** on **SteamCore Browser Service** did not reach the web server in our tests, although the node answered true |
| What you can do | Let the web server set and delete the cookies, and give the page a button to sign out. Test with your own `https://` address |
| Alternatives | Web requests in [More Steam services](../steam-features/more-steam-services.md), section 2. Their cookies are only in memory and are gone when the game ends |

## 13. Three calls that are only in C++

| | |
|---|---|
| Who | Games that want to tell Steam their render resolution, their performance setting or which DLC is played |
| When | `SetGameRenderResolution` has never been tested on real Steam. `SetGamePerformanceSetting` and `SetDlcContext` were called in tests where the Steam client itself closed with an error after the game. The reason is not known. None of them is a Blueprint node |
| What you can do | Leave them out of a game that you release. The game gets nothing back from the two settings |
| Alternatives | Set the resolution in the ordinary way in Unreal. If you must use one of the calls, read [More Steam services](../steam-features/more-steam-services.md#three-calls-that-are-only-in-c) first |

## 14. A party needs Steam or one process

| | |
|---|---|
| Who | Games that use [Parties](../multiplayer/parties.md) |
| When | On a local network, a party cannot host or join a LAN game together. In local matchmaking in the editor, all players must run in one process. When a player closes the game, that player is no longer in the party, and the party is not there the next time the game starts. All members need the same build number of your game |
| What you can do | Show the player the text from **Can Create Party** and **Can Start Party Game**. Show the text from **On Party Error** too: **Can Start Party Game** does not know which game you choose, so a LAN game is refused only when the leader starts it. In the editor, turn on **Run Under One Process** |
| Alternatives | On a local network, each player joins the match alone, see [LAN Multiplayer](../multiplayer/lan-multiplayer.md) |

Steam cannot remove a player from a lobby, and a party on Steam uses a lobby of its own. Somebody with a changed game who was removed from the party can therefore stay in that lobby and read its data. That player is not in the list of members, takes no place and is not counted when the party starts a match. SteamCore 3 never writes a password there.

## 15. Quick Play does not reserve places

| | |
|---|---|
| Who | Games that use [Quick Play](../multiplayer/quick-play.md) |
| When | When several players search at the same time. A free place in a search result is not a reservation, so somebody else can take it first. There is no central queue. Two players or two groups that search at the same moment can both find nothing and both become hosts. Quick Play also leaves out dedicated servers and matches with a password |
| What you can do | Keep **Max Games to Try** above 1, so that Quick Play goes on with the next match. Let the player start Quick Play again |
| Alternatives | **Find Games** for matches with a password, the [server list](../multiplayer/server-list.md) for dedicated servers, or a matchmaking service of your own |

## 16. Reconnect is off, and a match never moves to a new host

| | |
|---|---|
| Who | Games where a player can lose the connection to a match |
| When | Automatic reconnect does nothing until your game turns it on. It never starts when the player left, was removed by the host or was in a match that the host closed, and not for a server that the game only knows by its IP address. When the host leaves, the match ends for everybody, because SteamCore 3 has no host migration. The last match is only kept in memory, so it is forgotten when the game closes |
| What you can do | Turn on **Enabled** with **Set Reconnect Options**, see [Reconnect and Rejoin](../multiplayer/reconnect-and-rejoin.md) |
| Alternatives | A button for **Rejoin Last Game**. A [dedicated server](../multiplayer/dedicated-servers.md) for a match that must go on when a player leaves |

## What has not been tested

Everything has automatic tests with a stand-in for Steam. Sessions, lobbies, matches through Steam, dedicated servers and voice have also been run on real Steam, with two accounts on two computers, in Development builds on Windows. The start of each guide says what was tested there. These parts have not been tested on real Steam, or only partly, and need your own test before release:

- Parties, invitations to a party, voice in a party, Quick Play, automatic reconnect and **Rejoin Last Game**. They have only been run with local matchmaking in the editor and with the stand-in for Steam.
- Player choices, the map vote, the match player list and the match chat. The same is true for them. Steam's text filter, blocked players and the Steam profile need real Steam.
- Diagnostics in the game together with real Steam. The panel and the report have been tried in a packaged Development game without Steam.
- Cloud saves with a saved file, because our test app has no space in Steam Cloud.
- DLC with a real App ID, a real purchase, and a demo with its own App ID. See [what to test](../steam-features/dlc-and-demo.md#13-test-on-real-steam).
- A demo that is packaged with Steam Publisher as a Shipping build or for Linux. See [what has been tested](../steam-features/dlc-and-demo.md#what-has-been-tested).
- Sending scores to a leaderboard.
- Inventory and Workshop with real items.
- Steam Input with a real controller.
- Voice with a real microphone and real speakers.
- Steam's Internet list of dedicated servers between two different networks, VAC, Steam's request to restart a server, a Fake IP, and dedicated servers in Shipping.
- Web pages and web requests with `https://` addresses.

Local matchmaking in the editor shows that your menus, maps and RPCs work. It never shows that the game works on Steam, see [Local matchmaking](local-matchmaking.md).
