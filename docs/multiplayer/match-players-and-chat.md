---
sidebar_label: Match players and chat
sidebar_position: 2.6
format: md
---

# Match Players and Chat

Show who is in the match, with ping, team and voice, and let the players write to each other. A player can mute another player, open the Steam profile, or remove a player when your game allows it. Everything works in your own HUD, with or without the finished menu and with or without a lobby.

| You want | Use | C++ needed |
|---|---|---|
| A finished player list | **SteamCore Match Player List** in the UMG Palette | No |
| A finished chat | **SteamCore Match Chat** in the UMG Palette | No |
| Our list with your own rows | **Player Entry Widget Class** on the list | No |
| A list or a chat that is completely yours | The **SteamCore Match** subsystem, see section 5 | No |
| Decide who may remove players, and who hears whom | **Set Kick Rule** and **Set Chat Rule**, on the server | No |
| The same from C++ | `USteamCoreMatchSubsystem`, see section 7 | Yes |

This is the chat of the match. The chat in the lobby is described in [SteamCore Multiplayer Lobby](lobbies.md). With **Match Chat** on, the two have one common history, see section 6.

This version is built for Unreal Engine 5.9. It has automatic tests with several players in local matchmaking and with a stand-in for Steam. It has also been tried in a packaged Development game on one computer, with a dedicated server and with **Direct Join**. **It has not been tested with real Steam accounts yet.**

## 1. Turn it on

Open **Project Settings > Plugins > SteamCore 3 > Match**.

| Setting | Default | Key under `[SteamCore3]` in `DefaultEngine.ini` | What it does |
|---|---|---|---|
| Match Player List | Off | `bMatchPlayerList` | Every player gets the list of the others |
| Match Chat | Off | `bMatchChat` | The players can write to each other in the match |
| Require Text Filter | Off | `bRequireTextFilter` | Needs **Match Chat**. Hides messages when Steam's text filter is not available, see section 4. Without **Match Chat**, the chat in the lobby is never filtered |

The settings are read when the game starts.

**The server and all players need the same settings.** A player whose game uses none of the features in **Match** is refused by a server that uses one of them, and reads *Your game needs to be updated before you can join this server.* So turn them on in the same update for the game and the server.

You do not add anything to your Game Mode, Game State or Player State.

## 2. Way 1: the finished widgets

1. Turn on **Match Player List** and **Match Chat**.
2. Create a Widget Blueprint for your HUD, for example `WBP_MatchHud`. Drag **SteamCore Match Player List** and **SteamCore Match Chat** into it from the Palette, category **SteamCore 3**. Turn on **Is Variable** for both.
3. Show the HUD in your Player Controller:

```text
Event BeginPlay (your Player Controller)
  > Branch                       Condition: Is Local Player Controller
      True
        > Create Widget          Class: WBP_MatchHud    Owning Player: Self
        > Add to Viewport
```

![Blueprint graph: Way 1: the finished widgets, Event BeginPlay (your Player Controller)](images/bp-match-hud.png)

4. Open the chat with a key of your game, and show the list while another key is held:

```text
Enter (Pressed)
  > Open Chat                    Target: SteamCore Match Chat in your HUD

Tab (Pressed)
  > Set Visibility               Target: SteamCore Match Player List    Visible
Tab (Released)
  > Set Visibility               Target: SteamCore Match Player List    Collapsed
```

![Blueprint graph: Way 1: the finished widgets, Enter (Pressed)](images/bp-match-keys.png)

5. Turn on **Enable Local Matchmaking in PIE**, set **Number of Players** to 2 and **Net Mode** to **Play Standalone**, and press **Play**. Host in one window and join in the other. The list and the chat work here, without Steam.

### The player list

| Property | Default | What it does |
|---|---|---|
| Show Ping | On | The ping of each player |
| Show Team and Choices | On | The team and the other [choices](player-choices-and-map-vote.md) |
| Show Voice | On | Who talks, and **Mute Voice**. It is shown only when [voice chat](voice-chat.md) is used |
| Show Actions | On | The buttons for the selected player |
| Player Entry Widget Class | Empty | Your own rows, see section 3 |

The host is first, and then the players in the order they came. Players who have lost the connection are last, with *Disconnected*, for as long as **Choice Return Time** says. **Match Player List** must be on for that. It is 120 seconds from the start.

