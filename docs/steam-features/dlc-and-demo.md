---
sidebar_label: DLC and demo
sidebar_position: 3.5
format: md
---

# DLC and demo

Show the DLC of your game, open the Steam store, and lock content that the player does not have. Make a demo and the full game from the same project, and let the player keep the progress from the demo. Everything is available in Blueprint and in C++, and it works in a single player game without lobbies or sessions.

| You want | Use | C++ needed |
|---|---|---|
| A finished list of your DLC with a **Buy** button | **SteamCore DLC List** in the UMG Palette | No |
| One DLC in your own menu | **SteamCore DLC Entry** in the UMG Palette | No |
| Our list with your own rows | **Dlc Entry Widget Class** on the list | No |
| A list that is completely yours | **Get DLC List** on **SteamCore DLC** | No |
| Know when a DLC has been bought, installed or removed | **On DLC Changed**, **On DLC Installed**, **On DLC Uninstalled** | No |
| Lock a map or a game mode | **Content Rules** in Project Settings and **Evaluate Content Requirements** | No |
| A button to the full game in a demo | **SteamCore Demo** in the UMG Palette, or **Open Full Game Store** | No |
| Package a demo and the full game from one project | A profile for the demo in [Steam Publisher](../developer-tools/steam-publisher.md), see section 9 | No |
| Continue in the full game with a save from the demo | **Load Game from Steam Cloud** and **Load Game from Another App**, see section 10 | No |

This version is built in Unreal Engine 5.9. Its automatic tests use a stand-in for Steam. Real DLC, a real purchase, the overlay with a DLC, and a demo with its own App ID have not been tested on real Steam yet. Do the test in section 13 before release.

## 1. A minimal example

You need a DLC in Steamworks, see section 11. For a first look without Steam, see section 7.

1. Create a Widget Blueprint and drag **SteamCore DLC List** from the Palette, category **SteamCore 3**.
2. Show your widget from the menu:

```text
When the player opens the DLC menu
  > Create Widget      Class: your widget
  > Add to Viewport
```

![Blueprint graph: A minimal example, When the player opens the DLC menu](images/bp-dlc-open.png)

The list shows every DLC that Steam lists for your game, with its name, whether the player owns it and whether it is installed. **Buy** opens the store page in the Steam overlay. When the player closes the store, the list reads the DLC again. You do not have to bind anything.

When the store cannot open, **Buy** is grey and the row says why before the player presses it. That is so with local matchmaking, and when Steam or the Steam overlay goes away after the DLC has been read. The button opens up by itself when the reason is gone. The host page, the match list and **SteamCore Demo** treat their store buttons in the same way. When the DLC could not be read at all, for example because Steam is not running, the ownership is unknown. The list then shows the reason above the rows and no **Buy**.

3. Use the DLC in the game:

```text
When the player chooses the harbor
  > Get DLC               Target: Get SteamCoreDlcSubsystem
                          App ID: the App ID of your DLC
      Dlc > Break SteamCoreDlcInfo
        Ownership is Owned and Installation is Installed    > Open Level: Harbor
        otherwise                                           > show the DLC menu
```

![Blueprint graph: A minimal example, When the player chooses the harbor](images/bp-dlc-harbor.png)

Section 2 tells how to check that the files are there too. Section 5 has a better way when more than one map or game mode needs a DLC.

## 2. Owned, installed and ready

These are three different answers. A game that mixes them up locks out players who have paid, or opens a map that is not there.

| Field | Values | Meaning |
|---|---|---|
| Ownership | **Owned**, **Not Owned**, **Unknown** | The player has a license for the DLC on Steam |
| Installation | **Installed**, **Downloading**, **Not Installed**, **Unknown** | Steam has put the files of the DLC on this computer |
| Content | **Ready**, **Missing**, **Unknown** | Your game can find what it needs |

- A player can own a DLC that is not installed. They have turned it off in Steam, or it is still downloading.
- **Installed** comes from Steam. It says nothing about whether your game can read the files. That is **Content**.
- **Unknown** means that nobody has answered yet, or that Steam cannot be reached. It never means that the player owns the DLC. Show a message and let the player try again, and do not call it "not owned".
- **Has Progress**, **Bytes Downloaded** and **Bytes Total** are filled in only when Steam gives numbers. While a DLC downloads, they are read once every second.

**Content** is **Unknown** until your game says what is needed. There are three ways, and the first one that has an answer is used:

1. **Set DLC Content State**, when your game knows.
2. **Set Content Check**, a function of your own in C++.
3. **Required Packages** in the setting **DLC Definitions**. The content is **Ready** when all of them exist, and **Missing** when one does not.

If your DLC is a `.pak` file that is mounted while the game runs, say so after you have mounted it. With the first two ways you tell the answer yourself. With **Required Packages**, call **Refresh DLC**, and the game looks again.

**Required Packages** only looks for the packages. It does not put them in your build. The **Image** of a DLC is different: Unreal packages it because the setting names it.

## 3. Settings

Open **Project Settings > Plugins > SteamCore 3**. All of these are empty in a new project, and nothing changes in your game until you use them.

| Setting | Does |
|---|---|
| DLC > DLC Definitions | The DLC that your game shows, with your own name, order and picture. When the list is empty, the game shows every DLC that Steam lists |
| DLC > Content Rules | The DLC that a map or a game mode needs, see section 5 |
| DLC > Full Game App ID | Only in a demo. The App ID of the full game. Leave it at 0 in the project. Steam Publisher writes it in the demo for you, see section 9 |
| Play In Editor > Local Matchmaking DLC | DLC that every player has when you play in the editor without Steam, see section 7. Not used in a packaged game |

One entry in **DLC Definitions**:

| Field | Meaning |
|---|---|
| App ID | The App ID of the DLC from Steamworks |
| Name | The name in the game. The name from Steam is used when it is empty |
| Sort Order | Lower numbers come first |
| Image | A picture for the list |
| Show in List | Off: the DLC is not shown, and its store page is not opened from the game |
| Required Packages | Packages that must exist, for example `/Game/Harbor/Maps/Harbor` |
| Rule | The lowest requirement each time a map or a game mode names this DLC, see section 5. **No Requirement** adds nothing |

As soon as you have one definition, only the DLC that you have defined are shown. A DLC that Steam adds later is then not shown to the players by mistake. A DLC that only a content rule names, and that Steam does not have in its list, is not shown either when Steam has given the whole list. **Get DLC List** with **Only Shown** off gives all of them.

Steam can leave out DLC from its list when a game has very many of them. Use **DLC Definitions** if you have more than about 60.

## 4. Your own menu in UMG

### Change the finished list

Select the list in your Widget Blueprint. Under **DLC** you find the title, the text for an empty list, the size of the picture, and which buttons are shown. **Style** has the colors and fonts, the same as in the [multiplayer menu](../multiplayer/multiplayer-menu.md).

