---
sidebar_label: Release notes
sidebar_position: 8
format: md
---

# Release Notes

What is new in each version of SteamCore 3, and what you have to change when you update. [Versions and Compatibility](versions-and-compatibility.md) explains the version numbers and how to update the plugin.

## 1.0.0

The first release of SteamCore 3. It is built for Unreal Engine 5.9 on Windows.

- **If your game uses SteamCore PRO**, nothing is moved automatically. Follow [Moving from SteamCore PRO](moving-from-steamcore-pro.md).
- **Before you release your game**, read [Known Limitations](known-limitations.md) and the defaults in [Versions and Compatibility](versions-and-compatibility.md#6-defaults-to-know-before-release).

### If you have followed an earlier version of the guides

Two examples in the guides were wrong. Nothing changes in your project until you do this yourself:

- **Nodes in Event Init in the Game Instance.** The subsystems do not exist there, so the nodes did nothing. Most important is the ban list: banned players could get in, and saved bans could be lost. Move it to **Event BeginPlay** in your Game Mode, see [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md#8-decide-who-may-join). The examples for [Steam Input](../steam-features/steam-input.md), [achievement progress](../steam-features/stats-and-achievements.md) and [Remote Play](../steam-features/more-steam-services.md) have moved to **Event BeginPlay** in the first map.
- **Net drivers under `[/Script/Engine.GameEngine]`.** The packaged game then lost Unreal's drivers for replays and beacons. Move the lines to `[/Script/Engine.Engine]`, see [Dedicated Servers](../multiplayer/dedicated-servers.md).

### If you used an earlier build of 1.0.0

These things have changed since the first builds. You can skip this part if this is your first build of SteamCore 3.

**Check these in your own project:**

- **Net driver.** The guide for dedicated servers used the wrong section. See the list above, and look in `Config/DefaultEngine.ini`.
- **Ban Player** returns false for a negative duration. Before, it made a ban without an end. Use 0 for that.
- **Max Bytes** in **Read Shared Cloud File** also counts for the unpacked data. If you set it after the packed size, raise it.
- **Steam Publisher on a build machine.** The commandlet stops with exit code 2 if an option is misspelled or written the wrong way. Before, it was ignored. Look for `-Confirm=true` and similar in your scripts. A short path in `-Config` now starts in the project in `-ProjectPath`, if you give one.
- **Your own menu.** If nothing asks the player for the password of a match, the log and Diagnostics now say so. See [Match Passwords](../multiplayer/match-passwords.md).
- **A dedicated server that you start yourself.** A Shipping server without an App ID does not start, and the error says where `steam_appid.txt` must be. See [Dedicated Servers](../multiplayer/dedicated-servers.md#the-app-id-of-the-server).
- **LAN.** With a LAN identity, a game that a player hosts gets `RegisterServer` directly from Unreal, without an event from Auto Login.
- **Steam in the editor.** The editor connects to Steam the first time you press Play, not when it opens. If you have editor tools that use Steam outside Play, set **Editor Initialization** to **On Editor Startup**. See [Local matchmaking in the editor](local-matchmaking.md#when-the-editor-connects-to-steam).
- **ESteamCoreOwnership** has a new last value, **LocalPlay**. A Switch on this enum gets a new pin.
- **ESteamCoreMultiplayerError**, **ESteamCoreMultiplayerPage** and **ESteamCoreJoinRefusal** have new values, all of them last. A Switch on one of these enums gets new pins. Your saved Blueprints keep their values.
- **The finished menu has more buttons.** **Quick Play** and **Party** are shown from the start, and **Rejoin Last Game** when the player has a match to go back to. Turn off **Show Quick Play**, **Show Party** or **Show Rejoin Last Game** on **SteamCore Multiplayer Menu** if your game does not want them.
- **Steam answers Timeout for a new lobby.** Host Game, Quick Play and Create Party now wait 2 seconds and ask Steam once more. The player can wait for about 25 seconds before an error is shown. If your own menu has a shorter limit, make it longer. See [Online Subsystem](../developer-tools/online-subsystem.md#when-steam-answers-createsession-with-timeout).
- **Set My Choice** with the value that the player already has gives **Approved** at once. See [Player Choices and Map Vote](../multiplayer/player-choices-and-map-vote.md).
- **The finished menu without Steam** shows the reason under **Quick Play**. Before, it asked the player to start Steam, although a game on the local network worked.
- **Translations.** The text for playing a match in Project Setup, the comparison errors, the message about lobbies in local matchmaking and the reason that Quick Play needs Steam have changed. They need a new translation.

**Parties, Quick Play and reconnect**

These parts are new. They have been run with local matchmaking in the editor and with a stand-in for Steam, not with real Steam accounts, see [Known Limitations](known-limitations.md#what-has-not-been-tested).

- [Parties](../multiplayer/parties.md): friends form a group, get ready, and host or join a match together. The group stays together when the match ends. The nodes are on **SteamCore Player Party**. The UMG Palette has **SteamCore Party Panel**, **SteamCore Party Invite Friends**, **SteamCore Party Invite Notification** and **SteamCore Party Member**.
- [Quick Play](../multiplayer/quick-play.md): one button finds a match that fits and joins it, alone or with the whole party. It can host a match when there is none. New nodes: **Quick Play**, **Quick Play and Wait** and **Cancel Quick Play**. New widget: **SteamCore Quick Play Progress**.
- [Reconnect and Rejoin](../multiplayer/reconnect-and-rejoin.md): the game can go back to the same match after a lost connection. This is off until you turn it on with **Set Reconnect Options**. **Rejoin Last Game** does it when the player asks for it. New widget: **SteamCore Reconnect Dialog**.
- [Party, Quick Play and reconnect in C++](../multiplayer/party-in-cpp.md) shows all three from your own code.
- **SteamCore Host Game** and **SteamCore Server Browser** take the whole party along when the player leads one. The other members cannot host or join from them. Turn off **Play with Party** if each player should act alone. Without a party, nothing changes.
- An invitation to a party has its own list and its own notification. In a game that uses the party, it is not shown among the invitations to a match.
- **Retry**, **Create Beacon** and **Join Party** work as before. The last two are for Steam's party beacons, not for the new party.
- In C++, `RemovePlayer` on `USteamCorePlayerAccessSubsystem` removes a player and keeps the player out until the host leaves the match or lets the player come back. See [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md#8-decide-who-may-join).

**DLC, choices, map vote, player list, chat and Diagnostics in the game**

These parts are new, and all of them are off until you turn them on. They have not been run with real Steam accounts, see [Known Limitations](known-limitations.md#what-has-not-been-tested).

- [DLC and demo](../steam-features/dlc-and-demo.md): show and sell DLC, lock maps that need one, let the server check who owns it, and make a demo from the same project. New nodes on **SteamCore DLC**. New widgets: **SteamCore DLC List** and **SteamCore Demo**.
- [Player choices and map vote](../multiplayer/player-choices-and-map-vote.md): the players choose a team, a character, a color and more in the lobby, and vote for the map. The server has the choices before the first spawn, with **Get Approved Choices** on **SteamCore Match**. New widgets: **SteamCore Player Choices** and **SteamCore Map Vote**.
- [Match players and chat](../multiplayer/match-players-and-chat.md): the list of the players with ping, team and voice, chat during the match, mute, and removing a player with your own rule. New widgets: **SteamCore Match Player List** and **SteamCore Match Chat**.
- [Diagnostics in the game](runtime-diagnostics.md): a panel and a support report for your testers, in packages that are not **Test** or **Shipping**.
- **The server and all players need the same settings in the category Match.** A game with an older version cannot join a server that uses one of them.
- **ESteamCoreMultiplayerError** has the new values **Content Required**, **Content Not Checked**, **Vote Running** and **Choices Not Ready**. **ESteamCoreMultiplayerPage** has **DLC** and **Diagnostics**. They are last in the lists.
- With **Match Chat** on, the finished lobby shows chat through Steam's text filter. **On Message** and **Get Messages** on **SteamCore Lobby** work as before.

**Sessions and joining**

- New nodes: **Get Session Options**, **Update Session Options**, **Start Session**, **End Session** and **Get Session Lobby ID**.
- **Host Game** with **Direct Join** now publishes **Lobby > Game Mode**, so that a search for a game mode finds the game. It is empty from the start.
- New: `SETTING_STEAMCORE_JOIN_WITHOUT_ADDRESS` lets one join finish in the lobby, before the host has opened a map. The message when a host never opens a map names the setting for a waiting room.
- **Cancel** on **Create Session With Properties** and **Find Sessions With Filters** takes back the session or the search. The reason from the online service and Steam's result code are in **Info**.
- **Cancel** or a time limit on **Create Lobby** and **Join Lobby** no longer leaves the player in a lobby that the game does not know about.
- Opening a map while the game connects to a server cancels the connection. Before, Unreal could close the game.
- Unreal's **Join Session** node fails at once when another join is running.
- The search and its map filter show the map that the host plays now, also after **Server Travel**.
- **Get Current Server** shows how many players are in the match for guests too, and finds a session that was made with session nodes. **Get Connection Status** says **Connecting** while the game connects.
- **Server Travel** with **Absolute** is refused when it would move the server to another port and lose the players.
- **Find Sessions With Filters** can use **Near** on the local network. The error for a comparison that cannot work lists the ones that can.
- LAN matchmaking finds a session where only private places are free.
- A lobby with a wrong number of places in its data can no longer show more than Steam's limit.
- A lobby from an older version of the game with another Steam service is left out of a search. An invitation to it says in the log that the versions differ.
- `FindFriendSession` answers the player number that asked. Two `FindSessionById` calls for the same lobby each wait their own ten seconds.

**Friends and invitations**

- **Join Friend** works for a friend on a dedicated server that allows invites. **SteamCore Friend** has **Server Address**.
- An invitation that the player accepts during a search is kept.
- `ShowInviteUI` returns false when the player is no longer in the lobby. `OnSessionInviteReceived` gives the App ID of the game that the invitation is for.
- **SteamCore Player Avatar** shows the player's own picture also when Steam starts after the widget.

**Passwords and who may join**

- A player who was refused, or whose map changed before the player arrived, no longer leaves an approval behind. A player who comes back is checked again.
- A match with a password stays closed when the lobby gets a new owner, also when the match is empty.
- Setting a match password no longer takes back a value that the host changed only locally.
- A remembered password is given only to the same host, and only once each time. The player's game makes no ticket for a server that names another Steam ID than the one of the connection.
- The limit for wrong passwords counts every IPv6 address correctly.
- Reserved places are kept when several players connect at the same time.
- A game mode that does not call `Super::PreLogin` no longer refuses the player who takes the last free place.

**The menu, the lobby and the other widgets**

- Long descriptions in Workshop and Inventory, and long messages from web pages, can be read with keyboard and gamepad. Inventory shows up to 8,000 characters of a description. Before, it was 4,000.
- The lobby shows the reason when the host removes or refuses a player. An old error disappears when the player does something that works, or when the next match begins. **Host Game** no longer shows an old error after the player has chosen another network.
- With your own password box in the finished menu, Escape cancels the join also on the first page.
- A player with another version of the game now gets a text that says so, and is not offered **Try Again**. The new error **Version Mismatch** is last in the list, so saved Blueprints keep their values.
- **Retry** connects to Steam if the player has started it after the game. New node: **Initialize Steam Client**.
- Labels in **Host Game** and in the lobby settings get more room for translated texts. Names of players and games are cleaned in the same way on every page.
- Texts no longer ask the player to choose **Refresh** when that button is not shown.
- **SteamCore Workshop Browser** loads its start options also when only the lists or the sort order was set before.
- **SteamCore Workshop Uploader** keeps the tags of an item that is updated. **Show Published Items** can be turned on while the game runs.
- **SteamCore Inventory** keeps the sort order that the player chose.

**Dedicated servers and LAN**

- A dedicated server keeps the App ID that Steam gave it. SteamCore no longer replaces it with the one in Project Settings.
- A server with **Exit When Steam Asks For Restart** ends when it has been empty for one minute. Before, it could end during a map change.
- A server with `-SteamCoreLan` is found on the local network also when **Wait For Game Server** is on. `RegisterServer` runs once, and the log no longer says that the login failed. **Start Server** is refused there, with a text that says why.
- **Get Steam Status** and **Get Local User** show the status of the player's Steam, not an error from a game server in the same process.
- Your own IP net driver works with any class name. New setting in `DefaultEngine.ini`: `NotIpNetDrivers`.
- A LAN host no longer reads the network adapters every second on the game thread.
- A favorite in the server list that Steam saved without an App ID can be removed.

**Networking and voice**

- **Wait Until Connected** gives the real reason for a managed connection, and **On Connection Closed** runs once.
- **Close Session with User** works while lobby voice runs.
- The old lobby no longer shows voice chat for a player whose voice has moved to another lobby.
- The log warns when **Default Match Channel** for voice is a closed channel.

**Cloud saves, stats, inventory, Workshop and input**

- The player is asked when the save in the cloud was not made from the save on the computer. Before, the save on the computer could be replaced without a question. Players who play offline on two computers can get more questions than before.
- The log says when a file was not written to Steam Cloud because the game ended. Local files are replaced in one step, so a crash does not leave the game without the file.
- A read of a leaderboard after a stored score always gets a new answer from Steam.
- The state of an achievement is updated before **On Achievement Unlocked**.
- **Find Exchange Materials** finds combinations when one item fits several parts of a recipe.
- New nodes: **Equal (Workshop Search ID)** tells whether an event belongs to your own search, and **Is Valid (Workshop Search ID)** whether the search was opened. See [Workshop](../steam-features/workshop.md#3-search-and-read).
- **Remove Actions** releases an action that is forwarded and held.
- The results of **Query SteamCore Player Presence**, **Read Player Achievements**, **Create SteamCore Item Proof** and **Verify SteamCore Item Proof** have **Info** with the state of the call. **Create SteamCore Browser** has **Get Info**. You can now tell a time limit from an answer.

**Local matchmaking in the editor**

- Features that need Steam say so, and no longer ask you to start Steam. A search for only dedicated servers fails with a reason instead of an empty list. **Join Server** refuses public IP addresses.
- A player no longer waits forever in **Connecting** when the host leaves during the join.
- A warning says when **DefaultPlatformService** is not `SteamCore3`, also on LAN.
- Three settings that had no effect in your projects are no longer shown.

**Logs and security**

- SteamCore's log lines and exports no longer show a player's whole Steam ID. Turn on **Verbose** to see it in the log.
- `AllowedDomains` refuses addresses that hide the real domain.
- SteamCore notices when an unknown module starts Steam later.

**Tools in the editor**

- Project Setup reads plugin entries for other platforms as Unreal does, and leaves entries with extra rules to you. It tells you when a writable file is not checked out, when the game's list of net drivers lacks `BeaconNetDriver` or `DemoNetDriver`, and when a server has no App ID. It gives the right next step when only Steam is chosen, and turns off **Restart Editor** during play.
- Project Setup keeps backups in the right order when the clock is changed. Backups from earlier builds can still be restored. An earlier build of the plugin does not show backups that this version makes.
- Diagnostics shows the party, the match and the connection of each player one by one, with Quick Play and reconnect, and has the new category **Party**. The part about the party has its **Goal**, the map and the game mode that the leader has chosen. The window shows only the last four digits of Steam IDs.
- Diagnostics shows and exports Friends, Leaderboards, Cloud, Workshop, Voice and Overlay as categories of their own. It no longer hides a lost match behind a later event from another feature, and it gives advice that fits the reason when a match password is not accepted. A join to a dedicated server from an invitation is shown as **Join**.
- Steam Publisher: keys such as `WebApiKey=...` in text files stop an upload, as they already did in JSON files. A `.pem` file with only public certificates, such as Unreal's `cacert.pem`, no longer stops it.
- Steam Publisher: **Set Up** keeps the chosen profile and shows only the steps for SteamCMD and the account. **Cancel** also stops the check of the files after an upload.
- Steam Publisher: a profile can be for the demo of the game. The demo gets its own App ID when it is packaged, and the project is not changed. See [DLC and Demo](../steam-features/dlc-and-demo.md#9-package-the-demo-in-steam-publisher). Your other profiles work as before.
- Schema Manager: a color or another property no longer becomes the name of an item. Import the item file again to correct a catalog that already has it. The page says when two files have different names, descriptions or properties for the same definition. If the catalog changes while you review a backup, you confirm the number of removed definitions again. Backups are in the right order also when the clock is changed.
- **Bind Steam Callback** finds an event that was renamed in a later version.

**Mac**

- A packaged Mac game gets `libsteam_api.dylib` beside the program. This has not been tested on a Mac yet.
