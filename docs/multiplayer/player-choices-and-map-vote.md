---
sidebar_label: Player choices and map vote
sidebar_position: 2.3
format: md
---

# Player Choices and Map Vote

Let the players choose a team, a character, a color and up to 16 things of your own before the match. The host's game approves each choice, so that two players never get the last place in a team. The server then knows every choice before it spawns anybody. The players can also vote for the next map.

| You want | Use | C++ needed |
|---|---|---|
| Choices and a vote in the finished lobby | **Show Player Choices** and **Show Map Vote** on **SteamCore Multiplayer Menu** or **SteamCore Lobby** | No |
| Only the choices, or only the vote, in your own lobby | **SteamCore Player Choices** and **SteamCore Map Vote** in the UMG Palette | No |
| Our lists with your own rows | **Choice Entry Widget Class** and **Vote Entry Widget Class** | No |
| Choices and a vote that are completely yours | The **SteamCore Lobby** subsystem, see section 7 | No |
| Use the choices in the match | **Get Approved Choices** on the **SteamCore Match** subsystem, on the server | No |
| Choices without a lobby: Direct Join, a dedicated server, LAN | **Set Login Choice** on **SteamCore Match**, see section 9 | No |

The players make their choices in a [lobby](lobbies.md), so set **Start Mode** to **Lobby Before Match**. The match itself can use the choices without a lobby too.

This version is built for Unreal Engine 5.9. It has automatic tests with several players in local matchmaking and with a stand-in for Steam. **It has not been tested with real Steam accounts yet.**

## 1. Say what the players can choose

Open **Project Settings > Plugins > SteamCore 3 > Match** and add one element to **Choice Rules > Fields** for each choice. An empty list means that the game has no choices. It is empty from the start.

This example has two teams with four places each, a class that every player must choose, and a color that only one player can have:

```text
Choice Rules
  Players Can Change   on
  Fields
    Id: Team     Display Name: Team     Kind: Team         Default Value: Red
      Options      Red  (Display Name: Red Team,  Places: 4)
                   Blue (Display Name: Blue Team, Places: 4)
    Id: Class    Display Name: Class    Kind: Character    Required: on
      Options      Medic, Scout, Engineer
    Id: Color    Display Name: Color    Kind: Color        Exclusive: on
      Options      Red, Blue, Green, Yellow, Orange, Purple, Pink, White
```

| Field | Default | What it is |
|---|---|---|
| Id | Empty | The name in Blueprint and C++, for example `Class` |
| Display Name | Empty | The name that the player reads. It can be localized |
| Kind | Custom | **Team**, **Character**, **Color** or **Custom**. There can be one of each of the first three, and up to 16 custom ones |
| Required | Off | The match cannot start before every player has a value |
| Exclusive | Off | Each value can be used by one player only. **Places** is not used then |
| Default Value | Empty | The **Id** of the option that a new player gets. Leave it empty if the players must choose themselves |
| Options | Empty | The allowed values, in the order that the players see |

| Option | Default | What it is |
|---|---|---|
| Id | Empty | The value that is sent between the players |
| Display Name | Empty | The name that the player reads |
| Image | None | A picture for the list. It is loaded in the background |
| Color | White | A color for the list |
| Places | 0 | How many players can have this value. 0 means no limit |

| Rule | Default | What it does |
|---|---|---|
| Players Can Change | On | Turn it off when only the game decides. The players then see the values and cannot change them |

- An **Id** has 1 to 32 letters, digits, `_` or `-`, and does not start with `-`. **Do not change it after release.**
- A default that is full is replaced: a new player gets the smallest team, or the first free value of another choice.
- If something is wrong in the list, Project Settings says what, and the game has no choices. The log has the same text after `The setting Choice Rules is not used`.
- **Every player and the server need the same Choice Rules and the same settings in this category.** See section 12.

The settings are read when the game starts. To use other rules for another game mode, call **Set Choice Rules** on **SteamCore Match** in every player's game before anybody hosts or joins. A match that has begun keeps its rules. The node returns false and says why in **Problem** when the rules cannot be used.

### How much fits in a lobby

All choices are saved in the lobby, which has room for 8000 bytes of them. One player needs 64 bytes, plus the longest **Id** of each choice and one more byte for each. The example above needs 64 + 5 + 9 + 7 = 85 bytes for each player, and 64 bytes for the list itself. It fits with up to 93 players. With more, **Host Game** and **Set Max Players** say no:

