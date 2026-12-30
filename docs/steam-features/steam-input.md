---
sidebar_label: Steam Input
sidebar_position: 6
format: md
---

# Steam Input and controller icons

Show the button that is bound right now, with the icon of the controller in the player's hands. Use Steam's own actions if your game needs them. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| "Press this button to open" in your own widget | **SteamCore Action Prompt** in the UMG Palette | No |
| Only the icon or the key | **SteamCore Controller Glyph** in the UMG Palette | No |
| To know if the player uses a keyboard, a gamepad or Steam Input | **On Input Method Changed** in **SteamCore Input** | No |
| Your own actions, action sets and layers in Steam | **SteamCore Input** | No |
| The actions of Steam in Enhanced Input | **On Forward Action**, see section 6 | No |
| Prompts that are completely yours | **Get Action Prompt** and **On Prompts Changed** | No |
| A text field that opens Steam's keyboard in Big Picture and on a Steam Deck | **SteamCore Text Box** in the UMG Palette, see [Steam Utilities](utilities-and-screenshots.md) | No |

Nothing in this feature runs before your game asks for it. This version is built for Unreal Engine 5.9. On real Steam, starting Steam Input and reading the names and icons of buttons have been tested without a controller. Real controllers, your own actions and Steam's keyboard have not been tested yet.

## 1. A minimal example

This part works without Steam and without any setup.

1. Open your Widget Blueprint and drag **SteamCore Action Prompt** from the **SteamCore 3** category in the Palette. The Designer shows an example marked **Preview**.
2. Under **Prompt**, set **Action Name** to `Jump` and **Label** to `Press {Key} to jump`. Under **Keys**, set **Keyboard Key** to Space Bar and **Gamepad Key** to Gamepad Face Button Bottom.
3. Play and click in the game. The prompt says **Press Space to jump**. Press a button on a gamepad, and it says **Press A to jump**. Move the mouse, and the keyboard is back.

`{Key}` is the place of the icon or the key. Without `{Key}` the text comes after it. Without a label the name of the action is shown.

Now add the icons from Steam:

```text
Event BeginPlay (Level Blueprint of your first map)
  > Start Steam Input            Target: SteamCore Input
```

![Blueprint graph: A minimal example, Event BeginPlay (Level Blueprint of your first map)](images/bp-input-start.png)

Do not use **Event Init** in the Game Instance for this. Unreal runs it before the subsystems exist, so **SteamCore Input** is empty there and nothing happens.

Right-click in a graph and choose **Get SteamCoreInputSubsystem**. The placed node is called **SteamCore Input**. Connect it to **Target** on the other nodes. You can also turn on **Enable Steam Input** in **Project Settings > Plugins > SteamCore 3 > Steam Input** instead of calling the node.

If Steam is not ready, Steam Input starts by itself as soon as it is. **Get Input Status** gives the state, a message and what to do about it.

## 2. Two ways to use Steam Input

| | Steam shows the controller as an Xbox gamepad | Your game has its own actions |
|---|---|---|
| Fits | A game with normal gamepad support in Unreal | A game that wants named actions, action sets, a gyro or trackpads |
| Input arrives | As gamepad keys in Unreal, as today | As events in **SteamCore Input** |
| You add | **Start Steam Input**, and the prompts with a **Gamepad Key** | The actions in section 3 and the files in section 8 |
| The icon shows | The real button, for example Cross on a PlayStation controller | The button that is bound to the action right now |

The prompts are the same in both ways, so you can start with the first one and change later.

For the first way there are no files to make. On the Steamworks partner site, open **Application > Steam Input** and choose which controllers Steam handles. Valve recommends every type except Xbox for a game that already supports Xbox controllers. Go on with section 7.

## 3. Your own actions

The names come from the in-game actions file in section 8. Write them in the same way there and here.

```text
Event BeginPlay (Level Blueprint of your first map)
  > Set Up Steam Input           Target: Get Game Instance, cast to your own class

Set Up Steam Input (a custom event in your Game Instance)
  > Do Once
  > Set Action Set               Action Set: OnFoot
  > Add Digital Actions          Action Names: Jump, Interact
  > Add Analog Actions           Action Names: Move, Look
  > Bind Event to On Action Pressed            Event: Handle Press
  > Bind Event to On Analog Action Changed     Event: Handle Stick
  > Start Steam Input

Handle Press (Player Index, Action Name, Controller)
  > Switch on String             Selection: Action Name
      Jump     > ...
      Interact > ...
```

