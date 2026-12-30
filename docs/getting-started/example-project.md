---
sidebar_label: Example project
sidebar_position: 2.6
format: md
---

# Multiplayer Example Project

A small multiplayer game for two or more players, made only with Blueprints. Play it to see SteamCore 3 in a finished game, and open its Blueprints to see how each part is made.

![The start screen of the example, with Play Multiplayer and Blueprint Examples](images/example-start.png)

You need Unreal Engine 5.9 on Windows and the **SteamCore 3** plugin. The project has no C++ code. It is optional: the plugin works without it.

## 1. Open the project

1. Put the plugin in the project, so that the file `Plugins/SteamCore3/SteamCore3.uplugin` exists. Skip this if SteamCore 3 is [installed in the engine](installation.md#3-install-in-the-engine).
2. Open `SteamCore3Example.uproject`.
3. Press **Play**. Two windows open, one for each player. Steam is not needed.

## 2. Play a match

1. Press **Play Multiplayer** in both windows.
2. In the first window, choose **Host Game** and then the button at the bottom of the form.
3. In the second, choose **Find Games**, select the match and choose **Join**. The arena opens.
4. Walk with WASD, the arrow keys or the left stick. The first player to reach the blue zone gets a point, and the zone moves.
5. The first to 10 points wins. The host can start a new round, and everyone stays connected.

![A match in the example: two players, the score and the blue zone](images/example-match.png)

The whole game also works with a controller.

## 3. See how it is made

Press **Blueprint Examples** on the start screen. Choose an example on the left and try it. The page says what you should see, and which Blueprint and which graph did the work. The field at the top finds an example, or a node such as `Host Game`.

![A page in Blueprint Examples: what to do, what you should see, and which graphs to open](images/example-page.png)

Begin with **Getting Started**. It needs neither a match nor Steam.

| Category in the example | Guide |
|---|---|
| Getting Started | [Blueprint nodes and helpers](../developer-tools/blueprint-nodes-and-helpers.md) |
| Multiplayer | [Multiplayer menu](../multiplayer/multiplayer-menu.md) and [Lobbies](../multiplayer/lobbies.md) |
| Match Options | [Server list](../multiplayer/server-list.md) and [Match passwords](../multiplayer/match-passwords.md) |
| Party & Quick Play | [Parties](../multiplayer/parties.md) and [Quick Play](../multiplayer/quick-play.md) |
| Friends | [Friends and invitations](../multiplayer/friends-and-invitations.md) |
| Presence & Overlay | [Friends and invitations](../multiplayer/friends-and-invitations.md) and [Utilities and screenshots](../steam-features/utilities-and-screenshots.md) |
| Reconnect | [Reconnect and Rejoin](../multiplayer/reconnect-and-rejoin.md) |
| Voice Chat | [Voice chat](../multiplayer/voice-chat.md) |
| DLC | [DLC and demo](../steam-features/dlc-and-demo.md) |
| Dedicated Servers | [Dedicated servers](../multiplayer/dedicated-servers.md) |
| Stats and Achievements | [Stats and achievements](../steam-features/stats-and-achievements.md) |
| Leaderboards | [Leaderboards](../steam-features/leaderboards.md) |
| Cloud Saves | [Cloud saves](../steam-features/cloud-saves.md) |
| Workshop | [Workshop](../steam-features/workshop.md) |
| Inventory | [Inventory](../steam-features/inventory.md) |
| Steam Input and Steam Deck | [Steam Input](../steam-features/steam-input.md) |

Each page says what it needs. Much of it works in the editor without Steam. The rest needs Steam, and often your own App ID.

## 4. Play it through Steam

1. Set your own **Steam App ID** under **Project Settings > Plugins > SteamCore 3**. The one in the project belongs to eelDev and works only for accounts that own that test app. For a first look you can use 480, Valve's public test app. It has none of the DLC, stats and achievements of the example.
2. Package the project with **Platforms > Windows > Package Project**, in the **Development** configuration.
3. Start Steam and the packaged game on two computers, with two Steam accounts.
4. Host on one and join on the other, as in section 2. On Steam the players first meet in a lobby. The guest presses **Ready** and the host **Start Game**.

Stats, achievements, leaderboards, DLC, the Workshop and the inventory must also be set up in Steamworks for your App ID. The file `README.md` in the project says how.

## 5. Use parts of it in your own game

1. Set up your project under **Tools > SteamCore 3 > [Project Setup](project-setup.md)**.
2. In the Content Browser of the example, right-click the folder `Content/SteamCore3Example`, choose **Migrate** and select the `Content` folder of your project.
3. Add your maps under **Project Settings > Packaging > List of maps to include in a packaged build**.
4. Continue with **Use it in your own project** in `README.md`. It says which Blueprints to change.

For one feature, it is often enough to copy the nodes from its guide. See [Use the Blueprint examples](blueprint-examples.md).
