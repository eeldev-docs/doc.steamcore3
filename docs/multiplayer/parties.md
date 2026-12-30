---
sidebar_label: Parties
sidebar_position: 1.5
format: md
---

# Parties

A party is a small group of players who go from game to game together. One player makes the party and invites the others. The party leader then hosts, joins or searches, and everybody comes along. After the match the group is still there and can play again.

| You want | Use | C++ needed |
|---|---|---|
| A finished menu with a party page | **SteamCore Multiplayer Menu** in the UMG Palette. The button **Party** is there from the start | No |
| Only the party, inside your own menu | **SteamCore Party Panel** | No |
| Our party with your own player rows | **Party Member Widget Class** on the menu or the panel | No |
| A party menu that is completely yours | The **SteamCore Player Party** subsystem, see section 5 | No |
| The party from C++, with or without a menu | The same subsystem, see [Party, Quick Play and reconnect in C++](party-in-cpp.md) | Yes |

Set up the project first, as in section 1 of [SteamCore Multiplayer UI](multiplayer-menu.md). This version is built for Unreal Engine 5.9. It has automatic tests with several players in local matchmaking and with a stand-in for Steam. **It has not been tested with real Steam accounts yet.**

## 1. What a party is

A player can be in a party, in a lobby and in a match at the same time. They are three different things, and each of them ends by itself:

| | Party | Lobby before a match | Match |
|---|---|---|---|
| What it is | A group with room for 2 to 16 players who want to play together | A room where the players of one match wait, choose the map and chat | The map that the players are on |
| Begins with | **Create Party**, or an invitation that the player accepts | **Host Game** with **Start Mode** set to **Lobby Before Match** | **Host Game**, **Join Server**, **Quick Play** or **Start Game** in the lobby |
| Ends with | **Leave Party** or **Disband Party**, or when the game is closed | **Leave Lobby** or **Leave Game** | **Leave Game**, or when the host leaves |
| Who can come in | Only players with an invitation | Players who find it, friends, or players with an invitation, as the host decides | Players who joined the lobby or the game |
| When the match ends | The party stays | The lobby stays, if there was one | |
| Guide | This one | [SteamCore Multiplayer Lobby](lobbies.md) | [SteamCore Multiplayer UI](multiplayer-menu.md) |

- **Leaving the game never leaves the party.** Leaving the party does not leave a match or a lobby that the party has reached. If the party is still on its way into a game, that start ends, and the player who left goes back to the menu.
- **The party leader and the host of the match are not the same thing.** The leader can take the party to a game that somebody else hosts.
- **Ready in the party and Ready in a lobby are two different answers.** If the party goes to a game with a lobby, each player chooses Ready there again.
- The party does not live longer than the game program. If a player closes the game, that player is not in the party the next time.

### The party is not a Steam party beacon

The nodes in **SteamCore > Parties**, such as **Create Beacon** and **Join Party**, are Steam's party beacons. They tell a Steam chat group that you look for players. They are older, and they keep their meaning. [More Steam Services](../steam-features/more-steam-services.md#4-party-beacons) describes them.

The nodes for the party in this guide are in **SteamCore 3 > Party**. If you search for "Join Party" in a graph, you find both:

| Node | What it does |
|---|---|
| **Join Party** | Follows a Steam party beacon. It has nothing to do with this guide |
| **Join Party Game** | Joins the game that your party is in |

## 2. Guide 1: use the finished menu

You need the finished menu, a menu map and a map to play on. Section 2 or 3 of [SteamCore Multiplayer UI](multiplayer-menu.md) shows how to make them. You do not need Steam for this guide.

### Step 1: look at the menu

1. Open the Widget Blueprint with your **SteamCore Multiplayer Menu** and select the menu.
2. Check that **Maps** has at least one map, and that **Max Players** is at least as large as the party.
3. Check these properties in the Details panel:

| Property | Default | What the player sees |
|---|---|---|
| Show Party | On | The button **Party**, and the page behind it |
| Party Options | See section 7 | The size and the rules of a new party |
| Show Quick Play | On | The button **Quick Play** on the first page and on the party page |
| Quick Play Options | See [Quick Play](quick-play.md) | What to look for. Turn on **Host if No Games Found** if Quick Play may host |
| Show Quick Play Progress | On | A box that shows how far each player has come when a game starts |
| Show Rejoin Last Game | On | The button **Rejoin Last Game**, only when there is a game to go back to |
| Show Reconnect | On | A box when the connection is lost and the game tries again. The menu does not turn on automatic reconnect, see [Reconnect and Rejoin](reconnect-and-rejoin.md) |
| Show Invites | On | Invitations, both to a game and to a party |
| Show Voice | Off | The button **Voice Chat** and a page with the microphone and the volume, see [SteamCore Voice Chat](voice-chat.md) |
| Party Text, Quick Play Text, Rejoin Text, Voice Text | | The texts on the buttons |

If you use the node **Show Steam Multiplayer Menu** instead, call **Set Show Party**, **Set Party Options**, **Set Quick Play Options** and the other setters on the menu that the node returns.

### Step 2: play with two windows

1. Turn on **Project Settings > Plugins > SteamCore 3 > Enable Local Matchmaking in PIE**.
2. Open the menu next to the Play button. Set **Number of Players** to 2 and **Net Mode** to **Play Standalone**. In **Advanced Settings**, keep **Run Under One Process** on.
3. Press Play. In the first window: **Party**, then **Create Party**.
4. In the first window: **Invite Friends**. The player in the other window is in the list. Choose **Invite** beside the name, and then **Close**.
5. In the second window an invitation comes up. Choose **Accept**. Then choose **Party** and **Ready**.
6. In the first window: **Host Game**, choose the map and choose **Host**.

Both players are now on your map. The leader became the host, and the other player followed without looking for the game.

7. Show the menu again in the game, for example from a pause key. Choose **Party** and **Return to Party** in the first window. Both players come back to the menu map and are still in the party.
8. The second player chooses **Ready** again, and the leader starts the next match.

### What the leader sees

| On the page | What it does |
|---|---|
| Map, mode, size and the rule for Ready | What the party wants to play. The others see the choice |
| **Quick Play** | Searches for a game with room for everybody. It uses the map and the mode of the party |
| **Host Game** | Opens the page **Host Game**, with the map and the mode of the party chosen. **Host** takes the party along |
| **Find Games** | Opens the list of games. **Join** takes the party along |
| **Invite Friends** | The list of players to invite, and **Invite through Steam** |
| **Make Leader**, **Remove** | For the selected player |
| **Mute** and the volume | For the selected player, while you can hear that player |
| **Cancel Invitation** | For the selected invited player |
| **Cancel** | While a game starts. It stops the start for everybody |
| **Return to Party** | During a match. It takes everybody back. The host of the match also reads that the game ends for everyone when the host leaves it |
| **Leave Party** | The next player becomes the leader |
| **Disband Party** | The party ends for everybody |