![Blueprint graph: Your own actions, Event BeginPlay (Level Blueprint of your first map), part 1 of 3](images/bp-input-setup-level.png)

![Blueprint graph: Your own actions, Event BeginPlay (Level Blueprint of your first map), part 2 of 3](images/bp-input-gi-1.png)

![Blueprint graph: Your own actions, Event BeginPlay (Level Blueprint of your first map), part 3 of 3](images/bp-input-gi-2.png)

The events are in the Game Instance, so they also work after a map change. **Do Once** keeps the action set as it is when the player comes back to the first map.

You can give names, sets and layers before Steam Input has started. SteamCore uses them as soon as it runs, and gives them to controllers that are connected later.

| Event | When |
|---|---|
| On Action Pressed, On Action Released | A digital action changed. Each press gets one release, also when the controller is disconnected, the player leaves or Steam stops |
| On Analog Action Changed | A stick, a trigger, a pad or a mouse action changed. A trigger uses only X. A mouse action gives the movement since the last frame |
| On Controller Connected, On Controller Disconnected | A controller came or went |
| On Controller Changed | The player, the action set, the layers, the layout or the active controller changed |
| On Input State Changed | Steam Input started, stopped or could not start |
| On Action Event | Every event from Steam, also when a button was pressed and released between two frames |

**Is Action Pressed** and **Get Analog Action Value** give the state right now. **Is Action Available** tells if the action can be used in the action set that is active.

### Action sets and layers

An action set is what the player can do in one situation, such as on foot, in a car or in a menu. A layer adds to the set or changes a part of it.

- **Set Action Set** changes the set. **Player Index** -1 means every player, also those who join later.
- **Add Action Layer**, **Remove Action Layer** and **Remove All Action Layers** work on top of the set. When two layers bind the same action, the last one that was added is shown.
- If Steam does not know the name of a set or a layer, the node gives false. SteamCore remembers the name and uses it as soon as Steam knows it. After some seconds the log names what is still unknown.

### Feedback

| Node | What it does |
|---|---|
| Set Vibration | Runs the motors with a strength from 0 to 1. **Seconds** 0 means until **Stop Vibration** |
| Play Haptic | One short pulse on a Steam Controller or a Steam Deck. Other controllers ignore it |
| Set Trigger Effect | Resistance or vibration in the triggers of a PlayStation 5 controller. Make the effect with **Make Trigger Resistance**, **Make Trigger Weapon** and the nodes beside them |
| Set Light Color, Reset Light Color | The light of the controller, if it has one. The first Steam Controller has only white |
| Get Motion | Rotation, acceleration in G and velocity in degrees per second. The first call turns on the sensor until the game closes |
| Open Binding Panel | Steam's own page where the player changes the bindings |
| Stop Action Momentum | Stops a trackball that is still rolling, for example when a menu opens |

They work on the active controller of the player, which is the one that was used last. Vibration and trigger effects are turned off when your game stops Steam Input or ends.

## 4. Several local players

SteamCore gives each controller to a local player. **Player Index** is the place in the list of local players, and 0 is the first one.

- With one player, every connected controller belongs to that player.
- With more players, a new controller goes to the first player who has none. With **Skip Assigning Gamepad to Player 1** on in **Maps & Modes**, SteamCore starts with the second player.
- A controller that is connected again goes back to the same player.
- A controller that is left over has **Player Index** -1. Its events still arrive, with -1 as the player.

To choose yourself, call **Set Controller Assignment** with **Manual** before Steam Input starts, and use **Assign Controller**. New controllers then belong to nobody until you give them to a player. This lets players join with a button:

```text
On Action Pressed (Player Index, Action Name, Controller)
  > Branch                       Player Index equals -1 and Action Name equals Join
  > Get Active Controller        Player Index: 0
      Return Value is off  > Assign Controller      Player Index: 0
      Return Value is on   > Create Local Player    Spawn Player Controller: on
                           > Assign Controller      Player Index: Get Num Local Player Controllers - 1
```