Select a player to see the buttons **Mute Text**, **Mute Voice**, **Steam Profile** and **Remove Player**. The picture, the voice and the profile need a Steam ID, so they are not there on a LAN without Steam.

To use the buttons, the player needs the mouse cursor or the focus. If your list is shown in the middle of the game, set the input mode as you do for your other menus, and call **Focus First Control** for a gamepad.

### The chat

| Property | Default | What it does |
|---|---|---|
| Chat Width | 460 | The width, at least 200 |
| Messages Height | 180 | The height of the list of messages, at least 60 |
| Show Messages When Closed | On | The messages stay on the screen while the player plays. Off shows only the number of new ones |
| Close After Sending | On | The chat closes when a message has been sent |

| Key | In an open chat |
|---|---|
| Enter | Sends the message. With an empty text it closes the chat |
| Escape, or **B** on a gamepad | Closes the chat |
| Page Up, Page Down, Up, Down | Scroll |

- **Open Chat takes the keyboard and the mouse, and gives them back when the chat closes.** You do not change the input mode yourself. The key that closes the chat is not sent on to your game, so Enter does not open it again.
- **Open Chat** returns false when the chat is not on the screen, when the chat has no game, and for every local player except the first.
- The chat closes by itself when it loses the focus, when it is hidden, and when there is no chat any more.
- **On Chat Opened** and **On Chat Closed** tell your HUD. **Is Chat Open**, **Close Chat**, **Set Channel** and **Get Channel** are there too.
- When a team choice is used, a button changes between **Everyone** and **Team**. See section 4.
- A message that was refused comes back to the text field, with the reason, if the player has not started a new one.

## 3. Way 2: your own look in UMG

### Your own row in the player list

1. Create a Widget Blueprint with **SteamCoreMatchPlayerEntryWidget** as the parent class.
2. Fill it in the events:

```text
On Player Changed (New Player)
  > Set Text (Name)              New Player: Name
  > Set Text (Ping)              Get Ping Text
  > Set Text (Team)              Team Name
  > Set Text (Choices)           Choice Names
  > Set Visibility (KickButton)  New Player: Can Kick > Visible, else Collapsed

On Avatar Changed (New Avatar)
  > Is Valid (New Avatar)
      Is Valid                   > Set Brush from Texture (Picture)    New Avatar
      Is Not Valid               > show your own placeholder

On Voice Changed (Is Talking, Is Muted)
  > show your icon

On Selected Changed (Is Selected)
  > Set Brush Color              your highlight color when Is Selected

On Clicked (KickButton)
  > Remove Player
```

![Blueprint graph: Your own row in the player list, On Player Changed (New Player), part 1 of 3](images/bp-match-row-1.png)

![Blueprint graph: Your own row in the player list, On Player Changed (New Player), part 2 of 3](images/bp-match-row-2.png)

![Blueprint graph: Your own row in the player list, On Player Changed (New Player), part 3 of 3](images/bp-match-row-3.png)

3. Choose your class in **Player Entry Widget Class**.

- **Remove Player** in a row asks *Remove … from the match?* in the list first. Nothing happens until the player says yes.
- **Select Player**, **Set Text Muted**, **Set Voice Muted** and **Open Profile** do the same as our buttons.
- Rows are used again. Set everything in the events, and clean up in **On Released**.
- Show the name in an ordinary **Text** widget, never in a **Rich Text Block**. A player can write anything in a Steam name.
- You can also put **SteamCore Match Player Entry** inside your row. It follows the player of the row. Outside a list, call **Set Player**.

### Change the look

