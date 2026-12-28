---
sidebar_label: Party in C++
sidebar_position: 1.8
format: md
---

# Party, Quick Play and reconnect in C++

This page is one complete class for games that make their own menu and do not use the finished widgets. It creates a party, invites players, starts Quick Play, hosts together, reconnects and rejoins, and it tells your menu what happens.

| Section | What it has |
|---|---|
| [1](#1-the-module) to [4](#4-the-map) | The class, ready to copy |
| [5](#5-use-it-from-your-menu) | How a menu uses it |
| [6](#6-where-errors-come-from) | Where errors come from |
| [7](#7-bind-and-unbind) | When to bind and unbind events |
| [8](#8-what-you-must-add) | What the class leaves out |

Set up the project first, as in section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md). The rules for the game are in [Parties](parties.md), [Quick Play](quick-play.md) and [Reconnect and Rejoin](reconnect-and-rejoin.md). This page is only about the code.

Two subsystems do the work. Both belong to the game instance, so they live through every change of map.

| Class | Does |
|---|---|
| `USteamCoreMultiplayerSubsystem` | Host, find, join, leave, Quick Play, reconnect, rejoin |
| `USteamCorePartySubsystem` | The party, its invitations, and starts for the whole party |

## 1. The module

`MyGame` is the name of your module, and `MYGAME_API` is that name in capitals.

`Source/MyGame/MyGame.Build.cs`

```csharp
using UnrealBuildTool;

public class MyGame : ModuleRules
{
	public MyGame(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		PublicDependencyModuleNames.AddRange(new string[]
		{
			"Core",
			"CoreUObject",
			"Engine",
			"SteamCore3MultiplayerUI",
			"SteamCoreAPI"
		});
	}
}
```

`SteamCoreAPI` is there because party members and friends have a Steam ID. If you also copy servers from the list, add `OnlineSubsystem` and `OnlineSubsystemUtils`, as in section 7 of [SteamCore Multiplayer UI](multiplayer-menu.md).

## 2. The header

The class is a game instance subsystem. Unreal creates it by itself, so you do not have to register it anywhere.

`Source/MyGame/MyMultiplayer.h`

```cpp
#pragma once

#include "CoreMinimal.h"
#include "SteamCoreMultiplayerTypes.h"
#include "SteamCorePartyTypes.h"
#include "SteamCoreQuickPlayTypes.h"
#include "SteamCoreReconnectTypes.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "MyMultiplayer.generated.h"

class USteamCoreMultiplayerSubsystem;
class USteamCorePartySubsystem;
class UWorld;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FMyMultiplayerMessage, const FText&, Message);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FMyMultiplayerInvite, const FString&, InviteId, const FString&, SenderName, bool, bLeavesCurrentParty);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FMyMultiplayerInviteClosed, const FString&, InviteId);

UCLASS(config = Game)
class MYGAME_API UMyMultiplayer : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void PlayNow();

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void CreateMyParty();

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	TArray<FSteamCorePartyPlayer> GetPlayersToInvite();

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void InvitePlayer(const FString& MemberId);

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void AcceptInvite(const FString& InviteId, bool bLeaveCurrentParty);

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void DeclineInvite(const FString& InviteId);

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void SetReady(bool bReady);

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void HostTogether();

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void StopWaiting();

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void LeaveMatch();

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void LeaveMyParty();

	UFUNCTION(BlueprintPure, Category = "My Multiplayer")
	bool CanRejoin() const;

	UFUNCTION(BlueprintCallable, Category = "My Multiplayer")
	void Rejoin();

	UFUNCTION(BlueprintPure, Category = "My Multiplayer")
	FText GetLastMessage() const;

	UPROPERTY(BlueprintAssignable, Category = "My Multiplayer")
	FMyMultiplayerMessage OnMessage;

	UPROPERTY(BlueprintAssignable, Category = "My Multiplayer")
	FMyMultiplayerInvite OnInvite;

	UPROPERTY(BlueprintAssignable, Category = "My Multiplayer")
	FMyMultiplayerInviteClosed OnInviteClosed;

	UPROPERTY(config)
	TSoftObjectPtr<UWorld> MatchMap;

private:
	UFUNCTION()
	void HandleError(ESteamCoreMultiplayerError Error, const FText& Message);

	UFUNCTION()
	void HandleQuickPlayChanged(const FSteamCoreQuickPlayStatus& Status);

	UFUNCTION()
	void HandleQuickPlayFinished(bool bSucceeded, const FSteamCoreQuickPlayStatus& Status);

	UFUNCTION()
	void HandleReconnectChanged(const FSteamCoreReconnectStatus& Status);

	UFUNCTION()
	void HandleReconnectFinished(bool bSucceeded, const FSteamCoreReconnectStatus& Status);

	UFUNCTION()
	void HandleInviteReceived(const FSteamCorePartyInvite& Invite);

	UFUNCTION()
	void HandleInviteChanged(const FSteamCorePartyInvite& Invite);

	UFUNCTION()
	void HandleInviteNeedsConfirmation(const FSteamCorePartyInvite& Invite);

	UFUNCTION()
	void HandlePartyAttemptStarted(const FSteamCorePartyAttempt& Attempt);

	UFUNCTION()
	void HandlePartyAttemptFinished(bool bSucceeded, const FSteamCorePartyAttempt& Attempt);

	void Say(const FText& Message);
	FSteamCoreHostOptions MakeHostOptions() const;
	USteamCoreMultiplayerSubsystem* GetMultiplayer() const;
	USteamCorePartySubsystem* GetParty() const;

	FText LastMessage;
};
```

Each function that you bind to an event must be a `UFUNCTION()`. Without it the code compiles, but the event never comes, and the log says `Unable to bind delegate`.

## 3. The source file

`Source/MyGame/MyMultiplayer.cpp`

```cpp
#include "MyMultiplayer.h"
#include "Engine/GameInstance.h"
#include "Engine/World.h"
#include "SteamCoreMultiplayerSubsystem.h"
#include "SteamCorePartySubsystem.h"
#include "Subsystems/SubsystemCollection.h"

void UMyMultiplayer::Initialize(FSubsystemCollectionBase& Collection)
{
	Collection.InitializeDependency<USteamCoreMultiplayerSubsystem>();
	Collection.InitializeDependency<USteamCorePartySubsystem>();
	Super::Initialize(Collection);
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->OnError.AddDynamic(this, &UMyMultiplayer::HandleError);
		Multiplayer->OnQuickPlayChanged.AddDynamic(this, &UMyMultiplayer::HandleQuickPlayChanged);
		Multiplayer->OnQuickPlayFinished.AddDynamic(this, &UMyMultiplayer::HandleQuickPlayFinished);
		Multiplayer->OnReconnectChanged.AddDynamic(this, &UMyMultiplayer::HandleReconnectChanged);
		Multiplayer->OnReconnectFinished.AddDynamic(this, &UMyMultiplayer::HandleReconnectFinished);
		FSteamCoreReconnectOptions Reconnect;
		Reconnect.bEnabled = true;
		Multiplayer->SetReconnectOptions(Reconnect);
	}
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->OnPartyError.AddDynamic(this, &UMyMultiplayer::HandleError);
		Party->OnPartyInviteReceived.AddDynamic(this, &UMyMultiplayer::HandleInviteReceived);
		Party->OnPartyInviteChanged.AddDynamic(this, &UMyMultiplayer::HandleInviteChanged);
		Party->OnPartyInviteNeedsConfirmation.AddDynamic(this, &UMyMultiplayer::HandleInviteNeedsConfirmation);
		Party->OnPartyAttemptStarted.AddDynamic(this, &UMyMultiplayer::HandlePartyAttemptStarted);
		Party->OnPartyAttemptFinished.AddDynamic(this, &UMyMultiplayer::HandlePartyAttemptFinished);
	}
}

void UMyMultiplayer::Deinitialize()
{
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->OnError.RemoveDynamic(this, &UMyMultiplayer::HandleError);
		Multiplayer->OnQuickPlayChanged.RemoveDynamic(this, &UMyMultiplayer::HandleQuickPlayChanged);
		Multiplayer->OnQuickPlayFinished.RemoveDynamic(this, &UMyMultiplayer::HandleQuickPlayFinished);
		Multiplayer->OnReconnectChanged.RemoveDynamic(this, &UMyMultiplayer::HandleReconnectChanged);
		Multiplayer->OnReconnectFinished.RemoveDynamic(this, &UMyMultiplayer::HandleReconnectFinished);
	}
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->OnPartyError.RemoveDynamic(this, &UMyMultiplayer::HandleError);
		Party->OnPartyInviteReceived.RemoveDynamic(this, &UMyMultiplayer::HandleInviteReceived);
		Party->OnPartyInviteChanged.RemoveDynamic(this, &UMyMultiplayer::HandleInviteChanged);
		Party->OnPartyInviteNeedsConfirmation.RemoveDynamic(this, &UMyMultiplayer::HandleInviteNeedsConfirmation);
		Party->OnPartyAttemptStarted.RemoveDynamic(this, &UMyMultiplayer::HandlePartyAttemptStarted);
		Party->OnPartyAttemptFinished.RemoveDynamic(this, &UMyMultiplayer::HandlePartyAttemptFinished);
	}
	Super::Deinitialize();
}

void UMyMultiplayer::PlayNow()
{
	FSteamCoreQuickPlayOptions Options;
	Options.bHostIfNoGamesFound = true;
	Options.HostOptions = MakeHostOptions();
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->QuickPlay(Options);
	}
}

void UMyMultiplayer::CreateMyParty()
{
	FSteamCorePartyOptions Options;
	Options.MaxMembers = 4;
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->CreateParty(Options);
	}
}

TArray<FSteamCorePartyPlayer> UMyMultiplayer::GetPlayersToInvite()
{
	USteamCorePartySubsystem* const Party = GetParty();
	if (Party == nullptr)
	{
		return TArray<FSteamCorePartyPlayer>();
	}
	Party->RefreshInvitablePlayers();
	return Party->GetInvitablePlayers();
}

void UMyMultiplayer::InvitePlayer(const FString& MemberId)
{
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->InviteToParty(MemberId);
	}
}

void UMyMultiplayer::AcceptInvite(const FString& InviteId, bool bLeaveCurrentParty)
{
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->AcceptPartyInvite(InviteId, bLeaveCurrentParty);
	}
}

void UMyMultiplayer::DeclineInvite(const FString& InviteId)
{
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->DeclinePartyInvite(InviteId);
	}
}

void UMyMultiplayer::SetReady(bool bReady)
{
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->SetPartyReady(bReady);
	}
}

void UMyMultiplayer::HostTogether()
{
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->HostAsParty(MakeHostOptions());
	}
}

void UMyMultiplayer::StopWaiting()
{
	USteamCorePartySubsystem* const Party = GetParty();
	if (Party != nullptr && Party->CancelPartyStart())
	{
		return;
	}
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->Cancel();
	}
}

void UMyMultiplayer::LeaveMatch()
{
	FText Reason;
	USteamCorePartySubsystem* const Party = GetParty();
	if (Party != nullptr && Party->CanReturnToParty(Reason))
	{
		Party->ReturnToParty();
		return;
	}
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->LeaveGame();
	}
}

void UMyMultiplayer::LeaveMyParty()
{
	if (USteamCorePartySubsystem* const Party = GetParty())
	{
		Party->LeaveParty();
	}
}

bool UMyMultiplayer::CanRejoin() const
{
	FText Reason;
	const USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer();
	return Multiplayer != nullptr && Multiplayer->CanRejoinLastGame(Reason);
}

void UMyMultiplayer::Rejoin()
{
	if (USteamCoreMultiplayerSubsystem* const Multiplayer = GetMultiplayer())
	{
		Multiplayer->RejoinLastGame();
	}
}

FText UMyMultiplayer::GetLastMessage() const
{
	return LastMessage;
}

void UMyMultiplayer::HandleError(ESteamCoreMultiplayerError Error, const FText& Message)
{
	Say(Message);
}

void UMyMultiplayer::HandleQuickPlayChanged(const FSteamCoreQuickPlayStatus& Status)
{
	switch (Status.Phase)
	{
	case ESteamCoreQuickPlayPhase::Searching:
		Say(NSLOCTEXT("MyMultiplayer", "Searching", "Looking for a game..."));
		break;
	case ESteamCoreQuickPlayPhase::Joining:
		Say(FText::Format(NSLOCTEXT("MyMultiplayer", "Joining", "Joining {0}..."), FText::FromString(Status.ServerName)));
		break;
	case ESteamCoreQuickPlayPhase::WaitingForParty:
		Say(NSLOCTEXT("MyMultiplayer", "WaitingForParty", "Waiting for your party..."));
		break;
	case ESteamCoreQuickPlayPhase::Hosting:
		Say(NSLOCTEXT("MyMultiplayer", "Hosting", "No game was found. Starting a new one..."));
		break;
	default:
		break;
	}
}

void UMyMultiplayer::HandleQuickPlayFinished(bool bSucceeded, const FSteamCoreQuickPlayStatus& Status)
{
	Say(Status.Message);
}

void UMyMultiplayer::HandleReconnectChanged(const FSteamCoreReconnectStatus& Status)
{
	if (Status.Phase == ESteamCoreReconnectPhase::Waiting)
	{
		Say(FText::Format(NSLOCTEXT("MyMultiplayer", "Countdown", "Connection lost. Next attempt in {0} seconds."), FText::AsNumber(Status.SecondsToNextAttempt)));
	}
	else if (Status.Phase == ESteamCoreReconnectPhase::Joining)
	{
		Say(NSLOCTEXT("MyMultiplayer", "ComingBack", "Going back to the game..."));
	}
}

void UMyMultiplayer::HandleReconnectFinished(bool bSucceeded, const FSteamCoreReconnectStatus& Status)
{
	Say(Status.Message);
}

void UMyMultiplayer::HandleInviteReceived(const FSteamCorePartyInvite& Invite)
{
	OnInvite.Broadcast(Invite.InviteId, Invite.SenderName, false);
}

void UMyMultiplayer::HandleInviteChanged(const FSteamCorePartyInvite& Invite)
{
	if (!Invite.IsOpen())
	{
		OnInviteClosed.Broadcast(Invite.InviteId);
	}
}

void UMyMultiplayer::HandleInviteNeedsConfirmation(const FSteamCorePartyInvite& Invite)
{
	OnInvite.Broadcast(Invite.InviteId, Invite.SenderName, true);
}

void UMyMultiplayer::HandlePartyAttemptStarted(const FSteamCorePartyAttempt& Attempt)
{
	Say(NSLOCTEXT("MyMultiplayer", "PartyStarts", "Your party is starting a game..."));
}

void UMyMultiplayer::HandlePartyAttemptFinished(bool bSucceeded, const FSteamCorePartyAttempt& Attempt)
{
	const USteamCorePartySubsystem* const Party = GetParty();
	const bool bOwnQuickPlay = Attempt.Kind == ESteamCorePartyAttemptKind::QuickPlay && Party != nullptr && Party->IsPartyLeader();
	if (!bOwnQuickPlay)
	{
		Say(Attempt.Message);
	}
}

void UMyMultiplayer::Say(const FText& Message)
{
	LastMessage = Message;
	OnMessage.Broadcast(Message);
}

FSteamCoreHostOptions UMyMultiplayer::MakeHostOptions() const
{
	FSteamCoreHostOptions Options;
	Options.Map = MatchMap;
	Options.MaxPlayers = 8;
	return Options;
}

USteamCoreMultiplayerSubsystem* UMyMultiplayer::GetMultiplayer() const
{
	const UGameInstance* const GameInstance = GetGameInstance();
	return GameInstance != nullptr ? GameInstance->GetSubsystem<USteamCoreMultiplayerSubsystem>() : nullptr;
}

USteamCorePartySubsystem* UMyMultiplayer::GetParty() const
{
	const UGameInstance* const GameInstance = GetGameInstance();
	return GameInstance != nullptr ? GameInstance->GetSubsystem<USteamCorePartySubsystem>() : nullptr;
}
```

- `InitializeDependency` makes Unreal create SteamCore's subsystems before yours. Without it, `GetMultiplayer()` can be null in `Initialize`.
- A dedicated server has neither of them, so every function checks the pointer. On a server the class then does nothing.
- An empty **Server Name** gives the match a name made from the player's name.
- `GetInvitablePlayers`, `GetPartyMembers` and `GetPartyInvites` return a reference that can change at the next call. Copy the list before you loop over it and call something on the party. `GetPlayersToInvite` above returns a copy.
- `GetInvitablePlayers` gives the list from the last time it was read, and the first call can be empty. `RefreshInvitablePlayers` reads it at once, so the class calls that first.

## 4. The map

Choose the map to play on in `Config/DefaultGame.ini`. Use your own map:

```ini
[/Script/MyGame.MyMultiplayer]
MatchMap=/Game/Maps/Arena.Arena
```

The map must be in the packaged game, see section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md).

## 5. Use it from your menu

In a Widget Blueprint, your class is a node with the name of the class. From C++:

```cpp
UMyMultiplayer* const Multiplayer = GetGameInstance()->GetSubsystem<UMyMultiplayer>();
```

| In your menu | Call or bind |
|---|---|
| When the widget is created | Bind `OnMessage`, `OnInvite` and `OnInviteClosed`, and show `GetLastMessage()` |
| **Play** | `PlayNow()` |
| **Create party** | `CreateMyParty()` |
| The list of friends | `GetPlayersToInvite()`, and `InvitePlayer` with the player's `MemberId` |
| An invitation | `OnInvite`. Show the name with two buttons, for `AcceptInvite` and `DeclineInvite`. Keep the `InviteId` |
| The invitation is over | `OnInviteClosed` with the same `InviteId`. Hide the two buttons. It comes when the player has joined the party or said no, and when the invitation has expired or was withdrawn |
| **Ready** | `SetReady(true)` |
| **Host together** | `HostTogether()`. Only the leader can |
| **Cancel** | `StopWaiting()`. It stops Quick Play, a start with the party, and a reconnect |
| **Leave match** | `LeaveMatch()`. When the leader does it, the whole party comes back to the menu. A member leaves alone |
| **Rejoin** | Show the button only when `CanRejoin()` is true |

**Ask before a player leaves a party.** `OnInvite` comes a second time, with `bLeavesCurrentParty` on, when the player accepts an invitation but is in a party with other players, or has invited somebody to it. Ask the player, and call `AcceptInvite` again with `true` only after a yes.

**A player can also accept in Steam's own window.** `OnInvite` comes then too, and SteamCore accepts by itself right after. Hide the buttons when `OnInviteClosed` comes. If the player must leave a party first, `OnInvite` comes again with `bLeavesCurrentParty` on.

Test it in the editor with **Number of Players** 2, **Net Mode** **Play Standalone** and **Run Under One Process** on. The other window is in the list of players to invite.

## 6. Where errors come from

Do not look only at the return value. The reason comes in an event, and it is not the same event for all functions:

| Function | When it returns false | When it fails later |
|---|---|---|
| `HostGame`, `FindGames`, `JoinServer` and similar | `OnError` | `OnError` |
| `QuickPlay` | `OnQuickPlayFinished` | `OnQuickPlayFinished` |
| `RejoinLastGame` | `OnReconnectFinished` | `OnReconnectFinished` |
| Automatic reconnect | | `OnError` with `ConnectionLost` first, then `OnReconnectFinished` |
| `HostAsParty`, `JoinAsParty` | `OnPartyError` | `OnPartyAttemptFinished` |
| Other functions of the party | `OnPartyError`, except in the two cases below | `OnPartyError` |

- The event comes before the function returns, so bind first and call afterwards.
- `AcceptPartyInvite` returns false without an error when the player must be asked first. `OnPartyInviteNeedsConfirmation` comes instead. `CancelPartyStart` returns false without an event when no start is going on.
- `Message` is a text for the player. `Error` is for your code. For the log there is also `GetLastErrorDetails()` on `USteamCoreMultiplayerSubsystem`.
- If the same thing is already going on, `QuickPlay` and `RejoinLastGame` return false without an event. `HostGame`, `FindGames` and `JoinServer` do the same while another action is going on. The log says that the call was ignored.
- A cancel is not an error. `bSucceeded` is false, `Error` is `None`, and `Message` is empty. The class then clears the message.
- In Quick Play with a party, the leader gets both `OnQuickPlayFinished` and `OnPartyAttemptFinished`. The class shows only the first. The members get only the second.

## 7. Bind and unbind

- **Bind where the object lives long enough.** A widget disappears when the map changes. A game instance subsystem does not. That is why this class listens, and the menu only shows its texts.
- Use `AddDynamic` once, in `Initialize`. In a widget, use `AddUniqueDynamic` in `NativeConstruct`, because a widget can be constructed more than once.
- Use `RemoveDynamic` in `Deinitialize`, or `NativeDestruct` in a widget.
- You can call the subsystem from inside an event, for example `QuickPlay` from `OnQuickPlayFinished`. Do not start again without a limit: a game without a network would then try for ever.
- Everything runs on the game thread. Call nothing here from another thread.
- **Bind `OnPartyInviteReceived` early**, as here. Otherwise an invitation to a party can first be shown as an invitation to a game, until Steam has answered what it is.

## 8. What you must add

| Missing here | Where to read |
|---|---|
| The question for a password. Quick Play never needs it, but a rejoin can, and so can members who join a protected match with their party | [Match Passwords](match-passwords.md) |
| A list of games, and joining one of them with the party. Copy a server from `GetServers()` and give it to `JoinAsParty` | [SteamCore Multiplayer UI](multiplayer-menu.md), section 7 |
| An invitation that came while no menu was open. Read it with `GetNewestPartyInvite` when the menu opens | [Parties](parties.md) |
| A list of players that changes by itself while it is on the screen: `OnInvitablePlayersChanged` | [Parties](parties.md) |
| The members, who is ready, and a new leader: `GetPartyMembers`, `OnPartyChanged`, `PromotePartyLeader`, `RemovePartyMember` | [Parties](parties.md) |
| Everything that the player had in the match before the connection broke | [Reconnect and Rejoin](reconnect-and-rejoin.md) |
