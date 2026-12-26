---
sidebar_label: Online subsystem
sidebar_position: 3
format: md
---

# Steam Online Subsystem

Unreal has a common language for friends, sessions, achievements, voice and other online features. It is called the **Online Subsystem**. SteamCore 3 speaks that language, so code, Blueprint nodes and plugins that are made for Unreal's online features work with Steam.

| You want | Use | C++ needed |
|---|---|---|
| A friends list, invitations and avatars that are ready to use | [Friends and Invitations](../multiplayer/friends-and-invitations.md) | No |
| Friends, presence and the Steam overlay in your own Blueprints | The **SteamCore Social** and **SteamCore Overlay** subsystems, sections 2 to 4 | No |
| Your C++ code, or another plugin, that uses `IOnlineFriends`, `IOnlinePresence` and the others | The online service **SteamCore3**, sections 5 to 9 | Yes |
| Unreal's own online nodes | Section 10 | No |

Both ways use the same services inside SteamCore. You can mix them. A name, a status or a muted player is the same in both.

This version is built in Unreal Engine 5.9. Its automatic tests use a stand-in for Steam. Parts of it have been tested on real Steam: the signed-in player and tickets, sessions between two accounts, the friends list, the player's own presence, and reading achievements. Opening Steam's pages in the overlay, writing achievements, leaderboards with real scores, saving cloud files and talking through `IOnlineVoice` have not been tested there yet. Test the parts that you use in a packaged game before release.

## 1. Turn it on

Run **Tools > SteamCore 3 > Project Setup**, as in [SteamCore 3 Project Setup](../getting-started/project-setup.md). It writes this to `Config/DefaultEngine.ini`:

```ini
[OnlineSubsystem]
DefaultPlatformService=SteamCore3
```

Use only one Steam plugin at a time. Turn off Unreal's own **Online Subsystem Steam**.

These are the interfaces that the online service has:

| Interface | What it is for | Guide |
|---|---|---|
| Identity | Who is signed in, names and tokens | Section 9 |
| Friends | Friends, recent players and blocked players | Section 5 |
| Presence | What a player is doing | Section 6 |
| External UI | Pages in the Steam overlay | Section 7 |
| Voice | Voice chat | Section 8 and [Voice Chat](../multiplayer/voice-chat.md) |
| Session | Host, find and join games | [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md), [LAN Multiplayer](../multiplayer/lan-multiplayer.md) and [Dedicated Servers](../multiplayer/dedicated-servers.md) |
| Achievements | Read and unlock achievements | [Stats and Achievements](../steam-features/stats-and-achievements.md) |
| Leaderboards | Read and write leaderboards | [Leaderboards](../steam-features/leaderboards.md) |
| User Cloud, Shared Cloud | Files in Steam Cloud | [Cloud Saves](../steam-features/cloud-saves.md) |

Unreal has more interfaces, for example Party, Chat, Title File and Purchase. SteamCore does not offer them, and the service returns nothing for them. Always check that an interface is valid before you use it.

## 2. A first example in Blueprint

This shows the player's online friends and sets a text about what the player does.

Right-click in a widget graph and choose **Get SteamCoreSocialSubsystem**.

```text
Event Construct
  > Is Social Data Ready       Target: Get SteamCoreSocialSubsystem
      False                    > show Reason, and stop here
      True
        > Bind Event to On Player Changed
        > Update List

Update List
  > Get Player List            List: Online Friends
  > For Each Loop
      > make a row             Name, State, App ID and In This Game, from the player

On Player Changed (Steam ID)
  > Update List
```

Set the presence when the game changes:

```text
The match starts
  > Set Presence Text          Status Text: #InMatch
  > Set Presence Value         Key: score     Value: 0 - 0

The player goes back to the menu
  > Clear Presence
```

Section 3 explains the `#`.

- A name can be empty the first time. Steam loads it, and **On Player Changed** tells you when it has arrived. SteamCore asks Steam once for each name.
- Show a name in an ordinary **Text** widget, never in a **Rich Text Block**. A player can write anything in a Steam name.
- Press Play with **Enable Local Matchmaking in PIE** on, and you see the local test players Alice, Bob, Charlie and David.

