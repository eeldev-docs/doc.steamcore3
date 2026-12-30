---
sidebar_label: Diagnostics in the game
sidebar_position: 3.5
format: md
---

# Diagnostics in the game

Let your testers see what the game knows about Steam and multiplayer while they play a packaged test build. A panel shows the lobby, the connection, the latest problems and what to do about them. With one button the tester makes a support report, reads all of it, and copies it to you. The report has no names, Steam accounts, addresses, passwords or chat.

| You want | Use | C++ needed |
|---|---|---|
| A **Diagnostics** button in the finished menu | **Show Diagnostics** on **SteamCore Multiplayer Menu** | No |
| The panel in your own menu | **SteamCore Diagnostics Panel** in the UMG Palette | No |
| A view that is completely yours | **Get Runtime Diagnostics** on the **SteamCore Runtime Diagnostics** subsystem | No |
| A report without a view, for example in a file | **Build Support Report** on the same subsystem | No |
| The same from C++ | `USteamCoreDiagnosticsSubsystem`, see section 7 | Yes |

This is not the window in the editor. [Diagnostics](diagnostics.md) in the editor shows every player of a local game, with more details. The panel in this guide shows only the player's own game, and it also works in a packaged test build on a computer without the editor.

This version is built in Unreal Engine 5.9. The panel and the report have been tried in a packaged Development game without Steam, also with a lost connection on the local network. **They have not been tested on real Steam yet.**

## 1. Turn it on

Diagnostics is off from the start.

1. Open **Project Settings > Plugins > SteamCore 3 > Diagnostics**.
2. Turn on **Enable Runtime Diagnostics**.
3. Start the game again. The setting is read once, when the game starts. In the editor that is each time you press **Play**.

| Setting | Default | Key under `[SteamCore3]` in `DefaultEngine.ini` |
|---|---|---|
| Enable Runtime Diagnostics | Off | `bEnableRuntimeDiagnostics` |

| Build | Diagnostics |
|---|---|
| The editor | Works when the setting is on |
| A package in **Debug**, **DebugGame** or **Development** | Works when the setting is on |
| A package in **Test** or **Shipping** | **Never there.** The code is left out of the build, and the setting changes nothing |

You can therefore leave the setting and the button in your project. The players who buy your game never see them.

## 2. Quick start

### In the finished menu

1. Do section 1.
2. Select **SteamCore Multiplayer Menu** in your Widget Blueprint. Turn on **Show Diagnostics**, in the category **Diagnostics**.
3. Press **Play** and choose **Diagnostics** in the title row of the menu.

With **Show Steam Multiplayer Menu**, call the setter on the menu that the node returns:

```text
Event BeginPlay
  > Show Steam Multiplayer Menu   Owning Player, Map, Max Players
  > Set Show Diagnostics          Target: the menu that the node returned
                                  In Show Diagnostics: on
```

![Blueprint graph: In the finished menu, Event BeginPlay](images/bp-diag-menu.png)

| Property | Default | What it does |
|---|---|---|
| Show Diagnostics | Off | A **Diagnostics** button in the title row, on every page of the menu |
| Diagnostics Widget Class | Empty | Your own widget on the page, see section 6 |
| Diagnostics Text | Diagnostics | The text on the button |

The button is hidden when Diagnostics cannot be used, and while the menu asks for a password. A player can open the page during a reconnect. The reconnect goes on, and **Back** shows it again.

### In your own menu

1. Drag **SteamCore Diagnostics Panel** from the Palette, category **SteamCore 3**, into your Widget Blueprint.
2. Show your widget from a key or a button in the test build:

```text
On Clicked (DiagnosticsButton)
  > Open                     Target: SteamCore Diagnostics Panel

Event Construct
  > Close                    Target: SteamCore Diagnostics Panel

On Closed (SteamCore Diagnostics Panel)
  > give the focus back to your menu
```

![Blueprint graph: In your own menu, On Clicked (DiagnosticsButton)](images/bp-diag-own.png)

The panel is open from the start. Leave out **Event Construct** if it should be seen at once.

| Property or node | Default | What it does |
|---|---|---|
| Show Title | On | The title at the top. **Set Show Title** changes it in the game |
| Show Close | On | The **Close** button. Turn it off when the panel is a page in a menu that has its own way back |
| **Open**, **Close**, **Is Open** | | Show and hide the panel |
| **On Closed** | | The player pressed **Close**. It does not come when you call **Close** |