*The player choices need 8,564 bytes in a lobby with 100 players, and a lobby has room for 8,000. Use fewer players, fewer choices or shorter Ids.*

## 2. Way 1: the finished menu

1. Do section 1.
2. Select **SteamCore Multiplayer Menu** and set this in the category **Lobby**:

| Property | Default | What it does |
|---|---|---|
| Show Player Choices | Off | The choices on the lobby page |
| Choice Entry Widget Class | Empty | Your own rows, see section 6 |
| Show Map Vote | Off | The vote on the lobby page |
| Vote Options | See section 5 | The maps, the time and what happens when two maps get the same number of votes |
| Vote Entry Widget Class | Empty | Your own rows, see section 6 |

3. Set **Start Mode** to **Lobby Before Match**, and add at least two maps to **Maps** if you want a vote.
4. Use the choices on the server, as in section 3.
5. Try it on Steam with two accounts, as in section 1 of [SteamCore Multiplayer Lobby](lobbies.md). Local matchmaking in the editor has no lobby. There you can look at the page in the Designer and test the match with section 9.

With **Show Steam Multiplayer Menu**, call **Set Show Player Choices**, **Set Show Map Vote** and **Set Vote Options** on the menu that the node returns.

Give every menu in your game the same values, also a menu that you show during the match.

## 3. Use the choices in the match

Only the server can ask. Ask in your Game Mode.

```text
Choose Player Start (override in your Game Mode)
  > Get Approved Choices        Target: Get SteamCoreMatchSubsystem
                                Player: Player
      Return Value: Approved
        > Get All Actors of Class    Player Start
        > For Each Loop              find one whose Player Start Tag is Choices.Team
        > Return Node                that Player Start
      any other Return Value
        > Return Node                Parent: Choose Player Start

Get Default Pawn Class for Controller (override in your Game Mode)
  > Get Approved Choices        Player: In Controller
      Return Value: Approved
        > Select                  Choices.Character: Medic > BP_Medic, Scout > BP_Scout ...
```

![Blueprint graph: Use the choices in the match, Choose Player Start (override in your Game Mode), part 1 of 2](images/bp-choices-start-1.png)

![Blueprint graph: Use the choices in the match, Choose Player Start (override in your Game Mode), part 2 of 2](images/bp-choices-start-2.png)

**The answer is ready before the first spawn.** It is the same in **Choose Player Start**, in **Get Default Pawn Class for Controller**, in **Event On Post Login** and later.

| Return value | Means | Do this |
|---|---|---|
| **Approved** | **Choices** has a value for everything that is required | Use it |
| **Waiting for Choice** | A required choice has no value. It can happen to a player who came without a lobby | Let the player choose in the match, see below |
| **Too Early** | The player has not been registered yet, or the match has ended on this map | Ask again later |
| **Not Server** | This is a player's own game | Ask on the server |
| **No Rules** | There are no **Choice Rules**, or it is an AI controller | Use your own default |

**Choices** has **Team**, **Character** and **Color** as texts with the **Id**. **Values** has everything, also your own choices, with **Field** and **Value**. **Source** is **New Player**, **Restored** or **Restored with Changes**, see section 10.

### Change a choice during the match

The server can change a player at any time:

```text
On the server
  > Set Approved Choices        Player: the Player Controller
                                Values: Make Array > Make Steam Core Choice Value
                                                       Field: Team   Value: Blue
      Return Value: None        it is changed
      any other Return Value    show Get Choice Reason Text
```

![Blueprint graph: Change a choice during the match, On the server](images/bp-choices-change.png)

A full team or a taken value is refused here too. To let a player choose in the match, send the wish to the server with a **Run on Server** event, check it there, and call this node. The event **On Player Choices Approved** then comes on the server and in every player's game.

### In every player's game

| Event on SteamCore Match | Where | When |
|---|---|---|
| **On Player Choices Approved** | On the server and in every player's game, for every player | A player has got choices, or they have been changed. A player who still waits for a choice gives no event |
| **On Player Choices Restored** | On the server for every player, and in the player's own game | Right after the first one, when the player came back to earlier choices |

