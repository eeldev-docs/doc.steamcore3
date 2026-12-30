---
sidebar_label: Quick Play
sidebar_position: 1.6
format: md
---

# Quick Play

Quick Play finds a game that a player hosts and joins it, with one button. If you allow it, it hosts a game when there is none to join. It works for one player and for a whole [party](parties.md).

| You want | Use | C++ needed |
|---|---|---|
| A finished button | Nothing extra. **SteamCore Multiplayer Menu** shows **Quick Play** | No |
| A box with the progress and a Cancel button in your own menu | **SteamCore Quick Play Progress** in the UMG Palette | No |
| One node with an answer | **Quick Play and Wait** | No |
| Your own menu with events | **Quick Play** on the **SteamCore Multiplayer** subsystem | No |
| Quick Play from C++ | The same subsystem, see [Party, Quick Play and reconnect in C++](party-in-cpp.md) | Yes |

Set up the project first, as in section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md). This version is built for Unreal Engine 5.9. It has automatic tests with several players in local matchmaking and with a stand-in for Steam. **It has not been tested with real Steam accounts yet.**

## 1. The first game, with one node

You need a menu map and a map to play on, as in section 2 of [SteamCore Multiplayer UI](multiplayer-menu.md). Turn on **Enable Local Matchmaking in PIE**.

1. Create a Widget Blueprint with a **Button** named `PlayButton` and a **Text** named `StatusText`. Turn on **Is Variable** for `StatusText`.
2. Add this to the graph:

```text
On Clicked (PlayButton)
  > Quick Play and Wait
      Options          Make Steam Core Quick Play Options
                         Host if No Games Found   on
                         Host Options             Make Steam Core Host Options
                                                    Map: Arena   Max Players: 4   Server Name: Quick match
      On Progress (Status)
        > Set Text (StatusText)      your own text for Status.Phase
      On Failure (Status)
        > Set Text (StatusText)      Status.Message
```

![Blueprint graph: The first game, with one node, On Clicked (PlayButton)](images/bp-quick-one.png)

3. Show the widget from the Level Blueprint of the menu map, as in section 3 of [SteamCore Multiplayer UI](multiplayer-menu.md). Add **Set Input Mode Game Only** to the map that you play on.
4. Set **Number of Players** to 2 and **Net Mode** to **Play Standalone**, and press Play.
5. Press the button in the first window. There is no game, so that player becomes the host after a few seconds. When the first player is on the map, press the button in the second window. That player finds the game and joins.

| Pin | When |
|---|---|
| The first output | At once, also when the node could not start. **On Progress** and **On Failure** can come before it |
| **On Progress** | Each step on the way. It never comes after the result |
| **On Success** | The player is in the match, or in the lobby before the match |
| **On Failure** | Nothing was joined and nothing is hosted. **Status** says why |
| **Async Action** | Promote it to a variable and call **Cancel** on it to stop |

- Exactly one of **On Success** and **On Failure** comes, once.
- A cancel comes on **On Failure**, with **Phase** set to **Cancelled**, **Error** set to **None** and an empty **Message**.
- If Quick Play already runs, the second node gets **On Failure** with *Quick Play is already looking for a game.* The first one goes on.
- If the game instance ends, no pin runs.
- You do not open a map yourself. The map of the match opens by itself. **Leave Game** on the **SteamCore Multiplayer** subsystem brings the player back to the menu.
- **When the match opens, Unreal removes your menu together with its map.** **On Success** in a menu widget is then too late. Put what the match needs in the Level Blueprint or the Game Mode of the map that you play on. With **Lobby Before Match** the menu stays, and **On Success** works there.

## 2. The finished button

**SteamCore Multiplayer Menu** shows **Quick Play** from the start. The button is off when the player cannot use it, for example when a party member is not ready. The reason is then shown under **Quick Play**. Without Steam it says that Quick Play needs Steam. **Host Game** and **Find Games** can still be used, so a game on the local network works as before.