**A panel that has been closed is opened with Open, not with Set Visibility.** **Close** also stops the reading and forgets the report. **Set Visibility** would only show an empty place.

## 3. What the panel shows

The panel reads the state again once a second while it is on the screen. It only reads. It does not start Steam, search, host, join or change anything.

| Section | What it has |
|---|---|
| Version | The version of SteamCore and Unreal Engine, the build and the platform |
| Steam | If Steam has started, and why not |
| Lobby | If the match waits or runs, players, visibility, how many choices wait for the host, and the map vote |
| Party | The state, the number of members, if this player is the leader, and how far a common start has come |
| Search | What was searched for, the number of results, and **Quick Play** |
| Connection | What the game does now and for how long, the transport, the ping, and if Quick Play, a reconnect or the party started it |
| Map change | If the map is changing, and for how long |
| Reconnect | The attempt, the number of attempts, and the time to the next one |
| Voice | If voice chat works and why not, the channel, and how many talk |
| Join checks | On the host: players who wait, were let in or were refused, and the kind of reason |
| Match players | If the game has [choices, a player list or a chat](../multiplayer/match-players-and-chat.md), and how many players the host knows |
| Match chat | The state, the Steam text filter, and the number of messages. Never the messages |

Each section says **Active**, **Idle**, **Off**, **Failed** or **Not available**. **unknown** means that the game does not know the value. It never means 0.

Below the sections are two lists:

- **Latest problems** has up to 20 problems, with the message, how long ago it was and what to do. The same problem again within a second is not listed twice.
- **Latest events** shows the 10 newest events. The report has up to 200.

