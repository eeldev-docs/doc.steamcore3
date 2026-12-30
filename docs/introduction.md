---
slug: /
sidebar_label: Introduction
sidebar_position: 1
description: Set up SteamCore 3 in Unreal Engine, test a local multiplayer match, and add Steamworks features with Blueprints or C++.
---

# SteamCore 3

SteamCore 3 brings Steamworks to Unreal Engine through Blueprint nodes, C++ interfaces and ready-made UMG widgets. You can add a single feature to an existing game or use the multiplayer menu to host, find and join matches.

## Run your first local match

Use two Play In Editor (PIE) windows on one computer. You need a menu map and a separate match map. You can leave Steam closed and the App ID blank for this test.

1. [Install the plugin](./getting-started/installation.md). Then enable **SteamCore 3** under **Edit > Plugins** and restart Unreal Editor.
2. Open **Tools > SteamCore 3 > Project Setup**. Choose **Configure Project…**, select **Local multiplayer in PIE** and choose **Review Changes**. If your project already uses another online service, [check which settings will change](./getting-started/project-setup.md#3-what-the-wizard-changes) before you apply them. Apply the changes and restart.
3. In the menu map's Level Blueprint, connect **Event BeginPlay** to **Show Steam Multiplayer Menu**. Connect **Get Player Controller** with index `0` to **Owning Player** and set **Map** to your match map.

   ![Blueprint graph: Event BeginPlay opens the multiplayer menu](./multiplayer/images/bp-menu-first.png)

4. In the Play menu, set **Number of Players** to `2` and **Net Mode** to **Play Standalone**. Under **Advanced Settings**, enable **Run Under One Process** and disable **Launch Separate Server**.
5. Press **Play**. In the first window, choose **Host Game** and then **Host**. In the second, choose **Find Games**, select the match and choose **Join**.

Both players should now be on the match map. If the second player cannot find the match, open **Tools > SteamCore 3 > Diagnostics** and check **Overview** for the [reason and next step](./getting-started/diagnostics.md).

Local play uses the IP network driver. To verify Steam connectivity, follow the [packaged game checklist](./getting-started/project-setup.md#9-before-you-test-on-steam) and repeat the test on two computers with separate Steam accounts.

## Choose a guide

| What you want to do | Where to start |
| --- | --- |
| See SteamCore 3 in a finished game | [Example project](./getting-started/example-project.md) |
| Copy a Blueprint example into your own project | [Use the Blueprint examples](./getting-started/blueprint-examples.md) |
| Know what works without Steam in the editor | [Local matchmaking](./getting-started/local-matchmaking.md) |
| Save player progress | [Cloud saves](./steam-features/cloud-saves.md) and [stats and achievements](./steam-features/stats-and-achievements.md) |
| Sell DLC, lock a map that needs a DLC, or make a demo | [DLC and demo](./steam-features/dlc-and-demo.md) |
| Compare scores | [Leaderboards](./steam-features/leaderboards.md) |
| Support controllers and show the right button icons | [Steam Input](./steam-features/steam-input.md) |
| Sell or give items | [Inventory](./steam-features/inventory.md) |
| Let players share what they make | [Workshop](./steam-features/workshop.md) |
| Take screenshots, or show pictures and the overlay | [Utilities and screenshots](./steam-features/utilities-and-screenshots.md) |
| Web pages, web requests, music and other parts of Steam | [More Steam services](./steam-features/more-steam-services.md) |
| Let friends form a group before a match, and stay together after it | [Parties](./multiplayer/parties.md) |
| Find a match with one button | [Quick Play](./multiplayer/quick-play.md) |
| Let a player come back after a lost connection | [Reconnect and Rejoin](./multiplayer/reconnect-and-rejoin.md) |
| Use parties, Quick Play and reconnect from C++ | [Party, Quick Play and reconnect in C++](./multiplayer/party-in-cpp.md) |
| Gather the players of one match before it starts | [Lobbies](./multiplayer/lobbies.md), [invitations](./multiplayer/friends-and-invitations.md) and [voice chat](./multiplayer/voice-chat.md) |
| Protect a match with a password | [Match passwords](./multiplayer/match-passwords.md) |
| Let players choose a team and a character, and vote for the map | [Player choices and map vote](./multiplayer/player-choices-and-map-vote.md) |
| Show who is in the match, and let the players write to each other | [Match players and chat](./multiplayer/match-players-and-chat.md) |
| Let testers send you a report from a packaged game | [Diagnostics in the game](./getting-started/runtime-diagnostics.md) |
| Check that players own the game and are not banned | [Authentication](./multiplayer/authentication.md) |
| Play on a local network without Steam | [LAN multiplayer](./multiplayer/lan-multiplayer.md) |
| Customize the host and join screens | [Multiplayer menu](./multiplayer/multiplayer-menu.md) |
| Run a server that players can discover | [Dedicated servers](./multiplayer/dedicated-servers.md) and [server list](./multiplayer/server-list.md) |
| Send your own messages between players | [Networking](./developer-tools/networking.md) |
| Read achievements and leaderboards from a file and check your Blueprints | [Schema Manager](./developer-tools/schema-manager.md) |
| Use Steamworks from your own game code | [Blueprint nodes](./developer-tools/blueprint-nodes-and-helpers.md) and [Unreal's online subsystem](./developer-tools/online-subsystem.md) |
| Package and validate a build for Steam | [Steam Publisher](./developer-tools/steam-publisher.md) |
| Move a game from SteamCore PRO | [Moving from SteamCore PRO](./getting-started/moving-from-steamcore-pro.md) |

## Before you build on it

| What you want to know | Where to read |
| --- | --- |
| What does not work, or has not been tested | [Known Limitations](./getting-started/known-limitations.md) |
| What an update can change, and which versions of your game play together | [Versions and compatibility](./getting-started/versions-and-compatibility.md) |
| What is new in each version | [Release notes](./getting-started/release-notes.md) |

The setup walkthrough covers Unreal Engine 5.9 on Windows. Individual guides describe which features you can test locally and which require Steam.
