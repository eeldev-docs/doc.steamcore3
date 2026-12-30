---
sidebar_label: Project setup
sidebar_position: 2
format: md
---

# SteamCore 3 Project Setup

Project Setup prepares your project for the SteamCore multiplayer menu, without any editing of ini files by hand. It shows what already works and what is missing, lets you review every change before it is saved, keeps a backup, and can undo what it did.

You can use it in a new project and in a game that already has its own network settings.

This version has been built and tested in Unreal Engine 5.9 on Windows. Section 12 says what applies to other versions.

Add the plugin first, see [Installation](installation.md).

## 1. Quick start

1. Open **Edit > Plugins**, find **SteamCore 3**, turn it on and restart the editor. Project Setup is part of the plugin, so the plugin has to be on first. Do this even if the plugin already looks on, so that the choice is saved in your project file.
2. Open **Project Settings > Plugins > SteamCore 3**. **Project Setup** is at the top of the page. You find the same page under **Tools > SteamCore 3 > Project Setup**. The **SteamCore 3** button in the toolbar of the level editor opens the same menu.
3. Choose **Configure Project…**
4. Select **Local multiplayer in PIE**. Select **Steam multiplayer** as well if you want to prepare the project for Steam now. You can do that later too.
5. Choose **Review Changes** and read what will be changed.
6. Choose **Apply Changes**, then **Restart Editor**.
7. After the restart the page says **The setup is active after the restart** and **Local multiplayer in PIE: Ready to try**. Choose **Try Local Multiplayer** and follow the steps there.

Local multiplayer needs no Steam account, no App ID of your own and no running Steam client.

If your game used **SteamCore PRO** before, read [Moving from SteamCore PRO](moving-from-steamcore-pro.md) first. SteamCore 3 does not read its settings.

![Project Setup after restarting the editor](./images/passed.png)

## 2. What the page shows

| Line | What it means |
|---|---|
| Local multiplayer in PIE | Several players in the editor can find and join each other on this computer |
| Steam multiplayer | The settings for a game on Steam. The best possible result here is **Configured, not verified** |

| Status | Meaning |
|---|---|
| Needs setup | Something is missing. The next step and the list below say what |
| Restart required | The saved settings are right, but this editor process still uses the old ones |
| Ready to try | Local multiplayer can be used now |
| Configured, not verified | The settings for Steam are in place. Only a packaged game with two Steam accounts shows that the connection works |
| Steam is turned off, not verified | The settings are in place, but **Initialize Steam** is off, so the game does not connect to Steam when it starts |

If you chose only Steam and its settings are in place, the next step is to test a packaged game with two Steam accounts. **Local multiplayer in PIE** then still says **Needs setup**. That is not an error. Choose **Configure Project** if you want local multiplayer too.

Open a row in the list to see its effect, the value now, the expected value and what to do. **Technical details** shows three things that are easy to mix up:

- what is saved in your project,
- what Unreal ends up with after it has combined all its config files, for the editor and for the packaged game,
- what this editor process uses right now.

For the net driver there is one more difference. A driver can be installed, it can be active, and it can have connected two players. Project Setup can tell the first two. It never starts a match, so it says **Connection: not tried**.

**Validate Setup** reads everything again. It does not write files, start Steam, log in or create sessions, so you can use it as often as you like.

### What is checked

| Row | Expected |
|---|---|
| SteamCore 3 enabled | The plugin is turned on in your `.uproject` file |
| Steam App ID | Your own App ID before you upload the game. Valve's test app 480 is enough for first tests |
| Steam starts with the game | **Initialize Steam** is on, unless your game starts Steam itself |
| Online service | `DefaultPlatformService=SteamCore3` |
| Game network driver | `SteamCore3SocketsNetDriver`, with `IpNetDriver` as the fallback |
| Conflicting plugins | No other plugin that connects to Steam |
| Local matchmaking in PIE | **Enable Local Matchmaking in PIE** is on, if you want to test in the editor without Steam. See [Local matchmaking](local-matchmaking.md) |
| Maps in the packaged game | Your menu map and your match maps are in the packaging list. You check this yourself |
| App ID of the dedicated server | Only shown when the project has a packaged or built server. `steam_appid.txt` with your App ID is beside each server program. If Steam starts your server, you do not need the file. The wizard does not write it |