The names of phases and events are the names in the code. They are the same in every language, so that you can search for them. Labels, problems and advice can be translated, see [Translate the menu](../multiplayer/multiplayer-menu.md#translate-the-menu).

## 4. The support report

1. The tester chooses **Create Support Report**. The whole report is shown.
2. The tester reads it. **Nothing is copied or sent until the tester presses Copy Report.**
3. **Copy Report** puts it on the clipboard. The tester pastes it into a message to you.

**New Report** makes a new one, and **Close Report** goes back to the panel. While the report is open, Escape or **B** on a gamepad closes the report and not the page.

SteamCore never sends the report anywhere by itself.

A report is text with one value on each line:

```text
format: 1
build.plugin: 1.0.0
build.engine: 5.9.0
build.configuration: Development
service.status: Active
connection.status: Idle
connection.multiplayer: Idle
connection.transport: None
reconnect.phase: None
history.problems: 1
history.events: 4
problem: secondsAgo=4 error=ConnectionLost action=JoinAgain
event: secondsAgo=21 category=Network name=State result=Succeeded state=Connected
event: secondsAgo=4 category=Travel name=State result=Started state=Leaving
event: secondsAgo=4 category=Session name=Error result=Failed error=ConnectionLost
event: secondsAgo=4 category=Session name=State result=Info state=Idle
```

This is only a part. `unknown` means that the game does not know the value, and `none` that there is none. `format` grows if the layout changes in a later version.

| In the report | Never in the report |
|---|---|
| Versions, build and platform | Player names, lobby names and server names |
| States, phases and counts | Steam IDs, lobby IDs and session IDs |
| Kinds of errors, and what to do | IP addresses, computer names and file paths |
| Names of known events and how long ago they came | Passwords, tickets and keys |
| The ping and the kind of transport | Chat, map names, your own texts and the text of an error |

An event with a name that SteamCore does not know, for example one from your own game, is written as `Other`. If more happened than the lists have room for, `history.missedEntries` says how many events were left out.

## 5. An example: a tester was thrown out

A tester writes: *I joined, and then I was back in the menu.* Ask for the report. It is the one in section 4.

1. **Read the problem first.** `error=ConnectionLost` 4 seconds ago. In the panel it says *The host may have ended the match or removed you. Check the internet connection, or join again.*
2. **Did the join work?** Yes. The event `name=State result=Succeeded state=Connected` came 21 seconds ago. Net driver, address and login are then right, so do not look there.
3. **How long did it last?** 21 minus 4 is 17 seconds. The connection was lost in the match, not on the way in.
4. **Did it try again?** `reconnect.phase: None` says no. Automatic reconnect is off until you turn it on, see [Reconnect and Rejoin](../multiplayer/reconnect-and-rejoin.md).
5. **Ask the host for a report too.** If the host's report has `Leaving` at about the same time, the host ended the match. If the host's **Join checks** has a refusal, the host said no. If the host still has `connection.status: Active` and no problem, look at the tester's network.

Two more examples of what the same lines tell you:

| The report has | It means |
|---|---|
| `service.started: false` and `problem: … action=StartSteam` | The game could not use Steam. The tester started the game without Steam, or was not signed in |
| `access.refusedContent: 2` on the host | Two players were refused because a DLC was missing or could not be checked, see [DLC and demo](../steam-features/dlc-and-demo.md) |

## 6. Your own view

### Your own page in the finished menu

Choose a Widget Blueprint in **Diagnostics Widget Class** on the menu. The menu keeps its title and its **Back** button.

- Your page can contain **SteamCore Diagnostics Panel** with your own graphics around it. The menu turns off **Show Close** on it, because the menu has its own **Back** button.
- When the player comes into a new lobby, an open Diagnostics page is changed to the lobby page.
- A report that has been created is forgotten when the player leaves the page or closes the menu. Copy it first.

### A view that is completely yours

The **Target** is **Get SteamCoreDiagnosticsSubsystem**.

```text
Event Construct
  > Get Availability
      Available             > go on
      Not in This Version   > hide your button
      Turned Off            > hide your button
  > Bind Event to On Diagnostics Changed      Event: Show State
  > Bind Event to On Support Report Copied    Event: Show Copied
  > Show State

Show State
  > Get Runtime Diagnostics
      Return Value True
        > Break Steam Core Runtime Diagnostics
            Connection > Status, Multiplayer, Transport, Ping
            Problems   > For Each Loop > Error, Action, Seconds Ago

On Clicked (ReportButton)
  > Build Support Report
      Report          > Set Text (ReportText)
      Report Number   > save it as LastReport

On Clicked (CopyButton)
  > Copy Support Report     Report Number: LastReport

Show Copied (Result, Report Number)
  > Set Text (StatusText)     choose the text from Result
      Copied                  "The report is copied."
      Outdated                make a new report and show it
      Failed                  "The report could not be copied."
      Not Available           "The report cannot be copied here."
```

![Blueprint graph: A view that is completely yours, Event Construct, part 1 of 4](images/bp-diag-view-1.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 2 of 4](images/bp-diag-view-2.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 3 of 4](images/bp-diag-view-3.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 4 of 4](images/bp-diag-view-4.png)

| Node or event | |
|---|---|
| **Get Availability** | If Diagnostics can be used: **Available**, **Not in This Version** or **Turned Off** |
| **Get Runtime Diagnostics** | The state right now. False when it is not available |
| **Build Support Report** | Makes a new report from the state right now, with a number. The one before is then old |
| **Copy Support Report** | Copies the report with that number. False when Diagnostics is off or there is no report. No event comes then |
| **On Diagnostics Changed** | Something other than a time has changed. It comes at most twice a second |
| **On Support Report Copied** | The answer to **Copy Support Report**. It comes on a later frame, never inside the call |

- A number that is not known is `-1`.
- **On Diagnostics Changed** does not come when only seconds have changed. If you show how long ago something was, read the state again with a timer.
- Always show the report to the player before you copy it, as the finished panel does.
- Unbind the events in **Event Destruct**.

### Who can see it

Diagnostics has no rule of its own for who may open it. Everybody with the test build can. To show it only to some testers, leave **Show Diagnostics** off and call **Set Show Diagnostics** when your own condition is true, for example after a key combination.

## 7. In C++

Add `SteamCore3MultiplayerUI` to your `Build.cs`. This example makes a report without any view and saves it in the `Saved` folder of the game.

`MyGameInstance.h`

```cpp
#pragma once

#include "CoreMinimal.h"
#include "Engine/GameInstance.h"
#include "MyGameInstance.generated.h"

UCLASS()
class UMyGameInstance : public UGameInstance
{
	GENERATED_BODY()

public:
	UFUNCTION(BlueprintCallable, Category = "My Game")
	bool SaveSupportReport();

	UFUNCTION(BlueprintPure, Category = "My Game")
	bool WasConnectionLost() const;
};
```

`MyGameInstance.cpp`

```cpp
#include "MyGameInstance.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "SteamCoreDiagnosticsSubsystem.h"

bool UMyGameInstance::SaveSupportReport()
{
	USteamCoreDiagnosticsSubsystem* const Diagnostics = GetSubsystem<USteamCoreDiagnosticsSubsystem>();
	int32 ReportNumber = 0;
	FString Report;
	if (Diagnostics == nullptr || !Diagnostics->BuildSupportReport(ReportNumber, Report))
	{
		return false;
	}
	const FString File = FPaths::ProjectSavedDir() / TEXT("Support") / TEXT("SteamCoreReport.txt");
	return FFileHelper::SaveStringToFile(Report, *File);
}

bool UMyGameInstance::WasConnectionLost() const
{
	const USteamCoreDiagnosticsSubsystem* const Diagnostics = GetSubsystem<USteamCoreDiagnosticsSubsystem>();
	FSteamCoreRuntimeDiagnostics State;
	return Diagnostics != nullptr && Diagnostics->GetRuntimeDiagnostics(State) && State.Problems.ContainsByPredicate([](const FSteamCoreDiagnosticsProblem& Problem)
	{
		return Problem.Error == ESteamCoreMultiplayerError::ConnectionLost;
	});
}
```

The same code compiles in every build. In Test and Shipping, `GetAvailability` answers `NotInThisVersion` and the functions return false.

| Function | Does |
|---|---|
| `GetAvailability`, `GetRuntimeDiagnostics` | The same as the nodes |
| `BuildSupportReport`, `CopySupportReport` | The same as the nodes |
| `SetClipboard` | Your own way to copy, for a platform or a test without a clipboard. Your function gets the report and returns true when it worked |

`SSteamCoreDiagnosticsPanel` in `Public/Slate` is the panel for a Slate menu. Fill in `FSteamCoreDiagnosticsPanelView` and give it to `SetView`. The buttons come as `OnCreateReport`, `OnCopyReport`, `OnCloseReport` and `OnClose`.

## 8. When the connection is lost

The lists stay when the map changes, when the connection breaks and when the player is back in the menu. This is what makes them useful after a lost match. They are emptied when another Steam account signs in and when the game closes. They are not saved on the disk.

During an automatic reconnect the panel shows the number of the attempt and the time to the next one. To look at it does not stop the reconnect.

## 9. Dedicated servers and other games

| Where | Diagnostics in the game |
|---|---|
| A player on Steam, in a lobby, on a LAN or on a dedicated server | Yes |
| A game without Steam | Yes. The panel says *The game was started without Steam. Lobbies, parties and friends need Steam.* |
| Local matchmaking in the editor | Yes, one panel for each window |
| A dedicated server | No. The subsystem is not made there. Use the server's log and [its own report](../multiplayer/dedicated-servers.md) |

The state is that of the whole game, not of one player. On a split screen both players see the same.

## 10. When something does not work

| You see | Do this |
|---|---|
| There is no **Diagnostics** button | Turn on both **Enable Runtime Diagnostics** and **Show Diagnostics**. Start the game again. In Test and Shipping it is never there |
| *Diagnostics is turned off in this game.* | Turn on **Enable Runtime Diagnostics**, and package again |
| *Diagnostics is not included in this version of the game.* | It is a Test or a Shipping build. Give the tester a Development build |
| *Diagnostics is not available here.* | The widget has no running game, for example on a dedicated server |
| The panel does not come back after **Close** | Call **Open**, not **Set Visibility** |
| *This is no longer the newest report. Press New Report and try again.* | Something else made a report after this one |
| *The report could not be copied. Try again.* | Another program holds the clipboard. Wait a moment |
| The report has `Other` in place of an event | Your own game wrote that event. Names that SteamCore does not know are left out |
| **Latest problems** is empty, but the tester saw a message | The message came from your own game, or from before the game was restarted |

## 11. Limitations

- The panel shows one game. It does not know what the other players see. Ask for a report from the host too.
- There are 200 events and 20 problems at most. The oldest are dropped first.
- The report has no texts from your game. Ask the tester what was on the screen.
- It is made for tests. Do not build a feature for players on it, because it is not in Shipping.

## 12. Test it in your game

- [ ] Turn on the setting, package in **Development**, and open the panel on a computer without the editor.
- [ ] Start the game without Steam. The section **Steam** says why.
- [ ] Host with one computer and join with another. Close the host's game. The other player has *The connection to the game was lost.* under **Latest problems**.
- [ ] Create a report, read it, copy it and paste it. Look for your own name, your Steam ID and your lobby's name. They must not be there.
- [ ] Close and open the panel again with your own button.
- [ ] Open and close everything with only a gamepad, if your game supports it.
- [ ] Package in **Shipping**. There is no button, also with the setting on.