### What the SteamCore Social subsystem can do

| Node | What it does |
|---|---|
| Get Player List | Friends, online friends, friends in this game, friends in an open lobby, blocked players or received friend requests |
| Get Player Info, Get Player Name | One player, also one who is not a friend |
| Get Relationship | If the player is a friend, is blocked or has sent a request |
| Get Recent Players | Players from earlier matches. **App ID** 0 gives all games |
| Add Recent Player | Tells Steam that the player met somebody. The other player then appears under recent players in Steam. Unreal's sessions do it by themselves when the match starts |
| Get Player Presence | What Steam knows about a player right now |
| Query SteamCore Player Presence | Asks Steam for the presence of a player who is not a friend |
| Set Presence Text, Set Presence Value, Replace Presence, Clear Presence | The player's own presence |
| Get Own Presence Values | What the game has set |

| Event | When |
|---|---|
| On Player Changed | A name, a status, a picture or a game changed |
| On Relationship Changed | Somebody became a friend, sent a request, was removed or was blocked |
| On Presence Changed | A friend's presence changed |

### Join Session waits for the host

A host's lobby can be found before the host has opened the map. **Join Session** therefore answers when the host's address is known, and waits up to 15 seconds for it. If no address comes, SteamCore leaves the lobby and the answer is `CouldNotRetrieveAddress`.

Change this in `Config/DefaultEngine.ini`:

```ini
[OnlineSubsystemSteamCore3]
bWaitForHostAddress=True
JoinSessionAddressTimeout=15.0
```

| Setting | Does |
|---|---|
| `bWaitForHostAddress` | With **False**, **Join Session** answers as soon as the player is in the lobby, for a lobby that players wait in. The address comes later, with `OnSessionSettingsUpdated` |
| `JoinSessionAddressTimeout` | The longest wait in seconds, above 0 and at most 600 |

Unreal's **Join Session** node does not check which session an answer is about:

- A second **Join Session** for another lobby during the wait gets the answer of the first one. Wait for the pins before you join again.
- If the node's map is closed during the wait, the node never answers. Call **Destroy Session**.

## 3. Presence in Steam

**Presence** is the text in Steam that says what a player does in your game. Steam calls it rich presence.

Steam shows two kinds of text, and the first character decides which one you use:

| You write | Where friends see it | What you must do in Steamworks |
|---|---|---|
| `#InMatch` | Beside the player's name in the friends list, in each friend's own language | Add the text to **Community > Rich Presence Localization** for your App ID |
| `In a match` | Only in the window **View Game Info** | Nothing |

A text for Steamworks can use your values. `"#InMatch" "In a match: %score%"` shows the value that you have set with the key `score`. If Steam does not know the name after `#`, it shows nothing, and it does not tell the game. Steam has a test page for this. Search for "rich presence" in the Steamworks documentation.

| Limit from Steam | Value |
|---|---|
| Values for one player | 30 |
| Key | 63 bytes |
| Value | 255 bytes |

