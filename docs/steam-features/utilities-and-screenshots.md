---
sidebar_label: Utilities and screenshots
sidebar_position: 7
format: md
---

# Steam Utilities and Screenshots

Small Steam functions for your own game: the player's country and Steam's clock, a filter for chat and names, your friends' pictures, and screenshots in the player's Steam library. Everything works in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| Steam's clock, the player's country, the battery, where the game runs | The nodes in **SteamCore > Utils** | No |
| A text field that a player can fill in with a gamepad | **SteamCore Text Box** in the UMG Palette | No |
| Clean chat messages and names | **Init Filter Text** and **Filter Text** | No |
| A friend's picture in your own UI | **Get Large Friend Avatar**, **Read Image** and **Create Texture** | No |
| Your own picture in the player's Steam library | **Write Screenshot from Colors** or **Add Screenshot to Library** | No |
| Your own answer to the screenshot key | **Hook Screenshots** | No |
| Friend messages, group chat, the items in a Workshop collection | **Get Friend Message**, **Get Clan Chat Message**, **Get Query UGCChildren** | No |

This version is built for Unreal Engine 5.9 and tested in the editor with a stand-in for Steam. Parts of it have also been tested on real Steam with two accounts on two computers, in a Development build on Windows: the nodes in section 1 that read a value, the player's own profile picture as a texture, and **Hook Screenshots** with **Trigger Screenshot**. **Filter Text** has only been tested there with a harmless text, which came back unchanged. Saving a picture in the Steam library, Steam's keyboards, friend messages, group chat and the items in a Workshop collection have not been tested there yet.

You need the **SteamCore 3** plugin and your **Steam App ID**. [SteamCore 3 Project Setup](../getting-started/project-setup.md) shows how to set them up.

If Steam is not ready, every node gives an empty value, and the log says why in the category `LogSteamCore`. **Is Steam Ready** and **Get Steam Status** tell your game the same thing.

## 1. The player, Steam and the computer

| Node | What it gives |
|---|---|
| Get Server Real Time | Steam's clock, in seconds since January 1, 1970 (UTC), as an Integer64. It does not follow the clock on the player's computer. **From Unix Timestamp** makes it a date |
| Get IPCountry | The player's country as two letters, for example `SE` |
| Get Steam UILanguage | The language of the Steam client, for example `english`. For the language of your game, use **Get Current Game Language** |
| Get App ID | The App ID that the game runs as |
| Get Current Battery Power | 0 to 100 percent. 255 means that the computer is plugged in |
| Get Seconds Since App Active, Get Seconds Since Computer Active | How long ago the player last used the game or the computer, in seconds |
| Is Overlay Enabled | On when the player can open the Steam overlay. It is off for the first seconds, while the overlay starts |
| Is Steam in Big Picture Mode, Is Steam Running in VR, Is Running on Steam Hardware, Is Running Under Proton | Where and how the game runs, for example on a Steam Deck |
| Set Overlay Notification Position | Where Steam shows its messages. Choose **Position Top Left**, **Position Top Right**, **Position Bottom Left** or **Position Bottom Right**. **Set Overlay Notification Inset** moves them away from the corner |

The events are on a subsystem. Right-click in a graph and choose **Get SteamCoreUtilsEvents**.

| Event | When |
|---|---|
| On IPCountry | The player's country changed |
| On Low Battery Power | Less than 10 minutes of battery are left. It comes again every minute |
| On App Resuming from Suspend | The Steam Deck or the computer woke up from sleep. A good time to check connections |
| On Steam Shutdown | Steam is about to close |
| On Gamepad Text Input Dismissed | The player closed Steam's full screen keyboard, see below |
| On Floating Gamepad Text Input Dismissed | Steam's small keyboard closed, see below |

For example, at the start of a menu:

```text
Event Construct
  > Bind Event to On Low Battery Power     Target: Get SteamCoreUtilsEvents
  > Get IPCountry, Get Steam UILanguage    > show them
  > Branch                                 Is Steam in Big Picture Mode
      True  > show the gamepad menu

On Low Battery Power
  > save the game
```

![Blueprint graph: Event Construct](images/bp-more-computer.png)

### Text with a gamepad

Steam has two keyboards for players without a keyboard. The small one floats above your game, and what the player writes goes straight into your text field. The large one covers the screen and gives you the text when the player is done.

**The small keyboard.** Use **SteamCore Text Box** where you would use Unreal's own **Text Box** (`EditableTextBox`). It is in the **SteamCore 3** category in the Palette, and it has the same settings, functions and events. There is nothing to call.