| Event | Comes when |
|---|---|
| On Buy Requested | The player chose **Buy**. The store is already being opened |
| On Store Failed | The store could not be opened. The list shows the reason |
| On Store Closed | The player came back from the store, and the DLC has been read again |

### Your own rows

1. Create a Widget Blueprint with **SteamCoreDlcEntryWidget** as the parent class.
2. Implement **On Entry Changed**. **Entry** has the DLC and whether **Buy** can be pressed. **Buy Blocked** is on when the store cannot open right now, and **Message** then has the reason. **Get Name Text**, **Get Ownership Text** and the other text functions give finished texts.
3. Implement **On Image Changed** if the row has a picture. It is loaded in the background, so it can come after the row.
4. Call **Buy DLC** and **Refresh DLC Entry** from your buttons.
5. Choose your widget in **Dlc Entry Widget Class** on the list.

```text
Event On Entry Changed (New Entry)
  > Set Text (Name)              Get Name Text
  > Set Text (State)             Get Ownership Text
  > Set Visibility (BuyButton)   New Entry: Can Buy OR Buy Blocked > Visible, else Collapsed
  > Set Is Enabled (BuyButton)   New Entry: Can Buy
  > Set Text (Message)           New Entry: Message

On Clicked (BuyButton)
  > Buy DLC
```

![Blueprint graph: Your own rows, Event On Entry Changed (New Entry)](images/bp-dlc-row.png)

When a DLC changes, the row stays and **On Entry Changed** comes again. Use it for everything that you show, not only for the first values.

### A menu that is completely yours

```text
Event Construct
  > Get SteamCoreDlcSubsystem            save it as Dlc
  > Bind Event to On DLC List Changed    > Update List
  > Bind Event to On DLC Changed         > Update List
  > Update List

Update List
  > Get DLC List          Target: Dlc
                          Only Shown: on
  > For Each Loop         Array: the list
      > Break SteamCoreDlcInfo           Name, Ownership, Installation
      > add a row
```

![Blueprint graph: A menu that is completely yours, Event Construct, part 1 of 2](images/bp-dlc-own-1.png)

![Blueprint graph: A menu that is completely yours, Event Construct, part 2 of 2](images/bp-dlc-own-2.png)

**Get DLC Status** tells how the reading went. **Complete** means that Steam gave everything. **Partial** means that details are missing for some DLC. **Unavailable** means that Steam could not be asked, and **Problem** says why. **Problem** is for you as the developer, so write your own text for the player.

### When something changes

| Event | Comes when |
|---|---|
| On DLC List Changed | The list has been read for the first time, has got more or fewer DLC, or another Steam account has signed in |
| On DLC Changed | Ownership, installation, content or progress is different for one DLC |
| On DLC Installed | A DLC went from not installed to installed, once for each time |
| On DLC Uninstalled | A DLC went from installed to not installed |
| On Store Result | The store opened, closed or could not be opened |

DLC that is installed when the game starts gives no **On DLC Installed**. Read the list for those. The DLC is read again when the overlay closes, when the player comes back to the game window, when Steam says that a DLC has been installed, and when you call **Refresh DLC**. A purchase in a web browser is therefore found when the player comes back to the game. After a purchase, or when the store closes, SteamCore asks Steam about that DLC once a second for up to a minute, so the download is found by itself.

**Refresh DLC** also connects to Steam, if the player started Steam after the game. It does not do that when **Initialize Steam** is off in Project Settings. In the editor it also starts the connection when **Editor Initialization** is **Manual**. The overlay can be missing in a game that was started before Steam, so the store can then answer **Overlay Unavailable** until the player has started the game again from Steam.

### Open the store

```text
On Clicked (BuyButton)
  > Open DLC Store        App ID: the App ID of the DLC
                          Add to Cart: off

On Store Result (App ID, Result)
  > Get Store Result Text   > show it when Result is not Opened or Closed
```

![Blueprint graph: Open the store, On Clicked (BuyButton)](images/bp-dlc-store.png)

| Result | Meaning |
|---|---|
| Opened | The overlay is open with the store page. Nothing has been bought |
| Closed | The player closed the overlay, and the DLC has been read again. It is not a proof of a purchase |
| Overlay Unavailable | The overlay is turned off, or the game was not started from Steam |
| Invalid App ID | The DLC is not one that the game shows |
| Failed | Steam did not open the overlay |

Use **Can Open DLC Store** to show or hide your button. It is off for a DLC that your game hides or has left out of its list, unless a content rule names it, and for an App ID that neither your settings nor Steam has. It does not tell whether the player already owns the DLC, or whether Steam has a store page for it. Look at **Ownership** and **Has Store Page** too, as the finished list does.

Use **Is Store Available** to turn your button off while the store cannot open. **Reason** is a finished text for the player. The finished views do this for you. It asks Steam only whether the overlay is available and opens nothing. The answer can change while the game runs, so ask again when you show the button.

Never unlock anything on **Opened** or **Closed**. Look at **Ownership**.

## 5. Lock a map or a game mode

Write the rules once in **DLC > Content Rules**, and ask before you open a map. A game without rules has no requirements.

| Field | Meaning |
|---|---|
| Map | The whole path, for example `/Game/Maps/Harbor`, or only the short name `Harbor`. Empty when the rule belongs to a game mode on every map |
| Game Mode | The **Id** from **Game Modes** in the multiplayer menu, or the same text that your game gives to **Evaluate Content Requirements**. The display name is not used. Empty when the rule belongs to a map in every mode |
| Requirements | One or more DLC, each with a **Rule** |

| Rule | Meaning |
|---|---|
| No Requirement | Nothing is checked |
| Host Must Own | The player who hosts must own the DLC. In a single player game that is the player |
| Everyone Must Own | Every player must own the DLC |

A rule with both a map and a game mode is used only when both match. When several rules match, all their DLC are needed, and the strictest rule for each DLC is used.

A DLC can also have a **Rule** of its own in **DLC Definitions**. It is the lowest requirement each time a map or a game mode names that DLC, and the stricter of the two is used. With **Everyone Must Own** on the DLC, a map that says **Host Must Own** for it needs it from everyone. The rule of the DLC never locks a map or a game mode that does not name the DLC.

Right-click the map in the Content Browser and choose **Copy Reference** to get its path. Keep only the path, such as `/Game/Maps/Harbor`. A path must start with a slash. SteamCore writes a warning in the log when the slash is missing, but it cannot know that a map is misspelled, so check once that every map with a rule is locked for a player without the DLC.

To change the rules while the game runs, call **Set Content Rules**. It replaces every rule, also those from Project Settings, until the game ends. To add one rule, call **Get Content Rules**, add yours to the array, and give the whole array to **Set Content Rules**. Save the first array if you want to go back to it.