The wizard looks for servers in `Binaries` and in `Saved/StagedBuilds`. If you packaged the server to another folder, check the file there yourself. [Dedicated Servers](../multiplayer/dedicated-servers.md#the-app-id-of-the-server) explains when a server needs it.

### Dedicated server on Linux

Expand this part under the checks if you make a dedicated server for Linux. **Get Steam Server Files** downloads Valve's file `steamclient.so` to your project, and the file is then added every time you package a Linux server. See [Dedicated Servers](../multiplayer/dedicated-servers.md#a-server-on-linux).

## 3. What the wizard changes

Each change is listed with its file, its section, the value before, the value after, the reason and the goal that needs it. Nothing is saved before you choose **Apply Changes**, and **Cancel** leaves the project as it was.

| Change | File | Needed for |
|---|---|---|
| `bSimulateInPIE=True` in `[SteamCore3]` | `Config/DefaultEngine.ini` | Local |
| `DefaultPlatformService=SteamCore3` in `[OnlineSubsystem]` | `Config/DefaultEngine.ini` | Local and Steam |
| The entry for `GameNetDriver` | `Config/DefaultEngine.ini` | Steam. For local only if your driver cannot connect on one computer |
| `SteamAppId` in `[SteamCore3]` | `Config/DefaultEngine.ini` | Only if you enter an App ID |
| Turn off one of Unreal's own Steam plugins | Your `.uproject` file | Steam, and only if you select it |

![Review Changes lists the affected files and settings](./images/review.png)

Some changes replace something that your project uses. They have their own check box and are never selected for you:

- **Another online service**, for example EOS or Null. Login, friends, achievements and everything else that asks for the default service use SteamCore3 after the change. Code that asks for the other service by name keeps using it.
- **Your own net driver for matches.** Everything that depends on that transport stops using it for matches.
- **Unreal's own Steam plugins.** Their nodes and classes are gone after the restart, and Blueprints that use them stop working.

If you leave a box empty, the wizard makes the other changes, says what it left out and shows the lines, so that you can add them yourself.

The wizard never changes:

- the engine, other plugins, your maps, your packaging list or your Play settings,
- **Initialize Steam**, because it can be off on purpose,
- files that are write-protected. It tells you what to do instead.

If a file is writable but not checked out in your source control, the wizard says so before you choose **Apply Changes**, and can still write it. It only knows this when the editor is connected to a source control that uses check out and already knows the state of the file.

## 4. In a project that already has network settings

Unreal reads net drivers as a list. The wizard changes only the entry for `GameNetDriver`. Other drivers stay where they are, with their order, extra fields and comments. This is a real change in a project with its own driver for voice:

```diff
 [/Script/Engine.Engine]
 ; Our voice server has its own connection
 +NetDriverDefinitions=(DefName="VoiceNetDriver",DriverClassName="/Script/OnlineSubsystemUtils.IpNetDriver",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver",MaxChannelsOverride=64)
+@NetDriverDefinitions=DefName
++NetDriverDefinitions=(DefName="GameNetDriver",DriverClassName="/Script/SteamCore3Sockets.SteamCore3SocketsNetDriver",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver")
 +ActiveGameNameRedirects=(OldGameName="TP_Blank",NewGameName="/Script/SteamCore3_Project")
```

The line with `@` tells Unreal that `DefName` is the key of the list. The next line then replaces the inherited `GameNetDriver` instead of adding a second one.

If your project already has a line of its own for `GameNetDriver`, that line is changed in place. An existing `!NetDriverDefinitions=ClearArray` stays, because your list may depend on it.

The wizard leaves the drivers alone and explains why when it cannot be sure, for example when:

- the list has several entries named `GameNetDriver`,
- the list is written with numbers, such as `NetDriverDefinitions[0]`,
- a platform file, for example `Config/Windows/WindowsEngine.ini`, sets another value that Unreal reads later.

### Other plugins that use Steam

Only one plugin in a game can own the connection to Steam. Project Setup looks for Unreal's **OnlineSubsystemSteam**, **SteamSockets**, **SteamShared** and **SteamController**, and for **SteamCorePRO**. It also finds a plugin that is on only because another plugin needs it.

- Unreal's general plugins **OnlineSubsystem** and **OnlineSubsystemUtils** are needed and stay on.
- The wizard offers to turn off one of Unreal's four Steam plugins only when your project file turns it on with a plain entry, no other plugin needs it and none of your build files (`*.Build.cs` and `*.Target.cs`) mentions it. In other cases it explains what to change under **Edit > Plugins**. A plain entry has only `Name`, `Enabled`, `Description` and `MarketplaceURL`. An entry with any other field, such as a rule for certain platforms or `Version`, is left to you. An entry that does not apply to the platform of your editor is not counted as a conflict and does not ask for a restart.
- **The wizard does not search your C++ code.** Search it yourself for code that asks for a service by name, for example `IOnlineSubsystem::Get("Steam")` or `SteamController`. Such code gets nothing when the plugin is off.
- SteamCorePRO is always up to you, because your Blueprints can use its nodes.

## 5. Backups

Before the first change the wizard copies the original files, byte for byte, to a new folder:

```text
<Your project>/Saved/SteamCore3/Setup/Backups/<date>-<time>-<number>/
```

If a file did not exist before, the backup says so, and restoring removes the file again. If something fails while the files are written, the wizard puts back the files that it had already changed and tells you the result.

`Saved` is normally not in source control. The backups are only on this computer and disappear if you delete the folder. They do not replace source control.

## 6. Restore a backup

1. Choose **Restore Backup…** on the Project Setup page.
2. Select a backup. The newest is first. You see its date, its files and what would change now. Each backup has a number, so the order is right even if the clock of the computer has been changed. Backups from earlier versions have no number. They can still be restored, and they come after the numbered ones.
3. Choose **Restore These Files** and restart the editor.

The files as they are just before the restore are saved in a new backup, so a restore can be undone too.

If you have changed a file after the setup, the wizard does not overwrite it, because your later changes would be lost. It shows the differences. Choose **Open Backup Folder** and copy the lines you want by hand.

If you have run the wizard several times, restore the newest backup first and continue with the older ones.

## 7. Restart

Unreal reads the online service, the net drivers and the plugins when the editor starts. After a change the page therefore says **Restart required**, and the wizard does not try to switch anything in the running editor.

- **Restart Editor** closes the editor and opens the project again. Unreal asks about unsaved work first. If you choose Cancel there, the editor stays open, and the changes are saved and used the next time it starts. The button is off while a play session is running.
- **Restart Later** goes back to the status page.

After the restart the editor checks the result once and shows it on the page and in the Output Log. The check does not contact Steam and opens no window.

## 8. Play a first local match

**Try Local Multiplayer** shows these steps together with your current Play settings. The wizard does not change the Play settings, because they are your own.

1. In your menu map, use one of these. Sections 2 and 3 in [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md) show them in detail:
   - drag **SteamCore Multiplayer Menu** from the UMG Palette into your own widget and add the match map to **Maps**, or
   - call **Show Steam Multiplayer Menu** from **Event BeginPlay** in the Level Blueprint and choose the match map as **Map**.

   ![Blueprint graph: Event BeginPlay opens the multiplayer menu](../multiplayer/images/bp-menu-first.png)

2. Open the menu next to the Play button. Set **Number of Players** to 2 and **Net Mode** to **Play Standalone**. In **Advanced Settings**, keep **Run Under One Process** on and **Launch Separate Server** off.
3. Press Play. Each player gets a window and a name, for example **Player 3F2A**.
4. In the first window, choose **Host Game** and then **Host**. That window opens the match map.
5. In the second window, choose **Find Games**, select the match and choose **Join**. Both are now in the same match.
6. Open the menu again in the match, for example with the same node on a key, and choose **Leave Game**. Then let the second window host and the first one join.

Use **Play Standalone**, not **Play As Listen Server**. With a listen server Unreal connects the players before your menu is shown. That is good for testing gameplay, but Host, Find and Join are never used.

Local matches connect with `IpNetDriver` on this computer. They show that your menu, your maps and your game flow work. They do not show that a connection through Steam works.

![Try Local Multiplayer shows the Play settings for a local match](./images/try-local-multiplayer.png)

## 9. Before you test on Steam

**Configured, not verified** means that the settings are right. This is still yours to do:

- [ ] Use your own App ID. With 480, searches can find sessions from other developers.
- [ ] Add the menu map and every match map to **Project Settings > Packaging > Advanced > List of maps to include in a packaged build**.
- [ ] Set **Project Settings > Maps & Modes > Game Default Map** to your menu map.
- [ ] Keep **Initialize Steam** on, or start Steam from your game.
- [ ] Package the game and test it with two Steam accounts on two computers. Section 9 in [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md) describes what the test needs.

If Unreal cannot use the Steam driver it can fall back to IP. SteamCore does not accept that for a game on Steam: the menu stops and says that multiplayer is not set up correctly.

**A game that is started outside Steam.** Turn on **Restart Through Steam** under **Project Settings > Plugins > SteamCore 3** if the finished game should start again through Steam when a player starts it in another way, for example from its folder. Only Shipping builds do this, and the App ID must be set. It is off from the start.

**Who checks the players?** Open the row for the net driver and then **Technical details**. The line that begins with **Player identity** says it. With `SteamCore3SocketsNetDriver`, Steam proves every player's Steam ID before the player enters. If you choose to run your servers on ordinary IP instead and rely on Steam IDs there, turn on **Verify Players Before Entry on IP** under **Project Settings > Plugins > SteamCore 3 > Authentication**. The wizard tells you how it is set but does not change it, because the game and the server must get the same version first. See [Steam Authentication](../multiplayer/authentication.md).

## 10. Do it by hand

Use this if you prefer to edit the file yourself or if the wizard told you to. Close the editor first, and keep a copy of `Config/DefaultEngine.ini`.

**1. The online service.** Add this, or change the line if the section already has it:

```ini
[OnlineSubsystem]
DefaultPlatformService=SteamCore3
```

**2. Local matchmaking in the editor.** Turn on **Enable Local Matchmaking in PIE** in Project Settings, or add:

```ini
[SteamCore3]
bSimulateInPIE=True
```

The name of the key is old. It turns on local matchmaking.

**3. The net driver, for a game on Steam.** What you write depends on your project. Search the file for `NetDriverDefinitions` first.

*There are no lines with `NetDriverDefinitions`, or only lines for other drivers.* Add these two lines at the end of the section. Create the section if it does not exist:

```ini
[/Script/Engine.Engine]
@NetDriverDefinitions=DefName
+NetDriverDefinitions=(DefName="GameNetDriver",DriverClassName="/Script/SteamCore3Sockets.SteamCore3SocketsNetDriver",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver")
```

*There already is a line for `GameNetDriver`.* Change only `DriverClassName` and `DriverClassNameFallback` in that line. Leave the rest of the line, the other drivers and any `ClearArray` as they are.

*There are lines in `[/Script/Engine.GameEngine]` too.* That section is only read by the packaged game, and it replaces the whole list from `[/Script/Engine.Engine]`. Make the same change there. Project Setup shows a note at **Game network driver** when that list lacks Unreal's `BeaconNetDriver` or `DemoNetDriver`. Online beacons need the first one and replays need the second. If your game uses either of them, move the lines to `[/Script/Engine.Engine]`, where Unreal has its own list. The wizard does not move them for you.

Do not paste a block with `!NetDriverDefinitions=ClearArray` into an existing project. It removes every net driver that is not listed again after it.

Keep `IpNetDriver` as the fallback. Local matches in the editor use it.

**4. Other Steam plugins.** Turn off **Online Subsystem Steam** and **Steam Sockets** under **Edit > Plugins**.

**5. Check.** Start the editor and choose **Validate Setup**.

## 11. Troubleshooting

| You see | Do this |
|---|---|
| There is no **Project Setup** in Project Settings or in the Tools menu | The plugin is not on. Turn on **SteamCore 3** under **Edit > Plugins** and restart |
| **On, but not saved in the project** | The plugin is on only because of its default on this computer. Turn it off and on again under **Edit > Plugins** before you restart, so that Unreal saves the choice in the project file |
| **Restart required** does not go away | Restart the editor. If it is still there, open the row and read **Technical details**: something that Unreal reads later sets another value |
| **Selected, but Null is active** | Unreal could not create the SteamCore3 service. Read the messages from `LogOnline` and `LogSteamCore` near the start of the Output Log |
| **SteamCore3 is turned off** | Remove `bEnabled=False` from `[OnlineSubsystemSteamCore3]`, if it is not there on purpose |
| **GameNetDriver is defined more than once** | Open the row. It lists the lines with their files. Keep one of them |
| A value is also set in a place that Unreal reads later | Correct the file that is named in the message. The wizard changes only `Config/DefaultEngine.ini` |
| **A play session is running or closing** | Stop the game, then choose **Check Again** |
| The file is write-protected | Check it out in your source control or make it writable. The wizard does not do that for you |
| Unreal has changes that are not saved yet | Save or discard them in Project Settings or in the Plugins window, then choose **Check Again** |
| **A file has changed since you reviewed the changes** | Nothing was written. Look at the new differences and choose **Apply Changes** again |
| The App ID is not valid | An App ID is a whole number from 1 to 2147483647. You find it in Steamworks. It is not a secret, and SteamCore 3 never asks for a Steam Web API key here |
| The second window finds no games in the editor | See section 10 in [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md) |

## 12. Good to know

- Running the wizard again with the same choices changes nothing and makes no backup.
- Unreal writes a whole section again if you change a list in Project Settings, for example the net drivers under **Engine > General Settings**. The values stay the same, but Unreal removes comments in that section and writes the lines in its own form.
- The values for the packaged game are checked for Windows, Linux and Mac. A difference on Linux or Mac is shown under **Technical details**.
- A command-line switch, for example `-NetDriverOverrides=` or `-ini:Engine:`, applies to that editor process only. Project Setup shows it when it matters.
- Only Unreal Engine 5.9 on Windows has been tested. The code follows the same version rules as the rest of the plugin, but Project Setup has not been tested in other versions. In Unreal Engine 4.27 there is no page for SteamCore 3 in Project Settings.
