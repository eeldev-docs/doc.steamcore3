---
sidebar_label: Local matchmaking
sidebar_position: 4
format: md
---

# Local matchmaking in the editor

With local matchmaking you test **Host Game**, **Find Games** and **Join Game** with two or more players in Play In Editor. You need only the SteamCore 3 plugin. Steam does not have to be installed or running, and you need no extra accounts.

Your Blueprints are the same as in the finished game. This version is built and tested in Unreal Engine 5.9.

## 1. Try it

1. Turn on **Project Settings > Plugins > SteamCore 3 > Enable Local Matchmaking in PIE**. [Project Setup](project-setup.md) can do it for you.
2. Open the menu next to the Play button. Set **Number of Players** to 2 and **Net Mode** to **Play Standalone**. In **Advanced Settings**, keep **Run Under One Process** on.
3. Press Play. In the first window: **Host Game**, then **Host**. In the second window: **Find Games**, select the game, **Join**.

Both players are now on your map. The first match, with one node, is in [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md).

The project needs **DefaultPlatformService** set to `SteamCore3`, also for local matchmaking. Project Setup sets it. To do it yourself, add this to `Config/DefaultEngine.ini` and restart the editor:

```ini
[OnlineSubsystem]
DefaultPlatformService=SteamCore3
```

The setting takes effect the next time you press Play. It is never used in a packaged game.

## 2. What happens

| | In local matchmaking |
|---|---|
| Online service | `OnlineSubsystemSteamCore3`, the same as in the game. Your calls to Unreal's online interfaces work too |
| Players | Every window has an own local ID and a name. The ID is the same until you stop playing |
| Search | Finds only games in the same editor and the same play session. Nothing is announced on the network, also when **Enable LAN** is off |
| Connection | Unreal's `IpNetDriver` on this computer, with the port that the host really got |
| Steam | SteamCore 3 calls nothing in Steam, also when Steam is running |

Another plugin, or your own C++ code that calls the Steamworks SDK directly, can still reach Steam.

Type `SteamCore.Mode` in the console to see which service is used, why, and how players connect.

## 3. What works

| Feature | Local matchmaking |
|---|---|
| Host, find, join, leave and play again | Yes |
| Search filters, map name, number of players | Yes |
| A full match | Yes. It stays in the list with its number of players, but **Join** is off. A Steam search leaves full matches out |
| [Match passwords](../multiplayer/match-passwords.md) | Yes |
| A map change with the players | Yes |
| Remove or refuse a player | **Kick Player** and **Set Join Rule** work. **Ban Player** needs a Steam ID, which a local player does not have |
| [Parties](../multiplayer/parties.md): create, invite, Ready, and host or join together | Yes, when all players run in one process. Nobody needs friends: the list of players to invite has the other windows whose game uses the party. The finished menu does. In your own menu, bind **On Party Invite Received** in every window. Voice in the party and Steam's own invitation window need Steam |
| [Quick Play](../multiplayer/quick-play.md) | Yes, also for a party. If Quick Play should host, **Start Mode** in **Host Options** must be **Direct Join**, as it is from the start |
| [Reconnect and Rejoin Last Game](../multiplayer/reconnect-and-rejoin.md) | Yes, when the game notices that the connection is lost. See the text under the table in section 5 |
| [Player list and chat in the match](../multiplayer/match-players-and-chat.md) | Yes. Pictures, profiles and Steam's text filter need Steam |
| [Player choices](../multiplayer/player-choices-and-map-vote.md) | On the server, with **Set Login Choice**. The page in the lobby and the map vote need a Steam lobby |
| [Diagnostics in the game](runtime-diagnostics.md) | Yes |
| **Lobby Before Match**, friends, invites to a lobby and chat in a lobby | No, a lobby is a Steam lobby |
| Achievements, stats and leaderboards | No |
| [Cloud saves](../steam-features/cloud-saves.md) | The saves are kept on this computer, and all windows share them |
| Voice chat, cloud files, inventory, Workshop, tickets, Steam Input | No |
| Dedicated servers in the server list | No, they need Steam. A search that asks only for dedicated servers (`SEARCH_DEDICATED_ONLY`) fails and says why |
| **Join Server** with an IP address | Only for a server on this computer or on your local network. A public address needs Steam |

What does not work fails with a message that says why. The message never asks you to start Steam, because Steam would not help while local matchmaking is on. To test the feature with real Steam, turn off **Enable Local Matchmaking in PIE** and press Play again.