- The keyboard opens when the field gets the focus, if Steam runs in Big Picture or the game runs on a Steam Deck. On other computers nothing happens, and the player writes as usual.
- It closes when the focus leaves the field, and when the field is removed, hidden or made read-only. A field never closes a keyboard that another field has opened.
- A read-only field does not open it.
- Set **Keyboard Type** to **Number** or **Email** for a keyboard that fits. Set it before the field is shown.
- If the player closes the keyboard, it stays closed until the field gets the focus again. On a Steam Deck the player can also open it with the Steam button and X.

The text fields in the finished widgets of SteamCore 3, for example the search in **SteamCore Server Browser** and the chat in **SteamCore Lobby**, work in the same way.

For a text field of another kind, call the nodes yourself:

```text
On Focus Received (your own widget)
  > Show Floating Gamepad Text Input
      Keyboard Mode                 one line, many lines, e-mail or numbers
      Text Field X, Y Position      the place of the field in the game window, in pixels
      Text Field Width, Height      its size, in pixels
On Focus Lost
  > Dismiss Floating Gamepad Text Input
```

![Blueprint graph: Text with a gamepad, On Focus Received (your own widget)](images/bp-util-floating.png)

**The large keyboard.**

```text
Where the player starts to write
  > Show Gamepad Text Input
      Description     what the player should write
      Char Max        the longest text
On Gamepad Text Input Dismissed (Data)         Target: Get SteamCoreUtilsEvents
  > Branch            Submitted
  > Get Entered Gamepad Text Input
```

![Blueprint graph: Text with a gamepad, Where the player starts to write](images/bp-util-bigpicture.png)

**Show Gamepad Text Input** and **Show Floating Gamepad Text Input** give false when Steam cannot show the keyboard. Let the player write in your own text box then.

## 2. Clean chat and names

Steam can hide offensive words. Each player chooses how much in their own Steam settings.

```text
Event BeginPlay
  > Init Filter Text
      Filter Options    0

Right before you show a message
  > Filter Text
      Context           Chat, Name or Game Content
      Source Steam ID   the player who wrote it
      Input Message     the text
  > show Out Filtered Text
```

![Blueprint graph: Clean chat and names, Event BeginPlay](images/bp-util-filter.png)

- Call **Init Filter Text** once. It gives false when Steam has no filter for the language of the game. **Filter Text** then gives the text back unchanged.
- The number from **Filter Text** is how many characters were filtered.
- Filter on the computer of the player who reads the text. Send and save the original, because another player can have other settings.
- If Steam is not ready, **Out Filtered Text** is empty. Check **Is Steam Ready** first if your game also runs without Steam.
- Keep a text below 65,535 bytes. A longer text can be cut.

## 3. A friend's picture

Steam gives you a number for the picture. A large picture can still be on its way, and the number is then -1.

```text
Show the picture of a player
  > Get Large Friend Avatar      Steam IDFriend: the player
      more than 0   > Read Image  > Create Texture  > Set Brush from Texture
      -1            wait for On Avatar Image Loaded
      0             no picture, or Steam does not know the player yet. Show your own
On Avatar Image Loaded (Data)                  Target: Get SteamCoreFriendsEvents
  > when Data.Steam ID is the player
  > Read Image                   Image Handle: Data.Image
  > Create Texture
  > Set Brush from Texture
```