### What a guest sees

| On the page | What it does |
|---|---|
| **Ready**, **Not Ready** | The answer to the leader |
| **Cancel** | While a game starts. The guest says no, and everybody comes back |
| **Join Party Game** | When the party is in a game and this player is not |
| **Return to Party** | During a match. Only this player goes back. If this player is the host of the match, the game ends for everyone, and the page says so |
| **Mute** and the volume | For the selected player, while you can hear that player |
| **Leave Party** | Leaves the party. A match goes on |

- When a button is disabled, the reason is shown, for example "Not ready:" and the names.
- On the first page of a guest, **Quick Play**, **Host Game** and **Find Games** are off. "The party leader starts games for the party. Leave the party to play on your own."
- The button on the first page counts the players, for example **Party (2/4)**.
- **Back** and closing the menu never leave the party.
- **Leave Party** asks first when the leader leaves other players behind. **Disband Party** always asks.

### Turn the features off

| You do not want | Turn off |
|---|---|
| The party | **Show Party**. The invitations to a party are then not shown either |
| Quick Play | **Show Quick Play** |
| The box with the progress | **Show Quick Play Progress**. A start that failed is then shown as an ordinary text in the menu. A start that the leader cancelled is not shown |
| Rejoin Last Game | **Show Rejoin Last Game** |
| The box for a lost connection | **Show Reconnect**. Reconnect itself is off until your game turns it on |
| That a guest is blocked on a page of yours | **Play with Party** on **SteamCore Host Game** or **SteamCore Server Browser** in that page. The page then starts games only for the player who presses the button |

**A menu that you made before goes on working.** Your own pages, texts, events and settings keep their meaning. The menu gets the new buttons **Party**, **Quick Play** and, when there is a game to go back to, **Rejoin Last Game**. Turn them off as in the table if you do not want them. For a player who is not in a party, **Host Game**, **Find Games** and **Leave Game** do what they always did.

### Your own party page in the finished menu

Choose a Widget Blueprint in **Party Widget Class**. The menu keeps its title, its Back button and its other pages.

- The page can contain **SteamCore Party Panel** with your own graphics around it. The menu finds the panel, so **Host Game** and **Find Games** in it open the pages of the menu. The menu turns off **Host Automatically** on that panel, so **Host Game** never hosts at once there.
- The panel in your page has its own settings. Set **Maps**, **Game Modes**, **Party Options**, **Quick Play Options** and **Style** there. Turn on **Show Find Games** if you want that button.
- A page without our panel uses the subsystem, as in section 5.

## 3. The single widgets

All of them are in the Palette under **SteamCore 3**. They use the same party, so you can place one or several of them, in any widget.

| Widget | What it shows |
|---|---|
| **SteamCore Party Panel** | The whole party page |
| **SteamCore Party Member** | One player with picture, status and voice |
| **SteamCore Party Invite Friends** | The players to invite |
| **SteamCore Party Invite Notification** | An invitation to a party, with **Accept** and **Decline** |
| **SteamCore Quick Play Progress** | What happens while a game starts, for one player or the party |
| **SteamCore Reconnect Dialog** | The attempts after a lost connection |

None of them changes the input mode or the mouse cursor. Show the cursor yourself, as in section 3 of [SteamCore Multiplayer UI](multiplayer-menu.md).

### SteamCore Party Panel

| Property | Default | What it does |
|---|---|---|
| Maps, Game Modes | Empty | What the leader can choose. With no maps, the leader sees no choice of map |
| Party Options | See section 7 | The options for **Create Party** |
| Quick Play Options | See [Quick Play](quick-play.md) | The options for the button **Quick Play** |
| Host Options | | The options for the button **Host Game** |
| Show Create Party | On | The button for a player without a party |
| Show Goal | On | The map and the mode |
| Show Invite Friends | On | The button and the list |
| Show Quick Play, Show Host Game | On | The buttons for the leader |
| Show Find Games | **Off** | A button that only sends **On Find Games Requested**. You show the list of games |
| Show Rules | On | The size and the rule for Ready |
| Show Voice | On | The row for voice in the party. It is hidden when voice chat is turned off for the project |
| Show Free Slots | On | A row for each free place |
| Quick Play Automatically | On | The button starts Quick Play. Turn it off to do it yourself in **On Quick Play Requested** |
| Host Automatically | On | The button hosts with **Host Options**. Turn it off to do it yourself in **On Host Game Requested** |
| Party Member Widget Class | Empty | Your own rows, see section 4 |

Each property has a node with **Set** before the name, so you can change it while the game runs.

- The map and the mode that the leader has chosen for the party are used instead of those in **Quick Play Options** and **Host Options**. If neither has a map, the panel hosts the first one in **Maps**.
- **On Quick Play Requested** and **On Host Game Requested** come on each press, also when the panel starts the game itself. Do not start it again there.
- **Invite Friends** on the panel opens the list, **Close Invite Friends** closes it, and **Is Invite Friends Open** tells which one is shown.
- In the panel there is no choice for **Members Can Invite**. Set it in **Party Options**, or call **Set Party Rules**.

A small menu with only the panel needs one map and one node. The button **Host Game** in the panel then hosts, and the others follow:

```text
Event Construct
  > Set Maps                   Target: SteamCore Party Panel
                               In Maps: Make Array
                                          Make Steam Core Map Option   Map: Arena   Display Name: Arena
```

![Blueprint graph: SteamCore Party Panel, Event Construct](images/bp-party-maps.png)

Add **SteamCore Party Invite Notification** beside it, so that a player who is in no party can answer an invitation from any page. The panel also shows the open invitations when the player has no party.

### SteamCore Party Invite Friends

| Property | Default | What it does |
|---|---|---|
| Show Title, Show Search, Show Avatars, Show Close | On | The parts of the list |
| Show Invite Through Steam | On | A button that opens Steam's own window. It is hidden when that is not possible |

Hide the list yourself when the player closes it:

```text
On Closed (SteamCore Party Invite Friends)
  > Set Visibility             Target: the list   Collapsed
```

![Blueprint graph: SteamCore Party Invite Friends, On Closed (SteamCore Party Invite Friends)](images/bp-party-invitefriends.png)

**Refresh Players** reads the list again. **Set Search** and **Get Search** are for a search box of your own.

### SteamCore Party Invite Notification

The notification takes no space until there is an invitation. It shows the newest one and how many more there are. It also asks before the player leaves other players, or invitations that nobody has answered, in the party that the player is in now.