```text
When the player chooses a map
  > Evaluate Content Requirements   Map: /Game/Maps/Harbor
                                    Game Mode: empty
                                    Local Player Hosts: on
      > Break SteamCoreContentEvaluation
          Allowed on     > Open Level: Harbor
          Allowed off    > show Get Content Decision Text with Decision
                         > show Problems: Name and Decision for each DLC
```

![Blueprint graph: Lock a map or a game mode, When the player chooses a map](images/bp-dlc-lock.png)

| Decision | Meaning | What the player can do |
|---|---|---|
| Allowed | Nothing is missing | Play |
| Player Missing License | The player does not own the DLC | Open the store |
| Host Missing License | The host does not own the DLC | Choose another host or map |
| Missing Files | The player has no files for the DLC, see section 2 | Install the DLC in Steam |
| Waiting for Steam | Steam has not answered yet | Wait. Ask again on **On DLC Changed** or **On DLC List Changed** |
| Service Error | Steam could not be asked | Start Steam, and choose **Refresh all** in the finished list. In your own menu, call **Refresh DLC** |
| Not Supported | It cannot be checked here, for example in the editor without Steam | See section 7 |
| No Verified Host | The rule needs a host who owns the DLC, but a dedicated server has no host player | Change the rule |

An unknown license never opens a map. **Allowed** is on only when every license has been checked. The files are checked only when your game has said what it needs, see section 2. If **Content** is **Unknown**, the answer can be **Allowed** although the DLC is not installed, so fill in **Required Packages** for every DLC that has a map of its own.

In the finished list, **Show Content Decision** writes the reason beside each DLC that is missing. The reason goes away by itself when the player has bought the DLC or its files are in place. **Clear Content Decision** takes it away at once. If the DLC has no row in the list, its name and the reason are shown under the list.

Use **Preview Content Requirements** when you only want to draw a lock on each map in a list. It gives the same answer, but it sends no event. **Evaluate Content Requirements** also sends **On Content Decision**, so call it when the player makes the choice.

This check runs on the player's own computer. A player who changes the game can get past it, as with every check in a single player game. The answer always has **Preliminary** on. In multiplayer the server has to decide, see section 6.

## 6. Multiplayer

The same rules are used for multiplayer. Use **Evaluate Content Requirements** in the menu, so that the player sees at once why a map is locked. Turn **Local Player Hosts** off when the player will join somebody else. **Host Must Own** is then left to the server.

### The server decides

The menu check runs on the player's own computer, so it is only a help for the player. The server checks **Content Rules** again before anybody enters a map with a requirement. You do not have to add a node for it. A map without a rule works exactly as before.

| Rule | What the server checks |
|---|---|
| Host Must Own | The player who hosts owns the DLC. If not, nobody can join that map |
| Everyone Must Own | The host owns the DLC, and each player who joins owns it. The server asks Steam about the player, with a ticket from the player's own Steam |

Players connect as they always do: from the lobby, with a direct join, with Quick Play, with an invitation, into a match that has started, and after a lost connection. All of them go through the same check. It works over Steam Sockets and over IP with Steam.

The server cannot see which files a player has. A player who owns a DLC but has not installed it is let in, so use **Evaluate Content Requirements** in your menu too.

### What a refused player sees

The player stays in the menu, or comes back to it, and gets one of these errors from **Get Last Error** on **SteamCore Multiplayer**. The finished menu shows the message by itself.

| Error | Meaning | Try again? |
|---|---|---|
| Content Required | A DLC is missing, or this server can never check it. The message has the name of the DLC | Not until something has changed |
| Content Not Checked | Steam did not answer in time, or the map changed while the player joined | Yes |

SteamCore does not reconnect by itself after a refusal. The player can still choose **Rejoin** after buying the DLC. **Quick Play** goes on to the next match that it found.

**Quick Play** also leaves out matches that are running on a map that the player cannot play. If no other match is left, it ends with **Content Required** and the name of the DLC, or hosts a new match when **Host If No Games Found** is on. A lobby that waits is kept, because its map can still change, but **Quick Play** tries it last.

If you connect with **Join Server by Address** or with your own travel, **SteamCore Multiplayer** does not follow the connection and has no error. Unreal reports it instead. In C++, listen to `GEngine->OnNetworkFailure()` and give the text to `FSteamCoreContentRefusal::Read`. The text is a whole sentence that ends with a code, for example `[DLC-1-480]`. Keep the first report. Unreal sends `ConnectionLost` right after it when the player was already in the match.

```cpp
#include "Dlc/SteamCoreContentRefusal.h"

FSteamCoreContentRefusal Refusal;
if (FSteamCoreContentRefusal::Read(ErrorString, Refusal))
{
	const FText Message = Refusal.GetText(FText::GetEmpty());
	const bool bCanTryAgain = !Refusal.IsRequired();
}
```

### Your own host page and match list

The finished host page locks its button when the chosen map or game mode needs a DLC that the player does not have. That is also so when the button creates a lobby. The finished match list shows the reason beside a match that needs a DLC, but **Join** stays open, because the server decides. The button for the store is there only when a purchase helps, so not on a LAN and not when only the files are missing.

| You have | What to do |
|---|---|
| Your own rows in the match list, with **SteamCoreServerEntryWidget** as the parent class | Read **Content Status** and **Content Reason** in **On Server Changed**. **Content Status** is short, for example *DLC needed*, and **Content Reason** is the whole reason. Both are empty when nothing is missing |
| Your own host page in Blueprint | Call **Preview Content Requirements** when the choice changes. If you do not, **Host Game** answers false, and the error says why, for example **Content Required** |
| The host page in C++ with `SSteamCoreHostGame` | Bind `OnCheckContent` and return an `FSteamCoreHostGameContent` with the reason. Bind `OnOpenStore` for the store button, and set `bStoreBlocked` and `StoreText` when the store cannot open |
| The match list in C++ with `SSteamCoreServerBrowser` | Bind `OnOpenStore`, and open the store for the App ID that you get |

### Change the map during a match

A player who came in on an open map can be without the DLC of the next one. After a seamless travel the server checks everybody again. A player without the DLC is taken out of the match with the same message, and the others go on.

This check comes after the map has loaded, and Steam may need some seconds to answer. The player is on the map meanwhile, for at most 30 seconds after loading it. If nobody may see the map before the answer, use **Check Players For Map** first, or give the players a pawn later.

Ask before you travel also if you do not want to lose anybody. **Check Players For Map** runs on the server and answers once. It removes nobody.

```text
On the server, before the map changes
  > Check Players For Map    Map: Harbor
                             Game Mode: empty
      On Success
        > Break SteamCoreMapContentCheck
            Allowed on     > Server Travel
            Allowed off    > Players: show who cannot come along
      On Failure
        Info                 the reason is in Message
```

![Blueprint graph: Change the map during a match, On the server, before the map changes, part 1 of 2](images/bp-dlc-server-1.png)

![Blueprint graph: Change the map during a match, On the server, before the map changes, part 2 of 2](images/bp-dlc-server-2.png)