**Style** on both widgets has the colors and fonts, the same as in the [multiplayer menu](multiplayer-menu.md#4-change-the-look).

## 4. The rules of the chat

A player writes, the player's game sends it to the server, and the server sends it on. The message is shown when the server has accepted it, also for the sender.

| Rule | |
|---|---|
| Length | 1000 bytes in UTF-8. That is 1000 English letters, or about 330 Chinese characters |
| Speed | 5 messages in 5 seconds for each player |
| Waiting | A player can have 5 messages that wait for an answer |
| Answer | Within 10 seconds, otherwise **Timed Out** |
| History | The last 100 rows, also those that say that somebody joined or left. It is not saved on the disk |

### Channels

| Channel | Who gets it |
|---|---|
| **Match** | Everyone in the match |
| **Team** | The players with the same team. It needs a choice of the kind **Team**, and the sender needs a team |
| **Lobby** | Only in the history. The lobby sends these itself |

SteamCore uses the team that the server has approved, see [Player Choices and Map Vote](player-choices-and-map-vote.md). A player who changes team also changes channel.

### Your own rule for the chat

By default everybody hears everybody. **Set Chat Rule** lets the server decide. In this example, spectators can write only to each other:

```text
Event BeginPlay (your Game Mode)
  > Set Chat Rule                Target: Get SteamCoreMatchSubsystem
                                 Rule: Create Event > Can Hear

Can Hear (Sender, Receiver, Channel) returns Boolean      a function in the same Game Mode
  > Branch                       Condition: Is Only A Spectator, from the Player State of Sender
      True                       return Is Only A Spectator, from the Player State of Receiver
      False                      return True
```

![Blueprint graph: Your own rule for the chat, Event BeginPlay (your Game Mode), part 1 of 2](images/bp-match-chatrule-1.png)

![Blueprint graph: Your own rule for the chat, Event BeginPlay (your Game Mode), part 2 of 2](images/bp-match-chatrule-2.png)

- The rule is asked first with the sender as **Receiver** too. False there means that the player may not write at all, and the player reads *You are not allowed to write here.*
- Then it is asked once for each receiver. False means that this player does not get the message. The sender is not told.
- It must answer at once, and it is asked often. Do not search or load anything in it.
- **Set it in every Game Mode.** The rule belongs to the Game Mode, and a new map has a new one.
- **Clear Chat Rule** takes it away.
- **The rule and the speed limit are for the match chat only.** **Send Chat Message** on **SteamCore Lobby** goes through the Steam lobby and does not ask the server, and the players in the match see it with the mark *Lobby*. If you have a rule, do not offer it to players who are in a match.

### Mute, block and filter

| | What happens |
|---|---|
| **Mute Text**, or **Set Text Mute** | The player's messages are not shown and not saved in the history. The other player is not told. **It lasts as long as the game runs for a player with a Steam ID, otherwise until the next map** |
| A player who is blocked in Steam | The same, by itself. **Blocked** is on in the list |
| Bad words | Steam's own text filter, with the settings of the player who reads |
| **Mute Voice** | Only the voice, see [Voice Chat](voice-chat.md) |

The text filter needs Steam. On a LAN without Steam and in local matchmaking it is not there. The message is then shown and the chat says *Text filter missing*. With **Require Text Filter** on, the message is hidden instead, also the player's own: *This message is hidden because the Steam text filter is not available.* Do not turn it on if your players should chat on a LAN.

The filter does not make the chat safe by itself. Give your players **Mute Text**, and a way to report a player if your game needs it.

## 5. A view that is completely yours

The **Target** is **Get SteamCoreMatchSubsystem**.

```text
Event Construct
  > Bind Event to On Match Players Changed    Event: Show Players
  > Bind Event to On Chat History Changed     Event: Show Chat
  > Bind Event to On Chat State Changed       Event: Show State
  > Bind Event to On Chat Answered            Event: Show Answer
  > Bind Event to On Kick Answered            Event: Show Kick Answer
  > Show Players, Show Chat

Show Players
  > Get Match Players            run it once, then a loop makes one row for each
      Name, Ping: Get Match Ping Text, Team, Is Host, Is Local Player, Presence
      keep Key in the row

Show Chat
  > Get Chat History             run it once, then a loop makes one line for each
      Kind = Message             Sender Name and Text
      Kind = Joined, Left        your own text with Sender Name
  > Mark Chat Read               when the chat is on the screen

On Clicked (SendButton)
  > Send Match Chat              Text: the player's text    Channel: Match
      Return Value               save it as LastMessage

Show Answer (Request, Result)
  > Branch                       Condition: Request is LastMessage, and Result is not Sent
      True                       show why, and give the text back

On Clicked (KickButton)
  > Request Kick                 Player Key: Key of the row
```

![Blueprint graph: A view that is completely yours, Event Construct, part 1 of 4](images/bp-match-view-1.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 2 of 4](images/bp-match-view-2.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 3 of 4](images/bp-match-view-3.png)

![Blueprint graph: A view that is completely yours, Event Construct, part 4 of 4](images/bp-match-view-4.png)

| Node | |
|---|---|
| **Get Match Players**, **Find Match Player** | The list, or one player by **Key** |
| **Is Loading Match Players** | True until the first list has come from the server |
| **Get Match Ping Text** | A finished text, for example *38 ms*, *< 4 ms* or *Unknown* |
| **Send Match Chat** | Sends a text. **You always get a number, and the answer comes in On Chat Answered** |
| **Get Chat State** | **Off**, **Lobby**, **Paused** or **Match** |
| **Has Team Chat** | If the player can use the channel **Team** now |
| **Get Chat History**, **Get Unread Messages**, **Mark Chat Read** | The history, and the number of new messages, 99 at most |
| **Set Text Mute** | Mutes the text of a player. False for the player itself |
| **Open Player Profile** | Opens the Steam overlay. **Reason** says why not |
| **Request Kick** | Asks the server to remove a player. The answer comes in **On Kick Answered** |

### A player in the list

| Value | Means |
|---|---|
| Key | The player in this match. Use it in the nodes. It is not a Steam ID |
| Steam ID | Not valid for a player without Steam |
| Player State | Can be empty, for a player who has left. Check it with **Is Valid** |
| Presence | **Joining**, **Playing**, **Spectating** or **Disconnected** |
| Ping Milliseconds, Ping Known | The host has no ping. **Do not show 0 when the ping is not known** |
| Team, Choices | The approved [choices](player-choices-and-map-vote.md), as **Id** |
| Text Muted, Blocked | See section 4 |
| Can Kick | This player may ask to remove that player. Your rule can still say no |

### A row in the history

| Value | Means |
|---|---|
| Row | Grows by one for each row |
| Kind | **Message**, **Joined**, **Left**, **Paused**, **Resumed**, or **Not Delivered** when the server had to leave out messages |
| Channel | **Match**, **Team** or **Lobby** |
| Player Key, Steam ID, Sender Name, Is Local Player | Who wrote it |
| Text | Already filtered. Empty when **Hidden** is on |
| Time | In UTC. Use **As Time (from UTC)** |
| Filter Missing, Hidden | See section 4 |

Show the text in an ordinary **Text** widget, never in a **Rich Text Block**, and never use it as a command. Another player wrote it.

### The order of the events

One update can give several events. In a player's game they come in this order: **On Chat State Changed**, **On Chat Message** for each new row, **On Chat History Changed**, **On Kick Answered** and **On Chat Answered**, **On Player Choices Approved**, **On Player Choices Restored**, and last **On Match Players Changed**. An answer never comes in the same frame as the call.

**On Match Players Changed** comes at most five times a second, and once a second when only the ping has changed.

### What the answer can be

| **On Chat Answered** | Means |
|---|---|
| Sent | The server has sent it on |
| Not in Match | There is no match, or the connection is changing map |
| Empty, Too Long | See section 4 |
| Too Fast, Too Many Waiting | Wait a moment |
| Not Allowed | Your chat rule said no |
| No Team | The player has no team |
| Timed Out, Interrupted | No answer came. The others may have got the message |

| **On Kick Answered** | Means |
|---|---|
| Removed | The player is gone |
| Not in Match | You are not in a match |
| Not Allowed | Your kick rule said no, or there is none |
| Player Gone, Player Is Host, Player Is Self | That player cannot be removed |
| Too Fast | 2 requests in 10 seconds |
| Failed, Timed Out, Interrupted | It did not work, or no answer came |

## 6. Remove a player

**The host can always remove the other players. Nobody else can, until your game says who.** That is also so on a dedicated server, which has no host.

```text
Event BeginPlay (your Game Mode)
  > Set Kick Rule                Target: Get SteamCoreMatchSubsystem
                                 Rule: Create Event > Can Remove

Can Remove (Asker, Target) returns Boolean      a function in the same Game Mode
  > return                       is Asker one of my moderators?
```

![Blueprint graph: Remove a player, Event BeginPlay (your Game Mode), part 1 of 3](images/bp-match-kickrule-1.png)

![Blueprint graph: Remove a player, Event BeginPlay (your Game Mode), part 2 of 3](images/bp-match-kickrule-2.png)

![Blueprint graph: Remove a player, Event BeginPlay (your Game Mode), part 3 of 3](images/bp-match-kick.png)

- The rule runs on the server, so a changed game cannot get around it. It is not asked for the host.
- When a rule is set, **Remove Player** is shown to everybody, because only the server knows the answer. A player who may not reads *You are not allowed to remove players from this match.* To hide the button, use your own row and your own condition.
- The host itself cannot be removed.
- **Set it in every Game Mode**, as the chat rule. **Clear Kick Rule** takes it away.

**A player who is removed cannot come back to the same match.** The player is not reconnected, and a new try to join is refused. In a match from a lobby, the player is also removed from the lobby.

| The player can come back when | |
|---|---|
| A player hosts | The host leaves the match and the lobby, or invites the player again |
| Dedicated server, or a match without a lobby | **Begin Match** is called for the next match |

To keep a player out for longer, use a ban. See [Decide who may join](../developer-tools/blueprint-nodes-and-helpers.md#8-decide-who-may-join). The server's own code removes a player with **Kick Player** there, or in C++ with `RemovePlayer`.

### The lobby and the match share one history

With **Match Chat** on:

- The messages of the lobby are still there when the match starts, and the messages of the match are still there back in the lobby. When the next match starts from the same lobby, the messages of the last match are removed and the messages of the lobby stay. Another lobby, a match without a lobby, or another Steam account starts with an empty history.
- In the lobby, **Get Chat State** says **Lobby**. **Send Match Chat** does not work there. Use **Send Chat Message** on **SteamCore Lobby**. **SteamCore Match Chat** does this by itself, so one chat widget is enough.
- The finished lobby shows the filtered text, and hides players who are blocked or muted. When Steam's text filter is not available, it says *Text filter missing*.
- During a match the finished lobby still shows the messages, but the player writes in the match chat.
- **On Message and Get Messages on SteamCore Lobby are not changed. They have the text as it was written, without a filter and without mute.** If you show the lobby chat in your own widget, use **Get Chat History** instead.

## 7. Way 3: C++ without our widgets

Add `SteamCoreAPI` to your `Build.cs`. `SteamCore3MultiplayerUI` is not needed.

`MatchChatComponent.h`, for your Player Controller:

```cpp
#pragma once

#include "Components/ActorComponent.h"
#include "CoreMinimal.h"
#include "Match/SteamCoreMatchTypes.h"
#include "MatchChatComponent.generated.h"

class USteamCoreMatchSubsystem;

UCLASS(meta = (BlueprintSpawnableComponent))
class UMatchChatComponent : public UActorComponent
{
	GENERATED_BODY()

public:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;

	void Say(const FString& Text);
	void PrintPlayers() const;

private:
	UFUNCTION()
	void HandleMessage(const FSteamCoreChatMessage& Message);

	UFUNCTION()
	void HandleAnswer(int32 Request, ESteamCoreChatSendResult Result);

	USteamCoreMatchSubsystem* GetMatch() const;

	int32 LastRequest = 0;
};
```

`MatchChatComponent.cpp`:

```cpp
#include "MatchChatComponent.h"
#include "GameFramework/PlayerController.h"
#include "Match/SteamCoreMatchSubsystem.h"

USteamCoreMatchSubsystem* UMatchChatComponent::GetMatch() const
{
	const APlayerController* const Player = Cast<APlayerController>(GetOwner());
	return Player != nullptr && Player->IsLocalController() ? USteamCoreMatchSubsystem::Get(this) : nullptr;
}

void UMatchChatComponent::BeginPlay()
{
	Super::BeginPlay();
	if (USteamCoreMatchSubsystem* const Match = GetMatch())
	{
		Match->OnChatMessage.AddUniqueDynamic(this, &UMatchChatComponent::HandleMessage);
		Match->OnChatAnswered.AddUniqueDynamic(this, &UMatchChatComponent::HandleAnswer);
	}
}

void UMatchChatComponent::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
	if (USteamCoreMatchSubsystem* const Match = USteamCoreMatchSubsystem::Get(this))
	{
		Match->OnChatMessage.RemoveDynamic(this, &UMatchChatComponent::HandleMessage);
		Match->OnChatAnswered.RemoveDynamic(this, &UMatchChatComponent::HandleAnswer);
	}
	Super::EndPlay(EndPlayReason);
}

void UMatchChatComponent::Say(const FString& Text)
{
	if (USteamCoreMatchSubsystem* const Match = GetMatch())
	{
		LastRequest = Match->SendMatchChat(Text);
	}
}

void UMatchChatComponent::PrintPlayers() const
{
	if (const USteamCoreMatchSubsystem* const Match = GetMatch())
	{
		for (const FSteamCoreMatchPlayer& Player : Match->GetMatchPlayers())
		{
			const FString Ping = USteamCoreMatchSubsystem::GetPingText(Player).ToString();
			UE_LOG(LogTemp, Log, TEXT("%s, team %s, ping %s"), *Player.Name, *Player.Team, *Ping);
		}
	}
}

void UMatchChatComponent::HandleMessage(const FSteamCoreChatMessage& Message)
{
	if (Message.Kind == ESteamCoreChatRowKind::Message && !Message.bHidden)
	{
		UE_LOG(LogTemp, Log, TEXT("%s: %s"), *Message.SenderName, *Message.Text);
	}
}

void UMatchChatComponent::HandleAnswer(int32 Request, ESteamCoreChatSendResult Result)
{
	if (Request == LastRequest && Result != ESteamCoreChatSendResult::Sent)
	{
		UE_LOG(LogTemp, Log, TEXT("The message was not sent: %s"), *StaticEnum<ESteamCoreChatSendResult>()->GetNameStringByValue(static_cast<int64>(Result)));
	}
}
```

The rules, in the Game Mode on the server. Include `Match/SteamCoreMatchTypes.h` in the header and `Match/SteamCoreMatchSubsystem.h` in the `.cpp` file:

```cpp
UFUNCTION()
bool CanRemove(APlayerController* Asker, APlayerController* Target);

UFUNCTION()
bool CanHear(APlayerController* Sender, APlayerController* Receiver, ESteamCoreChatChannel Channel);
```

```cpp
void AMyGameMode::BeginPlay()
{
	Super::BeginPlay();
	if (USteamCoreMatchSubsystem* const Match = USteamCoreMatchSubsystem::Get(this))
	{
		FSteamCoreKickRuleDelegate KickRule;
		KickRule.BindDynamic(this, &AMyGameMode::CanRemove);
		Match->SetKickRule(KickRule);

		FSteamCoreChatRuleDelegate ChatRule;
		ChatRule.BindDynamic(this, &AMyGameMode::CanHear);
		Match->SetChatRule(ChatRule);
	}
}
```

| Function | Does |
|---|---|
| `GetMatchPlayers`, `FindMatchPlayer`, `GetPingText` | The same as the nodes |
| `SendMatchChat`, `RequestKick` | Give a number. The answer comes in `OnChatAnswered` and `OnKickAnswered` |
| `RemovePlayer` | Forgets the place and the choices of a player who leaves for good. It does not disconnect anybody |
| `GetReport` | Counts messages, rows and waiting requests, for your own checks. It has no names and no texts |
| `GetServer`, `GetClient` | Used inside SteamCore. Do not use them, because they can change |

`SSteamCoreMatchPlayerList` and `SSteamCoreMatchChat` in `Public/Slate` are the views for a Slate HUD. They have no game of their own: fill in the view and bind the events yourself.

## 8. When the connection is lost, and when the map changes

| | The list | The chat |
|---|---|---|
| **Server Travel** | Loads again on the new map | **Paused**, and then **Match**. The history stays |
| A lost connection | Empty | **Paused** while a [reconnect](reconnect-and-rejoin.md) runs. After 10 seconds without an answer it is **Off** |
| Back in the match | Loads again | *The chat is open again.* Messages that were sent meanwhile do not come afterwards |
| Back in the lobby | Empty. The lobby has its own list | **Lobby** |
| **Begin Match** | The same players | The messages of the last match are removed. The messages of the lobby stay |
| **End Match** | The names stay, and nobody can be removed | **Paused** until the next **Begin Match** |

While the chat is paused, the player cannot write. A message that was on its way gets **Interrupted**.

The host sees a player who lost the connection as *Disconnected* until the player is back or the time is up. Such a player cannot be removed. The place is not kept.

## 9. Dedicated servers

It works on a dedicated server too, with the same settings on the server and in the game.

- A match begins by itself when the first player comes. For the next match on the same map, call **Begin Match** on the server.
- Nobody can remove players before you have set a **kick rule**.
- The server does not save the messages, and it writes no messages in its log.
- The text filter runs in each player's own game, so it works there with Steam as in every match.

## 10. Where it works

| | List | Chat | Text filter, profile, picture |
|---|---|---|---|
| Steam, a player hosts, with or without a lobby | Yes | Yes | Yes |
| Dedicated server with Steam | Yes | Yes | Yes |
| LAN or IP without Steam | Yes | Yes | No |
| Local matchmaking in the editor | Yes | Yes | No |

The profile also needs the Steam overlay, so the game must have been started from Steam.

## 11. When something does not work

Search the log for `LogSteamCore`.

| You see | Do this |
|---|---|
| The list says *You are not in a match.* | **Match Player List** is off, the game was not started again, or the player is not in a multiplayer game |
| *Loading the players...* does not go away | The server has not answered. After 10 seconds the list stops waiting. Check that the server has the same settings |
| *Your game needs to be updated before you can join this server.* | The player's game has other settings in **Match** than the server, or an older version |
| *Chat is off.* | **Match Chat** is off, or the player is not in a match |
| *Chat is paused until you are in the match.* | The map is changing or the connection is coming back. If it stays, **End Match** was called. Call **Begin Match** on the server |
| **Open Chat** returns false | The widget is hidden or not in the viewport, or it is not the first local player |
| The chat opens, and closes at once | Your game takes the focus back, for example with **Set Input Mode Game Only** on the same key |
| There is no **Team** channel | There is no choice of the kind **Team**, or the player has no team |
| All messages are hidden | **Require Text Filter** is on, and the game runs without Steam |
| *Some messages are missing because too many were sent at once.* | A player's connection is too slow for the number of messages |
| **Remove Player** is not there | The player is not the host, and the server has no kick rule |
| A removed player cannot come back in the next match | Call **Begin Match** on the server |
| A muted player is heard again after a map change | The player has no Steam ID, for example on a LAN |

## 12. Limitations

- **On a split screen, only the first local player can write**, and only that player's list knows who the local player is. The others are in the list.
- A player who comes later does not get the messages from before.
- There are no private messages between two players.
- AI players are not in the list.
- The ping is measured by Unreal. The host has none, and between two windows on the same computer it can be *Unknown*.
- The list of disconnected players has 16 names at most.
- On a split screen with **Skip Assigning Gamepad to Player 1**, the other player's gamepad still works while the first one writes. The D-pad and the left stick can then move the focus in the chat.

## 13. Test it in your game

- [ ] Two windows in the editor: write in both, change map with **Server Travel**, and write again.
- [ ] Two Steam accounts: the picture, the ping, **Steam Profile** and a bad word with Steam's filter on.
- [ ] Mute the text of a player, and leave and join. The player is still muted.
- [ ] Block a player in Steam. The messages are not shown.
- [ ] Remove a player as the host. The player reads that the host removed him or her, and cannot join again.
- [ ] Try to remove a player as somebody your kick rule does not allow.
- [ ] Send six messages fast. The last one is refused.
- [ ] Teams: a message to **Team** is not seen by the other team.
- [ ] Pull out the network cable for a moment, with automatic reconnect on. The chat is paused and opens again.
- [ ] Play from a lobby and go back. The history is one and the same. Start a second match. Only the messages of the lobby are left.
- [ ] Open the chat with a gamepad and with the keyboard, and look that your game gets its keys back.
- [ ] A dedicated server, if you have one, also with a second match after **Begin Match**.

## 14. Good to know

- If all settings in **Match** are off, nothing here runs and no player gets anything extra.
- The list and the chat never send a Steam ID, a name or a message to anybody outside the match.
- Do not write chat messages in your own log. They can have personal data.
- [Diagnostics in the game](../getting-started/runtime-diagnostics.md) shows the state of the chat and the number of messages. It never shows a message.