| Property | Default | What it does |
|---|---|---|
| Show Avatar | On | The picture of the player who invites |
| Show Errors | On | Also shows that an invitation has expired, was withdrawn or did not work |
| Take Focus | Off | Gives the notification the focus for a gamepad or the keyboard when it comes |

During a match the player has no mouse cursor, so give it back while the notification is shown:

```text
On Shown (SteamCore Party Invite Notification)
  > Set Input Mode Game and UI
  > Set Show Mouse Cursor      on
On Hidden (SteamCore Party Invite Notification)
  > Set Input Mode Game Only
  > Set Show Mouse Cursor      off
```

![Blueprint graph: SteamCore Party Invite Notification, On Shown (SteamCore Party Invite Notification)](images/bp-party-notification.png)

Do not place it beside the finished menu when **Show Invites** is on there. Otherwise the player sees the invitation twice.

### SteamCore Quick Play Progress and SteamCore Reconnect Dialog

Drag them into a widget that is always on the screen in your menu map. They are invisible until something happens. **Cancel** stops the start or the attempts, and **Dismiss** hides a result. [Quick Play](quick-play.md) and [Reconnect and Rejoin](reconnect-and-rejoin.md) describe them.

For a party, **Show Members** on **SteamCore Quick Play Progress** shows each player with **Waiting**, **Joining...**, **Entering the password** or **Connected**. The box also comes up for the guests when the leader starts.

## 4. Your own player row

1. Create a Widget Blueprint with the parent class **SteamCorePartyMemberWidget**.
2. Build the row. Set what it shows in these events:

```text
On Member Changed (New Member)
  > Set Text (Name)            Name, from New Member
  > Set Visibility (Crown)     visible when Is Leader, from New Member
  > Set Text (Status)          your own text, see the table below
On Avatar Changed (New Avatar)
  > Is Valid (New Avatar)
      Is Valid                 > Set Brush from Texture (Picture)   New Avatar
      Is Not Valid             > show your own placeholder
On Selected Changed (Is Selected)
  > Set Brush Color            your highlight color when Is Selected
```

![Blueprint graph: Your own player row, On Member Changed (New Member), part 1 of 2](images/bp-party-row-1.png)

![Blueprint graph: Your own player row, On Member Changed (New Member), part 2 of 2](images/bp-party-row-2.png)

3. Choose the class in **Party Member Widget Class** on the menu or the panel.

Choose the status text from the first line that fits:

| New Member has | Show |
|---|---|
| **Presence** is **Disconnected** or **Reconnecting** | The player has lost the connection to the party, or is on the way back to a match |
| **Join Status** is not **None** | How far the player has come in the start: **Waiting**, **Joining**, **Entering Password**, **In Lobby**, **Connected**, **Failed** or **Cancelled** |
| **Presence** is not **In Menu** | Where the player is: **Joining**, **In Lobby** or **In Match** |
| **Is Leader** | Party leader |
| **Is Ready** | Ready |
| None of these | Not ready |

No node turns **Join Status** or **Presence** into a text. Use the engine's **Select** node with the value as **Index**, and write a text for each choice.

- A click selects the row, and the leader then finds **Make Leader** and **Remove** in the panel. For buttons inside the row, call **Make Leader** and **Remove Member** on the row, and show them only when **Can Manage Member** is true. To select from your own control, call **Select Member**.
- A button inside the row needs the mouse or Tab. **Make Leader** and **Remove** in the panel work with a gamepad for the selected player.
- The picture often comes later than the name. In local matchmaking there is no picture.
- Rows are reused. Set everything the row shows in these events, and clean up in **On Released**.
- Show the name in an ordinary **Text** widget, never in a **Rich Text Block**. A player can write anything in a Steam name.
- You can put our row, **SteamCore Party Member**, inside your own. It follows the player of the row. Outside a row it shows nothing until you call **Set Member**. **Show Voice** on it turns off the sign for voice.
- A class with another parent, an abstract class or a row that contains the party panel gives an error in the Widget Blueprint, and the standard row is used.

## 5. Guide 2: build your own party menu in UMG

This menu has nothing from us in the Designer except the password question. The subsystem does the work, and the finished widgets use the same functions.

Right-click in a graph and choose **Get SteamCorePartySubsystem**. The placed node is called **SteamCore Player Party**. Drag from its pin and search for the node that you want. **Every Target below is that subsystem, unless something else is written.**

### Step 1: a row for a player in the party

Create a Widget Blueprint named `WBP_PartyMemberRow` with a **Text** named `NameText` and a **Text** named `StatusText`. Turn on **Is Variable** for both. Create a variable:

| Variable | Type | Turn on |
|---|---|---|
| `Member` | **Steam Core Party Member** | **Instance Editable** and **Expose on Spawn** |

```text
Event Construct
  > Set Text (NameText)        Name, from Member
  > Set Text (StatusText)      your own text, from the table in section 4
```

![Blueprint graph: Step 1: a row for a player in the party, Event Construct](images/bp-partymemberrow.png)

### Step 2: a row for a player to invite

Create a Widget Blueprint named `WBP_PartyPlayerRow` with a **Text** named `NameText` and a **Button** named `InviteButton`. Create a variable:

| Variable | Type | Turn on |
|---|---|---|
| `Player` | **Steam Core Party Player** | **Instance Editable** and **Expose on Spawn** |

```text
Event Construct
  > Set Text (NameText)        Name, from Player

On Clicked (InviteButton)
  > Invite to Party            Member Id: Member Id, from Player
```

![Blueprint graph: Step 2: a row for a player to invite, Event Construct](images/bp-partyplayerrow.png)

### Step 3: the menu

Create a Widget Blueprint named `WBP_MyPartyMenu` with these parts. Turn on **Is Variable** for all of them.

| Type | Names |
|---|---|
| **Button** | `CreateButton`, `ReadyButton`, `HostButton`, `QuickPlayButton`, `CancelButton`, `JoinGameButton`, `ReturnButton`, `LeaveButton` |
| **Vertical Box** | `Members`, `Players` |
| **Text** | `MessageText` |
| **Vertical Box** named `InviteBox` | A **Text** named `InviteText`, and the buttons `AcceptButton` and `DeclineButton` |
| **SteamCore Password Prompt** | No name needed. It is invisible until a game asks for a password |

Create two variables: `InviteId` of the type **String** and `LeaveParty` of the type **Boolean**.

**Bind the events and show what is already there.** The subsystem lives as long as the game, so a new menu starts by reading the state. That is what brings the party back on the screen after a match.

