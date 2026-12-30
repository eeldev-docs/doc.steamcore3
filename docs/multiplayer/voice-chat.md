---
sidebar_label: Voice chat
sidebar_position: 4
format: md
---

# SteamCore Voice Chat

Let your players talk to each other: in the lobby before the match, with everyone in the match, with their team, or with the players who stand close to them. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| A finished page with microphone, volume and mute | **SteamCore Voice Settings** in the UMG Palette | No |
| A sign that shows who talks | **SteamCore Speaking Indicator** | No |
| One player with mute and volume | **SteamCore Voice Player Entry** | No |
| Your own rows on our page | **Player Entry Widget Class** on SteamCore Voice Settings | No |
| Your own rules for who hears whom | **SteamCore Voice Component** | No |
| Voice for a group that stays together between the matches | **Talk with the party** in **SteamCore Party Panel**, or the node **Use Party Voice**, see [Parties](parties.md#11-voice-in-the-party) | No |
| Voice chat that is completely yours | The **SteamCore Voice** subsystem | No |

The microphone is never started by a widget, a component or a map. It starts when the player holds the talk button, starts the microphone test, or has chosen an open microphone and turned it on.

This version is built for Unreal Engine 5.9 on Windows. Voice in the lobby and in the match has been tested on real Steam between two computers with generated sound. Recording from a real microphone and listening through real speakers have not been tested yet.

## 1. The way from one player to another

```text
The one who talks
  Steam       records the microphone and compresses the voice
  SteamCore   checks the talk button or the loudness, chooses the channel,
              numbers the packets and keeps them small

On the way, in a lobby                  On the way, in a match
  Steam       carries the packets         Unreal      carries the packets to the server
              directly to each player                 in unreliable RPCs
              who uses voice in           SteamCore   on the server: checks the sender and the
              the same lobby                          limits, chooses who may hear it, and
                                                      sends it only to them

The one who listens
  SteamCore   checks the sender, mute and limits, puts the packets in order
              and waits a short moment so that small delays are not heard
  Steam       unpacks the voice
  SteamCore   changes the sample rate if needed and sets the volume
  Unreal      plays the sound, for nearby voice from the character that talks
```

- Voice never uses reliable RPCs. A lost packet is a short gap, and nothing waits for it.
- The server takes the sender from the connection, never from the packet. A changed copy of your game cannot talk as somebody else.
- For team and nearby voice, the server does not send the voice to players who may not hear it.
- SteamCore never saves the sound of a voice and never writes it to the log.

### Before the match there is no game server

In a lobby, the players are not connected to a host yet. Lobby voice therefore goes through **Steam Networking Messages**, directly from player to player. Voice is accepted only from players who are in the same lobby at that moment, and the connection is closed when a player leaves.

When the match has voice, it takes over and the lobby channel pauses, so nobody is heard twice. After the match, lobby voice comes back if the players are still in the lobby.

## 2. A first example

1. Turn on **Project Settings > Plugins > SteamCore 3 > Voice > Enable Voice Chat**.
2. Open your Player Controller Blueprint and add a talk button:

```text
V  (or your own Input Action)
  Pressed    > Start Talking     Target: Get SteamCoreVoiceSubsystem     Channel: Automatic
  Released   > Stop Talking      Target: Get SteamCoreVoiceSubsystem
```

![Blueprint graph: A first example, V (or your own Input Action)](images/bp-voice-talk.png)

Right-click in a graph and choose **Get SteamCoreVoiceSubsystem**. The placed node is called **SteamCore Voice**.

3. Do the same in your menu if the players should talk in the lobby.
4. Drag **SteamCore Voice Settings** into a Widget Blueprint and show it, for example from your pause menu.
5. Package the game and start it on two computers with two Steam accounts, each with a microphone.
6. Host a game on one computer and join it on the other, as in [SteamCore Multiplayer UI](multiplayer-menu.md). Hold V.

**Voice chat needs real Steam.** Steam records and compresses the sound. In local matchmaking in the editor there is no voice, and **Get Voice Status** says so. You can check there that your buttons and your settings page open and close as they should.

**Automatic** is the lobby before the match, and **Default Match Channel** in the match.

## 3. Channels

| Channel | Who hears it | Transport |
|---|---|---|
| Lobby | The players in the same lobby who use voice chat | Directly between the players, through Steam |
| Match | All players in the match | Through the server |
| Team | The players with the same team number | Through the server |
| Proximity | The players nearby. The voice comes from the character and gets weaker with the distance | Through the server |

One button for each channel is the simplest way:

```text
V   Pressed  > Start Talking    Channel: Team
    Released > Stop Talking
B   Pressed  > Start Talking    Channel: Proximity
    Released > Stop Talking
```

![Blueprint graph: Channels, V Pressed > Start Talking Channel: Team](images/bp-voice-channels.png)

- A player talks in one channel at a time and can listen to all of them.
- **Set Voice Channel Enabled** closes a channel for the local player only. The player then neither hears it nor talks in it.
- **Get Voice Channels** gives the channels that your project has turned on. It does not change when the player closes a channel or leaves the lobby. Use **Is Voice Channel Enabled** for the player's own choice, and **Get Voice Status** to see if voice works right now.
- **Lobby** is never changed to another channel by itself. If you choose **Lobby** during a match, the player gets "This voice channel is closed at the moment." Choose **Automatic** if you want one button for both.
- A [party](parties.md#11-voice-in-the-party) uses the channel **Lobby** too. When the player turns on **Use Party Voice**, the channel belongs to the party until the player turns it off or leaves the party. The player does not hear the lobby of the match during that time. Only players in the party are heard.

### Teams

Set the team on the **server**:

```text
On the server, when the player gets a team
  > Get Component by Class     Target: the Player Controller     Class: SteamCore Voice Component
  > Set Team                   New Team: 0, 1, 2 ...
```

![Blueprint graph: Teams, On the server, when the player gets a team](images/bp-voice-team.png)

The server adds the component a moment after the player has joined. If you set the team at once in **Event On Post Login**, add the component to your Player Controller Blueprint yourself, see section 5. A negative number means no team. Then the team channel cannot be used.

If the players choose their team in the lobby, read it with **Get Approved Choices** and set the number here yourself. SteamCore does not connect the two, because a game can have teams that must not talk. See [Player Choices and Map Vote](player-choices-and-map-vote.md#3-use-the-choices-in-the-match).

### Nearby voice

**Proximity Range** and **Full Volume Distance** in the settings decide how far a voice is heard. For another curve, choose a **Sound Attenuation** with **Set Voice Proximity Attenuation**, or on the component. The server still sends nothing beyond **Proximity Range**.

## 4. Push to talk, open microphone and the microphone test

| Mode | What happens |
|---|---|
| Push to Talk | The microphone is on while the button is held. This is the default |
| Open Microphone | The microphone is on until the player turns it off. Voice is sent only when it is louder than the activation threshold |

An open microphone must always be the player's own choice:

```text
The player chooses Open microphone
  > Set Voice Input Mode       Open Microphone
The player turns the microphone on
  > Open Microphone            Channel: Automatic
The player turns it off
  > Close Microphone
```

![Blueprint graph: Push to talk, open microphone and the microphone test, The player chooses Open microphone](images/bp-voice-modes.png)

- The choice of mode is remembered. The microphone itself is always off when the game starts again.
- **Start Talking** works in both modes. While the button is held, the threshold is not used.
- **Set Voice Activation Threshold** goes from 0, always send, to 1, never send.
- **Start Microphone Test** plays the player's own voice for that player only. Nothing is sent to the others. It stops by itself after 30 seconds, or with **Stop Microphone Test**.
- **Open Steam Voice Settings** opens Steam's own page, where the player chooses the microphone that Steam uses.
- The talk button must be pressed again after a change of map.

### Let the player choose a microphone in your game

Steam records with the microphone in its own settings. A game cannot change that choice. On Windows, SteamCore can record from another microphone instead, and send the voice in the same way.

```text
The player opens your voice page
  > Can Choose Microphone    false: hide the list, and show a button for Open Steam Voice Settings
  > Get Microphones          one row for each: Name to show, Id to use

The player chooses a row
  > Set Microphone           Id: from the row
      Return Value false  >  show Problem

The player moves the slider
  > Set Microphone Gain      Gain: 1 does not change the sound. 0 to 4
```

![Blueprint graph: Let the player choose a microphone in your game, The player opens your voice page, part 1 of 2](images/bp-voice-microphone-1.png)

![Blueprint graph: Let the player choose a microphone in your game, The player opens your voice page, part 2 of 2](images/bp-voice-microphone-2.png)

- **Use Steam Microphone** goes back to the one in Steam's settings. That is where every player starts.
- The choice and the gain are remembered for each Steam account on this computer.
- The gain only works for a microphone that is chosen in the game.
- To show a level meter, call **Start Microphone Test** and read **Input Level** and **Input Peak** from **Get Status**, see below.
- Choosing a microphone never starts a recording.
- A microphone that is unplugged gives **Microphone Missing**. SteamCore tries again while the player talks. It does not change to another microphone by itself.
- With local matchmaking and on a dedicated server there is nothing to choose, and **Can Choose Microphone** is false.

**Input Level** and **Input Peak** are both 0 to 1, where 0 is -60 dB or less and 1 is the loudest sound that can be recorded. **Input Level** is the average, so it follows how loud the voice is. **Input Peak** is the loudest moment, so a short sound such as a knock shows there and hardly in the level. Draw the level as the bar and the peak as a line above it. A peak at 1 means that the microphone is too loud, and the voice may sound broken. Both fall evenly when it is quiet. Both are 0 again when the microphone test has ended, and when the microphone turns off after the player has talked.

To mute a player from a scoreboard, use **Set Player Voice Muted by Player State**, **Is Player Voice Muted by Player State** and **Is Player Talking by Player State**. The finished [match player list](match-players-and-chat.md) has a button for it, and shows who talks.

## 5. The component, for your own rules

The server gives every player a **SteamCore Voice Component** on the player controller. You need to do something only if you want your own rules.

1. Create a Blueprint with the parent class **SteamCore Voice Component**.
2. Override the functions that you need, see the table.
3. Add your component to your **Player Controller** Blueprint. The server then does not add another one.

| Function | What it decides | Runs on |
|---|---|---|
| Can Talk | If this player may talk in a channel | The server |
| Can Hear | If this player may hear **Speaker** in a channel | The server |
| Get Voice Team | The player's team, if your game already has teams | The server |
| Get Voice Location | Where the player listens and talks. The view of the character if you change nothing | The server and the player's game |
| Get Player Steam ID | Who the player is, if your game does not use SteamCore 3 as online subsystem | The server and the player's game |

Players who are out of the round hear everybody, but only each other can hear them:

```text
Can Hear (Speaker, Channel)
  > Branch      Condition: is the Speaker out of the round?
      True      > Return   is this player out of the round?
      False     > Branch   Condition: is this player out of the round?
                    True   > Return   true
                    False  > Return   Parent: Can Hear (Speaker, Channel)
```

![Blueprint graph: The component, for your own rules, Can Hear (Speaker, Channel)](images/bp-myvoicerules.png)

- Call the parent function if you want to keep the rules for team and distance.
- The server asks again at least five times a second. Call **Refresh Rules** when a change must work at once. **Set Team** does it by itself.
- **On Talking Changed** on the component tells when its player starts and stops talking. A player controller exists only on the server and in the player's own game. To move the mouth of every character, put the component on the pawn or the player state instead, or use **On Talking Changed** in the subsystem. It gives the Steam ID of every player who is heard.
- Use one component for each player. If yours is on the pawn or the player state, turn off **Add Voice to Players** in the settings.

## 6. Widgets

| Widget | What it shows |
|---|---|
| SteamCore Voice Settings | Voice chat on or off, input mode, microphone, level, activation, volume, channels, microphone test, Steam's settings and a row for each player |
| SteamCore Speaking Indicator | Silent, speaking or muted, for one player |
| SteamCore Voice Player Entry | Name, status, mute and volume for one player |

You find them in the Palette under **SteamCore 3**. The Designer shows example data marked **Preview** and never uses a microphone.

The **indicator** shows the local player until you call **Set Player Id**. In your own **SteamCoreLobbyMemberWidget** or **SteamCoreVoicePlayerEntryWidget** it follows the player of the row by itself.

### Your own player row

1. Create a Widget Blueprint with the parent class **SteamCoreVoicePlayerEntryWidget**.
2. Build the row and fill it:

```text
On Player Changed (New Player)
  > Set Text (Name)            Get Name Text
  > Set Text (Status)          Get Status Text
  > Set Is Checked (Mute)      Muted, from New Player
On Check State Changed (Mute)
  > Set Muted                  Is Checked
```

![Blueprint graph: Your own player row, On Player Changed (New Player)](images/bp-voice-row.png)

3. Choose the class in **Player Entry Widget Class** on **SteamCore Voice Settings**.

- **On Player Changed** also runs when the player starts or stops talking. For a level meter, read **Get Voice Level** when you draw it.
- For a volume slider, call **Set Volume** with a value from 0 to 2.
- Rows are reused. Set everything the row shows in the event, and clean up in **On Released**.
- Show the name in an ordinary **Text** widget, never in a **Rich Text Block**. A player can write anything in a Steam name.

## 7. Voice chat that is completely yours

The finished widgets use the same functions as you do. Bind the events once and read the values when they run:

```text
Event Construct
  > Bind Event to On Status Changed, On Players Changed and On Talking Changed
                                Target: Get SteamCoreVoiceSubsystem

On Status Changed (Status)
  > show your microphone sign   visible when Sending, from Status
  > Set Text (Error)            Message, from Status

On Players Changed
  > Get Voice Players           make one row for each player

On Talking Changed (Player, Is Talking, Channel)
  > update the row of Player
```

![Blueprint graph: Voice chat that is completely yours, Event Construct, part 1 of 3](images/bp-voice-own-1.png)

![Blueprint graph: Voice chat that is completely yours, Event Construct, part 2 of 3](images/bp-voice-own-2.png)

![Blueprint graph: Voice chat that is completely yours, Event Construct, part 3 of 3](images/bp-voice-own-3.png)

| You want to | Use |
|---|---|
| Know why voice does not work | **Get Voice Status**: State, Problem and a Message for the player |
| Show the players | **Get Voice Players**, **Get Voice Player**, **Get Local Voice Player** |
| Mute a player, because the player wants it | **Set Player Voice Muted** |
| Mute a player, because your game wants it | **Set Player Voice Muted By Game** |
| Change one player's volume | **Set Player Voice Volume**, from 0 to 2. 1 is normal |
| Change the volume of all voices | **Set Voice Output Volume**, from 0 to 2 |
| Let the player turn everything off | **Set Voice Enabled** |
| Send the voice through your own sound mix | **Set Voice Sound Class** |
| Use a lobby that is not the latest one | **Set Voice Lobby** |
| Talk with the party and not with the lobby of the match | **Use Party Voice** on the **SteamCore Player Party** subsystem |

- Mute and volume belong to the Steam ID. They still apply when the player leaves and comes back, and the next time the game starts.
- Mute works only for the player who mutes. The others still hear that player.
- **Set Player Voice Muted By Game** is for your own rules, for example in a cutscene. It is not saved, and it does not change what the player has chosen. A player is heard only when neither of them mutes. It ends when another player signs in, when the online session ends, or when you turn it off.
- **Sending** in the status is true while the player talks in an open channel. It is true also when nobody else is there to listen. Then no voice leaves the computer.
- The player's choices are saved in the game's own user settings file on that computer.
- Lobby voice finds the lobby by itself, also a lobby that you made with **Create Lobby** or **Join Lobby**. Those nodes have the output **Async Action**. Save it in a variable and call **Cancel** if the player changes their mind. The node ends at once. If Steam still lets the player into the lobby later, SteamCore leaves that lobby. The same happens when the node's time limit runs out.
- Voice uses one lobby at a time. When it moves to another lobby, the players in the old lobby see that you no longer use voice chat there.

### Test with your own sound

To send sound that your game makes, call **Set Voice Source** with **Game Data**, then **Start Talking**, and send sound with **Submit Voice Samples**. The samples are 16-bit mono, two bytes for each sample with the low byte first. Samples that you send while the player does not talk are thrown away.

## 8. In C++

Add `SteamCore3Voice` to your `Build.cs`.

```cpp
#include "SteamCoreVoiceComponent.h"
#include "SteamCoreVoiceSubsystem.h"

void AMyPlayerController::TalkPressed()
{
	if (USteamCoreVoiceSubsystem* const Voice = USteamCoreVoiceSubsystem::Get(this))
	{
		Voice->StartTalking(ESteamCoreVoiceChannel::Team);
	}
}

void AMyPlayerController::TalkReleased()
{
	if (USteamCoreVoiceSubsystem* const Voice = USteamCoreVoiceSubsystem::Get(this))
	{
		Voice->StopTalking();
	}
}
```

One rule for the whole game, set on the server:

```cpp
Voice->SetRule([](const USteamCoreVoiceComponent& Speaker, const USteamCoreVoiceComponent& Listener, ESteamCoreVoiceChannel Channel)
{
	if (Channel == ESteamCoreVoiceChannel::Match)
	{
		return true;
	}
	return Listener.CanHear(&Speaker, Channel);
});
```

The rule replaces **Can Hear**, so call it yourself if you want to keep it. It cannot open a channel that is closed in the settings, and **Can Talk** is still asked first.

If your code uses Unreal's `IOnlineVoice`, it controls this voice chat too. **StartNetworkedVoice**, the talkers and mute are described in [Steam Online Subsystem](../developer-tools/online-subsystem.md).

`SetSource`, `SetOutput` and `AddCodec` replace the microphone, the playback and the compression. The interfaces are in `SteamCoreVoiceAudio.h`. Codec numbers from 128 are free for your game, and all players need the same codec. `GetReport` gives numbers for your own diagnostics, without sound and without names.

## 9. Settings

**Project Settings > Plugins > SteamCore 3 > Voice**. They are read when the game starts.

| Setting | Default | What it does |
|---|---|---|
| Enable Voice Chat | Off | Turns on the whole feature |
| Add Voice to Players | On | The server gives every player controller a component |
| Default Match Channel | Match | What **Automatic** means in a match. The channel must be open. If it is closed, the log gives a warning when the game starts, and **Start Talking** with **Automatic** does not work in a match |
| Match Channel, Team Channel, Proximity Channel | On | Closes a channel for the whole game |
| Proximity Range | 2500 cm | Beyond this distance nothing is sent or heard |
| Full Volume Distance | 300 cm | Full volume up to this distance |
| Lobby Voice During Match | Off | Keeps the lobby channel open next to the match |
| Max Players In Lobby Voice | 16 | Lobby voice stops when more players than this use it in one lobby |
| Activation Threshold | 0.35 | The first value for an open microphone. The player can change it |
| Lobby Message Channel | 3303 | The channel number in Steam Networking Messages. Change it if your game uses the same number |
| Playback Buffer | 100 ms | Higher gives steadier sound and a longer delay |
| Playback Sample Rate | 0 | 0 uses the rate that Steam prefers |
| Max Packets Per Second, Max Kilobytes Per Second | 60, 16 | What is accepted from one player. The rest is dropped |

They are saved in `Config/DefaultEngine.ini`, in the section `[SteamCore3]`.

## 10. In Steamworks

Voice has no page of its own in Steamworks. You need the same as for multiplayer: your own App ID, and accounts that can start the game. The friends list, blocked players and the voice settings are the player's own in Steam.

Before release, test the packaged game with two Steam accounts on two computers, each with a microphone.

## 11. When something does not work

Show **Message** from **Get Voice Status** to the player. Look for `LogSteamCoreVoice` in the Output Log.

| Problem | Do this |
|---|---|
| Turned Off for Project | Turn on **Enable Voice Chat** in the project settings and start the game again |
| Turned Off | The player has turned off voice chat. Call **Set Voice Enabled** or use the voice settings |
| Steam Unavailable | Check that Steam is running and signed in. The message gives the exact reason. With **Enable Local Matchmaking in PIE** on there is no Steam: turn it off, start Steam and press Play again |
| Used by Other Window | Only one window of the game can use Steam's microphone. Stop talking in the other one |
| No Lobby or Match | Join a lobby or a match first |
| Channel Closed | The channel is off in the project settings or for this player, or the lobby channel pauses during the match |
| No Team | Call **Set Team** on the server |
| Not Allowed | Your **Can Talk** returned false |
| Too Many Players | Use voice in the match instead, or raise **Max Players In Lobby Voice** and think of the upload |
| No Microphone | Connect a microphone and choose it in Steam's voice settings |
| Microphone Denied | Windows Settings > Privacy & security > Microphone. Turn on access for desktop apps |
| Voice Restricted | The Steam account may not use voice chat. Only Steam can change that |
| Nothing Recorded | The microphone is on but silent. Check it in Steam's voice settings and with the microphone test |
| Too Much Voice | The server received more than the limits allow. Raise **Max Kilobytes Per Second** if you use your own compression |
| Recording Failed | Check the microphone in Steam. SteamCore tries again while the player talks |
| Microphone Missing | The microphone that was chosen in the game is not connected. Connect it, or choose another one |
| Microphone Failed | Windows could not record from the microphone that was chosen in the game. Close other programs that use it, or choose another one |

| You see | Usual reason |
|---|---|
| Nobody hears a player in the match, and the log says that the server does not know the Steam ID | Another online subsystem is used. Set `DefaultPlatformService=SteamCore3`, or override **Get Player Steam ID** |
| The sign shows that a player talks, but there is no sound in the editor | Another window has the sound. Click the window that should listen. Check **Solo Audio in First PIE Client** in the editor's play settings |
| **Set Team** does nothing | It was called on a client |
| The microphone stays off after **Open Microphone** | Call **Set Voice Input Mode** with **Open Microphone** first |
| Lobby voice does not start, and the log says that the message channel belongs to another part | Choose another **Lobby Message Channel** |
| The voice of a character comes from the wrong place | Override **Get Voice Location** |

[Steam Diagnostics](../getting-started/diagnostics.md) shows the same for every window in the editor, with packets that were sent, lost, too late or refused.

## 12. Limits

- In a lobby, the one who talks uploads the voice once for every listener. That is why the number of players is limited.
- In a match, the server uploads each voice once for every listener. Prefer **Team** or **Proximity** in large matches.
- A blocked or ignored Steam user is silent for the player who blocked, and gets no lobby voice from that player. In a match, that user can still hear the player unless your **Can Hear** says no.
- A game has one microphone at a time. Split-screen players on one computer share the voice of the first player.
- Only Windows lets the player choose a microphone in the game. Windows gives at most 31 characters of its name, so a long name is cut off. Recording from a chosen microphone has not been tested with a real device yet.
- There is a short gap when the map changes and when the voice moves from the lobby to the match.
- Steam's voice compression works on Windows with the Steam client running. A dedicated server passes the voice on without unpacking it and needs no sound. This has been tested on real Steam with a real dedicated server and two players, in a Development build.
- SteamCore does not filter or record what the players say. The player has mute, and Steam has its own functions for blocking and reporting.

## 13. Leave the feature out

Keep **Enable Voice Chat** off. Then no component is added, the microphone is never used, no message channel is claimed, and a voice node does nothing except write one line in the log the first time. The widgets say "This game does not use voice chat."

Players can turn it off themselves with **Voice chat** in the voice settings, or with your own button that calls **Set Voice Enabled**.