| Property | Default | What it does |
|---|---|---|
| Show Quick Play | On | The button on the first page, and in the party page |
| Show Quick Play Progress | On | The menu shows what happens, with **Cancel**, and the result |
| Quick Play Options | See section 3 | What to look for, and whether to host |
| Quick Play Text | Quick Play | The text on the button |

**The menu does not host by itself until you turn on Host if No Games Found in Quick Play Options.** Before that, an empty search ends with *No matching games were found.*

- When **Host if No Games Found** is on and **Host Options > Map** is empty, the menu fills in its own values. The map is **Map** from **Quick Play Options**, or else the first one in **Maps**. **Max Players**, **Travel Options**, **Session Settings**, **Start Mode** and the lobby settings come from the menu. Your **Server Name** stays.
- When you choose a map in **Host Options**, the menu uses **Host Options** as you filled them in.
- In a party, the map and the game mode that the leader has chosen for the party are used instead of those in the options.
- On a menu from **Show Steam Multiplayer Menu**, call **Set Quick Play Options** and **Set Show Quick Play** on the menu that the node returns.

### The progress box in your own menu

Drag **SteamCore Quick Play Progress** from the Palette, category **SteamCore 3**, into your widget. It is invisible until Quick Play runs. It then shows the step, the name of the game, how many games were tried and a **Cancel** button. It works with every way to start Quick Play, and also shows when the party leader hosts or joins a game for the party.

| Property | Default | What it does |
|---|---|---|
| Show Members | On | In a party, one row for each player with how far that player has come |
| Take Focus | Off | The box takes the focus when it appears. Turn it on for gamepad and keyboard if nothing else gives it focus |

| Node or event | |
|---|---|
| **Is Shown**, **Is Working** | If the box is on the screen, and if something is still going on |
| **Cancel** | The same as the button |
| **Dismiss** | Hides a result, as **OK** does |
| **On Shown**, **On Hidden** | When to show the mouse cursor or to stop your own controls |

A run that found no game stays in the box until the player presses **OK**. A run that the player cancelled is not shown afterwards.

## 3. The options

| Option | Default | What it does |
|---|---|---|
| Map | Empty | Only games on this map. Empty means any map |
| Game Mode | Empty | Only games with this game mode. Write it exactly as the host does, also with the same large and small letters. Empty means any |
| Max Ping | 0 | The highest ping in milliseconds. 0 means no limit |
| Allow Unknown Ping | On | Also games whose ping is not known. It only matters when **Max Ping** is set |
| Min Players | 0 | The players who must be in the game already. The host counts |
| Max Players | 0 | The largest size of the match. 0 means any size |
| Custom Filters | Empty | Your own session properties, the same filters as in **Find Games with Filters** |
| Search Timeout | 15 seconds | How long one search may take, 1 to 120 |
| Max Results | 50 | How many games one search asks for, 1 to 200 |
| Max Games to Try | 5 | How many games are tried at most, 1 to 20 |
| Time Limit | 120 seconds | How long the whole run may search and join, 5 to 600 |
| Allow Joining in Progress | On | Also games that have started. See the warning below |
| LAN Only | Off | Only games on the local network, see section 9 |
| Host if No Games Found | **Off** | Host a game when there is none to join, see section 6 |
| Host Options | | The game to host. Used only when the option above is on |

A number outside its range is moved to the nearest allowed value. **Min Players** larger than **Max Players**, or a filter that cannot work, gives the error **Invalid Settings** and nothing is searched.

**Allow Joining in Progress off means lobbies only.** A game with **Direct Join** opens its map at once and never says that it has not started. With the option off, Quick Play therefore only takes games with **Lobby Before Match** that still wait in their lobby. Local matchmaking in the editor and LAN have no lobbies, so nothing is found there.

**Game Mode** compares with the game mode that the host has published. A host with **Lobby Before Match** publishes the one that is chosen in the lobby. For **Direct Join**, fill in **Lobby > Game Mode** in the host options. **Host Game** only publishes the name there. If the mode has **Travel Options** of its own in **Game Modes**, write them in **Travel Options** of the host options too. Quick Play and **Host as Party** add them by themselves. A game that has published no game mode is skipped when you fill in **Game Mode**.