![Blueprint graph: Several local players, On Action Pressed (Player Index, Action Name, Controller)](images/bp-input-players.png)

A button that is held does not follow the controller to the new player. The old player gets the release, and the new player presses again.

Each prompt widget follows the player who owns the widget. In a split screen, create the widget with the right Player Controller as **Owning Player**. For a shared screen, turn off **Use Owning Player** and set **Player Index**.

## 5. One press, one event

- An action from Steam is an event in **SteamCore Input** and nothing else. SteamCore never turns it into a key press.
- SteamCore only looks at Unreal's own input to know which device the player uses. It never uses up a key press, and never changes your input settings.
- Forwarding to Enhanced Input is off until you turn it on.

So a press can arrive twice only when the layout itself sends two things, for example an action and a gamepad button that your game also reads. SteamCore writes a warning when a layout sends both kinds. Check that no button does both, or read only one of them.

Turn off Unreal's own plugin **Steam Controller Plugin** in **Edit > Plugins**. It starts Steam Input itself and turns actions into key presses. SteamCore refuses to start Steam Input next to it and says so.

Start the game through Steam when you check this. Valve describes that the emulated Xbox gamepad works through the Steam overlay, so a game that was started in another way can get other input.

## 6. Enhanced Input

Your Input Actions, mapping contexts and settings stay as they are, and SteamCore 3 has no dependency on Enhanced Input. You make the connection with one event.

1. Make a variable **Input Actions** in your Game Instance: a map from String to Input Action. Add your names, for example `Jump` with `IA_Jump`.
2. Turn on forwarding and handle the event:

```text
Set Up Steam Input (the custom event from section 3)
  > Set Action Forwarding        Enabled: on
  > Bind Event to On Forward Action            Event: Forward Action

Forward Action (Action)
  > Find (Input Actions)         Key: Action Name
  > Inject Input Vector for Action
        Target: Enhanced Input Local Player Subsystem
                of Get Player Controller (Player Index)
        Action: the value from Find
        Value:  X and Y from Value, Z 0
```

![Blueprint graph: Enhanced Input, Set Up Steam Input (the custom event from section 3)](images/bp-input-enhanced.png)

The event comes in every frame while the action is used, and once more with the value 0. **Remove Actions** also sends the value 0 for an action that the player is holding. Modifiers and triggers of the Input Action work as usual. The value fits both buttons and sticks. The actions reach Enhanced Input in the same frame.

Keep the gamepad keys in your mapping contexts. They are for controllers that do not go through Steam Input. Section 5 tells how to check that nothing arrives twice.

### Keys for the prompts

Steam knows only the buttons of controllers. Tell SteamCore the keys of the keyboard and of a normal gamepad once, and again when they change:

```text
OnControlMappingsRebuilt (Enhanced Input Local Player Subsystem)
  > For each name in Input Actions
      > Query Keys Mapped to Action            Action: the Input Action
      > Choose the first key where Is Gamepad Key is off, and the first where it is on
      > Set Action Keys          Action Name: the name
                                 Keys: Make Steam Core Action Keys
```

![Blueprint graph: Keys for the prompts, OnControlMappingsRebuilt (Enhanced Input Local Player Subsystem), part 1 of 2](images/bp-input-keys-1.png)

![Blueprint graph: Keys for the prompts, OnControlMappingsRebuilt (Enhanced Input Local Player Subsystem), part 2 of 2](images/bp-input-keys-2.png)

You can then leave **Keys** empty on the widgets.

### C++

Add `SteamCoreAPI`, `InputCore` and `EnhancedInput` to your `Build.cs`.

