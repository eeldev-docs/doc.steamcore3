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
4. In the Play menu, set **Number of Players** to `2` and **Net Mode** to **Play Standalone**. Under **Advanced Settings**, enable **Run Under One Process** and disable **Launch Separate Server**.
5. Press **Play**. In the first window, choose **Host Game** and then **Host**. In the second, choose **Find Games**, select the match and choose **Join**.

Both players should now be on the match map. If the second player cannot find the match, open **Tools > SteamCore 3 > Diagnostics** and check **Overview** for the [reason and next step](./getting-started/diagnostics.md).

Local play uses the IP network driver. To verify Steam connectivity, follow the [packaged game checklist](./getting-started/project-setup.md#9-before-you-test-on-steam) and repeat the test on two computers with separate Steam accounts.

## Choose a guide

| What you want to do | Where to start |
| --- | --- |
| Save player progress | [Cloud saves](./steam-features/cloud-saves.md) and [stats and achievements](./steam-features/stats-and-achievements.md) |
| Compare scores | [Leaderboards](./steam-features/leaderboards.md) |
| Let friends form a group before a match | [Lobbies](./multiplayer/lobbies.md), [invitations](./multiplayer/friends-and-invitations.md) and [voice chat](./multiplayer/voice-chat.md) |
| Protect a match with a password | [Match passwords](./multiplayer/match-passwords.md) |
| Check that players own the game and are not banned | [Authentication](./multiplayer/authentication.md) |
| Play on a local network without Steam | [LAN multiplayer](./multiplayer/lan-multiplayer.md) |
| Customize the host and join screens | [Multiplayer menu](./multiplayer/multiplayer-menu.md) |
| Run a server that players can discover | [Dedicated servers](./multiplayer/dedicated-servers.md) and [server list](./multiplayer/server-list.md) |
| Use Steamworks from your own game code | [Blueprint nodes](./developer-tools/blueprint-nodes-and-helpers.md) and [Unreal's online subsystem](./developer-tools/online-subsystem.md) |
| Package and validate a build for Steam | [Steam Publisher](./developer-tools/steam-publisher.md) |

The setup walkthrough covers Unreal Engine 5.9 on Windows. Individual guides describe which features you can test locally and which require Steam.