### Current players, wanted size and free places

These are three different numbers:

| Number | Where | Means |
|---|---|---|
| Current players | **Min Players** | How many play there now |
| Wanted size | **Max Players** | How many the match has room for in all |
| Free places | No option | The size minus the current players. **The whole group must fit** |

An example: three players in a party look for a game, and a game has 4 of 8 players.

- It has 4 free places, so the party fits.
- **Min Players** 4 accepts it. **Min Players** 5 does not.
- **Max Players** 8 accepts it. **Max Players** 6 does not, because the match has 8 places. It is not about the 4 players who are there.

**A search result is not a reservation.** Another player can take the place while yours is on the way. The host always decides, and Quick Play then tries the next game.

## 4. How a game is chosen

Quick Play searches and looks at the games that came back. It searches a second time only before it hosts, see section 6. It never tries:

- a game with a password, because it cannot ask for one here. This is looked at again right before the join;
- a dedicated server;
- a game that is full, or that has too few free places for the group;
- a game that does not match the options in section 3;
- a game that does not say how many players it has;
- a lobby whose host has removed this player;
- the player's own game;
- the same game twice in one run.

It does not look at the players that somebody has blocked in Steam. A game can therefore have a blocked player in it.

The rest are tried in this order:

1. A known ping before an unknown one. **An unknown ping never counts as 0 ms.**
2. The lowest ping, in steps of 25 ms. 26 ms and 49 ms count as the same.
3. The most current players, so that games fill up.
4. The ID of the game, so that the order is always the same.

On Steam the ping is an estimate, and right after the start of the game it can be unknown for every host. If you set **Max Ping** and turn off **Allow Unknown Ping**, the first search can therefore leave out all games.

Each game is looked up again before the player joins it. When a game is full, gone, closed for this player, or cannot be reached, the next one is tried. **On Error** does not come for that.

## 5. Cancel

Three nodes stop a run: **Cancel Quick Play**, **Cancel** and **Cancel Search**. A join that is going on stops, and the player is back in the menu. **On Quick Play Finished** comes once, with **Succeeded** off and the phase **Cancelled**. **On Cancelled** does not come.

If a player without a party hosts, joins or searches in another way while Quick Play searches, Quick Play is cancelled and the new action starts. While Quick Play joins a game, such an action is ignored, as it always is when something else is going on.

While a party starts a game, a new action does not start. The node returns false, and **On Error** comes with **Party Busy**. While this player's game is already joining or opening a map, no event comes. Cancel the start first.

Always show a way to cancel while **Is Quick Play Active** is true.

## 6. Host if No Games Found

The option is off from the start. When it is on, the player becomes the host **only after a search that worked and gave no game to join**. That is so in these cases:

- the search found nothing that matches;
- every game that it found was tried, and each of them was full, gone, had another version, or did not let the player in.

Quick Play never hosts:

- after a cancel;
- when the search failed or took longer than **Search Timeout**;
- when **Time Limit** was reached;
- when **Max Games to Try** was reached and there are more games that it could have tried. The error is then **No Games Found**. Make the number larger, or let the player press **Quick Play** again;
- when Steam, the online service or the local network is not available;
- when a game was found but the connection to it failed. The player then gets that error, because a new game would hide a real problem.

The host options are checked before the search starts. A missing map gives **Invalid Map** at once, not after 15 seconds.

- If **Host Options > Map** is empty, **Map** from the options is used. If **Lobby > Game Mode** is empty, **Game Mode** is used. **LAN** in the host options always follows **LAN Only**.
- With **Lobby Before Match**, the game mode must be in **Lobby > Game Modes** in the host options. If **Lobby > Maps** is filled in, the map must be there too. Otherwise Quick Play does not start, and the error is **Map Not Allowed**.
- A game hosted this way has no password.

### When two groups press the button at the same time