```cpp
#include "EnhancedInputSubsystems.h"
#include "Engine/LocalPlayer.h"
#include "Input/SteamCoreInputSubsystem.h"
#include "InputAction.h"

void UMyGameInstance::Init()
{
	Super::Init();
	USteamCoreInputSubsystem* const Input = USteamCoreInputSubsystem::Get(this);
	Input->SetActionSet(TEXT("OnFoot"));
	Input->AddDigitalActions({ TEXT("Jump"), TEXT("Interact") });
	Input->AddAnalogActions({ TEXT("Move"), TEXT("Look") });
	Input->OnForwardActionNative.AddUObject(this, &UMyGameInstance::ForwardAction);
	Input->SetActionForwarding(true);
	Input->StartSteamInput();
}

void UMyGameInstance::ForwardAction(const FSteamCoreForwardedAction& Action)
{
	const UInputAction* const InputAction = InputActions.FindRef(Action.ActionName);
	UEnhancedInputLocalPlayerSubsystem* const EnhancedInput = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(GetLocalPlayerByIndex(Action.PlayerIndex));
	if (InputAction && EnhancedInput)
	{
		EnhancedInput->InjectInputVectorForAction(InputAction, FVector(Action.Value.X, Action.Value.Y, 0.0f), {}, {});
	}
}

void UMyGameInstance::UpdatePromptKeys()
{
	const UEnhancedInputLocalPlayerSubsystem* const EnhancedInput = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(GetFirstGamePlayer());
	if (!EnhancedInput)
	{
		return;
	}
	for (const TPair<FString, TObjectPtr<UInputAction>>& Item : InputActions)
	{
		FSteamCoreActionKeys Keys;
		for (const FKey& Key : EnhancedInput->QueryKeysMappedToAction(Item.Value))
		{
			FKey& Target = Key.IsGamepadKey() ? Keys.GamepadKey : Keys.KeyboardKey;
			if (!Target.IsValid())
			{
				Target = Key;
			}
		}
		USteamCoreInputSubsystem::Get(this)->SetActionKeys(Item.Key, Keys);
	}
}
```

`InputActions` is a `UPROPERTY` of the type `TMap<FString, TObjectPtr<UInputAction>>`. Bind `UpdatePromptKeys`, a `UFUNCTION`, to `ControlMappingsRebuiltDelegate` on the subsystem of the local player.

## 7. Prompts

| The player uses | The prompt shows |
|---|---|
| Keyboard or mouse | The name of the keyboard key or mouse button |
| A gamepad that Unreal reads directly | The name of the gamepad key, with the letters of an Xbox controller |
| A controller that Steam shows as an Xbox gamepad, while Steam Input runs | The icon of the real button |
| A controller with your Steam actions | The icon of the button that is bound to **Action Name** |
| A touch screen | Only the text of the label |

- An action without a button or key says **Not bound**. Turn on **Hide when Unbound** to hide the prompt instead.
- The prompt changes by itself when the player takes another device, a controller comes or goes, the action set or a layer changes, or the player changes a binding. SteamCore asks Steam for the bindings four times per second.
- A small shake of the mouse or a stick that does not rest in the middle is not enough to change the device.
- Before the player has used anything, the first player sees the keyboard, and the others see their controller. A Steam Deck shows its own buttons from the start.

The key of an action is found in this order: **Keys** on the widget, **Set Action Keys**, and an action mapping with the same name under **Project Settings > Input**. Unreal does not tell when such an older mapping changes, so call **Refresh Prompt** then.

| Setting under Prompt | Does |
|---|---|
| Display Size | The height, from 12 to 256 |
| Use Project Glyphs, Glyph Size, Glyph Style | Icons in the size and style from the Project Settings, or your own choice for this widget |
| Use Owning Player, Player Index | Whose device is shown, see section 4 |

**Set Action**, **Set Keys**, **Set Label**, **Set Player Index** and **Set Display Size** change it while the game runs. **On Prompt Changed** tells when it shows something new. The prompt never takes the focus, and clicks go through it.

Steam gives the names of buttons and actions in the language of Steam. Use a **Label** for text in the language of your game.

### Icons

The icons belong to Steam and are read from the files that Steam names. SteamCore ships no icons. A file is used only if it is a PNG in the place that Steam gave, with at most 512 KB and 512 x 512 pixels. Icons are read in the background, and the name of the button is shown until they are ready, or if there is none. At most 128 icons and 16 MB are kept.

### Your own prompt

```text
Event Construct
  > Bind Event to On Prompts Changed           Event: Update Prompt
  > Update Prompt                Player Index: -1

Update Prompt (Player Index)
  > Branch                       Player Index equals -1, or your player
  > Get Action Prompt            Request: Player Index, Action Name, Keys
  > Is Valid (Glyph)
      Is Valid     > Set Brush from Texture    Glyph
      Is Not Valid > Set Text                  Binding Text

Event Destruct
  > Unbind Event from On Prompts Changed
```