```text
Event Construct
  > Bind Event to On Party Changed                    Event: Show Party
  > Bind Event to On Party Left                       Event: Show Left
  > Bind Event to On Party State Changed              Event: Show State
  > Bind Event to On Party Attempt Started            Event: Show Start
  > Bind Event to On Party Attempt Changed            Event: Show Start
  > Bind Event to On Party Attempt Finished           Event: Show Result
  > Bind Event to On Party Invite Received            Event: Show Invite
  > Bind Event to On Party Invite Changed             Event: Check Invite
  > Bind Event to On Party Invite Needs Confirmation  Event: Ask to Leave
  > Bind Event to On Invitable Players Changed        Event: Show Players
  > Bind Event to On Party Error                      Event: Show Error
  > Bind Event to On Quick Play Finished              Event: Show Quick Play Result
                                                      Target: Get SteamCoreMultiplayerSubsystem
  > Bind Event to On State Changed                    Event: Show Game State
                                                      Target: Get SteamCoreMultiplayerSubsystem
  > Set Visibility (InviteBox)                        Collapsed
  > Set Text (MessageText)                            Get Last Party Error Message
  > Refresh Invitable Players
  > run Show Party and Show Players once, and Show Invite if Get Newest Party Invite returns true
```

![Blueprint graph: Step 3: the menu, Event Construct](images/bp-party-menu-start.png)

**The players in the party.** **On Party Changed** comes last each time something in the party has changed, so read the players there. It does not come when **Create Party** has begun or has failed, so the buttons also need the other events:

```text
Show Party
  > Clear Children             Target: Members
  > Get Party Members
  > For Each Loop
      > Create Widget          Class: WBP_PartyMemberRow   Member: Array Element
      > Add Child              Target: Members             Content: the new row
  > turn the buttons on or off, see the table below
Show State (State)
  > turn the buttons on or off
Show Start (Attempt)
  > Set Text (MessageText)     empty
  > turn the buttons on or off
Show Game State (State)
  > turn the buttons on or off
```

![Blueprint graph: Step 3: the menu, Show Party, part 1 of 3](images/bp-party-menu-show-1.png)

![Blueprint graph: Step 3: the menu, Show Party, part 2 of 3](images/bp-party-menu-show-2.png)

![Blueprint graph: Step 3: the menu, Show Party, part 3 of 3](images/bp-party-menu-show-3.png)

| Button | On when | Reason to show when it is off |
|---|---|---|
| `CreateButton` | **Can Create Party** | **Reason** |
| `ReadyButton` | **Can Set Party Ready** | **Reason** |
| `HostButton`, `QuickPlayButton` | **Can Start Party Game** | **Reason**, for example who is not ready |
| `CancelButton` | **Is Busy** or **Is Quick Play Active** on the **SteamCore Multiplayer** subsystem, or **Phase** from **Get Party Attempt** is **Searching**, **Hosting**, **Joining** or **Waiting for Party** | |
| `JoinGameButton` | **Can Join Party Game** | **Reason** |
| `ReturnButton` | **Can Return to Party** | **Reason** |
| `LeaveButton` | **Get Party State** is not **None** | |

**Get Party Attempt** keeps the last result, so look at **Phase** and not only at its **Return Value**.

**Create a party and invite.**

```text
On Clicked (CreateButton)
  > Create Party               Options: Make Steam Core Party Options
                                          Max Members: 4   Everyone Must be Ready: on

Show Players
  > Clear Children             Target: Players
  > Get Invitable Players
  > For Each Loop
      > Create Widget          Class: WBP_PartyPlayerRow   Player: Array Element
      > Add Child              Target: Players             Content: the new row
```

![Blueprint graph: Step 3: the menu, On Clicked (CreateButton)](images/bp-party-menu-create.png)

**Accept an invitation, with the question.** If the player would leave other players, or invitations that nobody has answered, **Accept Party Invite** does nothing yet. It sends **On Party Invite Needs Confirmation**, and you ask the player. A player who is alone in a party leaves it without a question.

```text
Show Invite (Invite)
  > save Invite Id, from Invite, in InviteId, and turn LeaveParty off
  > Set Text (InviteText)      Sender Name, from Invite, and "invited you to a party"
  > Set Visibility (InviteBox)   Visible

Ask to Leave (Invite)
  > save Invite Id, from Invite, in InviteId, and turn LeaveParty on
  > Set Text (InviteText)      "Leave your party and join" and Sender Name, from Invite
  > Set Visibility (InviteBox)   Visible

On Clicked (AcceptButton)
  > Accept Party Invite        Invite Id: InviteId   Leave Current Party: LeaveParty

On Clicked (DeclineButton)
  > Decline Party Invite       Invite Id: InviteId

Check Invite (Invite)
  > Branch                     Condition: Invite Id, from Invite, is InviteId,
                                          and State, from Invite, is not Pending or Accepting
      True                     > Set Visibility (InviteBox)   Collapsed
```

![Blueprint graph: Step 3: the menu, Show Invite (Invite), part 1 of 4](images/bp-party-menu-invites-1.png)

![Blueprint graph: Step 3: the menu, Show Invite (Invite), part 2 of 4](images/bp-party-menu-invites-2.png)

![Blueprint graph: Step 3: the menu, Show Invite (Invite), part 3 of 4](images/bp-party-menu-invites-3.png)

![Blueprint graph: Step 3: the menu, Show Invite (Invite), part 4 of 4](images/bp-party-menu-invites-4.png)

**Decline Party Invite** answers no to the invitation, also after the question. To let the player stay in the party and keep the invitation, only hide `InviteBox`.

**Ready.**

```text
On Clicked (ReadyButton)
  > Set Party Ready            Ready: NOT Is Ready, from Get Local Party Member
```

![Blueprint graph: Step 3: the menu, On Clicked (ReadyButton)](images/bp-party-menu-ready.png)

The leader does not choose Ready. The leader's answer is to start.

**Start a game.** The leader has three ways. All of them take the whole party along:

```text
On Clicked (HostButton)
  > Host as Party              Options: Make Steam Core Host Options
                                          Map: Arena   Max Players: 4   Server Name: My game

On Clicked (QuickPlayButton)
  > Quick Play                 Target: Get SteamCoreMultiplayerSubsystem
                               Options: Make Steam Core Quick Play Options
                                          Host if No Games Found: on
                                          Host Options: Make Steam Core Host Options
                                                          Map: Arena   Max Players: 4   Server Name: My game

On Clicked (CancelButton)
  > Cancel                     Target: Get SteamCoreMultiplayerSubsystem
```

![Blueprint graph: Step 3: the menu, On Clicked (HostButton), part 1 of 2](images/bp-party-menu-play-1.png)

![Blueprint graph: Step 3: the menu, On Clicked (HostButton), part 2 of 2](images/bp-party-menu-play-2.png)