Two players who find nothing would both host, and wait alone. Quick Play therefore waits a random time, between 0.5 and 3.5 seconds, and searches once more before it hosts. The slower one then finds the game of the faster one.

**It can still happen that both host.** There is no central queue that puts players together. The chance is larger when a map takes long to open, because a game is in the list only when its map is open. A player who waits alone can leave and press **Quick Play** again.

## 7. Your own menu with events

Every **Target** is **Get SteamCoreMultiplayerSubsystem**.

```text
Event Construct
  > Bind Event to On Quick Play Changed     Event: Show Progress
  > Bind Event to On Quick Play Finished    Event: Show Result
  > Get Quick Play Status                   show the result of the last run, see below

On Clicked (PlayButton)
  > Quick Play               Options: Make Steam Core Quick Play Options

On Clicked (CancelButton)
  > Cancel Quick Play

Show Progress (Status)
  > Set Text (StatusText)    your own text for Status.Phase and Status.Server Name

Show Result (Succeeded, Status)
  > Set Text (StatusText)    Status.Message
```

![Blueprint graph: Your own menu with events, Event Construct, part 1 of 3](images/bp-quick-events-1.png)

![Blueprint graph: Your own menu with events, Event Construct, part 2 of 3](images/bp-quick-events-2.png)

![Blueprint graph: Your own menu with events, Event Construct, part 3 of 3](images/bp-quick-events-3.png)

| Node | Gives |
|---|---|
| **Quick Play** | True when a run started |
| **Can Quick Play** | If the player can start now, and the reason if not. It does not look at your options |
| **Is Quick Play Active** | If a run is going on |
| **Get Quick Play Status** | The same **Status** as the events |
| **Cancel Quick Play** | True when it stopped a run |

**When Quick Play returns false, look at On Quick Play Finished, not at On Error.** It has come before the node returns, with the reason in **Error** and **Message**. So bind the events first. If a run is already going on, no event comes. The log then says that the call was ignored.

A failed join can open the menu map again, and Unreal then makes a new menu. The new widget missed the event. Read **Get Quick Play Status** in **Event Construct**, as above, and show **Message** if **Phase** is **Failed**.

### What Status says

| Value | Means |
|---|---|
| Phase | **Searching**, **Joining**, **Waiting for Party**, **Hosting**, and then **Succeeded**, **Failed** or **Cancelled**. **None** before the first run |
| Run Number | Grows by one for each run, so that you can tell two runs apart |
| Group Size | 1, or the number of players in the party |
| Games Found | The games that could be used, not all games in the search |
| Games Tried | How many of them were tried |
| Server Name | The game that is tried now, or that the player is in. When the player hosts, it is **Server Name** from **Host Options**, which can be empty |
| Is Host | The player hosts the game |
| Is in Lobby | The player is in a lobby and the match has not opened |
| Error, Message | Why it failed. **Message** can be shown to the player |

### The order of the events

A player who finds a game with **Direct Join** gets:

1. **On Quick Play Changed** with **Searching**.
2. **On Search Started** and **On Search Finished**. **Get Servers** has the whole list, also games that Quick Play does not use.
3. **On Quick Play Changed** with **Joining** and the name of the game.
4. **On State Changed** and then **On Join Started**, as for every join.
5. **On Connected**.
6. **On Quick Play Changed** with **Succeeded**, and **On Quick Play Finished** with **Succeeded** on.

When a game says no, **On Quick Play Changed** comes with **Searching**, and then steps 3 and 4 for the next game. **On Quick Play Changed** also comes when only a number in **Status** changes. When the player becomes the host with **Direct Join**, **Hosting** and **On Hosted** come instead of steps 3 to 5. **On Quick Play Finished** comes once for each run, and always last.

With **Lobby Before Match**, the run succeeds when the player is in the lobby. **On Hosted** or **On Connected** comes later, when the match opens.

### How a run ends