![Blueprint graph: Your own prompt, Event Construct, part 1 of 2](images/bp-input-prompt-1.png)

![Blueprint graph: Your own prompt, Event Construct, part 2 of 2](images/bp-input-prompt-2.png)

**Prompt** has the action text, the text of the binding, the icon, every button that is bound to the action, the key and the type of controller. **Get Origin Glyph** gives the icon of one of these buttons, for an action with more than one.

**Get Input Method** and **On Input Method Changed** tell if the player uses the keyboard and mouse, a gamepad, Steam Input or touch, for example to hide the cursor. Call **Watch Input Devices** once if your game has no prompt on the screen. If your game decides the device itself, tell SteamCore with **Set Input Device**.

In Slate, use `SSteamCoreActionPrompt` and `SSteamCoreControllerGlyph` from the module `SteamCore3MultiplayerUI`. Add that module, `SteamCoreAPI`, `InputCore`, `Slate` and `SlateCore` to your `Build.cs`. `LOCTEXT` needs a `LOCTEXT_NAMESPACE` in your file.

```cpp
#include "Input/SteamCoreInputSubsystem.h"
#include "InputCoreTypes.h"
#include "Slate/Input/SSteamCoreActionPrompt.h"

FSteamCorePromptRequest Request;
Request.ActionName = TEXT("Jump");
Request.Keys.KeyboardKey = EKeys::SpaceBar;
Request.Keys.GamepadKey = EKeys::Gamepad_FaceButton_Bottom;

SNew(SSteamCoreActionPrompt)
	.Input(USteamCoreInputSubsystem::Get(GameInstance))
	.Player(LocalPlayer)
	.Request(Request)
	.Label(LOCTEXT("Jump", "Press {Key} to jump"))
```

## 8. Files for Steam

You need these files only for your own actions. SteamCore never creates or changes them.

### The in-game actions file

This file names your actions. The names here are examples. Save it as `game_actions_<AppID>.vdf`, with your own App ID.

```text
"In Game Actions"
{
	"actions"
	{
		"OnFoot"
		{
			"title"					"#Set_OnFoot"
			"StickPadGyro"
			{
				"Move"
				{
					"title"			"#Action_Move"
					"input_mode"	"joystick_move"
				}
				"Look"
				{
					"title"			"#Action_Look"
					"input_mode"	"absolute_mouse"
				}
			}
			"Button"
			{
				"Jump"				"#Action_Jump"
				"Interact"			"#Action_Interact"
			}
		}
		"InMenu"
		{
			"title"					"#Set_InMenu"
			"Button"
			{
				"Confirm"			"#Action_Confirm"
				"Back"				"#Action_Back"
			}
		}
	}
	"action_layers"
	{
		"Climbing"
		{
			"title"					"#Layer_Climbing"
			"legacy_set"			"0"
			"set_layer"				"1"
			"parent_set_name"		"OnFoot"
			"Button"
			{
				"LetGo"				"#Action_LetGo"
			}
		}
	}
	"localization"
	{
		"english"
		{
			"Set_OnFoot"			"On foot"
			"Set_InMenu"			"In a menu"
			"Layer_Climbing"		"Climbing"
			"Action_Move"			"Move"
			"Action_Look"			"Look around"
			"Action_Jump"			"Jump"
			"Action_Interact"		"Open, take and talk"
			"Action_Confirm"		"Confirm"
			"Action_Back"			"Back"
			"Action_LetGo"			"Let go"
		}
	}
}
```

- `Button` is for digital actions, `StickPadGyro` for two axes and `AnalogTrigger` for one. `AnalogTrigger` is written in the same way as `Button`.
- `joystick_move` gives a stick from -1 to 1. `absolute_mouse` gives a movement, which suits a camera.
- Each name that begins with `#` needs a text under `localization`. English must be there.
- The same action can be in several sets, for example a button that opens the map. Do not use one name for both a button and a stick.

### Try it on your own computer