![Blueprint graph: A friend's picture, Show the picture of a player, part 1 of 2](images/bp-util-avatar-1.png)

![Blueprint graph: A friend's picture, Show the picture of a player, part 2 of 2](images/bp-util-avatar-2.png)

- **Read Image** gives false and a **Message** when it cannot read the picture. The picture is then empty.
- The pixels are copied, so you can keep the texture as long as you like. Make it once for each player, not every frame.
- **Get Medium Friend Avatar** (64 pixels) and **Get Small Friend Avatar** (32 pixels) work the same way. Only the large picture uses -1.
- For a player that Steam does not know yet, call **Request User Information** first and wait for **On Persona State Change**.
- **Read Image** also reads other pictures from Steam, for example achievement icons, up to 1024 x 1024 pixels.

## 4. Screenshots

Steam's own screenshot key works without any of this. Use these nodes when you want to choose what is in the picture, hide your menus, or tell Steam where it was taken.

SteamCore never uploads a picture. It is saved in the player's library on the computer, and the player chooses in Steam what to share.

### Answer the screenshot key with your own picture

```text
Event BeginPlay
  > Hook Screenshots             Hook: on
On Screenshot Requested                        Target: Get SteamCoreScreenshotsEvents
  > Capture Scene                a Scene Capture Component 2D that draws to your render target
  > Read Render Target           Texture Render Target: the same render target
  > Write Screenshot from Colors
      Colors      Out Samples
      Width       the width of the render target
      Height      the height of the render target
  > save the number in Last Screenshot
On Screenshot Ready (Data)                     Target: Get SteamCoreScreenshotsEvents
  > when Data.Local is Last Screenshot and Data.Result is OK
  > Set Location                 for example the name of the map
  > Tag User                     each player in the picture
```

![Blueprint graph: Answer the screenshot key with your own picture, Event BeginPlay, part 1 of 2](images/bp-util-screenshot-1.png)

![Blueprint graph: Answer the screenshot key with your own picture, Event BeginPlay, part 2 of 2](images/bp-util-screenshot-2.png)

- Give the render target the format **RTF RGBA8 SRGB**, and set **Capture Source** to **Final Color (LDR) in RGB** on the Scene Capture Component. The standard settings are for light values and not for a finished picture.
- **Trigger Screenshot** does the same as the key. Use it for a camera button in your game.
- Turn **Hook Screenshots** off to give the key back to Steam.
- The number is 0 when it failed. **Message** then says why, and the log has the same text.
- Wait for **On Screenshot Ready** before you set a location or a tag.

### Add a picture that is already a file

**Add Screenshot to Library** takes a JPEG, TGA or PNG file and its width and height. **Thumbnail Filename** can be empty, and Steam then makes the small picture. Your own must be 200 pixels wide and have the same shape as the screenshot.

Use a full path, for example one that starts with **Get Project Saved Directory**. The file must be completely written before you call the node.

For VR, **Add VRScreenshot to Library** takes two files: the flat picture for the library and the VR picture.

### Rules

| | Limit |
|---|---|
| Width and Height | 1 to 16384 pixels each |
| Colors in Write Screenshot from Colors | Exactly Width x Height. Alpha is not used |
| RGB in Write Screenshot | Exactly Width x Height x 3 bytes, in the order red, green, blue |
| Set Location | 255 bytes |
| Tag User, Tag Published File | 32 players and 32 Workshop items for each picture |
| The number of a picture | Works until the game closes. Do not save it to disk |

A picture with the wrong size is refused before anything is sent to Steam.

### In C++

Add `SteamCoreAPI` to your `Build.cs`. This component answers the screenshot key with the picture in the game window. `PhotoComponent.h`:

```cpp
#pragma once

#include "CoreMinimal.h"
#include "API/SteamCoreStructs.h"
#include "Components/ActorComponent.h"
#include "PhotoComponent.generated.h"

UCLASS(meta = (BlueprintSpawnableComponent))
class UPhotoComponent : public UActorComponent
{
	GENERATED_BODY()

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type Reason) override;

private:
	void HandleRequested(const FSteamCoreScreenshotRequested& Data);
	void HandleCaptured(int32 Width, int32 Height, const TArray<FColor>& Colors);
	void HandleReady(const FSteamCoreScreenshotReady& Data);

	int32 Screenshot = 0;
};
```

`PhotoComponent.cpp`:

```cpp
#include "PhotoComponent.h"
#include "API/SteamCoreScreenshots.h"
#include "API/SteamCoreScreenshotsEvents.h"
#include "Engine/GameInstance.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "Screenshots/SteamCoreScreenshotWriter.h"
#include "UnrealClient.h"

void UPhotoComponent::BeginPlay()
{
	Super::BeginPlay();
	USteamCoreScreenshotsEvents* const Events = GetWorld()->GetGameInstance()->GetSubsystem<USteamCoreScreenshotsEvents>();
	Events->OnScreenshotRequestedNative.AddUObject(this, &UPhotoComponent::HandleRequested);
	Events->OnScreenshotReadyNative.AddUObject(this, &UPhotoComponent::HandleReady);
	USteamCoreScreenshots::HookScreenshots(this, true);
}

void UPhotoComponent::EndPlay(const EEndPlayReason::Type Reason)
{
	UGameViewportClient::OnScreenshotCaptured().RemoveAll(this);
	USteamCoreScreenshots::HookScreenshots(this, false);
	Super::EndPlay(Reason);
}

void UPhotoComponent::HandleRequested(const FSteamCoreScreenshotRequested& Data)
{
	UGameViewportClient::OnScreenshotCaptured().RemoveAll(this);
	UGameViewportClient::OnScreenshotCaptured().AddUObject(this, &UPhotoComponent::HandleCaptured);
	FScreenshotRequest::RequestScreenshot(false);
}

void UPhotoComponent::HandleCaptured(int32 Width, int32 Height, const TArray<FColor>& Colors)
{
	UGameViewportClient::OnScreenshotCaptured().RemoveAll(this);
	FString Message;
	Screenshot = USteamCoreScreenshotWriter::WriteScreenshotFromColors(this, Colors, Width, Height, Message);
	if (Screenshot == 0)
	{
		UE_LOG(LogTemp, Warning, TEXT("%s"), *Message);
	}
}

void UPhotoComponent::HandleReady(const FSteamCoreScreenshotReady& Data)
{
	if (Data.Local == Screenshot && Data.Result == ESteamCoreResult::OK)
	{
		USteamCoreScreenshots::SetLocation(this, Screenshot, TEXT("Harbour"));
	}
}
```

With several players in the editor the picture can come from any of the windows, because Unreal has one screenshot request for the whole program. In a packaged game there is only one window.

## 5. Messages and Workshop collections

**Friend messages.** Steam tells you that a message has arrived, and you then read it:

```text
Event BeginPlay
  > Set Listen for Friends Messages     Intercept Enabled: on
On Game Connected Friend Chat Msg (Data)       Target: Get SteamCoreFriendsEvents
  > Get Friend Message
      Steam IDFriend   Data.Steam IDUser
      Message ID       Data.Message ID
  > when Entry Type is 1, show Message
```

![Blueprint graph: Messages and Workshop collections, Event BeginPlay](images/bp-util-messages.png)

**Entry Type** is 1 for a message and 2 while the friend is writing. Answer with **Reply to Friend Message**.

**Group chat** works the same way. Call **Join Clan Chat Room**, wait for **On Game Connected Clan Chat Msg**, and read the message with **Get Clan Chat Message**. **Sender** is the player who wrote it.

**Workshop collections.** Turn on **Set Return Children** for the query before you send it. When the query is done, **Get Query UGCChildren** gives the items in the collection. Read them before you release the query.

## 6. In the editor and on Steam

With **Enable Local Matchmaking in PIE** on, these nodes have no Steam. They give an empty answer, and the log says why. To test them in the editor, turn the setting off, start Steam and press Play again.

What to expect on real Steam:

| | |
|---|---|
| Clock, country and language | Steam's clock, and the player's own country and language |
| Overlay, Big Picture, VR, Steam Deck | As it is on the player's computer |
| Friends' pictures | A large picture can take a moment and give -1 first. Keep that part of your graph |
| Screenshots | Saved in the player's Steam library |
| The screenshot key | Asks Steam, or your game after **Hook Screenshots** |
| **SteamCore Text Box** | Opens Steam's keyboard in Big Picture and on a Steam Deck. Everywhere else, also without Steam, it is a normal text box |

**Test the packaged game with Steam before release.** In the editor, Steam did not start your game, so what opens in the Steam overlay can be missing.

## 7. When something does not work

| Message or problem | Usual reason |
|---|---|
| The screenshot size is … pixels, and each side must be 1 to 16384 pixels | Width or Height is 0, or too large |
| A screenshot of … pixels needs … colors, and … were given | The size does not belong to the picture. Use the width and height of the render target that you read |
| The screenshot file … does not exist on disk | The path is wrong, or the file is not written yet |
| Steam did not accept the screenshot | Steam said no. For a file, check that it is a JPEG, TGA or PNG |
| **On Screenshot Requested** never comes | **Hook Screenshots** is off, or the overlay is off. In the editor, use **Trigger Screenshot** |
| **Set Location** or **Tag User** gives false | The number is from another player or an earlier run, the text is too long, or the picture has too many tags |
| The image is still loading. Read it again when Steam reports that it is loaded | The number was -1. Wait for **On Avatar Image Loaded**, see section 3 |
| … local matchmaking in PIE runs without Steam … | The node needs real Steam, see section 6 |
| … the call has no World Context | Call the node from an actor, a component, a widget or the game instance. In C++, pass one of them instead of `nullptr` |

## 8. Not included

- Steam's call results, its warning hook and its own update loop belong to SteamCore. Your game uses the nodes and the events instead. Two owners would take each other's answers.
- `GetImageRGBA` is replaced by **Read Image**, which finds the right size for you.
- Voice and tickets have their own guides: [Voice Chat](../multiplayer/voice-chat.md) and [Authentication](../multiplayer/authentication.md).