The third way is a game from a list. Take `WBP_GameRow` from section 7 of [SteamCore Multiplayer UI](multiplayer-menu.md) and change its Join button:

```text
On Clicked (JoinButton) in WBP_GameRow
  > Branch                     Condition: Is in Party
      True                     > Join as Party   Server: Server
      False                    > Join Server     Target: Get SteamCoreMultiplayerSubsystem   Server: Server
```

![Blueprint graph: Step 3: the menu, On Clicked (JoinButton) in WBP_GameRow](images/bp-party-menu-join.png)

- **Host Game** and **Join Server** start a game only for the player who calls them. For the party, use **Host as Party** and **Join as Party**. **Quick Play** is the same node for one player and for a party.
- **Max Players** must be at least the number of players in the party.
- The guests need no nodes for this. Their games follow by themselves.

**The password question.** A game with a password asks every player, also when they are in the same party. **SteamCore Password Prompt** does that. The leader's password is never sent to the others. To host with a password, call **Host as Party with Password**. If the leader already knows the password of a game, call **Join as Party with Password**. The guests are asked in both cases. [Match Passwords](match-passwords.md) shows how to make a box of your own.

**During and after the match.**

```text
On Clicked (JoinGameButton)
  > Join Party Game

On Clicked (ReturnButton)
  > Return to Party

On Clicked (LeaveButton)
  > Leave Party
```

![Blueprint graph: Step 3: the menu, On Clicked (JoinGameButton)](images/bp-party-menu-game.png)

**Say what went wrong.**

```text
Show Error (Error, Message)
  > Set Text (MessageText)     Message

Show Left (Reason)
  > Branch                     Condition: Reason is not Left
      True                     > Set Text (MessageText)   Get Last Party Error Message

Show Result (Succeeded, Attempt)
  > Branch                     Condition: Succeeded
      False                    > Set Text (MessageText)   Message, from Attempt

Show Quick Play Result (Succeeded, Status)
  > Branch                     Condition: Succeeded
      False                    > Set Text (MessageText)   Message, from Status
```

![Blueprint graph: Step 3: the menu, Show Error (Error, Message), part 1 of 2](images/bp-party-menu-results-1.png)

![Blueprint graph: Step 3: the menu, Show Error (Error, Message), part 2 of 2](images/bp-party-menu-results-2.png)

| Event | What it tells |
|---|---|
| **On Party Error** | A call was refused, an invitation could not be sent, or the player could not get into a party |
| **On Party Left** | The player is no longer in the party. If the leader removed the player or closed the party, or the connection was lost, **Get Last Party Error Message** has the text. **On Party Error** does not come then |
| **On Party Attempt Finished** | How a start ended, for the leader and for every guest. A failed start sends no **On Party Error** |
| **On Quick Play Finished** | How Quick Play ended, only for the player who pressed the button. It also comes when Quick Play was refused at once |
| **On Error** on the **SteamCore Multiplayer** subsystem | Everything else about the match, for example that the host left |

### Step 4: show it

Show `WBP_MyPartyMenu` with the nodes in section 3, step 3, of [SteamCore Multiplayer UI](multiplayer-menu.md), and give the control back on the map that you play on, as in step 4 there. To let the players go back to the party, open the same widget with a key during the match.

### Step 5: try it

Play with two or more windows, as in section 2 of this guide.

**A player in another window can be found only when that player's game uses the party.** Each of these makes the game use it:

- **On Party Invite Received** or **On Invitable Players Changed** is bound.
- **Refresh Invitable Players** or **Create Party** has been called. A node that only reads, such as **Get Party State** or **Can Create Party**, is not enough.
- **SteamCore Party Panel**, **SteamCore Party Invite Friends** or **SteamCore Party Invite Notification** is on the screen, or the finished menu with **Show Party** and **Show Invites** on.

The menu above does the first two in **Event Construct**. If you bind the events later, for example when a page opens, the player is not in anyone's list until then. On Steam the list is the friends list, so this does not decide who is shown. There, bind **On Party Invite Received** in your first menu, so that an invitation is shown when it comes.

**Refresh Invitable Players** reads the list again. While **On Invitable Players Changed** is bound, the list follows changes by itself, about once a second.

## 6. What each node does

| The player wants to | Call | Ask first |
|---|---|---|
| Make a party | **Create Party** | **Can Create Party** |
| Invite a player from the list | **Invite to Party** | **Can Invite to Party** |
| Invite a Steam friend by Steam ID | **Invite Friend to Party** | **Can Invite to Party** |
| Invite in Steam's own window | **Open Party Invite Overlay** | **Can Open Party Invite Overlay** |
| Take back an invitation | **Cancel Party Invite** | **Can Cancel Party Invite** |
| Answer an invitation | **Accept Party Invite**, **Decline Party Invite** | **Can Accept Party Invite**. **Leaves Current Party** says that the player must be asked |
| Be ready, or not | **Set Party Ready** | **Can Set Party Ready** |
| Change the size, the rules or what to play | **Set Party Size**, **Set Party Rules**, **Set Party Goal** | **Can Change Party** |
| Give the party to another player | **Promote Party Leader** | **Can Promote Party Leader** |
| Remove a player | **Remove Party Member** | **Can Remove Party Member** |
| Start a game together | **Host as Party**, **Join as Party**, **Quick Play** | **Can Start Party Game** |
| Stop a start, or say no to it | **Cancel Party Start** | |
| Go to the game of the party | **Join Party Game** | **Can Join Party Game** |
| Go back | **Return to Party** | **Can Return to Party** |
| Talk with the party | **Use Party Voice** | **Can Use Party Voice** |
| Leave, or end the party | **Leave Party**, **Disband Party** | |

- Every **Can** node gives a **Reason** that you can show to the player.
- **A function that returns false started nothing, and On Party Error has the reason.** **Quick Play** gives its reason in **On Quick Play Finished** instead. Two functions can return false without an error:
  - **Accept Party Invite**, when it sends **On Party Invite Needs Confirmation**.
  - **Cancel Party Start**, when nothing is starting.
- If Steam does not take a change of the size, the rules, the goal or the players at once, the leader's function still returns true, and SteamCore saves the change again a second later.
- True means that the work has begun. The events tell how it went.
- Read with **Get Party**, **Get Party Members**, **Get Local Party Member**, **Get Party Invites**, **Get Invitable Players** and **Get Party Attempt**. The nodes that give a list have white execution pins. Run the node once and let the loop use its answer.
- **Member Id** tells the players apart. On Steam it is the Steam ID as text. In local matchmaking it is a made-up ID for one play session. Do not save it. **Player Id** is the real Steam ID, and it is empty in local matchmaking.
- **Get Last Party Error Message** has the text for the player. **Create Party**, **Accept Party Invite**, **Join Party Game**, **Return to Party** and a new start remove the last error when they begin. The other nodes leave it, also when they work. Call **Clear Party Error** when the player has read it.
- Closing or removing a widget never leaves the party and never ends a game.