**Player** is the Player State. The choices of all players are also in **Get Match Players**, see [Match Players and Chat](match-players-and-chat.md).

## 4. What happens in the lobby

A player who chooses something sends a request. The host's game answers, and everyone sees the result.

- The first request wins the last place. The other player reads *This team is full.*
- **A new approved choice sets that player to Not Ready**, also when the host moved the player. A vote for the map that is already chosen, or a refused choice, does not.
- **Start Game** waits until everybody has a value for each required choice, also when **Everyone Must be Ready** is off. The host reads who is missing.
- **Ready** waits until the host has approved the player's choices.
- A player who comes to a match that is already running gets the choices of the lobby. If your game has given one of them to another player during the match, the server chooses the nearest free value. **Get Approved Choices** has the right one, the lobby still shows the earlier one.
- The choices can be changed only while the lobby waits. They cannot be changed during a match, or while the host must choose a new password.
- A player who has an older version of your game, or other **Choice Rules**, is shown as *Needs to update the game* after 10 seconds.

The host has four more buttons:

| Button | What it does |
|---|---|
| **Balance Teams** | Moves as few players as possible so that the teams are equal. Players with locked choices stay. If the players do not fit, nobody is moved |
| **Lock All Choices**, **Unlock All Choices** | The players cannot change their own choices |
| **Lock Player**, **Unlock Player** | The same for the selected player |

A lock stops only the player's own changes. **Balance Teams** needs a choice of the kind **Team** with at least two options. It also gives a team to players who have not chosen one. The lock buttons are not shown when **Players Can Change** is off.

When another player becomes the host, the choices and the locks stay. If the lobby had a password, nothing can be locked or balanced until the new host opens the lobby or chooses a new password. With a new password, each player gets the choices back after the password, unless another player has taken them.

## 5. The map vote

The host presses **Start Map Vote**. Everybody in the lobby has one vote and can change it until the vote ends.

| Vote Options | Default | What it does |
|---|---|---|
| Maps | Empty | The maps in the vote, 2 to 16. Empty means the maps of the lobby |
| End | When Everyone Voted or at Time | **Manually**, **When Everyone Voted**, **At Time**, or **When Everyone Voted or at Time** |
| Tie Rule | First in List | Two maps with the same number of votes: **First in List**, **Random** or **Host Chooses** |
| Seconds | 30 | How long the vote lasts, 5 to 600. It is not used with **Manually** and **When Everyone Voted** |

The host can always choose **End Vote**, which counts the votes now, or **Cancel Vote**, which changes nothing.

| How it ends | The map | Ready |
|---|---|---|
| A map won | It is chosen in the lobby | Everybody is **Not Ready**. **If the map was already chosen, Ready stays** |
| Nobody voted | Stays the same | Stays |
| **Host Chooses**, and two maps have the same number of votes | The host chooses one with the map setting, or with **Set Map** | Changes when the host chooses another map |
| The winner has been locked during the vote | The host chooses, and reads why | The same |
| Cancelled, or another player became the host | Stays the same | Stays |

- While a vote runs, the host cannot change the map or the mode, and **Start Game** says *The players are voting about the map.*
- Only the votes of players who are in the lobby are counted. A player who leaves takes the vote along.
- A map that a player cannot play because of a missing [DLC](../steam-features/dlc-and-demo.md) is shown with the reason, and nobody can vote for it.
- The countdown uses Steam's clock, so that everybody sees the same time. If Steam has not given the time, no countdown is shown, and the vote still ends on time.
- There is no vote during a match. Let the players come back to the lobby first.

## 6. Way 2: your own look in UMG

### Our panels in your own lobby

Drag **SteamCore Player Choices** and **SteamCore Map Vote** from the Palette, category **SteamCore 3**. They show the lobby that the player is in, no matter how the player got there. Outside a lobby they say that the player is not in one.

