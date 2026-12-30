---
sidebar_label: Match passwords
sidebar_position: 9
format: md
---

# Match Passwords

Let a player host a match that only friends with the password can enter. The host's game checks every player before they come in, on Steam, on the local network and in the editor. Everything works in Blueprint and in C++.

| You want | Use | Section |
|---|---|---|
| The finished menu with passwords | Nothing. The choice is already in **Host Game**, and it is off until the player turns it on | 1 |
| Your own menu, with our password box | **Host Game with Password** and **SteamCore Password Prompt** | 2 |
| A match with a password for a whole party | **Host as Party with Password** and **Join as Party with Password** | 2 |
| A menu and a password box that are completely yours | The **SteamCore Match Access** subsystem | 3 |
| Unreal's session nodes, or your own way to open the map | **Set Match Password** before you create the session | 4 |
| C++ | | 5 |
| A password on a dedicated server | Your own check, as before. See [Dedicated Servers](dedicated-servers.md#a-password-on-the-server) | |

This version is built and tested in Unreal Engine 5.9. Matches with a password, with and without a lobby, have been played on real Steam between two accounts on two computers. Three or more players in one match, and players on different internet connections, have not been tried on real Steam.

A match without a password works as before. There is nothing new to set up, no new game mode and no new node that you must use.

## 1. The finished menu

**The host** opens **Host Game**, turns on **Password protected** and writes a password. The game shows the password to nobody afterwards, not even to the host.

**The other players** see a lock beside the game in **Find Games**. **Join** asks for the password before anything else happens. If the password is wrong, the player reads it and can try again. **Hide servers with a password** hides the locked games.

An invited friend gets the same question. An invitation never contains the password, so the host tells the friend in another way.

**In a [party](parties.md), every player writes the password.** The leader's password is not sent to the others. The party waits up to 180 seconds while somebody writes. If one player does not get in, the whole party leaves the match.

**[Quick Play](quick-play.md) skips games with a password.** A game that it hosts has no password.

| Option on SteamCore Multiplayer Menu | What it does |
|---|---|
| **Show Password Option** | Shows **Password protected** in **Host Game**. On from the start. Also on **SteamCore Host Game** |
| **Show Password Prompt** | The menu shows the question. On from the start. Turn it off if you show it yourself |
| **Password Prompt Widget Class** | Your own widget around the question. Put **SteamCore Password Prompt** in it, or use section 3 |
| **On Protected Host Requested** | With **Host Automatically** off: the player chose Host with a password |

- With **Host Automatically** off, the choice is only shown when **On Protected Host Requested** is bound. Otherwise the password would be lost without a word. **On Host Requested** is never sent for a game with a password.
- With **Host Automatically** on, the game is hosted with the password at once, and neither event is sent.
- If you use your own page in the menu, the options on **SteamCore Host Game** in that page decide. **On Protected Host Requested** works on the menu and on the component. Bind one of them.
- If the choice disappears after the player has chosen a password, the password is cleared and the next **Host** hosts nothing. The player reads why. A game that should have had a password is never opened without it.
- [SteamCore Multiplayer UI](multiplayer-menu.md), section 6, has the exact order of the events.
- When the menu is closed, the question is not on the screen. If players can accept an invitation during a match, put **SteamCore Password Prompt** in a widget that is shown there, beside **SteamCore Invite Notification**.

## 2. Your own menu, with our password box

```text
Host button
  > Host Game with Password    Target: Get SteamCoreMultiplayerSubsystem
      Options                  the same as for Host Game
      Password                 what the player wrote

Join button
  > Join Server                Server: the one the player chose
```

![Blueprint graph: Your own menu, with our password box, Host button](images/bp-password-menu.png)

Drag **SteamCore Password Prompt** from the Palette, category **SteamCore 3**, into your widget. It is invisible until a match asks for a password, and it does the rest. **On Shown** and **On Hidden** tell you when to show the cursor.

For the lock in your own list, use **Server Uses Match Password**, or **Get Server Password Status**, which says **Open**, **Protected** or **Unknown**.

If you already know the password, for example because the player wrote it in your own field, call **Join Server with Password** or **Join Lobby with Password**. A wrong password then asks again through the prompt.

For a party, the leader calls **Host as Party with Password** or **Join as Party with Password**. The target is **Get SteamCorePartySubsystem**. The password in the node is only for the leader. The others get the question, so the password box must be in their menu too.

## 3. A password box that is completely yours

Right-click in a graph and choose **Get SteamCoreMatchAccessSubsystem**.

```text
On Password Required (Request)
  > show your box
      Text: Get Access Failure Text (Failure, Attempts Left, Retry After Seconds)     empty the first time

Your box is confirmed
  > Submit Password            Request Id: from the Request
      Return Value False > show Problem

Your box is cancelled
  > Cancel Password Request    Request Id: from the Request

On Admission Pending           the host checks the password
On Admission Granted           hide your box
On Admission Denied            hide your box. Failure says why
On Admission Cancelled         hide your box
```

![Blueprint graph: A password box that is completely yours, On Password Required (Request), part 1 of 3](images/bp-password-events-1.png)

![Blueprint graph: A password box that is completely yours, On Password Required (Request), part 2 of 3](images/bp-password-events-2.png)

![Blueprint graph: A password box that is completely yours, On Password Required (Request), part 3 of 3](images/bp-password-buttons.png)

- Always send the **Request Id** that you got. An answer to an old question is ignored.
- SteamCore never gives up a question by itself, because the player may need time to find the password. Your box must have a way to cancel.
- If you use the finished menu with your own box, Escape and the gamepad's back button cancel the join on every page of the menu. They do not close the menu while the game asks for a password.
- If your widget is created after the question came, ask **Get Password Request** when it is shown.
- The connection to the match waits during the whole question. Do not open a map while the box is shown.
- The host waits 180 seconds for a player who has already connected.

| Node | Does |
|---|---|
| **Check Password** | Tells whether a password can be used, before you host |
| **Can Protect Match** | Tells whether this build can protect a match |
| **Set Match Password**, **Open Match** | Protects the player's own match, or opens it. Returns false while other players are connected. In a SteamCore lobby it also returns false when Steam made this player the owner but the earlier host never approved the player, see section 6 |
| **Is Match Password Protected**, **Get Match Protection** | How the player's own match is protected. The password itself can never be read |
| **Set Join Password** | Gives the answer in advance, for the next match that asks |
| **Forget Password** | Forgets a password that the player has used |

## 4. Unreal's session nodes

```text
Host button
  > Set Match Password         Target: Get SteamCoreMatchAccessSubsystem
      Return Value False > show Problem, and stop here
  > Create Session
      On Success > Open Level with the option listen
```

![Blueprint graph: Unreal's session nodes, Host button](images/bp-password-session.png)

**Set Match Password** must come before **Create Session**, so that the lock is shown in the first search result. The protection works even if a list does not show the lock, because the host's game asks everybody who connects.

The protection ends when the match ends. For the next match, call **Set Match Password** again. If **Create Session** fails, call **Open Match**.

The joining player needs a password box from section 2 or 3, also when the game connects with **Join Session**, **Open Level** or the console command `open`.

## 5. C++

Add `SteamCoreAPI` and `SteamCore3MultiplayerUI` to your `Build.cs`, and `UMG` if `UMyMenu` is a widget. `RequestId` below is an `int64` in your class. `ShowMessage`, `ShowPasswordBox` and `HidePasswordBox` are your own functions.

```cpp
#include "Access/SteamCoreMatchAccessSubsystem.h"
#include "Engine/GameInstance.h"
#include "SteamCoreMultiplayerSubsystem.h"

void UMyMenu::Host(const FSteamCoreHostOptions& Options, const FString& Password)
{
	USteamCoreMultiplayerSubsystem* const Multiplayer = GetGameInstance()->GetSubsystem<USteamCoreMultiplayerSubsystem>();
	if (!Multiplayer->HostGameWithPassword(Options, Password))
	{
		ShowMessage(Multiplayer->GetLastErrorMessage());
	}
}

void UMyMenu::Listen()
{
	USteamCoreMatchAccessSubsystem* const Access = USteamCoreMatchAccessSubsystem::Get(this);
	Access->OnRequestChangedNative.AddUObject(this, &UMyMenu::HandleRequest);
}

void UMyMenu::HandleRequest(const FSteamCoreAccessRequest& Request)
{
	if (Request.Step == ESteamCoreAccessStep::PasswordRequired)
	{
		RequestId = Request.RequestId;
		ShowPasswordBox(USteamCoreMatchAccessSubsystem::GetAccessFailureText(Request.Failure, Request.AttemptsLeft, Request.RetryAfterSeconds));
	}
	else
	{
		HidePasswordBox();
	}
}

void UMyMenu::Answer(const FString& Password)
{
	FText Problem;
	if (!USteamCoreMatchAccessSubsystem::Get(this)->SubmitPassword(RequestId, Password, Problem))
	{
		ShowMessage(Problem);
	}
}
```

Without our menus, `SetMatchPassword` before `CreateSession` is enough for the host, and only `SteamCoreAPI` is needed.

## 6. The lobby

With **Lobby Before Match**, a password protects the lobby and every match that starts from it.

- A player who joins is asked before the lobby is entered, and the host's game checks the answer in the lobby. Until then the others see **Waiting for approval**.
- A player who waits cannot choose Ready, chat, become the host or enter the match. **Start Game** does not wait for them.
- An approved player is not asked again when the match starts, when the map changes or when everyone returns to the lobby. The game remembers the password for one match and one host, and gives it once each time the host asks anew. If another Steam account asks, or if the host asks twice without letting the player in, the player gets the question.
- A player who looks at the question has 180 seconds. A game that never answers at all is asked to leave after 45 seconds.

**When the host changes**, the old password and all approvals are gone, because no player's game knows the password. Only a player that the earlier host approved can become the new host. When the host leaves with **Leave Lobby** or **Leave Game**, SteamCore gives the lobby to an approved player first. Everyone waits until the new host has chosen a new password or opened the lobby. The finished lobby shows **Set Password** and **Open for Everyone**. In your own menu:

```text
Get Lobby
  > Waits for New Password, Is Local Player Host
      both True > ask the player
          > Set Password       Target: Get SteamCoreLobbySubsystem
          > or Open Lobby
```

![Blueprint graph: The lobby, Get Lobby, part 1 of 2](images/bp-password-lobby-1.png)

![Blueprint graph: The lobby, Get Lobby, part 2 of 2](images/bp-password-lobby-2.png)

If the host's game crashes or loses Steam, or if nobody is approved, Steam itself chooses the next owner, and that can be a player who never gave the password. SteamCore does not accept that player as the host. **Host Not Approved** from **Get Lobby** is then true, **Is Local Player Host** is false, and every change, invitation and start is refused with the error **Host Not Approved**. The finished lobby shows the reason and **Leave Lobby**. When that player leaves, the lobby goes to an approved player if there is one. If nobody is approved, leave and create a new lobby.

**Is Approved** on a lobby member says whether the player has been let in.

If the host leaves during a match, the match ends as before, and the same rules decide who becomes the host of the lobby.

A protected match also stays closed on the server of the earlier host. If the lobby gets a new owner while that server is still running, nobody new can enter it, even if the match is empty and even if the map changes. The choice of the new owner is for the new owner's own match and does not open the old server. The player who runs the old server opens it with **Set Match Password** or **Open Match**. Those two nodes return false while other players are connected. When the server stops, the old choice is gone.

## 7. What is protected, and what is not

The host decides. The answer from a player's own game, the lock in the list and the state of the menu mean nothing to the host.

1. The player connects, and Unreal's login arrives at the host. SteamCore keeps it.
2. The host's game and the player's game prove to each other that they know the same password. Neither sends it.
3. The password is right: the login goes on to the next check, or to your game mode, unchanged.
4. The password is wrong, or no answer comes: the connection is closed with a reason.

Until step 3 the player has no player controller, no pawn, no replication and no events. **Pre Login**, **Login** and **On Post Login** have not run. This also holds for a player who connects past the menu, with an address, a Blueprint, an old search result or an invitation.

If the password cannot be checked, nobody enters. SteamCore never opens a protected match by itself.

| Where | How the password is protected |
|---|---|
| Steam, **SteamCore3SocketsNetDriver** | Steam encrypts the connection and proves both accounts. The proof is tied to them, so nobody can pass it on |
| LAN and other IP connections | The proof never shows the password, and somebody who listens cannot guess it afterwards. **The game itself is not encrypted**, as in every Unreal game over IP. Somebody who can change the traffic on the network can let the player prove the password and then take over the connection |
| The lobby on Steam | The proof goes through Steam's lobby messages. The other members can see that it happens, not the password |
| Play In Editor | The same check as in the game |

**What Steam controls.** Steam does not know the password. Somebody with the number of a public lobby can enter the Steam lobby itself, use a place there and read the chat with a changed copy of your game. The player is never approved and does not get into the match. Use **Friends Only** or **Private** if the lobby itself must be closed.

Steam also decides who owns a lobby when the owner disappears. A changed copy of your game that becomes the owner can write in the lobby's data. It never gets the password, and approved players do not follow it to a match. A player who has just joined and has not yet got the list of approved players cannot see the difference.

**What the password is not.** It is a shared secret for one match, not an account. Everybody who knows it can tell others. It does not say who a player is: **Is Player Verified** is never true because of a password.

### Together with Steam's verification

With **Verify Players Before Entry on IP** on, a player must pass both. The password comes first and the ticket after. See [Steam Authentication](authentication.md).

### Limits against guessing

| | |
|---|---|
| Wrong answers | 3, then the player is blocked for 60 seconds. The time doubles for each new block, to at most 15 minutes |
| Who is counted | The Steam account. On IP, the address, so players behind the same router share the count. This is the same for IPv4 and IPv6. Only connections from the server's own computer are counted one by one |
| Players who wait at the same time | 2 for each account or address, 32 in all |
| New attempts | 12 a minute for each account or address |

A short password can still be guessed by many accounts over a long time. Recommend at least 8 characters.

### Where the password is stored

Nowhere. It is not in the session, the lobby, the search result, the presence, an invitation, the travel address, a config file, a save, the log or Diagnostics.

- The host's game keeps only a value that the password can be checked against. It disappears when the match ends.
- A player's game keeps the password as long as the match or the lobby lasts, so that the player is not asked twice for the same match, and clears it afterwards.
- **Unreal keeps copies that SteamCore cannot clear.** The text field, a Blueprint variable of the type String and a node's pin are ordinary memory. Do not save the password in a variable, do not print it, and do not put it in **Travel Options** or **Session Settings**. Unreal writes addresses to the log.
- Tell players not to use a password that they have somewhere else.

A password can have 64 bytes in UTF-8. That is 64 English letters, or 21 Chinese characters. Large and small letters are different, and spaces count.

## 8. When a player comes back

A player who has left or lost the connection is checked again. The question is shown again when the player joins from the menu.

Automatic reconnect and **Rejoin Last Game** ask again too, because the password is not kept. The time limit of the reconnect stands still while the player writes. The password box must be in the menu that is shown after the match. The finished menu has it. See [Reconnect and Rejoin](reconnect-and-rejoin.md).

**Server Travel** and a change of map ask nobody who is already in the match. A player who joins after the change of map is asked as usual.

## 9. When something does not work

Open **Tools > SteamCore 3 > Diagnostics** and look at **Match password** under **Features**. It never shows the password.

| Message | Usual reason |
|---|---|
| The password is wrong. | Large letters and spaces count. On the host, **Last reason for a refusal** under **Match password** in Diagnostics says **WrongPassword**. It shows the latest attempt only, and a player who gets in clears it. The log says nothing about a wrong password |
| Too many wrong passwords. | See the limits in section 7 |
| The password was not confirmed in time. | The player did not answer, or the host stopped answering |
| This match has a password, and this version of the game cannot answer it. | The player has a version from before match passwords. Update the game |
| The host is choosing a new password. | The host of the lobby has changed |
| The host left, and the lobby went to a player who was not let in with the password. Leave the lobby. | The host disappeared without handing over the lobby, or nobody was approved. See section 6 |
| The game is closing. | **Set Join Password** or **Submit Password** was called after the game had ended, for example from a widget that is still alive |
| The password cannot be changed while other players are connected to the match. | Choose the password before you host. Between matches it can be changed in the lobby |
| Steam made this player the owner of the lobby, but the earlier host never approved this player. Leave the lobby. | The same situation as when the lobby went to a player who was not let in, but the text comes from **Set Match Password** or **Open Match**. See section 6 |
| This build of the game cannot protect a match with a password. | The platform has no OpenSSL. See section 10 |

| Problem | Do this |
|---|---|
| **Password protected** is not shown in **Host Game** | **Show Password Option** is off, or **Host Automatically** is off and **On Protected Host Requested** is not bound. In your own page, look at the options on the component in that page |
| **Host** does nothing | **Host Automatically** is off, and nothing listens to the event. The log says which one: search for `Host was ignored` |
| *The game was not hosted, because its password was removed.* | The choice disappeared after the player had chosen a password. See section 1 |
| The player waits and sees no question | No **SteamCore Password Prompt** is on the screen, and nothing listens to **On Password Required**. After 5 seconds the log says `The match needs a password, and nothing in this game asks the player for it`, and Steam Diagnostics shows it on **Overview**. **Cancel** on the multiplayer subsystem stops the join. The player can then join again |
| The list shows no lock, but the game asks | The list is old, or the session was created before **Set Match Password**. The player can still answer |
| The list shows a lock, but the host has opened the game | The list is old. The player still gets the question, and any answer lets the player in. **Refresh** shows the game without the lock |

## 10. Dependencies

| | |
|---|---|
| Method | TLS 1.2 with SRP, RFC 5054, 3072 bits. SteamCore has no encryption of its own |
| Library | The OpenSSL 1.1.1 that comes with Unreal Engine. It is built into your game. You install nothing and add no files |
| Licence | OpenSSL's own licence. It asks for its notice in your credits, together with the engine's other notices |
| Platforms | Windows, Mac and Linux. Tested only on Windows so far. Elsewhere **Can Protect Match** returns false, and hosting with a password fails with a reason |

## 11. Leave it out

Turn off **Show Password Option**, and players never see the choice. Without a password there is no question, no extra message and no extra time when a player joins.