1. Put the file in the folder `controller_config` in the folder of Steam, usually `C:\Program Files (x86)\Steam\controller_config`. Create the folder if it is not there.
2. Turn on Steam Input for your controllers on the partner site, under **Application > Steam Input**, and publish.
3. Start Steam in Big Picture, open the page of your game, choose the controller settings and make a layout. Bind every action set, not only the first one. If Steam shows an error, a quotation mark or a brace is usually missing.
4. Start the game and check that **Get Controllers** shows the controller with **Layout Loaded** on.

Steam chooses the layout after the window that is in front. Open `steam://forceinputappid/<AppID>` in the browser while you work in the editor or stop at a breakpoint. The number 0 turns it off again.

### Give the players your layouts

An action manifest is the same file with your finished layouts added. It is delivered with the game.

1. Turn on the developer mode in the settings of Big Picture, under **System**, and then **Steam Input Layout Dev Mode**.
2. Export your layout from the controller settings, with the gear button.
3. Open `steam://dumpcontrollerconfig?appid=<AppID>`. On Windows, Steam writes the layout to your Documents folder. Copy it to your project, for example to `Content/SteamInput`. Make one layout for each type of controller.
4. Copy the in-game actions file to the same folder as `steam_input_manifest.vdf`. Change the first line, and add your layouts:

```text
"Action Manifest"
{
	"configurations"
	{
		"controller_xboxone"
		{
			"0"
			{
				"path"				"layout_xboxone.vdf"
			}
		}
		"controller_ps5"
		{
			"0"
			{
				"path"				"layout_ps5.vdf"
			}
		}
	}
	"actions"
	{
		the same as in the in-game actions file
	}
	"localization"
	{
		the same as in the in-game actions file
	}
}
```

A path starts in the folder of the manifest. Other types are for example `controller_neptune` for the Steam Deck, `controller_ps4`, `controller_switch_pro` and `controller_generic`. The whole list is on Valve's page.

5. Set **Development Action Manifest** in the Project Settings to `Content/SteamInput/steam_input_manifest.vdf`, and test. Steam keeps this path until Steam is restarted.

### Package

1. Add `SteamInput` to **Project Settings > Packaging > Additional Non-Asset Directories To Copy**. Do not use the setting that ends with **to Package**, because Steam cannot read files inside a pak file.
2. Check that the files are in the package, in `<Project>/Content/SteamInput`.
3. On the partner site, under **Application > Steam Input**, choose **Custom Configuration (Bundled with game)** and enter the path of the manifest, for example `<Project>/Content/SteamInput/steam_input_manifest.vdf`. Turn on **Any Future Devices** too. Save and publish.
4. Upload the build and test the version that Steam has installed.

Steam then finds the manifest by itself. A Shipping build does not use **Development Action Manifest**. **Set Action Manifest** works in every build, for a game that must choose the file itself.

Valve's own pages: [Getting started](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs), [In-game actions file](https://partner.steamgames.com/doc/features/steam_controller/iga_file), [Action manifest](https://partner.steamgames.com/doc/features/steam_controller/action_manifest_file), [Gamepad emulation](https://partner.steamgames.com/doc/features/steam_controller/steam_input_gamepad_emulation_bestpractices), [ISteamInput](https://partner.steamgames.com/doc/api/ISteamInput).

## 9. Settings

They are in **Project Settings > Plugins > SteamCore 3 > Steam Input**. The editor must be restarted after a change.

| Setting | Does |
|---|---|
| Enable Steam Input | Starts Steam Input together with the game. Off from the beginning |
| Development Action Manifest | The path of your manifest from the project folder. Not used in Shipping |
| Controller Icon Style | **Knockout**, **Light** or **Dark**, as Steam draws them |
| Controller Icon Size | **Small** is 32 pixels, **Medium** 128 and **Large** 256. Medium is good for most widgets |

They are saved in `Config/DefaultEngine.ini` under `[SteamCore3]`.

## 10. In the editor

With **Enable Local Matchmaking in PIE** on, Steam Input does not start. Controllers belong to your computer, and the players in the windows are made up. **Get Input Status** says so. Keyboard, mouse and normal gamepads work as usual, and the prompts show them with text.

With it off, the editor uses real Steam. All windows then share the controllers of the computer, so an action reaches the game in every window.

Click in the game window first. Input in other windows of the editor does not change the prompts.

### Your own source of controllers