## 7. All options

### Steam Core Party Options, for Create Party

| Option | Default | What it does |
|---|---|---|
| Max Members | 4 | The size of the party with the leader, 2 to 16 |
| Everyone Must be Ready | On | The leader can start only when all others are ready |
| Members Can Invite | Off | Everybody in the party can invite, not only the leader |
| Invite Seconds | 120 | How long an invitation is open, 10 to 600 |
| Map | Empty | The map that the party wants to play. Empty means any map |
| Game Mode | Empty | The **Id** of the mode that the party wants to play. Empty means any mode |

A value outside its range is refused, and no party is made.

**Map** and **Game Mode** are the goal of the party. The others can see it, and **Set Party Goal** changes it. The finished menu and the panel use it when they host and search. If you call the nodes yourself, choose the map in the options for **Host as Party** or **Quick Play**. **Host as Party** takes the game mode of the party when **Start Mode** is **Direct Join**, and nothing else.

**Set Party Size** cannot make the party smaller than the players who are in it.

### Times that you cannot change

| What | How long |
|---|---|
| The leader's answer to a player who accepts | 15 seconds |
| The place of a player who lost the connection to the party | 60 seconds |
| The time for all players to reach the game after the leader | 90 seconds, or 180 while somebody types a password |
| An answered or expired invitation stays in **Get Party Invites** | 10 seconds |
| Open invitations at the same time | 16 |

## 8. States, reasons and the order of the events

### The state of the party: Get Party State

| State | Meaning |
|---|---|
| None | The player is in no party |
| Creating | **Create Party** waits for Steam |
| Joining | The player has accepted and is on the way in |
| Active | The player is in a party |
| Reconnecting | The connection to the party was lost, and SteamCore tries to get back for 60 seconds. A match that the player is in goes on. A start that is not finished ends for this player |

### Why the party ended: Reason in On Party Left

| Reason | Meaning |
|---|---|
| Left | The player called **Leave Party** |
| Removed by Leader | The leader removed the player |
| Disbanded | The leader ended the party |
| Connection Lost | The player could not get back in time |

**On Party Member Left** gives a reason too, for another player in the party. It is never **Disbanded**.

### An invitation: State

| State | Meaning |
|---|---|
| Pending | Waits for an answer |
| Accepting | The player is joining the party |
| Accepted | The player is in the party |
| Declined | The player said no. On Steam the leader is not told, see section 10 |
| Expired | The time is over, or the party is gone |
| Revoked | The invitation was taken back |
| Failed | It did not work, for example because the party has another version of the game |

### A start: Phase in the attempt

| Phase | Meaning |
|---|---|
| Searching | The leader searches with Quick Play |
| Hosting, Joining | The leader opens or joins the game |
| Waiting for Party | The leader is in, and the others are on the way |
| In Lobby | The whole party is in the lobby before the match |
| Returning | Somebody could not come, and everybody goes back |
| Connected | The whole party is in the match |
| Failed, Cancelled | The start is over, and the party is together in the menu. If some players had already come into the match from the lobby, they are still in the match |

**Kind** says what started it: **Quick Play**, **Join** or **Host**. **Participants** and **Arrived** are the number of players. **Join Status** of each player says how far that player has come, and **Join Error** why it failed.

### The events in order

| What happens | The events, in this order |
|---|---|
| The player creates a party | **On Party State Changed** (Creating). Later **On Party State Changed** (Active), **On Party Changed** |
| Creating fails | **On Party State Changed** (Creating), **On Party State Changed** (None), **On Party Error** |
| A player gets an invitation | **On Party Invite Received** |
| The player accepts | **On Party Invite Changed** (Accepting). Later **On Party State Changed** (Joining), **On Party Invite Changed** (Accepted), **On Party State Changed** (Active), **On Party Changed** |
| The player accepts, but does not get in | **On Party State Changed** (None), if it was Joining, **On Party Invite Changed**, **On Party Error** |
| Somebody else comes in | **On Party Member Joined**, **On Party Changed** |
| A player chooses Ready | **On Party Ready Changed**, **On Party Member Changed**, **On Party Changed** |
| The leader starts a game | **On Party Attempt Started**, then **On Party Attempt Changed** for each step, and **On Party Attempt Finished** last. All players who take part get them. **On Party Join Status Changed** tells how far each player has come |
| A guest leaves | For the others **On Party Member Left**, **On Party Changed** |
| The leader leaves | For the others **On Party Member Left**, **On Party Leader Changed**, **On Party Member Changed**, and at the end **On Party Changed** |
| The player leaves, is removed, or the party ends | **On Party State Changed** (None), **On Party Left**, **On Party Changed** |

- **On Party Changed** comes last each time the party has changed. It does not come when the state goes to **Creating**, **Joining** or **Reconnecting**, or when creating or joining fails. Read the players there, and the buttons also in **On Party State Changed**, as in section 5.
- **On Party Ready Changed** and **On Party Member Changed** also come for each player who loses Ready, for example when somebody comes in or leaves.
- If the player leaves the party while a game starts, **On Party Attempt Finished** comes before **On Party State Changed**.
- The answer to **Create Party** and **Accept Party Invite** never comes inside the call.
- If Steam answers **Create Party** that it took too long, SteamCore waits 2 seconds and asks once more. The state is **Creating** all the time, and the game gets one answer. **Leave Party** stops the wait.
- **On Hosted** and **On Connected** on the **SteamCore Multiplayer** subsystem still tell when the player's own map is open.

## 9. Rules

### Who may do what

| | Leader | Guest |
|---|---|---|
| Invite | Yes | Only with **Members Can Invite** |
| Invite in Steam's own window | Yes | No |
| Take back an invitation | All of them | Only the player's own |
| Change the size, the rules, the map and the mode | Yes | No |
| Start a game for the party | Yes | No |
| Stop a start, **Cancel Party Start** | For everybody, also while the party waits in the lobby | Says no, and everybody goes back, also from the lobby |
| **Join Party Game** | Yes | Yes |
| **Make Leader**, **Remove** | Yes | No |
| **Leave Party** | Yes | Yes |
| **Disband Party** | Yes | No |

### Ready

- The leader always counts as ready.
- **After every start, everybody is Not Ready again,** also when the start failed or was cancelled.
- A player who comes in, leaves or is removed, a new leader, a new map or mode, a change of **Everyone Must be Ready** and **Return to Party** by the leader also set everybody to **Not Ready**.
- An invitation, another size and **Members Can Invite** change nothing about Ready.