| SteamCore Player Choices | Default | What it does |
|---|---|---|
| Show Players | On | The players and what they have chosen |
| Show Ready | On | The **Ready** button |
| Show Host Controls | On | **Balance Teams** and the lock buttons, for the host |
| Choice Entry Widget Class | Empty | Your own row for a choice |
| Lobby Member Widget Class | Empty | Your own row for a player, the same as in the [lobby](lobbies.md#5-your-own-player-row) |

| SteamCore Map Vote | Default | What it does |
|---|---|---|
| Vote Options | See section 5 | The options for **Start Map Vote** |
| Show Host Controls | On | The three buttons of the host |
| Vote Entry Widget Class | Empty | Your own row for a map |

Each property has a **Set** node. **Choose**, **Select Player**, **Start Vote**, **Get Shown Entries** and **Get Seconds Left** let your own buttons use the panels.

If you use the lobby and these panels on the same page, turn off **Show Player Choices** and **Show Map Vote** on the lobby. Otherwise the player sees them twice.

### Your own row for a choice

1. Create a Widget Blueprint with **SteamCoreChoiceEntryWidget** as the parent class.
2. Fill it in the events:

```text
On Entry Changed (New Entry)
  > Set Text (Name)              Get Name Text
  > Set Text (Value)             Get Value Text
  > Set Text (Places)            Get Places Text
  > Set Text (Reason)            Get Reason Text
  > Set Is Enabled (Next)        Can Choose Other

On Image Changed (New Image)
  > Set Brush from Texture (Picture)     New Image

On Clicked (Next)
  > Choose Next
```

![Blueprint graph: Your own row for a choice, On Entry Changed (New Entry), part 1 of 2](images/bp-choices-row-1.png)

![Blueprint graph: Your own row for a choice, On Entry Changed (New Entry), part 2 of 2](images/bp-choices-row-2.png)

3. Choose your class in **Choice Entry Widget Class**.

**New Entry** has the whole choice: **Options** has each value with **Free Places**, **Is Chosen** and **Can Choose**. **Free Places** is -1 when there is no limit. Use **Choose Value** with an **Id** for one button for each value. **Is Choice Missing** is true when the player still must choose.

### Your own row for a map

The parent class is **SteamCoreVoteEntryWidget**.

```text
On Entry Changed (New Entry)
  > Set Text (Name)              New Entry: Map Name
  > Set Text (Votes)             Get Votes Text
  > Set Text (Mark)              Get Mark Text        "Your vote", "Winner" or empty
  > Set Text (Reason)            New Entry: Reason
  > Set Is Enabled (VoteButton)  New Entry: Can Vote

On Clicked (VoteButton)
  > Vote for Map
```

![Blueprint graph: Your own row for a map, On Entry Changed (New Entry)](images/bp-vote-row.png)

Rows are used again. Set everything that the row shows in **On Entry Changed**, and clean up in **On Released**. A class with another parent gives an error in the Widget Blueprint, and the standard row is used.

Your own **SteamCoreLobbyMemberWidget** can show what a player has chosen: **On Choices Changed**, **Has Choices** and **Get Choices Text**.

## 7. A view that is completely yours

The **Target** is **Get SteamCoreLobbySubsystem**.

```text
Event Construct
  > Bind Event to On Player Choices Changed    Event: Show Choices
  > Bind Event to On Choice Refused            Event: Show Refused
  > Bind Event to On Vote Changed              Event: Show Vote
  > Bind Event to On Vote Finished             Event: Show Vote

On Clicked (BlueTeamButton)
  > Set My Choice                Field: Team     Value: Blue

Show Choices (Choices)
  > Get Player Choices           Player ID: the player of the row
      Values, Locked Fields, Request, Reason, Needs Update
  > Get Free Places              Field: Team     Value: Blue

Show Refused (Reason, Message)
  > Set Text (StatusText)        Message

On Clicked (StartVoteButton)
  > Start Map Vote               Options: Make Steam Core Map Vote Options
                                   Seconds: 20    Tie Rule: Random

Show Vote (Vote)
  > For Each Loop                Vote.Candidates > Map, Votes, Locked, Locked Reason
On Clicked (a map)
  > Cast Vote                    Candidate: the index in Vote.Candidates
```

![Blueprint graph: A view that is completely yours, Event Construct, part 1 of 4](images/bp-choices-view-1.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 2 of 4](images/bp-choices-view-2.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 3 of 4](images/bp-choices-view-3.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 4 of 4](images/bp-choices-view-4.png)

**True from Set My Choice means that the choice was accepted, not that the host has approved it.** Look at **Request** in **Get Player Choices**: **Waiting**, **Approved** or **Refused**.

- **A new value** is sent to the host. **Request** is **Waiting** until the host has answered.
- **The value that the player already has** needs no answer, so nothing is sent. **Request** is **Approved** at once, and you can read it directly after the node. This also holds for the value that the player got from the start, and when the host has just refused another value. **On Player Choices Changed** comes only if **Request** or **Reason** changed. Only the player's own game shows this answer. The other players see the same values as before.
- **A new player never takes a place from a player who already waits for it.** The host answers the waiting requests first and then gives new players their first values.

| The player wants to | Call | Ask first |
|---|---|---|
| Choose | **Set My Choice**, or **Set My Choices** for several at once | **Can Change My Choice** |
| Vote, or take the vote back | **Cast Vote** with the number of the map, or with -1 | **Can Cast Vote** |
| Balance the teams, as the host | **Balance Teams** | **Can Balance Teams** |
| Lock, as the host | **Set All Choices Locked**, **Set Player Choices Locked** | **Are Choices Locked**, **Are Player Choices Locked** |
| Start, end or cancel a vote, as the host | **Start Map Vote**, **Close Vote**, **Cancel Vote** | **Can Start Map Vote**, **Is Vote Running** |
| Know why **Start Game** or **Ready** is not possible | **Get Start Problem**, **Get Ready Problem** | |
| Know why a map is locked | **Get Map Lock** | |

### The order of the events

One change in the lobby can give several events. They always come in this order: **On Member Left**, **On Member Joined**, **On Host Changed**, **On Player Choices Changed** for each player, **On Choice Refused**, **On Choice Lock Changed**, **On Vote Changed**, **On Vote Finished**, and last **On Changed**. **On Teams Balanced** comes only in the host's game.

You can call **Start Map Vote** in **On Vote Finished**. The other players may then see the new vote at once and get no **On Vote Finished** for the earlier one, so use **On Vote Changed** to update the page.

| Vote state | Means |
|---|---|
| **Open** | The players vote |
| **Saving** | Only the host sees it. The result is being saved |
| **Decided** | **Winner** is the number of the map, or -1 when nobody voted |
| **Host Chooses** | The host ends the vote with **Set Map** |
| **Cancelled** | **Reason** says why, when it was not the host who did it |

## 8. Way 3: C++ without our widgets

Add `SteamCoreAPI` to your `Build.cs` for the match, and `SteamCore3MultiplayerUI` for the lobby.

### On the server

`MyGameMode.h`

```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameMode.h"
#include "MyGameMode.generated.h"

UCLASS()
class AMyGameMode : public AGameMode
{
	GENERATED_BODY()

public:
	virtual AActor* ChoosePlayerStart_Implementation(AController* Player) override;
	virtual UClass* GetDefaultPawnClassForController_Implementation(AController* InController) override;

	UPROPERTY(EditDefaultsOnly, Category = "My Game")
	TMap<FString, TSubclassOf<APawn>> Characters;
};
```

`MyGameMode.cpp`

```cpp
#include "MyGameMode.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerStart.h"
#include "Match/SteamCoreMatchSubsystem.h"

AActor* AMyGameMode::ChoosePlayerStart_Implementation(AController* Player)
{
	USteamCoreMatchSubsystem* const Match = USteamCoreMatchSubsystem::Get(this);
	FSteamCoreApprovedChoices Choices;
	if (Match != nullptr && Match->GetApprovedChoices(Player, Choices) == ESteamCoreChoiceStatus::Approved && !Choices.Team.IsEmpty())
	{
		for (TActorIterator<APlayerStart> It(GetWorld()); It; ++It)
		{
			if (It->PlayerStartTag == FName(*Choices.Team))
			{
				return *It;
			}
		}
	}
	return Super::ChoosePlayerStart_Implementation(Player);
}

UClass* AMyGameMode::GetDefaultPawnClassForController_Implementation(AController* InController)
{
	USteamCoreMatchSubsystem* const Match = USteamCoreMatchSubsystem::Get(this);
	FSteamCoreApprovedChoices Choices;
	if (Match != nullptr && Match->GetApprovedChoices(InController, Choices) == ESteamCoreChoiceStatus::Approved)
	{
		if (const TSubclassOf<APawn>* const Character = Characters.Find(Choices.Character))
		{
			return *Character;
		}
	}
	return Super::GetDefaultPawnClassForController_Implementation(InController);
}
```

With several free places for a team, choose among them as you do today. The example takes the first one.

### In the lobby

`MyLobby.h`

```cpp
#pragma once

#include "CoreMinimal.h"
#include "SteamCoreLobbyChoiceTypes.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "MyLobby.generated.h"

class USteamCoreLobbySubsystem;

UCLASS()
class UMyLobby : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	bool ChooseTeam(const FString& Team);
	bool StartVote(float Seconds);
	bool CastVote(int32 Candidate);

private:
	UFUNCTION()
	void HandleRefused(ESteamCoreChoiceReason Reason, const FText& Message);

	UFUNCTION()
	void HandleVoteFinished(const FSteamCoreMapVoteState& Vote);

	UPROPERTY()
	TObjectPtr<USteamCoreLobbySubsystem> Lobby;
};
```

`MyLobby.cpp`

```cpp
#include "MyLobby.h"
#include "SteamCoreLobbySubsystem.h"
#include "Subsystems/SubsystemCollection.h"

void UMyLobby::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	Lobby = Cast<USteamCoreLobbySubsystem>(Collection.InitializeDependency(USteamCoreLobbySubsystem::StaticClass()));
	if (Lobby != nullptr)
	{
		Lobby->OnChoiceRefused.AddUniqueDynamic(this, &UMyLobby::HandleRefused);
		Lobby->OnVoteFinished.AddUniqueDynamic(this, &UMyLobby::HandleVoteFinished);
	}
}

void UMyLobby::Deinitialize()
{
	if (Lobby != nullptr)
	{
		Lobby->OnChoiceRefused.RemoveDynamic(this, &UMyLobby::HandleRefused);
		Lobby->OnVoteFinished.RemoveDynamic(this, &UMyLobby::HandleVoteFinished);
	}
	Super::Deinitialize();
}

bool UMyLobby::ChooseTeam(const FString& Team)
{
	return Lobby != nullptr && Lobby->SetMyChoice(TEXT("Team"), Team);
}

bool UMyLobby::StartVote(float Seconds)
{
	FSteamCoreMapVoteOptions Options;
	Options.Seconds = Seconds;
	return Lobby != nullptr && Lobby->StartMapVote(Options);
}

bool UMyLobby::CastVote(int32 Candidate)
{
	return Lobby != nullptr && Lobby->CastVote(Candidate);
}

void UMyLobby::HandleRefused(ESteamCoreChoiceReason Reason, const FText& Message)
{
	UE_LOG(LogTemp, Log, TEXT("The choice was refused: %s"), *Message.ToString());
}

void UMyLobby::HandleVoteFinished(const FSteamCoreMapVoteState& Vote)
{
	const bool bHasWinner = Vote.State == ESteamCoreVoteState::Decided && Vote.Candidates.IsValidIndex(Vote.Winner);
	UE_LOG(LogTemp, Log, TEXT("The vote is over. Winner: %s"), bHasWinner ? *Vote.Candidates[Vote.Winner].Map.Map.ToString() : TEXT("none"));
}
```

A dedicated server does not create the lobby subsystem, so `Lobby` is empty there.

| Function on `USteamCoreMatchSubsystem` | Does |
|---|---|
| `Get` | Gives the subsystem of the running game, or `nullptr` without a game |
| `GetApprovedChoices`, `SetApprovedChoices` | The same as the nodes |
| `FindApprovedChoices` | For your own `Login`, before the Player Controller exists. Give it the player's ID and the options that Unreal gives you |
| `SetChoiceRules`, `GetChoiceRules` | The rules in the settings, or your own |
| `SetLoginChoice` | A wish for a match without a lobby, see section 9 |
| `BeginMatch`, `EndMatch`, `GetMatchId` | See section 11 |
| `RemovePlayerById` | Forgets the choices of a player who has left |

`SSteamCorePlayerChoices` and `SSteamCoreMapVote` in `Public/Slate` are the views for a Slate menu.

## 9. Choices without a lobby

Direct Join, a dedicated server, a LAN game and local matchmaking have no lobby. The player's wish is then sent with the join:

```text
On Clicked (JoinButton)
  > Set Login Choice             Target: Get SteamCoreMatchSubsystem
                                 Field: Team     Value: Blue
  > Set Login Choice             Field: Class    Value: Scout
  > Join Server                  as before
```

![Blueprint graph: Choices without a lobby, On Clicked (JoinButton)](images/bp-choices-nolobby.png)

- Call it before **Host Game** and before the join. The host's own wish is used in the same way.
- **It is a wish.** The server gives the value if it is free. Otherwise the player gets the default, the smallest team or the first free value.
- The wish stays until you change it or the game closes. An empty **Value** removes it.
- It returns false when the choice or the value is not in **Choice Rules**.
- A player without a wish and without a default has no value. If the choice is required, **Get Approved Choices** answers **Waiting for Choice**.

Use this to test your Game Mode in the editor. Turn on **Enable Local Matchmaking in PIE**, press **Play** with two windows, and choose a different team in each.

**Choices before the first spawn, for everybody, need Start Game in a lobby.** If you open the map yourself while the players are in a lobby, the host has already been spawned, with the host's own wish or a default. The choices from the lobby come right after. Listen to **On Player Choices Approved** and move the player there. A value that your game has set with **Set Approved Choices** is kept.

## 10. A player who leaves and comes back

The server remembers the choices of a player who leaves, for the time in **Choice Return Time**.

| Setting in Match | Default | Key under `[SteamCore3]` |
|---|---|---|
| Choice Return Time | 120 seconds, 0 to 900 | `ChoiceReturnSeconds` |
| Choice Rules | Empty | `ChoiceRules` |

| Back within the time | **Source** | |
|---|---|---|
| The values are free | **Restored** | The same choices as before |
| Somebody has taken the place | **Restored with Changes** | The nearest free values |
| Later, or with the time set to 0 | **New Player** | Chosen as for a new player |

- **The place is not kept.** Another player can take it meanwhile.
- It works with automatic reconnect, with **Rejoin Last Game**, and when the player joins again.
- The server must know that it is the same player. It does on Steam. Over Unreal's IP driver it does only when the server checks the players with Steam, see [Authentication](authentication.md). On a LAN without Steam nothing is restored.
- On IP, if the server checks the player after the entry, the restored choices come after the first spawn. Listen to **On Player Choices Restored** and move the player there.
- Your game must still restore the rest, such as the position and the items. See [Reconnect and Rejoin](reconnect-and-rejoin.md).

When the server changes map, all players keep their choices.

In the lobby, the choices leave with the player. A player who joins the lobby again starts as a new player there.

## 11. One match after another

A match begins by itself when the host opens the map, or when the first player comes to a dedicated server. It goes on through **Server Travel**, with the same choices.

| You want | Call on the server |
|---|---|
| A new match on the same map, or each map as its own match | **Begin Match** on **SteamCore Match** |
| No more answers about choices, for example on the result screen | **End Match** |

- **Begin Match must be called for the next match on the same map after End Match, also on a dedicated server.** Without it, **Get Approved Choices** answers **Too Early**, and the chat stays paused.
- In a match from a lobby, the new match starts with the choices of the lobby. What your game has changed with **Set Approved Choices** is not kept. In other matches, the players' own wishes are used again.
- **Begin Match** gives a new **Match ID** and an empty chat. Players who were removed can come back, unless they were removed from a lobby that is still there.
- With **Return to Lobby** and **Start Game**, SteamCore does this for you.

## 12. Where it works

| | Choices in the lobby | Map vote | **Get Approved Choices** | Choices are restored |
|---|---|---|---|---|
| Steam, a player hosts, **Lobby Before Match** | Yes | Yes | Yes, before the first spawn | Yes |
| Steam, a player hosts, **Direct Join** | No, use **Set Login Choice** | No | Yes | Yes |
| Dedicated server with Steam | No, use **Set Login Choice** | No | Yes | Yes |
| Dedicated server over IP | No, use **Set Login Choice** | No | Yes | Only if the server checks the players with Steam |
| LAN without Steam | No, use **Set Login Choice** | No | Yes | No |
| Local matchmaking in the editor | No, use **Set Login Choice** | No | Yes | Yes |

**The server and all players need the same settings in the category Match, and the same Choice Rules.**

- A game that uses none of these features, or an older version, is refused by a server that does. The player reads *Your game needs to be updated before you can join this server.* The server's log says it once.
- A game with other **Choice Rules** is let in, but its wish is not used. In a lobby it is marked *Needs to update the game*, and its choices are refused.

So send an update of the game and the server at the same time when you change the rules.

## 13. When something does not work

Search the log for `LogSteamCoreMultiplayer` for the lobby, and for `LogSteamCore` for the match.

| The player reads | Why |
|---|---|
| This team is full. | All **Places** are taken |
| Another player has already chosen this. | The choice is **Exclusive** |
| This choice is locked. | The host has locked it, or **Players Can Change** is off |
| You chose something else before the host answered. | Only the last choice counts |
| The host has not approved your choices yet. | Wait a moment. It takes about a second |
| Choose this before you press Ready: … | A required choice has no value |
| Not everything is chosen yet. Waiting for: … | The host reads this. The names are those who must choose |
| … cannot choose what this game needs before the game is updated. | That player has another version of your game, or other **Choice Rules** |
| Your game and the game of the host do not have the same choices. Update the game. | The same |
| The players do not fit in the teams, so no player was moved. | There are more players than places, or too many are locked |
| The players are voting. Wait for the result. | A vote runs |
| This lobby has only one map, so there is nothing to vote about. | Add maps to **Maps** on every menu |
| The map … is not one of the maps this lobby allows. | A map in **Vote Options** is not in **Maps** |

| Problem | Do this |
|---|---|
| The choices are not in the lobby | Turn on **Show Player Choices**, and check **Choice Rules**. If you use your own lobby page, set it on the component in your page |
| **Get Approved Choices** answers **No Rules** | **Choice Rules** is empty or has an error. The log says which |
| It answers **Too Early** for the whole match | **End Match** was called on this map. Call **Begin Match** |
| It answers **Not Server** | You asked in the player's own game. Use **On Player Choices Approved** or **Get Match Players** there |
| Everybody starts at the same place | The **Player Start Tag** must be exactly the **Id** of the team |
| A player who joins the match gets the wrong team | Without a lobby it is a wish, and the team was full. With a lobby, check that the map was opened with **Start Game**, see section 9 |
| A new player has no color, with **Exclusive** on | There are more players than values. Add options, or fewer players |

## 14. Limitations

- One **Team**, one **Character**, one **Color** and 16 custom choices.
- A vote is only about the map. The game mode stays the same.
- There is no vote and no lobby choice on a dedicated server or on a LAN.
- On a split screen, only the first local player sends a wish. The others get the default values.
- The finished widgets have no choice for each map or each mode. Use **Set Choice Rules** for that.
- An AI player has no choices. Give it a team in your own Game Mode, and count it in **Places** yourself.
- The host's game approves the choices. A changed copy of your game on the host's computer can cheat, as in every game that a player hosts.

## 15. Test it in your game

- [ ] In the editor, with **Direct Join** and **Set Login Choice**: two players in different teams start at the right places.
- [ ] Two Steam accounts in a lobby: both choose the last place in a team. One gets it, and the other reads why.
- [ ] A required choice is missing. **Start Game** says who.
- [ ] Change a choice after **Ready**. The player is **Not Ready**.
- [ ] Balance the teams, lock a player, and make another player the host. The choices stay.
- [ ] Vote with a winner, with the same number of votes, and with no votes at all.
- [ ] Start the match. The Game Mode has the right team before the first spawn, for the host too.
- [ ] Leave during the match and come back within **Choice Return Time**.
- [ ] Join a match that has started, with and without a lobby.
- [ ] Play a second match, both through the lobby and with **Begin Match**.
- [ ] If you have dedicated servers: two players, with the server and the game from the same version.
- [ ] A game with other **Choice Rules** joins. It is marked or refused, and nobody else is disturbed.

## 16. Good to know

- The names of the choices are your own texts, so you can translate them as the rest of your game. Only the **Id** is sent.
- **Ready** in the lobby and **Ready** in the [party](parties.md) are two different things. A choice changes only the first one.
- For voice chat in teams, give the same team to **Set Team** in [Voice Chat](voice-chat.md#teams). SteamCore does not do it by itself, because your game can have teams that must not talk.
- For chat in teams, nothing more is needed. See [Match Players and Chat](match-players-and-chat.md).
- If **Choice Rules** is empty, nothing here changes how your game works.