| Phase and error | Message to the player | Why |
|---|---|---|
| **Succeeded** | | **Is Host** and **Is in Lobby** say how |
| **Cancelled**, **None** | | The player or your game stopped it |
| **Failed**, **No Games Found** | No matching games were found. | Nothing matched, or all games that were tried were full or gone |
| **Failed**, **Search Timed Out** | The search took too long. Try again. | **Search Timeout** or **Time Limit** was reached. In a party also when a player did not reach the game in time |
| **Failed**, **Search Failed** | The search did not work. Try again. | The search itself failed. An empty list gives **No Games Found** instead |
| **Failed**, **Invalid Settings** | The reason | **Min Players** and **Max Players**, or a filter |
| **Failed**, **Connection Failed** and similar | The reason | A game was found, but the connection did not work, and no other game did either |
| **Failed**, **Already in Session** | Leave the current game first. | The player is in a game or a lobby |
| **Failed**, **Steam Unavailable** | Steam is not available. Start Steam, sign in and try again. | Steam is not running. **Can Quick Play** says before the start: Quick Play needs Steam, and Steam is not available. |

**Time Limit** does not stop a run while a game is being hosted, or while the party gathers. The time still counts. If that game then does not work and the time is up, no more games are tried.

## 8. With a party

In a party with other players, Quick Play is for the whole party.

- **Only the leader can start it.** For the others, **Can Quick Play** returns false and says why.
- Everyone must be connected and in the menu. If the party asks for it, everyone must have chosen Ready. The leader always counts as ready.
- A game must have a free place for every member. The host still decides, and no places are reserved.
- The leader joins first, then the others follow by themselves. If one of them cannot get in, everyone leaves the game and the next one is tried.
- Every member gets **On Party Attempt Started**, **On Party Attempt Changed** and **On Party Attempt Finished** on the **SteamCore Player Party** subsystem. Only the leader also gets the events in section 7, so show the result from one of the two.
- The members have 90 seconds to arrive. After that the run ends with **Search Timed Out**.
- If a player leaves the party or says no while the game starts, the run ends with **Party Changed**. It also does when a player joins the party during the search. The leader can start again.
- After a run, also after a failed one, the members choose Ready again.
- **LAN Only** does not work in a party. The run ends with **Party Unavailable**. Local matchmaking in the editor is the exception.

A party with only one player plays as a single player.

[Parties](parties.md) has the rest.

## 9. In the editor and on Steam

| | Local matchmaking | Steam | LAN |
|---|---|---|---|
| Games that are found | Those in the same editor and the same play session | Games that are visible in Steam's search | Games on the local network, with **LAN Only** on |
| **Lobby Before Match** | No | Yes | No |
| Party | Yes, when all windows run in one process | Yes | No |
| Full games | In the search, and skipped | Steam leaves them out | In the search, and skipped |
| Ping | Often 0 ms | An estimate, sometimes unknown | Measured |

- In the editor, keep **Run Under One Process** on. Otherwise the windows cannot find each other in local matchmaking.
- Friends-only and private lobbies are not in the search, so Quick Play never finds them.
- Local matchmaking shows that your buttons, texts and maps work. It does not show that Steam works. Test a packaged game with two Steam accounts on two computers before release.

## 10. C++

This needs `SteamCore3MultiplayerUI` and `SteamCoreAPI` in your `Build.cs`, and `UMG` for the widget. Make a Widget Blueprint with this class as its parent, choose **Match Map** in its **Class Defaults**, and show the text in the event **Show Message**.

`MyMenu.h`

```cpp
#pragma once

#include "Blueprint/UserWidget.h"
#include "CoreMinimal.h"
#include "SteamCoreQuickPlayTypes.h"
#include "MyMenu.generated.h"

class USteamCoreMultiplayerSubsystem;
class UWorld;

UCLASS()
class UMyMenu : public UUserWidget
{
	GENERATED_BODY()

public:
	UFUNCTION(BlueprintCallable, Category = "My Menu")
	void Play();

	UFUNCTION(BlueprintImplementableEvent, Category = "My Menu")
	void ShowMessage(const FText& Message);

	UPROPERTY(EditDefaultsOnly, Category = "My Menu")
	TSoftObjectPtr<UWorld> MatchMap;

protected:
	virtual void NativeConstruct() override;
	virtual void NativeDestruct() override;

private:
	UFUNCTION()
	void HandleQuickPlayFinished(bool bSucceeded, const FSteamCoreQuickPlayStatus& Status);

	USteamCoreMultiplayerSubsystem* GetMultiplayer() const;
};
```

