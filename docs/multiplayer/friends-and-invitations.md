---
sidebar_label: Friends and invitations
sidebar_position: 3
format: md
---

# Friends and Invitations

Let your players see their Steam friends, join them and invite them. The list and the invitations use real Steam, so you test them in a packaged game with two accounts. Section 10 says what you can check in the editor.

| You want | Use | C++ needed |
|---|---|---|
| Incoming invitations in the finished menu | Nothing extra. **SteamCore Multiplayer Menu** shows them | No |
| Incoming invitations during a match, or in your own UI | **SteamCore Invite Notification** in the UMG Palette | No |
| Invitations to a party, a group that stays together between the matches | **SteamCore Party Invite Notification** and **SteamCore Party Invite Friends**, see [Parties](parties.md) | No |
| A friends list with Join and Invite | **SteamCore Friends List** | No |
| A list only for inviting | **SteamCore Invite Friends** | No |
| A player's Steam picture | **SteamCore Player Avatar** | No |
| Our lists with your own rows | **Friend Entry Widget Class** on the list | No |
| A friends page that is completely yours | The **SteamCore Friends** subsystem | No |
| Friend requests, recent and blocked players, presence texts or pages in the Steam overlay | The **SteamCore Social** and **SteamCore Overlay** subsystems, in [Steam Online Subsystem](../developer-tools/online-subsystem.md) | No |
| Friends through Unreal's `IOnlineFriends` | [Steam Online Subsystem](../developer-tools/online-subsystem.md) | Yes |

The list shows the player's Steam friends. SteamCore has no friends system of its own. The list, **SteamCore Social** and `IOnlineFriends` read the same data, so they never show different things.

Set up the project first, as in section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md). This version is built for Unreal Engine 5.9 and tested in the editor with a stand-in for Steam. The friends list has also been tested on real Steam with two accounts on two computers. There, each computer has been the host while the other one accepted an invitation in the game, declined one, and joined a friend with **Join Friend**. Accepting in the Steam overlay and **Join Game** in Steam's own friends list have not been tested yet.

## 1. The first invitation

1. Make the menu in section 1 of [SteamCore Multiplayer Lobby](lobbies.md), with **Start Mode** set to **Lobby Before Match**.
2. Package the game and start it on two computers. Use two Steam accounts that are friends.
3. In the first game: **Host Game**, set **Visibility** to **Private**, **Create Lobby**, **Invite Friends**, select your friend, **Invite**.
4. In the second game, a notification says that the first player invited you to play. Choose **Accept**.

Your friend is now in the lobby, although a private lobby is not in **Find Games**.

Invitations also work with **Direct Join**. The player invites from a friends list during the match, and the friend travels to the host's map.

## 2. Drag and drop in UMG

The components are in the Palette, category **SteamCore 3**. Each one has a **Style**, like the other SteamCore components.

**SteamCore Friends List** and **SteamCore Invite Friends**:

| Property | What it does |
|---|---|
| Show Title, Show Search, Show Filters, Show Avatars | Turn off the parts that you do not want |
| Default Filter | The first filter: all friends, online, in this game or can be joined |
| Friend Entry Widget Class | Your own rows, see section 5 |

Only **SteamCore Friends List**:

| Property | What it does |
|---|---|
| Show Join, Show Invite | Turn off a button |
| Join Automatically, Invite Automatically | Turn it off to do your own check first, see below |

Only **SteamCore Invite Friends**:

| Property | What it does |
|---|---|
| Show Close | Shows a Close button. It sends **On Closed**, and you hide the list there |
| Show Invite Through Steam | Shows a button that opens Steam's own invite window. The button is only visible on real Steam, when the player is in a game or a lobby |

**SteamCore Invite Notification**:

| Property | What it does |
|---|---|
| Show Avatar | Shows the friend's picture |
| Show Errors | Shows why a join failed |
| Take Focus | Moves keyboard and gamepad focus to the notification when it appears. Off from the start |