**On Success** means that every answer is ready, also when **Allowed** is off. **Server** has the answer for the host, and **Players** has one answer for each player.

If a rule has a game mode, the server must know the mode. The lobby and **Host Game** put it in the address of the map as `SteamCoreGameMode`. When you open the map yourself, write it in the options, for example `?listen?SteamCoreGameMode=Coop`. A relative travel keeps the mode. An absolute travel drops it, so write it in the options again. **Host Game** gives the error **Invalid Settings** when a rule for the map needs a mode and none was chosen. If you open such a map yourself without the option, players are refused and the log says so.

### Dedicated servers and LAN

| Where | Result |
|---|---|
| Dedicated server, Everyone Must Own | Each player is checked with Steam |
| Dedicated server, Host Must Own | Nobody can join, because the server has no host player. The server log names the map. Use **Everyone Must Own** or another map |
| LAN without Steam | Nobody can join a map with a requirement, because ownership cannot be checked. Leave such maps out of your LAN menu |

A demo is another case. Its maps are left out of the package, so a demo needs no rule for them.

### Follow it on the server

**On Player Content Refused** on **SteamCore Authentication** comes on the server for each player who was refused, with the **Decision**. **Player Controller** is empty when the player had not entered yet. SteamCore Diagnostics shows the last decision without names, Steam IDs or App IDs.