`MyMenu.cpp`

```cpp
#include "MyMenu.h"
#include "Engine/GameInstance.h"
#include "Engine/World.h"
#include "SteamCoreMultiplayerSubsystem.h"

void UMyMenu::NativeConstruct()
{
	Super::NativeConstruct();
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->OnQuickPlayFinished.AddUniqueDynamic(this, &UMyMenu::HandleQuickPlayFinished);
	}
}

void UMyMenu::NativeDestruct()
{
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->OnQuickPlayFinished.RemoveDynamic(this, &UMyMenu::HandleQuickPlayFinished);
	}
	Super::NativeDestruct();
}

void UMyMenu::Play()
{
	FSteamCoreQuickPlayOptions Options;
	Options.MaxPing = 150;
	Options.bHostIfNoGamesFound = true;
	Options.HostOptions.Map = MatchMap;
	Options.HostOptions.MaxPlayers = 4;
	Options.HostOptions.ServerName = TEXT("Quick match");
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->QuickPlay(Options);
	}
}

void UMyMenu::HandleQuickPlayFinished(bool bSucceeded, const FSteamCoreQuickPlayStatus& Status)
{
	if (!bSucceeded)
	{
		ShowMessage(Status.Message);
	}
}

USteamCoreMultiplayerSubsystem* UMyMenu::GetMultiplayer() const
{
	const UGameInstance* const GameInstance = GetGameInstance();
	return GameInstance != nullptr ? GameInstance->GetSubsystem<USteamCoreMultiplayerSubsystem>() : nullptr;
}
```

`HandleQuickPlayFinished` must be a `UFUNCTION()`, as in the header above. A widget disappears when the map changes, so code that must live through the match belongs in the game instance. [Party, Quick Play and reconnect in C++](party-in-cpp.md) has a complete class for that.

## 11. When something does not work

Open **Tools > SteamCore 3 > Diagnostics**, or search the Output Log for `LogSteamCoreMultiplayer`. It says `Quick Play failed.` or `Quick Play ended.` and the reason.

| Problem | Do this |
|---|---|
| Nothing is found, but the game is in **Find Games** | Try with empty options. Then look at **Map**, **Game Mode** with its large and small letters, **Max Players**, a password, and **Allow Joining in Progress** |
| It never hosts | **Host if No Games Found** is off, or the run ended for a reason in section 6. **Error** says which |
| **Map Not Allowed** at once | In **Host Options**, the game mode is not in **Lobby > Game Modes**, or the map is not in **Lobby > Maps**. Add it there |
| **Lobby Needs Steam** at once | **Start Mode** in **Host Options** is **Lobby Before Match**. Local matchmaking and LAN have no lobbies. Use **Direct Join** |
| **On Success** never comes in the menu widget | The match has opened and the widget is gone, see section 1 |
| The button in the finished menu is off | The reason is shown under the button. **Can Quick Play** gives the same text |
| Both players host | They pressed the button at the same time, see section 6. If it always happens, check that the two games can see each other in **Find Games** |

## 12. Good to know

- Quick Play is not a matchmaking service. It has no queue, no ranks and no skill rating. Use **Custom Filters** if your own numbers must match.
- It only finds games that players host. For dedicated servers, use [Server List](server-list.md).
- Every search is one question to Steam. Do not start Quick Play again and again without a pause.
- **Retry** does not repeat Quick Play. Call **Quick Play** again.
- When the connection is lost later in the match, Quick Play is over. See [Reconnect and Rejoin](reconnect-and-rejoin.md).
- If you do not use Quick Play, turn off **Show Quick Play** in the menu. Nothing runs until somebody starts it.