### All or nobody

When the leader starts, the leader goes first. The others follow when the game is found or open.

- If one player cannot come, does not know the password, says no or needs too long, **everybody returns to the menu**. The message says who and why.
- **Quick Play** tries another game when a player could not join the first one. It stops when a player says no, leaves or needs too long.
- If a new player comes into the party during the search, the start ends. Start again, so that everybody comes along. A player who comes in later than that is not in the start, and can choose **Join Party Game** when the others are in the game.
- All players must be in the menu before the start. A player who is still in a game stops it with "Still in a game:" and the name.
- **Quick Play** never asks for a password. If a game gets one just before the party joins, the next game is tried.

### In the lobby before the match

With **Lobby Before Match** the party waits together in the lobby, and the start is not over until everybody is in the match. What happens there depends on what the player does:

| In the lobby | What happens to the others |
|---|---|
| A player chooses **Leave Party** | They stay and go on without that player |
| A guest leaves the lobby, says no, goes back to the lobby while the match runs, or gets an error (for example a map that the guest does not have), and nobody is in the match yet | Everybody goes back to the menu. The phase is **Failed**, with the name of the player and the reason |
| The same, but somebody is in the match already | The start ends with **Failed** and the name. Those who play go on playing |
| The leader calls **Cancel Party Start** | Everybody goes back. The phase is **Cancelled** |
| The leader gets an error | If nobody is in the match yet, everybody goes back. If somebody is, those who play go on playing. The phase is **Failed**, with the reason |

### What each way out does

| Call | By the host of the match | By the leader, as a guest in the match | By another player |
|---|---|---|---|
| **Leave Game** | The match ends for everybody. The party stays | Only the leader leaves the match. The party stays | Only this player leaves the match. The party stays |
| **Return to Party** | As leader: everybody in the party leaves the game, and the host last. As a guest in the party: the match ends, because the host left | Everybody in the party leaves the match | Only this player leaves the match |
| **Leave Party** | The match goes on. If the host is the leader, the next player becomes the leader | The next player becomes the leader. The match goes on for all of them | The match goes on |
| **Disband Party** | Only the leader can. The party ends, and the match goes on | The party ends, and the match goes on | Not allowed |

- **Return to Party** opens the return map, as **Leave Game** does.
- **Remove** removes the player from the party and not from the match. To remove a player from the match, use **Kick Player**. A removed player needs a new invitation to come back.
- **The new leader gets no password and does not become the host of the match.** Another player can host the next game.
- If the leader leaves or disappears while a game starts, the start ends and everybody returns. If the party already waits in the lobby before the match, the start ends and the others stay in the lobby.
- **Make Leader** does not work while a game starts, while the party waits in the lobby before the match, or for a player who is not connected.

## 10. Invitations

An invitation to a party is not an invitation to a game. A player can get both at the same time, and they are answered separately. [Friends and Invitations](friends-and-invitations.md) describes invitations to a game.

| | Invitation to a party | Invitation to a game |
|---|---|---|
| Shown by | **SteamCore Party Invite Notification** | **SteamCore Invite Notification** |
| Subsystem | **SteamCore Player Party** | **SteamCore Friends** |
| Accept | Brings the player into the group. The player stays in the current game, if there is one | Brings the player into the match or the lobby |
| Asks first | When the player would leave other players or open invitations | When the player is in a game |

### In the game and through Steam

- **Invite to Party** and our list send the invitation through Steam. The friend's game shows it. If the friend does not have the game open, Steam itself shows it.
- **On Steam the list has the friends who are online,** also those who play something else. A friend without your game cannot accept.
- **Open Party Invite Overlay** opens Steam's own window. The party cannot see whom the leader invites there. While the time in **Invite Seconds** runs, every Steam friend of the leader who gets such an invitation can come in. A player whom the leader has removed cannot come back that way. Use **Invite to Party** or our list for that player.
- If the player accepts in Steam, the game does not ask again. If the player would leave other players or open invitations, **On Party Invite Needs Confirmation** still comes.
- If Steam starts the game from the invitation, SteamCore gives the invitation to the party when the player is signed in. The editor ignores this.
- An invitation from a player who is blocked in Steam is ignored.
- **On Steam the leader is not told that a player declined.** The invitation stays open until its time is over. To invite the player again before that, choose **Cancel Invitation** or call **Cancel Party Invite** first. In local matchmaking the leader sees the answer.
- If the game tries to reconnect to a match when the player joins a party, the attempts stop.
- An open invitation keeps no place, although the panel shows the invited player in the list. If the party is full when the friend accepts, the friend reads "The party is full." and the invitation stays open.
- When the party starts a game that needs an invitation, the leader's game sends it. The guest does not see it and has nothing to answer.

### What other players can find out

The party is a Steam lobby of its own. It is not in any list of games, it is separate from the lobby of a match, and only invited players come in. The party never holds a password.

## 11. Voice in the party

The players in a party can talk with each other in the menu and during the game. It needs Steam.

1. Turn on **Enable Voice Chat** in **Project Settings > Plugins > SteamCore 3 > Voice**, as in [SteamCore Voice Chat](voice-chat.md).
2. Turn on **Lobby Voice During Match** there if the party should talk during a match too. It is off from the start. The voice in the party then pauses while the match has voice of its own.
3. The panel now shows **Talk with the party**. In your own menu, call **Use Party Voice**:

```text
On Check State Changed (PartyVoice)
  > Use Party Voice            Use Party Voice: Is Checked
```

![Blueprint graph: Voice in the party, On Check State Changed (PartyVoice)](images/bp-party-voice.png)

4. Add a talk button as in section 2 of [SteamCore Voice Chat](voice-chat.md). **Automatic** talks with the party in the menu, and with the match during a match. To talk with the party during a match, use the channel **Lobby**.

- **It is off until the player turns it on.** Each player decides alone, and the choice ends with the party.
- The party uses the channel **Lobby**. Voice uses one lobby at a time, so the player does not hear the lobby of the match while party voice is on. **Is Using Party Voice** tells if the player uses the voice of the party.
- Only players in the party are heard, never a player who was removed.
- Turning it off stops the player's own voice in the party at once.
- **Can Use Party Voice** gives the reason when it does not work, for example "Voice chat in the party needs Steam."

## 12. In the editor and on Steam

| | Play In Editor, local matchmaking | Packaged game |
|---|---|---|
| Players to invite | The other windows whose game uses the party, see section 5, step 5 | The player's Steam friends who are online |
| The invitation | Directly between the windows | Through Steam |
| Pictures and voice | None | Yes |
| Steam's own window for invitations | Not shown | Yes, when the Steam overlay is on |
| Game before the match | **Direct Join**, because a lobby is a Steam lobby | **Direct Join** or **Lobby Before Match** |
| Shows that | Your menus, rules, maps and passwords work together | The party works on Steam |