In C++ you can give SteamCore controllers from another place, for example for automated tests of your game. Write a class from `ISteamCoreInputSource` in `Input/SteamCoreInputSource.h` and give it to `SetInputSource`. Everything in this guide then works with it, also with local matchmaking. It stays in use until you call `ResetInputSource`, which goes back to Steam, or **Stop Steam Input**. SteamCore 3 has no finished source of this kind.

## 11. Test with real controllers

1. Start Steam and the installed game from the Steam library.
2. Press every button of every action set. Each press must arrive once.
3. Change a binding in Steam's controller settings while a prompt is on the screen. The prompt changes within a second.
4. Go from the controller to the keyboard and back.
5. Turn the controller off while a button is held, and on again. The action is released, and the controller comes back to the same player.
6. Use two controllers of different types with two local players. Each player sees the own icons.
7. Try a controller without a layout for your game, and a type that you have not made a layout for.
8. Test on a Steam Deck if your game supports it.
9. In Big Picture or on the Steam Deck, move to a text field with the controller. Steam's keyboard opens by the field and does not cover it. Write something, and leave the field. The keyboard closes.

## 12. When something does not work

Search the Output Log for `SteamCore Input`. **Get Input Status** has the same text and a suggestion.

| Message contains | Usual reason |
|---|---|
| Steam does not know the action, action set or layer | The name is misspelled, or Steam has not read your file from section 8 |
| Steam could not read the action manifest | A quotation mark or a brace is missing, or the first line is wrong |
| The action manifest ... does not exist | The path does not start in the project folder, or the folder is not in the package |
| Unreal's own plugin Steam Controller is loaded | Turn it off, see section 5 |
| … local matchmaking in PIE runs without Steam … | This is expected, see section 10 |
| The older ISteamController interface is in use | See section 14 |
| sends Steam Input actions and gamepad buttons at the same time | The layout has both kinds, see section 5 |
| player 0 has no controller | No controller is connected, or Steam Input is off for its type |
| The text of the button is shown instead | The icon was missing or not accepted. The message says why |
| Steam could not open the page for controller bindings | The Steam overlay is off, or the game was not started through Steam |

| Problem | Do this |
|---|---|
| **Get Controllers** is empty | Check the state in **Get Input Status**, that Steam Input is on for the type of controller, and that the game is the window in front |
| The prompt says **Not bound** | Bind the action in the action set that is active, or set the keys, see section 7 |
| The prompt has text but no icon | Call **Start Steam Input**. A controller that Unreal reads directly has no icon in Steam |
| Actions arrive, but Enhanced Input does nothing | Turn on forwarding, and check the names in your map |
| One press arrives twice | See section 5 |
| The D-pad does not move the focus in a menu | Unreal moves the focus with keys, and a Steam action is not a key. Move the focus from your menu actions |
| The wrong player gets the controller | See section 4 |

## 13. Good to know

- Steam allows 16 controllers, 256 digital and 24 analog actions, 16 layers and 8 buttons for one action.
- Events also come while the game is paused.
- A dedicated server has no controllers. **Start Steam Input** gives false there.
- When Steam stops, every action is released and Steam Input is off. Call **Start Steam Input** again when Steam is back.
- Every PlayStation 5 trigger effect has limits, for example positions from 0 to 9. A value outside them is refused with a message and is not sent.
- SteamCore gives your diagnostics numbers and types of controllers, never serial numbers.

## 14. The direct Steam nodes

There is one node for each function of Steam Input under **SteamCore > Input**, for a game that wants to do everything itself. They need **Start Steam Input** too. Starting, stopping and the call for each frame have no node, because SteamCore makes them once for the whole game. The node for `BWaitForData` never waits longer than 16 milliseconds.

The older interface ISteamController has its nodes under **SteamCore > Controller**. Valve has replaced it, so they are marked **(Deprecated)** and name the new node. The game calls **Init**, **Run Frame** and **Shutdown** itself there. The two interfaces cannot run at the same time. The one that comes second is refused with a message.

## 15. Leave it out

Leave **Enable Steam Input** off and do not call **Start Steam Input**. Steam Input is then never started, and nothing runs in the frames of your game. Unreal's own input works as before. The prompts can still be used for keyboard, mouse and gamepads.