**SteamCore Player Avatar**:

| Property | What it does |
|---|---|
| Avatar Size | The picture that is read from Steam: 32, 64 or 184 pixels |
| Display Size | The size on the screen |
| Show Local Player | Shows the player's own picture. If Steam is not ready yet, the picture comes when it is |
| Use Placeholder, Placeholder | Your own picture until Steam has one. Otherwise the first letter of the name is shown |

For any other player, call **Set Player** with the player's ID and name.

To check something before a join, turn off **Join Automatically**:

```text
On Join Requested (Friend)
  > your own check
  > Join Friend            Target: Get SteamCoreFriendsSubsystem
                           Friend Id: Player Id, from Friend
```

![Blueprint graph: Drag and drop in UMG, On Join Requested (Friend)](images/bp-friends-join.png)

## 3. Incoming invitations

**Show Steam Multiplayer Menu** and **SteamCore Multiplayer Menu** show an invitation between the title and the pages. You do not need to add anything.

Add your own **SteamCore Invite Notification** only when the menu is closed, for example during a match, or when you do not use our menu. If you place one beside the menu, turn off **Show Invites** on the menu, or call **Set Show Invites**. Otherwise the invitation is seen twice. **Get Invite Notification** gives you the one in the menu.

**There are two kinds of invitation.** This guide is about an invitation to a game or its lobby. An invitation to a [party](parties.md) brings the player into a group and not into a match. It has a notification of its own, **SteamCore Party Invite Notification**, and SteamCore sorts the two kinds by itself. The finished menu shows both kinds, and **Show Invites** turns off both.

The notification takes no space until there is something to show. It never changes the input mode or the cursor, so let the player click during a match:

```text
On Shown (SteamCore Invite Notification)
  > Set Input Mode Game and UI
  > Set Show Mouse Cursor      on
On Hidden (SteamCore Invite Notification)
  > Set Input Mode Game Only
  > Set Show Mouse Cursor      off
```

![Blueprint graph: Incoming invitations, On Shown (SteamCore Invite Notification)](images/bp-friends-notification.png)

Or let the player answer with two keys:

```text
Input action for Yes
  > Get Join State             Target: Get SteamCoreFriendsSubsystem
      Waiting for Confirm      > Confirm Join
      None                     > Get Newest Invite
                                   True   > Accept Invite     Lobby Id, from the invite
Input action for No
  > Get Join State
      Waiting for Confirm      > Cancel Join
      None                     > Get Newest Invite
                                   True   > Decline Invite    Lobby Id, from the invite
```

![Blueprint graph: Incoming invitations, Input action for Yes, part 1 of 2](images/bp-friends-keys-1.png)

![Blueprint graph: Incoming invitations, Input action for Yes, part 2 of 2](images/bp-friends-keys-2.png)

What happens when the player accepts:

1. SteamCore checks that the lobby still exists, has room and accepts players.
2. If the player is already in a game or a lobby, the player is asked first. **Leave and join** changes game. **Stay** changes nothing and keeps the invitation.
3. The player joins once. Pressing twice, or a repeated answer from Steam, does not travel twice.

| State | Meaning |
|---|---|
| Pending | Waits for an answer |
| Accepting | The player is joining |
| Expired | The lobby is gone. This is found out when the player accepts |
| Declined | The player said no. Steam does not tell the friend |
| Failed | The join failed, for example because the game was full. The friend can invite again |

The newest invitation is shown first, with the number of others below it.

## 4. Who can invite and who can join

Everyone in a lobby or a match can invite, not only the host. When a button is disabled, the list shows the reason, for example "Your game is full." or "This friend is offline."

| Lobby | Friends can join from the list | Friends can accept an invitation |
|---|---|---|
| Public | Yes | Yes |
| Friends Only | Yes | Yes |
| Private | No | Yes |