- An empty value removes the key.
- SteamCore only removes values that were set with these nodes or with `IOnlinePresence`. Values from **Set Rich Presence** stay.
- **Clear Presence** also happens by itself when the game ends.
- The key `connect` adds **Join Game** in Steam's friends list, for a game that does not use lobbies. The friend's game then gets **On Rich Presence Join Requested**, see [Friends and Invitations](../multiplayer/friends-and-invitations.md). A game in a Steam lobby does not need it.
- On a dedicated server, SteamCore sets `connect` if your game has not done it. Your own value always wins. **Get Own Presence Values** only shows your own values. See [Dedicated Servers](../multiplayer/dedicated-servers.md#friends-follow-to-the-server).
- Never write private things in the presence. Friends can read all values.

## 4. The Steam overlay

Choose **Get SteamCoreOverlaySubsystem**.

| Node | What it opens |
|---|---|
| Open Overlay Page | Friends, community, players, settings, the game's group, stats or achievements |
| Open Overlay Player Page | A player's profile, chat, stats or achievements, or the question to add or remove a friend or answer a request |
| Open Overlay Invite Dialog | The window that invites friends to a lobby |
| Open Overlay Connect Invite Dialog | The same window with a text of your own, for a game without a lobby. The friend's game gets the text in **On Rich Presence Join Requested**. At most 255 bytes |
| Open Overlay Web Page | A web page. With **Modal** on, only that page is shown, and closing it closes the overlay |
| Open Overlay Store Page | The store page of a game or a DLC |
| Is Overlay Available | If the overlay can be used, and the reason if it cannot |
| Is Overlay Open | If the overlay is open now |

```text
Profile button
  > Is Overlay Available
      False    > show Reason
      True     > Open Overlay Player Page    Page: Profile

On Overlay Changed (Is Open)
  > Set Game Paused            Paused: Is Open        only in a single player game
```

- The nodes return **false** when nothing was opened. The Output Log has the reason.
- Only the player can close the overlay.
- The overlay works in a game that Steam has started. It does not work in the editor. For a local test player the nodes say so, and they never open the overlay of your own Steam account for that player.

## 5. Friends in C++

Add `OnlineSubsystem` and `OnlineSubsystemUtils` to your `Build.cs`. Always get the interface with the world, so that every window in the editor gets its own player.

```cpp
#include "Interfaces/OnlineFriendsInterface.h"
#include "Interfaces/OnlinePresenceInterface.h"
#include "OnlineSubsystemUtils.h"

void UMyFriendsPage::ReadFriends()
{
	const IOnlineFriendsPtr Friends = Online::GetFriendsInterface(GetWorld());
	if (Friends.IsValid())
	{
		Friends->ReadFriendsList(0, EFriendsLists::ToString(EFriendsLists::OnlinePlayers), FOnReadFriendsListComplete::CreateUObject(this, &UMyFriendsPage::OnFriendsRead));
	}
}

void UMyFriendsPage::OnFriendsRead(int32 LocalUserNum, bool bWasSuccessful, const FString& ListName, const FString& Error)
{
	TArray<TSharedRef<FOnlineFriend>> List;
	const IOnlineFriendsPtr Friends = Online::GetFriendsInterface(GetWorld());
	if (!bWasSuccessful || !Friends.IsValid() || !Friends->GetFriendsList(LocalUserNum, ListName, List))
	{
		ShowMessage(Error);
		return;
	}
	for (const TSharedRef<FOnlineFriend>& Friend : List)
	{
		AddRow(Friend->GetDisplayName(), Friend->GetPresence().bIsPlayingThisGame);
	}
}
```

| Call | What SteamCore does |
|---|---|
| ReadFriendsList | Reads the friends and answers once, on the next tick |
| GetFriendsList, GetFriend | Gives the friends from the last read. The lists are `default`, `onlinePlayers`, `inGamePlayers` and `inGameAndSessionPlayers` |
| IsFriend | Asks Steam at that moment. No read is needed first |
| QueryRecentPlayers, GetRecentPlayers | The namespace is empty for all games, or an App ID |
| AddRecentPlayers | Tells Steam who the player met |
| QueryBlockedPlayers, GetBlockedPlayers | The players that this player has blocked or ignored in Steam |
| SendInvite, AcceptInvite, RejectInvite, DeleteFriend, BlockPlayer, UnblockPlayer | Fails, and the reason names the overlay page to open. Steam only lets the player do this |
| SetFriendAlias, DeleteFriendAlias | Fails. A nickname is changed in Steam. You can read it with the attribute `alias` |
| DeleteFriendsList and the friend settings | Fails. Steam has nothing like it |

In `IOnlineFriends`, an invite is a **friend request**, not an invitation to a game.

| Delegate | When |
|---|---|
| OnFriendsChange | Something in the list changed. It comes at most four times a second |
| OnInviteReceived | Somebody sent a friend request |
| OnInviteAccepted, OnInviteRejected | The other player answered |
| OnInviteAborted | A received request was taken back |
| OnOutgoingInviteSent | The player sent a request in the overlay |
| OnFriendRemoved | A friend was removed |
| OnBlockListChange | A player was blocked or unblocked |

SteamCore starts to follow the friends when you bind one of these delegates, or after the first **ReadFriendsList**. In Blueprint, **On Relationship Changed** starts after the first **Get Player List**.

`GetDisplayName` is the Steam name. The attributes are `id`, `displayName`, `prefDisplayName` and `alias`. Steam never gives a real name.

## 6. Presence in C++

```cpp
#include "Interfaces/OnlineIdentityInterface.h"
#include "Interfaces/OnlinePresenceInterface.h"
#include "OnlineSubsystemUtils.h"

void UMyGameInstance::ShowScore(const FString& Score)
{
	const IOnlinePresencePtr Presence = Online::GetPresenceInterface(GetWorld());
	const IOnlineIdentityPtr Identity = Online::GetIdentityInterface(GetWorld());
	const FUniqueNetIdPtr Player = Identity.IsValid() ? Identity->GetUniquePlayerId(0) : nullptr;
	if (Presence.IsValid() && Player.IsValid())
	{
		FOnlineUserPresenceStatus Status;
		Status.StatusStr = TEXT("#InMatch");
		Status.Properties.Add(TEXT("score"), FVariantData(Score));
		Presence->SetPresence(*Player, Status);
	}
}
```

- **SetPresence** replaces everything that was set before. In Unreal 5.0 and later, the version with `FOnlinePresenceSetPresenceParameters` only changes the parts that you give it.
- **QueryPresence** answers for a friend on the next tick. For another player SteamCore asks Steam, and waits at most 10 seconds. Steam only answers for players in the same lobby or on the same server. With a list, the answer comes once, when all players are done. At most 250 players at a time.
- **GetCachedPresence** never waits. It finds friends without a query.
- **GetCachedPresenceForApp** finds the player if they play the game with that App ID now.
- `bIsJoinable` is true when the friend is in a lobby that can be joined, or has set `connect`. `SessionId` is the lobby.
- **OnPresenceReceived** and **OnPresenceArrayUpdated** come when Steam sends a change.

## 7. The overlay in C++

| Call | What SteamCore does |
|---|---|
| ShowFriendsUI, ShowAchievementsUI, ShowProfileUI | Opens the page |
| ShowInviteUI | Opens Steam's invite window for the lobby or the dedicated server of the session. The session needs `bAllowInvites`. See [Dedicated Servers](../multiplayer/dedicated-servers.md) |
| ShowLeaderboardUI | Opens the web page with the game's leaderboards. Steam has no overlay page for one leaderboard, so the name is not used |
| ShowWebURL | Opens the address. `AllowedDomains` is checked first. With a delegate, only that page is shown |
| ShowStoreUI | `ProductId` is an App ID, or empty for your own game. **Purchased** is true only if the player did not own it before and owns it when the overlay closes |
| ShowSendMessageToUserUI | Opens the chat with a friend, and sends the message if you gave one. At most 2048 bytes |
| ShowLoginUI | Opens nothing. The player is already signed in to Steam, and the delegate gives that player |
| ShowAccountCreationUI, ShowAccountUpgradeUI, ShowSendMessageUI, CloseWebURL | Fails. Steam has nothing like it |

When a call returns **false**, its delegate is not called. When it returns **true**, the delegate comes once, after the overlay has closed. If the overlay never opens, the call ends after 10 seconds, and the log says so.

**OnExternalUIChange** comes when the overlay opens and closes, for whatever reason. Unreal uses it to give the keyboard back to the game.

ShowSendMessageToUserUI sends a chat message in the player's name. Only call it when the player has chosen to send that text.

## 8. Voice in C++

`IOnlineVoice` controls the same voice chat as the **SteamCore Voice** subsystem. Turn on **Enable Voice Chat** first, as in [Voice Chat](../multiplayer/voice-chat.md).

| Call | What SteamCore does |
|---|---|
| StartNetworkedVoice, StopNetworkedVoice | The same as **Start Talking** and **Stop Talking** |
| RegisterLocalTalker | Says that the player is in a match. It does not turn on the microphone |
| RegisterRemoteTalker, UnregisterRemoteTalker | A list for your game. SteamCore finds the players that can be heard by itself |
| MuteRemoteTalker, UnmuteRemoteTalker with `bIsSystemWide` on | The player's own choice. It is saved and is the same as **Set Player Voice Muted** |
| The same calls with `bIsSystemWide` off | The game's choice. It ends with the match and is the same as **Set Player Voice Muted By Game** |
| IsLocalPlayerTalking, IsRemotePlayerTalking, OnPlayerTalkingStateChanged | Who talks now |
| IsHeadsetPresent | If there is a microphone that the game may use |
| GetLocalPacket, SerializeRemotePacket | Nothing. SteamCore sends voice on its own way, not in Unreal's net driver |

`UVOIPTalker` and `UVOIPStatics` belong to Unreal's own voice engine. They do nothing here. Use **SteamCore Voice Component** for voice from a character, and the settings under **Voice** for the volume and the threshold.

## 9. Identity and tokens

Steam has one player on each computer. That player is **local user 0**, and is signed in before the game starts. `Login` and `AutoLogin` answer at once. `Logout` always fails, because a game cannot sign a player out of Steam.

A **token** is a ticket that your own server uses to check who the player is. [Steam Authentication](../multiplayer/authentication.md) explains tickets, and how your server checks them. In Blueprint, use the nodes in that guide. In C++, `IOnlineIdentity` gives the same tickets:

| Call | What you get |
|---|---|
| `GetAuthToken(0)` | A session ticket as text with hexadecimal digits. Asking again gives the same ticket |
| `GetLinkedAccountAuthToken(0, "App", …)` | An encrypted app ticket, as bytes in `TokenData` |
| `GetLinkedAccountAuthToken(0, "Session", …)` | A new session ticket, as text in `TokenString` |
| `GetLinkedAccountAuthToken(0, "WebAPI:MyService", …)` | A ticket that only your web service `MyService` can use, as text in `TokenString` |
| `RevokeAuthToken` | Takes back all tickets from these calls |

Two settings in `Config/DefaultEngine.ini` are used when the call has no type or no service:

```ini
[OnlineSubsystemSteamCore3]
DefaultLinkedAccountAuthTokenType=WebAPI
DefaultRemoteServiceIdentity=MyService
```

- Prefer `WebAPI` with the name of your service. The ticket is then useless for everybody else.
- `GetAuthToken` gives the ticket before Steam has registered it. Your server can get a refusal during the first moment. The other calls wait for Steam.
- At most 16 tickets can be open at the same time. Call `RevokeAuthToken` when your server has checked them. All tickets are also taken back when the game ends.
- **A token is a secret.** Never write it to a log or a file. SteamCore never does.
- Local test players have no tickets. The calls fail and say so.

`GetUserAccount` has the attributes `id`, `displayName` and `prefDisplayName`, and never a token.

## 10. Unreal's own Blueprint nodes

These nodes come with Unreal and work with SteamCore without extra code:

| Node | With SteamCore |
|---|---|
| Is Logged In | True when the player is signed in to Steam |
| Show External Login UI | **On Success** with the player who is signed in. No window opens |
| Logout | **On Failure**. A game cannot sign a player out of Steam |
| Show Platform Specific Achievements Screen | Opens the achievements in the overlay |
| Show Platform Specific Leaderboard Screen | Opens the leaderboards of the game in the overlay. The node has no player, so it works in a packaged game and not in Play In Editor |
| Get Player Name, on a Player State | The Steam name |
| Execute Console Command with `ToggleSpeaking 1` or `ToggleSpeaking 0` | Starts and stops talking |

Unreal has no Blueprint nodes for friends, presence and the overlay in general. Use sections 2 to 4.

The nodes for sessions are described in [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md) and [LAN Multiplayer](../multiplayer/lan-multiplayer.md), and nodes that add your own values to a session in [Blueprint Nodes and Helpers](blueprint-nodes-and-helpers.md). The nodes for achievements and leaderboards are in [Stats and Achievements](../steam-features/stats-and-achievements.md) and [Leaderboards](../steam-features/leaderboards.md). Unreal's nodes for purchases and for turn-based matches have nothing to use in Steam and fail.

## 11. When something does not work

The Output Log always says which call failed and why, in the categories `LogOnline`, `LogOnlineIdentity` and `LogSteamCore`. Example: `Friends SendInvite failed: Steam only lets the player send a friend request, in the Steam overlay.`

[Steam Diagnostics](../getting-started/diagnostics.md) has the sections **Unreal's online service** and **Friends, presence and overlay** on the page **Features**. They show which interfaces are ready, what runs and the latest problem, for every window in the editor.

| Problem | Do this |
|---|---|
| The interface is not valid | Check `DefaultPlatformService=SteamCore3`, and use the functions with the world, such as `Online::GetFriendsInterface(GetWorld())` |
| "Local user 1 is not signed in" | Steam has one player on each computer. Use 0 |
| The friends list is empty | Check that Steam is online. In the editor, turn on **Enable Local Matchmaking in PIE** |
| Friends do not see the presence text | Use a name that starts with `#`, and add it in Steamworks. See section 3 |
| "Steam did not give the presence of every player" | Somebody in the list is neither a friend nor in the same lobby or server |
| The overlay does not open | Start the game from Steam, and check that the player has the overlay on. It does not work in the editor |
| "The session has no Steam lobby" | Wait until `CreateSession` or `JoinSession` has answered before the player invites friends |
| "Friends cannot be invited through Steam to a LAN session" | Friends find a LAN game with a search, see [LAN Multiplayer](../multiplayer/lan-multiplayer.md) |
| "There are 16 tickets open already" | Call `RevokeAuthToken` after your server has checked the tickets |
| "The token type is not known" | Use `App`, `Session`, `WebAPI` or `WebAPI:<name of the service>` |

## 12. Differences from SteamCore PRO

| In SteamCore PRO | In SteamCore 3 |
|---|---|
| The service is `SteamCore` | The service is `SteamCore3` |
| Friends do not tell about changes | `OnFriendsChange`, friend requests, removed friends and blocked players |
| Recent and blocked players cannot be read | Both can be read, and you can add recent players |
| Starting a session tells Steam who played together | The same, and also players who come after the start. Never LAN players or local test players. Without sessions, call **Add Recent Player** or `AddRecentPlayers` |
| Calls that Steam does not have fail with "not supported", or without calling the delegate | The delegate comes, and the reason says what to do instead |
| SetPresence clears all rich presence | Only the values that the service has set |
| QueryPresence for two players at once can lose an answer. A list does nothing | Every query is answered once, also a list |
| ShowStoreUI says that something was bought when the overlay closes | Only when the player now owns it |
| Voice uses Unreal's voice packets, and the microphone has its own settings | SteamCore's voice chat, with lobby, team and nearby voice |
| `GetAuthToken` makes a new ticket each time, and it is never taken back | One ticket, and `RevokeAuthToken` works |
| `GetPlayerNickname` gives the player's own name for everybody | The right name for each player |

Voice does not work between a game with SteamCore PRO and a game with SteamCore 3. All players need the same version of your game.

## 13. Limits

- One Steam player on each computer. Split-screen guests have no friends, presence or voice of their own.
- A dedicated server has no signed-in player. Friends, presence, the overlay and voice fail there with a clear reason.
- Steam does not let a game add, remove or block friends, change nicknames or read real names.
- Steam only shows the overlay in a game that was started through Steam.
- When Steam stops while a call runs, the call ends once and fails.
- When a game window closes in the editor, its running calls end once, before the service goes away.

## 14. Leave the feature out

Nothing here starts by itself. If you never call it, no friends are read, no presence is set and no page is opened.

If your game uses another online service, set `DefaultPlatformService` to that service. The **SteamCore Social** and **SteamCore Overlay** subsystems still work. SteamCore's finished multiplayer menu needs `SteamCore3`.