Local matchmaking never uses your real Steam account.

### A menu that starts with a lobby

If your menu uses **Lobby Before Match**, the host page shows the row **Start** with **Direct Join** and **Lobby (needs Steam)**. Choose **Direct Join** to test the match without a lobby. You do not have to change your Blueprint, and the choice is only there in local matchmaking.

If your own Blueprint calls **Host Game** with **Lobby Before Match**, it gets the error **Lobby Needs Steam**. The start mode is never changed without telling you.

### How to test the rest

What says **No** in the table needs real Steam:

| What you test | How |
|---|---|
| One player: achievements, stats, leaderboards, cloud saves, inventory, Workshop, Steam Input | Turn off **Enable Local Matchmaking in PIE**, start Steam, sign in and press Play again. The game then uses your own Steam account |
| Several players: lobbies, invitations to a match or a party through Steam, voice chat, tickets and Steam's own network | Two packaged games on two computers with two Steam accounts. One Steam client is one player, so two windows in the editor cannot be two Steam players |

Turn the setting on again when you go back to local matches.

## 4. What decides

The first line that matches decides, for a whole play session:

| | Result |
|---|---|
| A Shipping build | Steam |
| `-SteamCoreNoSteam` | No Steam and no local matchmaking |
| **Enable Local Matchmaking in PIE** is on | Local matchmaking in Play In Editor |
| Otherwise | Steam |

### When the editor connects to Steam

With local matchmaking off, **Editor Initialization** under **Project Settings > Plugins > SteamCore 3** decides when the editor connects to Steam:

| Editor Initialization | The editor connects |
|---|---|
| **On Play** (default) | The first time you press Play |
| **On Editor Startup** | As soon as the editor opens. Choose it if you have editor tools that use Steam outside Play |
| **Manual** | When you call **Initialize Steam Client**. **Try Again** in the finished menu connects too |

- Steam stays connected until you close the editor. During that time Steam can show that you are playing, and count the time.
- A change applies the next time you press Play. Restart the editor to disconnect from Steam.
- **Initialize Steam** must be on. When it is off, neither the editor nor the game connects by itself.
- Packaged games, and games that the editor starts in a process of their own, connect when they start.

## 5. When something does not work

| Problem | Do this |
|---|---|
| **Find Games** finds nothing | Check that **Run Under One Process** is on, that **Net Mode** is **Play Standalone**, and that the host has come to the map. A host never finds its own game |
| The extra windows have no players and no Steam | They run in processes of their own. Turn on **Run Under One Process** |
| A game that has closed is still in the list | Search again. A row can stay for about a second |
| Lobbies need Steam | Choose **Direct Join**, see section 3 |
| "Local matchmaking keeps a party inside one process" | Turn on **Run Under One Process** and press Play again |
| A feature says that it needs real Steam, or that local matchmaking runs without Steam | Turn off **Enable Local Matchmaking in PIE**, start Steam and press Play again. See **How to test the rest** in section 3 |
| "SteamCore runs without Steam in this process" | Enter `SteamCore.Mode` in the console to see why |
| "the editor that started this process runs without Steam" | Start the editor without `-SteamCoreNoSteam` |
| A player finds the match but is refused with `incompatible_unique_net_id` | Set **DefaultPlatformService** to `SteamCore3`, see section 1. The log and **Diagnostics** say it when the match is created |
| A player stays in **Connecting** and then gets **Connection Failed** | The host left or stopped during the join. The finished menu gives up when the host has been silent for 30 seconds. Choose **Try Again**, or refresh the list |

Unreal has no time limit for connections in Play In Editor. The 30 seconds come from SteamCore's menu and its multiplayer nodes. If your own Blueprint travels to the host with **Open Level** or **Client Travel**, add a time limit of your own. A packaged game has Unreal's normal time limit.

For the same reason, a player who is already in the match does not notice that a host has gone silent. An automatic reconnect therefore does not start by itself in that case. Test a real network failure with packaged games on two computers.

## 6. What it does not prove

Local matchmaking shows that your game hosts, finds, joins, replicates and leaves in the right order. It does not show that Steam works. Before a release, test a packaged game with two Steam accounts on two computers: Steam's own network, lobbies, invites, overlay, tickets and delays exist only there.

To test two computers without Steam, use [LAN](../multiplayer/lan-multiplayer.md).