- **An invitation does not replace a password.** If the match has one, the friend is asked for it, also when the invitation started the game. The invitation does not contain it, so the host tells the friend. See [Match Passwords](match-passwords.md).
- **Sent** means that Steam took the invitation, not that the friend has seen it.
- The same friend can be invited again after 5 seconds.
- The rules for an invitation to a party are different. There the leader invites, and the others only when the party allows it. See [Parties](parties.md#10-invitations).
- Steam decides what a friend's status shows. A friend who hides it can look offline.

## 5. Your own friend row

1. Create a Widget Blueprint with the parent class **SteamCoreFriendEntryWidget**.
2. Build the row. Set what it shows in these events:

```text
On Friend Changed (New Friend)
  > Set Text (Name)            Get Friend Name Text (New Friend)
  > Set Text (Status)          Get Friend Status Text (New Friend)
On Avatar Changed (New Avatar)
  > Is Valid (New Avatar)
      Is Valid                 > Set Brush from Texture (Picture)   New Avatar
      Is Not Valid             > show your own placeholder
On Selected Changed (Is Selected)
  > Set Brush Color            your highlight color when Is Selected
```

![Blueprint graph: Your own friend row, On Friend Changed (New Friend), part 1 of 2](images/bp-friends-row-1.png)

![Blueprint graph: Your own friend row, On Friend Changed (New Friend), part 2 of 2](images/bp-friends-row-2.png)

3. Choose the class in **Friend Entry Widget Class** on the list.

- For controls inside the row, call **Select Friend**, **Join Friend** or **Invite Friend** on the row. A control inside the row needs the mouse or Tab.
- Rows are reused. Set everything the row shows in these events, and clean up in **On Released**.
- Show the name in an ordinary **Text** widget, never in a **Rich Text Block**. A player can write anything in a Steam name.
- **SteamCore Player Avatar** and **SteamCore Friend Entry** inside your row follow the friend of the row.
- A class with another parent gives an error in the Widget Blueprint, and the standard row is used.

## 6. A friends page that is completely yours

Right-click in a graph and choose **Get SteamCoreFriendsSubsystem**. The finished widgets use the same functions.

```text
Event Construct
  > Bind Event to On Friends Changed, On Invites Changed, On Confirm Leave,
    On Join State Changed and On Error
  > Refresh Friends

On Friends Changed
  > Get Friends, or Find Friends (Search, Filter)     one row for each friend
  > Can Join Friend, Can Invite Friend                enable the buttons, or show the Reason
Join button
  > Join Friend
Invite button
  > Invite Friend

On Invites Changed
  > Get Newest Invite
      True                     > show Get Invite Text
      False                    > hide the invitation
Accept button
  > Accept Invite
Decline button
  > Decline Invite

On Confirm Leave (Invite)
  > ask the player             Yes > Confirm Join     No > Cancel Join
On Join State Changed (State)
  > show Get Join State Text
On Error (Error, Message)
  > show the Message
```

![Blueprint graph: A friends page that is completely yours, Event Construct, part 1 of 6](images/bp-friends-page-1.png)

![Blueprint graph: A friends page that is completely yours, Event Construct, part 2 of 6](images/bp-friends-page-2.png)

![Blueprint graph: A friends page that is completely yours, Event Construct, part 3 of 6](images/bp-friends-page-3.png)

![Blueprint graph: A friends page that is completely yours, Event Construct, part 4 of 6](images/bp-friends-page-4.png)

![Blueprint graph: A friends page that is completely yours, Event Construct, part 5 of 6](images/bp-friends-page-5.png)

![Blueprint graph: A friends page that is completely yours, Event Construct, part 6 of 6](images/bp-friends-page-6.png)

| Event | When |
|---|---|
| On Friends Changed | The list, a name, a status or an invite status changed |
| On Invite Received | A new invitation came |
| On Invites Changed | An invitation was added, removed or changed state |
| On Confirm Leave | The player must choose before the current game is left |
| On Join State Changed | A join goes on to the next step, or has ended |
| On Rich Presence Join Requested | See section 8 |
| On Error | Something failed. The message is short and meant for the player |

- Call **Refresh Friends** once in your first menu, also if you only show invitations. It starts the subsystem.
- Do not open a map or call **Join Server** after **Accept Invite** or **Join Friend**. The subsystem does the whole join.
- Always answer **On Confirm Leave**. Without an answer, the join waits.
- Closing a widget loses nothing. A new widget reads **Get Friends**, **Get Invites** and **Get Join State**.

In C++, add `SteamCore3MultiplayerUI` to your `Build.cs`, include `SteamCoreFriendsSubsystem.h` and call `GetGameInstance()->GetSubsystem<USteamCoreFriendsSubsystem>()`. The Slate widgets are in `Public/Slate`.

## 7. Pictures

Use **SteamCore Player Avatar**, or choose **Get SteamCoreAvatarSubsystem** and call **Get Avatar**. It gives nothing until Steam has loaded the picture. Then **On Avatar Changed** tells you to call it again.

Pictures are shared between all widgets. At most 256 pictures or 16 MB are kept, and the ones that have not been used for the longest time are removed first. Do not keep a picture in your own variable for long. Call **Get Avatar** again.

This shows the picture of one player in an image of your own:

```text
Event Construct
  > Bind Event to On Avatar Changed    Target: Get SteamCoreAvatarSubsystem
  > Show Picture

Show Picture (a custom event)
  > Get Avatar                          Player Id, Size: Large
  > Is Valid
      Is Valid  > Set Brush from Texture

On Avatar Changed
  > Show Picture
```

![Blueprint graph: Event Construct](images/bp-more-avatar.png)

## 8. Invitations from Steam

| What Steam sends | What SteamCore does |
|---|---|
| An invitation to a lobby | Shows it and waits for the player's answer |
| An invitation to a party | Gives it to the **SteamCore Player Party** subsystem, which sends **On Party Invite Received**. It is not in **Get Invites**, and **On Invite Received** does not come. If nothing in your game uses the party when the invitation comes, it can be shown as an invitation to a game for a moment, until Steam has told what it is |
| The player accepted in the Steam overlay, or chose Join Game in Steam's friends list | Joins without asking again. Only leaving a current game needs a confirmation |
| The player accepted an invitation to a dedicated server, or chose Join Game for a friend who is on one | Sends **On Rich Presence Join Requested**, and joins the server. Only leaving a current game needs a confirmation |
| A join through your own rich presence text | Only sends **On Rich Presence Join Requested**. You decide what to do |

On a dedicated server, friends are invited with the same buttons as in a lobby. SteamCore also sets the presence value `connect`, so that friends see **Join Game** in Steam. See [Dedicated Servers](dedicated-servers.md#friends-follow-to-the-server).

The list also works the other way. A friend who plays on a dedicated server that allows invites can be joined with **Join Friend**, like a friend in a lobby. Such a friend has **Server Address** in **SteamCore Friend**, and no **Lobby ID**. If your own rows read **Lobby ID**, use **Is Friend Joinable** to decide if the button is shown.

For a text of your own, set `connect` with **Set Presence Value**, see [Steam Online Subsystem](../developer-tools/online-subsystem.md). SteamCore never changes your value. You do not need it when the game uses lobbies.

The **Connect** text in the last event comes from outside your game. Never run it as a command, and never give it to **Open Level**.

If your own code or another plugin already joins after an accepted invitation, to a lobby or to a server, call **Set Join Accepted Invites** with off when your first menu opens. Otherwise both try to join. Do not call it in the Game Instance's **Event Init**, because the subsystem does not exist yet.

### When the invitation starts the game

If the game is not running, Steam starts it with `+connect_lobby` and the number of the lobby, or with `+connect_server` and the address of the server. SteamCore reads it once and joins without asking again.

This happens when the player is signed in and the first friends component is on the screen. The finished menu is enough if **Show Invites** is on. In your own UI, call **Refresh Friends** in the first menu.

- The editor ignores both.
- An invitation to a [party](parties.md) needs no friends component. The player joins the party as soon as the player is signed in.
- Your own rich presence text on the command line is not read.
- A start with `+connect_lobby` has been tested on real Steam with two accounts, but our test started the game, not Steam. **A game that Steam starts from an invitation, a start with `+connect_server`, and a build installed from the Steam library have not been tested yet.** Test them before release.

## 9. Input and focus

- Call **Focus First Control** on a list or a notification if players use a gamepad or a keyboard.
- Arrows, Tab, the D-pad and the left stick move between the controls. Enter or a double click on a friend joins, or invites when the list has no Join button.
- Escape and the gamepad's back button close **SteamCore Invite Friends**. In the notification they mean **Stay** on the question and **OK** on an error. They never decline an invitation.
- When the notification disappears, focus goes back to where it was.
- Buttons in a new notification ignore presses for half a second, so that nobody answers by mistake.

## 10. In the editor and on Steam

Friends and invitations need Steam. Local matchmaking has no friends, and the list says so. A [party](parties.md) can invite the players in the other windows there.

| Where | What you can test |
|---|---|
| The Designer in UMG | How the list and the notifications look, with made-up friends marked **Preview** |
| Play In Editor with **Enable Local Matchmaking in PIE** on | That your menu works when there are no friends to show |
| Play In Editor with it off, and Steam running | Your own friends list, with names and pictures |
| The packaged game, two Steam accounts that are friends, on two computers | Invitations, **Join Friend** and the Steam overlay |

**Only the last one shows that invitations work.** Test it before release.

## 11. When something does not work

| Message | Usual reason |
|---|---|
| Steam is not available. Start Steam, sign in and try again. | Steam is not running, or you play in the editor with **Enable Local Matchmaking in PIE** on |
| Host or join a game before you invite friends. | The player is not in a lobby or a match |
| This server does not allow invites. | The server's session has `bAllowInvites` off |
| This game is on your local network, so Steam friends cannot be invited to it. | Friends find it with a LAN search |
| Local matchmaking cannot invite friends to a server. | Test it with real Steam |
| This friend is not in a lobby that you can join. | The lobby is private, the friend is not in one, or the friend's server does not allow invites |
| This lobby is no longer available. | Everyone has left it |
| The match has started and does not accept new players. | **Allow Join During Match** is off |
| Your current game could not be left in time. | Try again. The log category `LogSteamCoreMultiplayer` has more |

| Problem | Do this |
|---|---|
| The invitation is seen twice | Turn off **Show Invites** on the menu, or remove your own notification |
| Nothing is shown during a match | Add **SteamCore Invite Notification** to a widget that is on the screen during the match |
| Accept leads nowhere, and the match has a password | The question is not on the screen. Put **SteamCore Password Prompt** beside the notification |
| The buttons cannot be clicked | Show the cursor in **On Shown**, see section 3 |
| Accept in Steam does nothing during a match | The player must confirm, but nothing asks. Show a notification, or handle **On Confirm Leave** |
| The game joins twice after Accept in Steam | Two systems handle the event. See **Set Join Accepted Invites** in section 8 |
| The status is "Status unknown" | Steam has not sent the friend's status |

## 12. Good to know

- At most 20 invitations are kept. They are not saved when the game closes.
- Invitations from players that the user has blocked are ignored.
- **SteamCore Friends List** and a notification can show the same question at the same time. An answer in either of them is enough.
- A dedicated server does not create the subsystems.
- All texts can be translated, see [Translate the menu](multiplayer-menu.md#translate-the-menu).
- The Designer shows made-up friends marked **Preview**. They never appear in the game, and the Designer never contacts Steam.