Keep **Run Under One Process** on. A party in the editor stays inside one process.

**A party in the editor does not show that your party works on Steam.** Test the packaged game with two or more Steam accounts on as many computers before release. Try to create, invite, accept in the game and in Steam, start with each of the three ways, return, play again and leave, with each account as the leader once.

## 13. When something does not work

Open the Output Log and search for `LogSteamCoreMultiplayer`. [Steam Diagnostics](../getting-started/diagnostics.md) shows the party and what happened to it.

| Message | Usual reason |
|---|---|
| You are already in a party. Leave it first. | **Create Party** was called in a party |
| Wait until the party is ready. | The party is being created or joined, or its connection was lost for a moment |
| Local matchmaking keeps a party inside one process. ... | Turn on **Run Under One Process** in the Play settings of the editor |
| This player cannot be invited right now. | **Member Id** is empty or is not the ID of a player. Use **Member Id** from **Get Invitable Players** |
| The invitation to ... could not be sent. | Steam did not take the invitation. In the editor, the other window is closed or does not use the party |
| ... already has an open invitation. | Wait for the answer, or call **Cancel Party Invite** and invite again |
| Too many invitations are open. ... | 16 invitations are open |
| The party leader did not answer. | The leader closed the game or lost the connection just then. Try again |
| You and the host have different versions of the game. ... | The two games were built from different versions. Give all players the same one |
| The map for the party does not exist. | **Map** in the options is not in the package |
| Not ready: ... | **Everyone Must be Ready** is on |
| Still in a game: ... | Those players have not come back to the menu |
| A party cannot play a LAN game together. ... | See section 14 |
| The game does not have room for all ... players in the party. | **Max Players** is too low, or the game in the list has too few free places |
| ... could not join. ... | The second part says why, for example a wrong password |
| ... did not reach the game in time. | The player's computer needed more than 90 seconds, or nobody answered the password question |
| Voice chat in the party needs Steam. | Local matchmaking has no voice |
| The voice channel for lobbies is off, and the party uses that channel. | The player has closed the channel **Lobby** in the voice settings |
| The Steam overlay is not available. ... | The overlay is off in Steam. Use the list in the game |
| Local matchmaking has no Steam overlay. ... | The game runs in the editor. Use the list in the game |

| Problem | Do this |
|---|---|
| The list of players is empty in the editor | Set **Number of Players** to 2 or more. In your own menu, bind the events in **Event Construct** in every window |
| The list of players is empty on Steam | Only friends who are online are shown |
| An invitation is not shown | Turn on **Show Party** and **Show Invites** on the menu, or add **SteamCore Party Invite Notification** |
| An invitation is shown twice | You have your own notification beside the finished menu. Turn off **Show Invites** on the menu |
| **Quick Play** finds nothing and does not host | Turn on **Host if No Games Found** in **Quick Play Options** |
| The others do not follow | The leader called **Host Game** or **Join Server**. Use **Host as Party** or **Join as Party**. The others can still choose **Join Party Game** |
| **Join Party Game** returned true, but the player is still in the menu | The game was full, had started or asked for a password that was not given. **On Party Error** says why, except when the player closed the password question. Then no error comes. Show **Can Join Party Game** again |
| The party is silent during a match | Turn on **Lobby Voice During Match**, and let the talk button use the channel **Lobby**, see section 11 |
| A guest cannot start anything | Only the leader starts. The guest can leave the party first |

## 14. Limitations

| | Who | When | What you can do | Alternatives |
|---|---|---|---|---|
| **No party on a LAN without Steam** | Players on a local network, also with a cable between the computers | Always. A party needs Steam, or local matchmaking in the editor. A party on Steam cannot host or join a LAN game either | Leave the party, and let each player join the LAN game from the list | [LAN Multiplayer](lan-multiplayer.md) without a party |
| **One process in the editor** | You, when you test | The windows run as separate processes, or the editor runs on two computers | Keep **Run Under One Process** on | Test the packaged game on Steam |
| **Free places are not reserved** | A party that joins a game from the list or with Quick Play | Somebody else takes the place between the search and the join. Then everybody returns | Start again. Quick Play tries the next game by itself | Host the game with **Host as Party** |
| **Two groups can host at the same moment** | Parties and players who press Quick Play at the same time | There is no server from us that puts groups together. Both find nothing, and both host | Let the players press Quick Play again | A matchmaking service of your own |
| **No host migration** | Everybody in a match that a player hosts | The host leaves or loses the connection. The match ends, also when the host is not the leader | The party is still there. The leader starts the next game | A [dedicated server](dedicated-servers.md) |
| **The party ends with the game program** | Everybody | A player who closes the game leaves the party at once. After a crash the party keeps the place for 60 seconds, but a game that is started again does not find the way back. If nobody is left, the party is gone | Invite the player again. If the name is still in the party after a crash, choose **Remove** first | **Rejoin Last Game** can bring the player back to the match, but not to the party |
| **A lost connection does not come back by itself** | A player who loses the connection to the match | Automatic reconnect is off until your game turns it on | Turn it on, see [Reconnect and Rejoin](reconnect-and-rejoin.md) | **Join Party Game** |
| **Steam cannot throw a player out of a lobby** | A party with a removed player who uses a changed copy of the game | The copy can stay in the Steam lobby of the party and read what the party shares. It is not a member, is not heard and does not come along | Disband the party and make a new one | None |
| **Everybody types the password** | A party in a game with a password | Every time | Tell the others the password in the voice chat | A game without a password, with invitations |
| **No chat in the party** | Everybody | Always. The party has voice, but no text | Use Steam's own chat | The chat in [SteamCore Multiplayer Lobby](lobbies.md) |

The party has not been tested with real Steam accounts yet. Test it with your own accounts before release.

## 15. Good to know

- The subsystem does nothing until you use the party. A dedicated server does not have it.
- The names in the party come from other players. Show them only in an ordinary **Text** widget.
- Arrows, Tab, the D-pad and the left stick move between the controls in our widgets. Escape and the gamepad's back button answer a question with **Stay**.
- All texts can be translated, see [Translate the menu](multiplayer-menu.md#translate-the-menu).
- The Designer shows made-up players marked **Preview**. They never appear in the game, and the Designer never contacts Steam.
- In C++, add `SteamCore3MultiplayerUI` to your `Build.cs`, include `SteamCorePartySubsystem.h` and call `GetGameInstance()->GetSubsystem<USteamCorePartySubsystem>()`. [Party, Quick Play and reconnect in C++](party-in-cpp.md) has complete examples.