The demo and the full game have different App IDs. This solution does not match them with each other: a demo player does not find lobbies and servers of the full game on Steam, and the other way around. Valve also writes that [matchmaking between a demo and the full game is not supported](https://partner.steamgames.com/doc/store/application/demos).

## 7. Test in the editor

With **Enable Local Matchmaking in PIE** on, the editor plays without Steam, so nobody can say what the player owns. The list says so, and a map with requirements is locked with **Not Supported**.

To test with DLC, add App IDs to **Play In Editor > Local Matchmaking DLC**. Every player in the editor then owns and has installed these DLC, and does not own the others.

| Local Matchmaking DLC | In the editor |
|---|---|
| Empty | Ownership is **Unknown** |
| The App ID of your DLC | The DLC is **Owned** and **Installed** |
| Another App ID, for example 1 | Your DLC is **Not Owned** |

The setting is read only in the editor. It cannot give a DLC to a player in a packaged game. The store does not open in the editor without Steam. A dedicated server in the editor has no player, so it owns no DLC.

With local matchmaking off, the editor asks Steam about the account that is signed in. **Editor Initialization** decides when the editor connects, see [Local matchmaking in the editor](../getting-started/local-matchmaking.md#when-the-editor-connects-to-steam). With **On Play** the list is ready when your menu opens. With **Manual** ownership is **Unknown** until Steam has started, and the list then fills in by itself.

## 8. A demo and the full game from one project

A demo is an app of its own in Steamworks, with its own App ID and its own depots. In Unreal it is the same project, packaged with another App ID.

The game knows by itself which one it is. **Is Demo** is on when **Full Game App ID** is set and the game runs with another App ID.

| | Steam App ID | Full Game App ID |
|---|---|---|
| The project | The full game | 0, or the full game |
| The packaged full game | The full game | 0, or the full game |
| The packaged demo | The demo | The full game |

[Steam Publisher](../developer-tools/steam-publisher.md) writes the two numbers of the demo in the demo's package, so you never change the project, see section 9. If you package the demo in another way, set both in **Project Settings** before you package it, and set them back afterwards.

1. Drag **SteamCore Demo** from the Palette into your menu. It is shown only in the demo, with a button that opens the store page of the full game in the overlay. Your own text can be set in **Title**, **Message** and **Button Text**. Turn on **Always Show** while you design your menu, and off again before you package.
2. Use **Is Demo** where the game is different:

```text
When the player finishes level 3
  > Branch    Is Demo
      True    > show your end screen, with SteamCore Demo
      False   > Open Level: Level 4
```

![Blueprint graph: A demo and the full game from one project, When the player finishes level 3](images/bp-dlc-demo.png)

In your own menu, call **Open Full Game Store** instead of using the widget. The answer comes in **On Store Result**.

Leave the maps and assets of the full game out of the demo's package. **Is Demo** hides them, but a player can find everything that is in the package.

## 9. Package the demo in Steam Publisher

The full game keeps its own profile in Steam Publisher. Make one more profile for the demo. Do not turn the profile of the full game into a demo.

1. Open **Tools > SteamCore 3 > Steam Publisher** and choose **New Profile**. The new profile gets a name such as `Windows2`. The name is shown while you edit, and later in the list of profiles.
2. Turn on **This profile is for the demo of the game**.
3. Write **App ID of the demo**. **App ID of the full game** is filled in with the App ID of the project, or with its **Full Game App ID** when that is set. Check that it is right.
4. Write the **Depot ID** of the demo. It must be another depot than the ones of the full game.
5. Keep the suggested folders, see the table below. The demo gets folders of its own, so the two games are never mixed.
6. Choose **Save**. The profile is saved only when the App IDs, the depots and the folders are right. Otherwise the reasons are listed. Warnings are shown after the save.
7. Look at **Project Settings > Packaging > Advanced > List of maps to include in a packaged build**. Steam Publisher does not choose maps for the demo. The package gets the maps of the project, so take away the ones that belong to the full game while you package the demo. Put them back before you package the full game.
8. Choose **Package**. If the profile is not right, nothing is packaged and the window says why. Steam Publisher checks the package when it is done. Choose **Validate** to check it again.

The **Overview** tab then says that the packaged game is the demo, with both App IDs. Preview and upload it as you do with the full game.

| Field in the profile | Folder of the demo | Content |
|---|---|---|
| Packaged game folder | `Saved/StagedBuildsDemo/<profile>/Windows` | The packaged demo |
| Advanced > Work folder | `Saved/SteamPublisherDemo/<profile>` | The cooked files, the scripts, the reports and the history |
| Advanced > SteamCMD output folder | `Saved/SteamPublisherDemo/<profile>/Output` | SteamCMD's logs and manifests |

`<profile>` is the name of the profile, for example `Windows2`. Do not delete the work folder before the demo is uploaded. Steam Publisher reads the App IDs of the packaged demo there.

- **The settings of the project are not changed.** The two numbers are written only in the package, in `Config/Windows/GeneratedWindowsEngine.ini`. The game reads the file as any other settings file.
- **Package the demo from Steam Publisher**, with the profile of the demo. A package from the **Platforms** menu in Unreal has the App ID of the project, so it is the full game.
- **Set App ID** is not shown for the profile of a demo, because the project keeps the App ID of the full game.
- **Settings in `Config/Custom/<name>`** are read after the numbers of the demo. If your game uses such a folder, do not write `SteamAppId` or `FullGameAppId` in it.
- **Make Binary Config** in **Project Settings > Packaging** is always off for the demo.

### The App ID check

The profile is checked when you save it, before packaging, and before a preview or an upload. It is compared with the project and with your other profiles. After packaging, Steam Publisher also reads both numbers in the packaged game. An error stops the upload, so the demo and the full game cannot be mixed.

These codes are about the profile. An error also stops the packaging.

| Code | Meaning | What to do |
|---|---|---|
| `app.id` | **App ID of the demo** is missing | Write the App ID of the demo from Steamworks |
| `demo.appid` | **App ID of the full game** is missing | Write it. If the profile is not for a demo, turn off **This profile is for the demo of the game** |
| `demo.appid.same` | The demo and the full game have the same number in the profile | Write the demo's own App ID in **App ID of the demo** |
| `demo.appid.project` | The demo has the App ID that the project has for the full game | Write the demo's own App ID in the profile. If the project has the number of the demo, set **Steam App ID** in **Project Settings** to the full game again |
| `demo.appid.example` | 480 is Valve's test app. It cannot be a demo or the full game | Write the numbers from Steamworks |
| `demo.appid.profile` | Another profile has the same App ID, and only one of the two is for a demo | Correct the App ID in one of them. If both are for the demo, mark both |
| `demo.appid.other` | Warning. The project has another App ID than the full game in the profile | Check which number is right |
| `demo.depot` | The demo and the full game have the same depot. Players of the demo could then get the full game | Give the demo its own depot |
| `demo.folder` | The demo and another profile use the same folder, or one folder is inside the other | Choose another folder, for example the one in the table above |
| `package.demo.engine` | The project uses Unreal Engine 4 | Package the demo with Unreal Engine 5.0 or later |
| `package.demo.folder` | Only in Unreal Engine 5.0 to 5.2. The path of the work folder has a comma or a `)`, and the engine would empty another folder | Take the character away from the project folder, the name of the profile or the work folder |

These codes are about the packaged game:

| Code | Meaning | What to do |
|---|---|---|
| `steam.appid.demo` in the profile of the demo | The package has the App ID of another full game, or a settings file in the project replaces the numbers of the demo | If a file is named, remove the line from it. Then package the demo again |
| `steam.appid.demo` in the profile of the full game | The folder holds a demo, or **Full Game App ID** in the project is the number of another app. A demo is recognised also when its App IDs cannot be read, because the package has the settings file of a demo | Check that **Full Game App ID** is 0 in **Project Settings**. Then package again with the profile of the full game |
| `steam.appid.mismatch`, `steam.appid.missing` or `steam.appid.invalid` in the profile of the demo | The folder does not hold this demo. Usually it holds the full game | Package again with the profile of the demo |
| `steam.appid.unverified` in the profile of the demo | The App IDs in the package could not be read, or a depot of the type **Other** holds a packaged game. For a demo this is always an error | Package the demo again, and keep its work folder. Set the type of a depot with a game to **Game** |
| `build.file.mixed` | The game's own program or content is from two packagings. DLC files in the folder of their plugin, and launchers that you add, are not counted | Empty the folder, and package again |
| `build.layout` | The folder holds no complete game, for example because the packaging was stopped | Package again |
| `depot.root.level` | The packaged game is one folder further down. For a demo this is an error, for other profiles a warning | Choose the folder in the message |

If your project has its own file `Config/Windows/GeneratedWindowsEngine.ini`, the full game's package has that file too. Steam Publisher then cannot use it to recognise a demo. When the App IDs in the package cannot be read, `steam.appid.unverified` is a warning in the profile of the full game.

### Without the window

A build machine can use the same profile with the [commandlet](../developer-tools/steam-publisher.md#commandlet). The checks are the same.

1. Ask for the packaging command. This starts nothing:

```text
UnrealEditor-Cmd.exe C:/MyGame/MyGame.uproject -run=SteamPublisher -Command=package-plan -Config=Config/SteamPublisher/Windows2.json -unattended -nullrhi
```

2. Find `RunUAT BuildCookRun` in the output. Copy everything from `BuildCookRun` to the end of the line, with the quotation marks, and give it to `Engine/Build/BatchFiles/RunUAT.bat` in the folder of the engine. **Add `-pak -iostore` at the end.** The output does not have them. The window takes them from **Project Settings > Packaging**, with your other choices there. Add those too if you use them, for example `-compressed` and `-prereqs`.
3. Run the commandlet again with `-Command=validate` and the same profile, and then upload.

`-AdditionalCookerOptions` in the command gives the demo its App ID. Without it the package is the full game, and `validate` stops it with `steam.appid.mismatch`.

`-Command=set-appid` is refused for the profile of a demo. The code is `demo.setappid`, the exit code is 3, and nothing is changed. Use the profile of the full game when you want to set the App ID of the project.

It is easiest to make the profile in the window. If you write the file by hand, these values make it a demo:

```json
{
  "appId": 1234560,
  "demo": {
    "fullGameAppId": 1234500
  },
  "configuration": "Shipping",
  "vdfOutput": "Saved/SteamPublisherDemo/Windows2",
  "buildOutput": "Saved/SteamPublisherDemo/Windows2/Output",
  "depots": [
    {
      "depotId": 1234561,
      "type": "Game",
      "platform": "Win64",
      "contentRoot": "Saved/StagedBuildsDemo/Windows2/Windows"
    }
  ]
}
```

`appId` is the demo, and `fullGameAppId` is the full game. Write all three folders. Without `vdfOutput` and `buildOutput` the demo gets the same work folder as an ordinary profile, and `demo.folder` stops it.

### What has been tested

The full game, the demo and the full game again have been packaged from one project, as Development builds for Windows in Unreal Engine 5.9. This was done with the commandlet and `RunUAT`, with the options that the window uses written by hand. The **Package** button itself was not used. The three packages were started without Steam. All had the right App IDs, and **Is Demo** was on only in the demo. The settings of the project were the same afterwards, also when the packaging was stopped halfway. **Validate** stopped the full game in the demo's folder, the demo in the full game's folder, also when its App IDs could not be read, and a demo that was packaged without its own options.

The App IDs were made up, and nothing was uploaded. Shipping builds, Linux and a demo on real Steam have not been tested. Do the test in section 13 before release.

## 10. Keep the progress from the demo

A demo and the full game have different App IDs, so each has its own saves. [Cloud Saves](cloud-saves.md) keeps them in different folders, and the full game does not find a save from the demo by itself. There are two ways to give it to the player, and a game can use both.

| | Shared Steam Cloud | Load Game from Another App |
|---|---|---|
| Where the save comes from | Steam Cloud | The demo's folder on the same computer |
| Works on another computer | Yes | No |
| Works on Steam Deck and Linux with a Windows build | Yes | No, see the table further down |
| Needs a setting in Steamworks | **Shared cloud APP ID** | No |
| Node in the full game | **Load Game from Steam Cloud**, as for its own saves | **Load Game from Another App** |

Use the shared cloud as the first choice, and the other way when it finds nothing.

### What the demo and the full game must have in common

- **The same Save Game class**, with the same path. Do not move or rename it after the demo has been released.
- **A Save Version that the full game can read.** Give the class the interface **SteamCore Cloud Save Game**, see [New versions of your game](cloud-saves.md#8-new-versions-of-your-game). The full game converts an older save in **Migrate Save**. A save with a higher **Save Version** than the full game gives **Newer Version** and is not read.

Save only what the full game can use. A reference to an asset that is only in the demo is empty in the full game.

### Give the demo its own slot

Let the demo load and save only in a slot of its own, for example `Demo`. The full game loads that slot, but always saves in its own slots, for example `Slot 1`. It never saves in `Demo` and never deletes it.

This is needed with a shared cloud, because the two games then use the same files. [Share Steam Cloud](#share-steam-cloud) says what happens if they save in the same slot. Without a shared cloud the files are separate, and the two games can use the same slot name.

If your demo is already released with another slot name, keep that name in the demo and use other names in the full game.

### In the full game

Wait until **Is Steam Ready** is on before you start. Before that the player's account is not known, and only saves that were made without Steam are found. It stays off when Steam is not running, and with local matchmaking in the editor, so let the game go on after a few seconds.

```text
When the player continues
  > Load Game from Steam Cloud          Slot Name: Slot 1
                                        Save Game Class: BP_MySave
      On Success    > play
      On Conflict   > ask the player, see section 4 in Cloud Saves
      On Failure    > show a message from Info: Result
      On No Save
        > Load Game from Steam Cloud    Slot Name: Demo
                                        Save Game Class: BP_MySave
            On Success   > ask about the demo
            On No Save, On Conflict and On Failure
              > Load Game from Another App    App ID: the App ID of the demo
                                              Slot Name: Demo
                                              Save Game Class: BP_MySave
                  On Success   > ask about the demo
                  On No Save   > start a new game
                  On Failure   > Print String   Info: Message
                               > start a new game

Ask about the demo: "Continue from the demo?"
  show Description and Saved at from Info: Save: This Computer
      Yes  > Save Game to Steam Cloud   Save Game: the object
                                        Slot Name: Slot 1
           > play
      No   > start a new game
```

![Blueprint graph: In the full game, When the player continues, part 1 of 5](images/bp-dlc-fullgame-1.png)

![Blueprint graph: In the full game, When the player continues, part 2 of 5](images/bp-dlc-fullgame-2.png)

![Blueprint graph: In the full game, When the player continues, part 3 of 5](images/bp-dlc-fullgame-3.png)

![Blueprint graph: In the full game, When the player continues, part 4 of 5](images/bp-dlc-fullgame-4.png)

![Blueprint graph: In the full game, When the player continues, part 5 of 5](images/bp-dlc-fullgame-yes.png)

Without a shared cloud, leave out the second node and go straight to **Load Game from Another App**.

**Load Game from Another App** only reads. It never changes, repairs or deletes anything in the demo's folder, and it never writes a save for the full game. The full game has the progress only after your own **Save Game to Steam Cloud** in `Slot 1`. The demo keeps its save and can still be played.

The save must belong to the same Steam account. Another player on the same computer gets **On No Save**.

### When the player already has a save in the full game

Do not write over it without a question. The flow above never does, because it asks for the demo's save only when the slot of the full game is empty. If you also want a button such as **Import from the demo**:

1. Call **Does Game Exist in Steam Cloud** for the slot in the full game. **Info: Save** has the description and the time of the save.
2. Load the slot of the demo as in the flow above, and compare **Saved at**. Both times are in UTC.
3. Show both to the player. The newer one is not always the better one.
4. Save the demo's progress in a free slot of the full game, not in `Demo`. Both are then kept.

If the player wants to replace the save, save in the slot of the full game. The earlier save is kept as a backup when **Backups of Each Save** is 1 or more, and **Restore Game from Backup** brings it back. Load or list the slot before you save in it, as always.

### What the answer can be

| The demo's save | The node continues on | Info: Result |
|---|---|---|
| Can be read | On Success | Local Only |
| Is damaged, but has a backup that works | On Success, with **Restored from Backup** on. The save is then older | Local Only |
| Has an older Save Version | On Success, after **Migrate Save** | Local Only |
| Does not exist, is deleted, or belongs to another player | On No Save | Not Found |
| Is damaged, and no backup works | On Failure | Damaged |
| Was copied from another Steam account | On Failure | Wrong Account |
| Has a newer Save Version, or a newer file format | On Failure | Newer Version |
| Was made with another Save Game class | On Failure | Wrong Class |
| The App ID is 0, or the App ID of the game that runs | On Failure | Invalid Input |

In all of these the demo's files and the saves of the full game are unchanged. The automatic tests compare the files byte for byte before and after, with real files on disk and a stand-in for Steam.

When something is wrong with the demo's save, **Info: Message** begins with the App ID of the demo, for example `The save of App ID 1234560:`. The saves of the full game are then not the problem. Do not use **Restore Game from Backup** or **Delete Game from Steam Cloud** because of that message. They work on the full game's own saves.

### Where the node finds the demo's save

The node looks in the full game's own `Saved` folder, under the App ID of the demo. Both games must therefore use the same `Saved` folder.

| How the games are run | Same folder |
|---|---|
| Shipping builds on Windows, from the same Unreal project | Yes. Unreal uses `%LOCALAPPDATA%\<project name>\Saved` for both |
| The two games have different project names | No |
| Development builds in two folders | No. Each package has a `Saved` folder of its own. Start both with `-SaveToUserDir` to test |
| A Windows build on Steam Deck or Linux with Proton | No. Steam gives each App ID its own Windows folders. Use the shared cloud |
| Another computer | No. Use the shared cloud |
| A save that the demo made while Steam was not running, and Steam runs now | No. It has no account |
| A save that the demo made while Steam was running, and the full game does not know the Steam account yet | No. Only saves made without Steam are looked for, and **Info: Message** says so. Call the node again when **Is Steam Ready** is on |

The table is based on how Unreal and Steam choose folders. It has not been tested yet with a packaged demo and a packaged full game, so test it with your own builds.

### In the editor

Set **Steam App ID** to the App ID of the demo, restart the editor, play and save. Then set it back to the App ID of the full game, restart the editor and use **Load Game from Another App**. Both use the `Saved` folder of the project.

## 11. Set up DLC in Steamworks

Valve describes every step in [Downloadable Content](https://partner.steamgames.com/doc/store/application/dlc). In short:

1. Open your game in App Admin, and then **All Associated Packages, DLC, Demos And Tools**. Choose **Add New DLC**. The DLC gets its own App ID. Write it in **DLC Definitions**.
2. If the DLC has files of its own, add a depot under **SteamPipe > Depots** in the **base game**, and choose the DLC for that depot. A DLC that only unlocks something in the base game needs no depot of its own.
3. Add the depot to the packages that will have it, for example your developer package.
4. Fill in the store page of the DLC. Without a visible store page the finished list shows no **Buy** button.
5. Publish the changes, and upload the build.

Steam downloads new DLC files only when the player has the newest version of the game.

## 12. Set up the demo in Steamworks

Valve describes every step in [Demos](https://partner.steamgames.com/doc/store/application/demos). In short:

1. Open the full game in App Admin, and then **All Associated Packages, DLC, Demos And Tools**. Add a demo. It gets its own App ID.
2. Check in the demo's general settings that the type is **Demo**, and that it is associated with the App ID of the full game.
3. Give the demo its own depots. Package and upload its build with the profile of the demo, see section 9.
4. Choose whether the demo has a store page of its own, or only a button on the page of the full game.
5. Publish the changes for the demo. When the demo is released, publish the store page of the full game again, so that the button is shown.

### Share Steam Cloud

1. Set up Steam Cloud for the full game, see [Set up Steam Cloud in Steamworks](cloud-saves.md#11-set-up-steam-cloud-in-steamworks).
2. In the Steam Cloud settings of the **demo**, write the App ID of the full game in **Shared cloud APP ID**. Leave it at 0 in the full game.
3. Save, and publish both.

Valve writes in [Steam Cloud](https://partner.steamgames.com/doc/features/cloud) that the files are not synchronized while the app that owns the storage is unreleased, and does not recommend that setup. If the demo comes out first, its saves stay on the player's computer until then. SteamCore keeps them there, and **Load Game from Another App** can read them.

The two games then use the same quota and the same number of files. They also see each other's slots, so [give the demo its own slot](#give-the-demo-its-own-slot):

- The demo loads and saves only in `Demo`.
- The full game loads `Demo`, and saves only in its own slots. It must not save in `Demo` or delete it, because the demo uses the same file.
- **List Games in Steam Cloud** shows the slots of both games. Leave out the slots of the other game in your menu.

If both games save in the same slot, the demo stops working in that slot, and it can change the full game's save. This is what happens when the full game has loaded the demo's save and then saves in the same slot with a higher **Save Version**:

- When the demo loads the slot, it gets **Newer Version**. After that it cannot save in the slot either.
- The demo's own progress is only a backup on that computer. It is gone if **Backups of Each Save** is 0.
- **Delete Game from Steam Cloud** in the demo also deletes the full game's save.
- **Restore Game from Backup** in the demo replaces the full game's save with the older progress from the demo.

SteamCore does not ask with **On Conflict** in these cases, because each save was made from the one before it. If the two games have the same **Save Version**, the demo loads the full game's save and can save over it.

A higher **Save Version** in the full game is good extra protection, because the demo then never reads a save from the full game. It does not replace separate slots.

## 13. Test on real Steam

Do this with your own App IDs before release.

| Test | You need |
|---|---|
| The list shows the right name, **Not Owned** and **Buy** | A DLC with a visible store page, and an account without it |
| The store opens, and the list is right when it closes | A game that was started from Steam, with the overlay on |
| **On DLC Installed** comes once after a purchase or a key | A key for the DLC. A purchase costs money |
| **On DLC Uninstalled** comes when the DLC is turned off | The DLC tab in the properties of the game in Steam |
| The demo and the full game run with the right App ID, and **Is Demo** is on only in the demo | Both builds uploaded to a beta branch |
| **Get the full game** opens the right store page | The demo, started from Steam |
| **Load Game from Another App** finds the demo's save | Both games installed on the same computer, as Shipping builds |
| **Load Game from Steam Cloud** finds the demo's save on another computer | **Shared cloud APP ID**, a released full game and two computers |

An account in your Steamworks group usually owns every DLC of the game. Valve describes how to turn off a license on your own account while you test, in [Downloadable Content](https://partner.steamgames.com/doc/store/application/dlc).

## 14. When something does not work

| Problem | Usual reason |
|---|---|
| The list is empty | Steam lists no DLC for the App ID that the game runs with. Check the App ID, and that the changes in Steamworks are published |
| Your DLC cannot be checked right now | Steam is not running, or no player is signed in. **Get DLC Status** has the reason in **Problem** |
| A DLC in Steamworks is not in the list | You have **DLC Definitions**, and it is not one of them |
| **Buy** is not shown | The player owns the DLC, Steam says that it has no store page, or the DLC could not be read. In your own row, check that the button is also shown when **Buy Blocked** is on |
| **Buy** is grey, or the store does not open | The row has the reason. The game was not started from Steam, or the overlay is turned off. A game that is started from the editor or from a folder often has no overlay |
| **Content** is always **Unknown** | The game has not said what the DLC needs, see section 2 |
| A map is locked with **Not Supported** in the editor | Add the DLC to **Local Matchmaking DLC**, see section 7 |
| **Is Demo** is off in the demo | The demo was not packaged with the demo's profile in Steam Publisher, so **Full Game App ID** is not set or the demo runs with the App ID of the full game. Choose **Validate** with that profile, see section 9 |
| The full game says that it is a demo | It runs with another App ID than **Full Game App ID**. A Development build uses the App ID that it was packaged with |
| **App ID … has no save in this slot on this computer** | The slot name is different, or the two games do not use the same `Saved` folder. See section 10. If the message also says that the Steam account is not known, call the node again when **Is Steam Ready** is on |

## 15. C++

Add `SteamCoreAPI` to your `Build.cs`. A game that does not use the widgets does not need `SteamCore3MultiplayerUI`.

`DlcComponent.h`:

```cpp
#pragma once

#include "CoreMinimal.h"
#include "Cloud/SteamCoreCloudTypes.h"
#include "Components/ActorComponent.h"
#include "Dlc/SteamCoreDlcTypes.h"
#include "DlcComponent.generated.h"

UCLASS(meta = (BlueprintSpawnableComponent))
class UDlcComponent : public UActorComponent
{
	GENERATED_BODY()

public:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;

	bool OpenMap(const FString& Map);
	void Buy(int32 DlcAppID);
	void ContinueFromDemo(int32 DemoAppID, const FString& SlotName);

private:
	void HandleListChanged();
	void HandleDlcChanged(const FSteamCoreDlcInfo& Dlc);
	void HandleStoreResult(int32 AppID, ESteamCoreStoreResult Result);
	void HandleDemoLoaded(USaveGame* SaveGame, const FSteamCoreCloudSaveInfo& Info);

	FDelegateHandle ListHandle;
	FDelegateHandle ChangedHandle;
	FDelegateHandle StoreHandle;
};
```

`DlcComponent.cpp`:

```cpp
#include "DlcComponent.h"
#include "Cloud/SteamCoreCloudSubsystem.h"
#include "Dlc/SteamCoreDlcSubsystem.h"
#include "Kismet/GameplayStatics.h"
#include "MySaveGame.h"

void UDlcComponent::BeginPlay()
{
	Super::BeginPlay();
	if (USteamCoreDlcSubsystem* const Dlc = USteamCoreDlcSubsystem::Get(this))
	{
		ListHandle = Dlc->OnDlcListChangedNative.AddUObject(this, &UDlcComponent::HandleListChanged);
		ChangedHandle = Dlc->OnDlcChangedNative.AddUObject(this, &UDlcComponent::HandleDlcChanged);
		StoreHandle = Dlc->OnStoreResultNative.AddUObject(this, &UDlcComponent::HandleStoreResult);
		HandleListChanged();
	}
}

void UDlcComponent::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
	if (USteamCoreDlcSubsystem* const Dlc = USteamCoreDlcSubsystem::Get(this))
	{
		Dlc->OnDlcListChangedNative.Remove(ListHandle);
		Dlc->OnDlcChangedNative.Remove(ChangedHandle);
		Dlc->OnStoreResultNative.Remove(StoreHandle);
	}
	Super::EndPlay(EndPlayReason);
}

bool UDlcComponent::OpenMap(const FString& Map)
{
	USteamCoreDlcSubsystem* const Dlc = USteamCoreDlcSubsystem::Get(this);
	if (Dlc == nullptr)
	{
		return false;
	}
	const FSteamCoreContentEvaluation Evaluation = Dlc->EvaluateContentRequirements(Map, FString());
	if (!Evaluation.bAllowed)
	{
		const FText Reason = USteamCoreDlcSubsystem::GetDecisionText(Evaluation.Decision);
		UE_LOG(LogTemp, Log, TEXT("%s is locked: %s"), *Map, *Reason.ToString());
		return false;
	}
	UGameplayStatics::OpenLevel(this, FName(*Map));
	return true;
}

void UDlcComponent::Buy(int32 DlcAppID)
{
	if (USteamCoreDlcSubsystem* const Dlc = USteamCoreDlcSubsystem::Get(this))
	{
		Dlc->OpenDlcStore(DlcAppID);
	}
}

void UDlcComponent::ContinueFromDemo(int32 DemoAppID, const FString& SlotName)
{
	if (USteamCoreCloudSubsystem* const CloudSaves = USteamCoreCloudSubsystem::Get(this))
	{
		const TWeakObjectPtr<UDlcComponent> WeakThis(this);
		CloudSaves->LoadGameFromApp(DemoAppID, SlotName, UMySaveGame::StaticClass(), [WeakThis](USaveGame* SaveGame, const FSteamCoreCloudSaveInfo& Info)
		{
			if (UDlcComponent* const Self = WeakThis.Get())
			{
				Self->HandleDemoLoaded(SaveGame, Info);
			}
		});
	}
}

void UDlcComponent::HandleListChanged()
{
	if (const USteamCoreDlcSubsystem* const Dlc = USteamCoreDlcSubsystem::Get(this))
	{
		for (const FSteamCoreDlcInfo& Info : Dlc->GetDlcList())
		{
			HandleDlcChanged(Info);
		}
	}
}

void UDlcComponent::HandleDlcChanged(const FSteamCoreDlcInfo& Dlc)
{
	const bool bCanPlay = Dlc.Ownership == ESteamCoreDlcOwnership::Owned && Dlc.Content == ESteamCoreDlcContentState::Ready;
	UE_LOG(LogTemp, Log, TEXT("%s can be played: %s"), *Dlc.Name.ToString(), bCanPlay ? TEXT("yes") : TEXT("no"));
}

void UDlcComponent::HandleStoreResult(int32 AppID, ESteamCoreStoreResult Result)
{
	if (Result != ESteamCoreStoreResult::Opened && Result != ESteamCoreStoreResult::Closed)
	{
		UE_LOG(LogTemp, Log, TEXT("%s"), *USteamCoreDlcSubsystem::GetStoreResultText(Result).ToString());
	}
}

void UDlcComponent::HandleDemoLoaded(USaveGame* SaveGame, const FSteamCoreCloudSaveInfo& Info)
{
	const UMySaveGame* const Progress = Cast<UMySaveGame>(SaveGame);
	if (Progress == nullptr)
	{
		UE_LOG(LogTemp, Log, TEXT("No progress from the demo: %s"), *Info.Message);
		return;
	}
	UE_LOG(LogTemp, Log, TEXT("The demo has %d coins, saved %s UTC"), Progress->Coins, *Info.Save.ThisComputer.SavedAt.ToString());
}
```

`UMySaveGame` is the class from [Cloud Saves](cloud-saves.md#13-c). `SlotName` is the slot of the demo, for example `Demo`. Ask the player in `HandleDemoLoaded`, and then save the object with `SaveGame` in a slot of the full game. The object is not kept by SteamCore, so store it in a `UPROPERTY` while the player decides.

| Function | Does |
|---|---|
| `USteamCoreDlcSubsystem::Get` | Gives the subsystem of the running game, or `nullptr` without a game |
| `GetDlcList`, `GetDlc`, `GetStatus` | Read what is known now. They do not ask Steam |
| `RefreshDlc` | Asks Steam again, for one DLC or for all with 0 |
| `SetDefinitions`, `SetContentRules` | Replace the settings while the game runs |
| `GetContentRules`, `GetContentRequirements` | Read all rules, or what one map and mode needs |
| `SetContentState`, `SetContentCheck` | Say whether the files of a DLC are ready |
| `EvaluateContentRequirements` | Checks the rules for a map and a mode, and sends `OnContentDecisionNative` when the answer has changed |
| `PreviewContentRequirements` | The same check without an event |
| `CanOpenDlcStore` | Tells whether the store can be opened for a DLC |
| `IsStoreAvailable` | Tells whether the store can open right now, and why not |
| `OpenDlcStore`, `OpenFullGameStore` | Open the store in the overlay. The answer comes in `OnStoreResultNative` |
| `IsDemo`, `GetFullGameAppID` | Tell whether this is the demo |
| `USteamCoreCloudSubsystem::LoadGameFromApp` | Reads a save of another App ID on this computer, and changes nothing |

Events and answers never come inside the call that caused them.

The list is also a Slate widget, `SSteamCoreDlcList`. If you make your own rows with `OnGenerateRow`, bind `OnUpdateRow` too. It gets the row that you made and the new values each time a DLC changes. Without it, your rows keep the first values. `OnRowReleased` tells you when a row is gone.

## 16. Good to know

- SteamCore only reads what the player owns, and opens the store. It never buys, sells or unlocks anything.
- **Owned** is what Steam says now, and it can change, for example after a refund. Do not save it in your save game.
- The checks run on the player's computer. Do not use them to protect something that has a value between players. A server can check a license itself, see [Authentication](../multiplayer/authentication.md#dlc).
- When another Steam account signs in, everything is read again and the old answers are dropped.
- A dedicated server has no signed-in player, so it has no DLC of its own.
