---
sidebar_label: Cloud saves
sidebar_position: 3
format: md
---

# Steam Cloud Saves

Save the player's progress on the computer and in Steam Cloud, and continue on another computer. It works with your own Save Game class. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| Save and load a slot | **Save Game to Steam Cloud**, **Load Game from Steam Cloud** | No |
| A menu with the player's saves | **List Games in Steam Cloud** | No |
| Let the player choose when two computers have different saves | **Resolve Steam Cloud Conflict** | No |
| Bring back an earlier save | **Restore Game from Backup** | No |
| Read saves from an older version of your game | The interface **SteamCore Cloud Save Game** | No |
| Continue in the full game with a save from the demo | **Load Game from Another App**, see section 11 | No |
| Know if Steam Cloud can be used, and how much space is left | **Get Steam Cloud Status**, **Get Steam Cloud Quota** | No |
| Your own files in Steam Cloud, for example a level or settings | **Write Cloud File**, **Read Cloud File**, see section 14 | No |
| Let other players read a file | **Write Shared Cloud File**, **Read Shared Cloud File**, see section 14 | No |
| Files through Unreal's online interfaces | `IOnlineUserCloud` and `IOnlineSharedCloud`, see section 14 | Yes |

Nothing in this feature runs before your game uses it. This version is built for Unreal Engine 5.9. Saving, loading and sharing have not been tested on real Steam yet, because our test app has no space in Steam Cloud. **Get Steam Cloud Status** and **Get Steam Cloud Quota** have been tested there, and they correctly said that the app has no space. Do the test in section 15 before release.

## 1. A minimal example

This part works in the editor without any setup.

1. Make a Blueprint with **Save Game** as the parent class. Call it `BP_MySave` and add an Integer variable called `Coins`.
2. Save:

```text
When the player saves
  > Create Save Game Object        Save Game Class: BP_MySave
  > Set Coins                      Target: the object
  > Save Game to Steam Cloud       Save Game: the object
                                   Slot Name: Slot 1
      On Success         > Print String    Saved
      On Saved Locally   > Print String    Info: Message
      On Conflict        > ask the player, see section 4
      On Failure         > Print String    Info: Message
```

![Blueprint graph: A minimal example, When the player saves, part 1 of 2](images/bp-cloud-save-1.png)

![Blueprint graph: A minimal example, When the player saves, part 2 of 2](images/bp-cloud-save-2.png)

3. Load:

```text
When the player continues
  > Load Game from Steam Cloud     Slot Name: Slot 1
                                   Save Game Class: BP_MySave
      On Success    > Cast to BP_MySave  > use Coins
      On No Save    > start a new game
      On Conflict   > ask the player, see section 4
      On Failure    > Print String    Info: Message
```

![Blueprint graph: A minimal example, When the player continues, part 1 of 2](images/bp-cloud-load-1.png)

![Blueprint graph: A minimal example, When the player continues, part 2 of 2](images/bp-cloud-load-2.png)

In the editor the save goes to **On Saved Locally**, because the editor has no Steam Cloud without Steam. The message says so. **Load Game from Steam Cloud** finds the save again, also after you have restarted the editor.

- The nodes wait for the disk and for Steam. Place them in an event graph, not in a function.
- The values are copied when the node starts. You can change or reuse the object at once.
- Load or list a slot before you save in it. A save that the player makes on a new computer without loading first is not made from the one in Steam Cloud, and it goes to **On Conflict**.
- **Slot Name** is a name and not a path. It can have 1 to 128 bytes in UTF-8, which is 128 English letters. It cannot have any of `/ \ : < > " | ? *`, start or end with a space, or end with a dot. **Is Valid Cloud Save Slot Name** checks a name that the player writes. `Slot` and `slot` are two different slots.
- **Description** is a short text for your menu, for example the name of the level. It is kept outside the save, so you can show it without loading.

## 2. Where is the save?

There are three places, and a game often mixes them up. **Info** has one value for each:

| In Info | Meaning |
|---|---|
| Written on This Computer | The save is on this computer. SteamCore has written it, read it back and compared it |
| Accepted by Steam | Steam has the save and sends it in the background. It is not a proof that it has left the computer |
| Seen on Another Computer | The save has been on another computer. It was made there, or a save that was made from it there has come back |

Steam does not tell a game when an upload is finished, so no plugin can tell you either. SteamCore says what is known and never more. **Info: Message** has the same thing in words, for you as the developer. Write your own text for the player from **Info: Result** in section 3.

Steam fetches files before the game starts and sends them at the latest after the game has closed. A player who turns off the computer at once can come to the other computer before the save does. Section 4 is about that.

## 3. Results

**On Success**, **On Saved Locally** and the other pins are enough for most games. **Info: Result** tells more.

| Result | Meaning | What you do |
|---|---|---|
| Succeeded | It worked, and Steam Cloud was used | Nothing |
| Local Only | It worked on this computer. **Message** says why Steam Cloud was not used | Nothing. The save is sent later, see section 9 |
| Not Found | There is no save in the slot, or it has been deleted | Start a new game |
| Conflict | This computer and Steam Cloud have different saves | Ask the player, see section 4 |
| Invalid Input | The slot name, the object, the class or the description cannot be used | Correct it. **Message** says what is wrong |
| Wrong Class | The save was made with another Save Game class | Load it with the class that made it, or with a parent of that class |
| Wrong Account | The file on this computer belongs to another Steam account | Do not copy files between accounts |
| Newer Version | The save was made by a newer version of your game | Ask the player to update the game |
| Migration Failed | **Migrate Save** did not convert an older save | See section 8 |
| Damaged | The save cannot be read, and no backup works. From **Sync Games with Steam Cloud**: a save is damaged and was left as it is | Load the slot, see section 7. If the load says the same, let the player delete it |
| Too Large | The save is larger than a file in Steam Cloud can be | See section 16 |
| Quota Exceeded | The player's space or number of files is used up | Let the player delete saves, or raise the quota |
| Disk Error | The disk is full, or the folder cannot be written | Tell the player. The earlier save is unchanged |
| Steam Error | Steam said no or did not answer. **Steam Result Code** has its number | Try again later |
| Cloud Not Available | The node needs Steam Cloud, and it cannot be used now | Read **Message** in **Get Steam Cloud Status** |
| Account Changed | The player changed Steam account while the node was working. Nothing is read from or written to the new account | Load the saves for the new account. For your own files, start the node again |
| Cancelled | Your game stopped the node | **Message** says what had already happened |

A save can be written on this computer and still give for example **Quota Exceeded**. **Save Game to Steam Cloud** then goes to **On Saved Locally**, and nothing is lost.

## 4. Two different saves

The player plays on the desktop without a network. Then on the laptop. Now there are two saves, and only the player knows which one to keep. SteamCore asks when neither save was made from the other.

```text
On Conflict (Info)
  > Break SteamCoreCloudSaveInfo > Break SteamCoreCloudSave
      This Computer     Description, Saved at, Save Version, Content Bytes
      Steam Cloud       Description, Saved at, Save Version, Content Bytes
  > show both to the player

When the player has chosen
  > Resolve Steam Cloud Conflict   Slot Name: Slot 1
                                   Choice: Keep This Computer or Use Steam Cloud
      On Success    > Load Game from Steam Cloud
      On Failure    > Print String    Info: Message
```

![Blueprint graph: Two different saves, On Conflict (Info), part 1 of 2](images/bp-cloud-conflict-1.png)

![Blueprint graph: Two different saves, On Conflict (Info), part 2 of 2](images/bp-cloud-conflict-2.png)

- The save that was not chosen is kept as a backup on this computer, see section 7.
- The game can go on without an answer. Each new save is written on this computer, and **Load Game from Steam Cloud** with **Only This Computer** on reads it. Ask again when the player opens the menu.
- **Saved at** is in UTC, and it comes from the clock of the computer that saved.
- The save in the cloud can also be damaged, gone or deleted on another computer. **Info: Message** then says so. **Keep This Computer** sends the save on this computer again. When the save is gone or deleted, **Use Steam Cloud** deletes it here too.
- The save on this computer can be damaged between the question and the answer. **Keep This Computer** then restores the newest backup, sends nothing and goes to **On Failure** with the result **Conflict**. Show both saves again, because the player chose another one.
- Each save remembers the 16 saves before it. If one computer has its own save and the other computer is more than 16 saves ahead, SteamCore cannot see that they are different. The newer save is then used without a question, and the old one is kept as a backup. With **Backups** set to 0 there is no backup.
- The player can get a question again after an earlier choice, for example when a third computer still has an old save.

Steam can show its own question about different files before the game starts. The player chooses there which files Steam keeps. SteamCore still has the save on this computer, so the game can ask once more. That is on purpose.

## 5. A menu with saves

```text
When the menu opens
  > List Games in Steam Cloud
      On Success (Saves, Info)
        > For Each Loop            Array: Saves
            > Break SteamCoreCloudSave
            > add a row: Slot Name, State, Description, Saved at
```

![Blueprint graph: A menu with saves, When the menu opens](images/bp-cloud-list.png)

The list has the saves on this computer and those in Steam Cloud, the newest first. Nothing is loaded, so it is quick also with large saves.

| State | Meaning | This Computer | Steam Cloud |
|---|---|---|---|
| Synced | Both have the same save | Yes | Yes |
| Waiting for Cloud | This computer has a save that Steam does not have yet | Yes | Older or none |
| Newer in Cloud | Another computer has saved or deleted. **Load Game from Steam Cloud** fetches the save, or deletes it here too. **Deleted** under **Steam Cloud** tells which | Older or none | Yes, or deleted |
| Conflict | The saves are different, see section 4 | Yes, or deleted | Yes, or deleted |
| Removed from Cloud | The save was in Steam Cloud and is not there now, see section 4 | Yes | No |
| Damaged | The save cannot be read. Load it to restore the newest backup | Damaged | None, deleted or damaged |
| Newer Version | A newer version of the game made the save | | |
| Deleted | Only in the list when **Include Deleted** is on | | |

If Steam Cloud cannot be used, the list has the saves on this computer, and **Info: Result** is **Local Only**.

**Does Game Exist in Steam Cloud** answers for one slot. **On Success** has **Exists** on or off. **On Failure** means that the question could not be answered.

### When something changes

Right-click in a graph and choose **Get SteamCoreCloudSubsystem**. The placed node is called **SteamCore Cloud Saves**. Drag off it and bind **On Save Changed**.

The event comes when the state of a save changes: after your own nodes, when SteamCore looks at the saves at start, and when Steam brings in a new file while the game is running. The last one happens for example when a Steam Deck wakes up. If the player is in the slot that changed, ask if the game should load it again.

## 6. Delete a save

```text
When the player deletes
  > Delete Game from Steam Cloud   Slot Name: Slot 1
      On Success           > the save is gone here, and Steam knows it
      On Deleted Locally   > the save is gone here. Info: Message says why Steam does not know it yet
      On Conflict          > nothing was deleted. Ask the player
      On Failure           > Print String    Info: Message
```

![Blueprint graph: Delete a save, When the player deletes](images/bp-cloud-delete.png)

- The backups on this computer are deleted too. Ask the player first.
- **On Conflict** means that Steam Cloud has a save that the player may not have seen. Call the node again with **Delete in Conflict** on to delete both.
- A deleted save does not come back from another computer. SteamCore leaves a small mark in the slot, and the other computer deletes its copy when it sees the mark. It keeps that copy as a backup.
- If the other computer has a save that was made without knowing about the deletion, or a backup that was restored, the player is asked first.
- The mark is removed after 90 days, see **Days to Remember Deleted Saves** in section 10. A computer that has been away for longer asks the player.
- You can save in a deleted slot at any time.

## 7. Backups and damaged files

Each time a slot is saved, the earlier save becomes a backup on this computer. Three are kept. You choose the number in section 10.

- If the save is damaged, **Load Game from Steam Cloud** restores the newest backup that works, or fetches the save from Steam Cloud if it is newer. **Restored from Backup** is on when the player got an older save. Tell the player. **Message** has the time of the backup.
- **Restored from Backup** stays on until your game has got the save from **On Success**. A load that failed or was cancelled does not use it up.
- The start of the game, the list and **Sync Games with Steam Cloud** never repair a damaged save and never send it. The load repairs it. If the sync has fetched a newer save in its place, **Message** says so at the next load.
- A damaged save never replaces a working one in Steam Cloud without a question. If the game saves after a backup was restored, or saves over a damaged file, and Steam Cloud has a save that this one was not made from, you get **On Conflict**. It is the same if the player deletes a damaged save and Steam Cloud has one that has not been on this computer. Load a slot before you save in it, and this is rare.
- If the save in Steam Cloud is damaged, the node loads the one on this computer and says so.
- A save is first written to its own file, read back and compared. Only then does it take the place of the earlier one. A power cut in the middle leaves the earlier save or the new one, never half of each.

To let the player go back to an earlier save:

```text
  > Does Game Exist in Steam Cloud   Slot Name: Slot 1
      On Success  > Break Info: Save
                  > show Backups       Description, Saved at
When the player has chosen a backup
  > Restore Game from Backup         Slot Name: Slot 1
                                     Version Id: Version Id of the backup
      On Success  > Load Game from Steam Cloud
```

![Blueprint graph: Backups and damaged files, Does Game Exist in Steam Cloud](images/bp-cloud-backup.png)

The save that was there becomes a backup, so the player can change their mind. Give autosaves a slot of their own. Otherwise they push out the backups.

Backups are not sent to Steam Cloud and use no quota.

## 8. New versions of your game

New variables get their default value when an old save is loaded, as in Unreal. You need this section when the meaning of a value changes, or when an old version of the game must not read new saves.

1. Open your Save Game Blueprint and choose **Class Settings**. Under **Interfaces**, add **SteamCore Cloud Save Game**.
2. Open **Get Save Version** under **Interfaces** in My Blueprint. Return 2. A class without the interface has version 1.
3. Open **Migrate Save**. It runs once when an older save is loaded, before your game gets the object:

```text
Migrate Save (From Version, To Version)
  > Branch                         From Version is less than 2
      True  > Set Coins            Coins x 100
  > Return Node                    Return Value: on
```

![Blueprint graph: New versions of your game, Migrate Save (From Version, To Version)](images/bp-cloud-migrate.png)

- Return off if you cannot convert the save. The node goes to **On Failure** with **Migration Failed**, and the save on the disk is unchanged.
- **Migrated from Version** in **Info** has the old number. The converted save is written the next time your game saves.
- One node handles every step. Check **From Version** and do each step that the save needs, the oldest first.
- A variable that you have removed is already gone when **Migrate Save** runs. Keep it in the class until your players' saves are converted.
- An older version of the game cannot load a save with a higher number, and it cannot save over it. Both give **Newer Version**.
- If you rename a Save Game class, add a class redirect to `DefaultEngine.ini`, as for any class in Unreal.

## 9. Without Steam Cloud

Your graph is the same with and without Steam Cloud. **Get Steam Cloud Status** says what is possible now:

| Availability | Meaning |
|---|---|
| Available | Steam Cloud is used |
| Steam Not Ready | Steam is not running, you play in the editor with local matchmaking, or the player is not signed in |
| Turned Off for Account | The player has turned off Steam Cloud in Steam, for all games |
| Turned Off for App | The player has turned it off for your game, or it is not set up in Steamworks |
| No Quota | The app has no space in Steam Cloud. See section 11 |
| Turned Off in Project | **Use Steam Cloud** is off, see section 10 |
| Dedicated Server | A server has no Steam Cloud. The saves are kept on the server's disk |

**Enabled for Account** and **Enabled for App** show the two switches that the player has. SteamCore never changes them. **Message** is a sentence that you can show.

This tells the player where the saves are:

```text
Event Construct
  > Get Steam Cloud Status     Target: Get SteamCoreCloudSubsystem
  > Branch                     Availability equals Available
      True  > Set Text         Saves are kept in Steam Cloud
      False > Set Text         Message
```

![Blueprint graph: Event Construct](images/bp-more-cloudstatus.png)

### Send what waits

A save that Steam does not have yet waits on this computer.

- At the next start SteamCore sends it by itself, as soon as Steam is ready. It never fetches or replaces anything at that time.
- **Sync Games with Steam Cloud** sends at once, for example from a button. With **Download Newer Saves** on it also fetches newer saves, and deletes saves that were deleted on another computer. A slot with a conflict or a damaged save is left as it is. **Message** has the number of each.
- **Waiting for Cloud** in the status is the number of saves that wait.

If the player's computer is offline but Steam is running, Steam still takes the save and sends it later. You get **On Success**.

### One folder for each player

Each Steam account has its own folder, so players on the same computer do not see each other's saves. SteamCore checks the account in the file too. The counts in **Get Steam Cloud Status** are only for the account that is signed in now. They are 0 after a change of account until the saves have been read.

If the game has not known the account since it started, for example because Steam was not running, the save is kept in a folder without an account. It is not mixed with the account's saves later, because it can belong to someone else. Ask the player:

```text
When Steam is ready
  > List Games in Steam Cloud              Saved Without Steam: on
      On Success  > show Saves
When the player wants one
  > Import Game Saved without Steam        Slot Name: Slot 1
```

![Blueprint graph: One folder for each player, When Steam is ready](images/bp-cloud-withoutsteam.png)

The slot must be empty in the account. Otherwise nothing is changed, and **Message** says so.

### In the editor

With local matchmaking the saves are kept on this computer, as for a game without Steam, and all windows share them. Nothing reaches Steam. The files are in `Saved/SteamCore3/CloudSaves` in your project. Delete that folder to start from the beginning.

## 10. Settings

Open **Project Settings > Plugins > SteamCore 3 > Cloud Saves**.

| Setting | Standard | Does |
|---|---|---|
| Use Steam Cloud | On | Off: saves are kept on the player's computer only. The nodes work as before |
| Backups of Each Save | 3 | Earlier saves that are kept on this computer, 0 to 10. With 0, a damaged save cannot be restored, and the save that is not chosen in a conflict is not kept |
| Compress Saves | On | Makes the files smaller |
| Send Waiting Saves at Start | On | Sends saves that Steam does not have when the game starts |
| Days to Remember Deleted Saves | 90 | How long the mark after a deleted save is kept. 0 keeps it forever |

## 11. Set up Steam Cloud in Steamworks

Do this once for your App ID. The page is **Steam Cloud** in App Admin, `https://partner.steamgames.com/apps/cloud/`.

1. Set **Byte quota per user**. Take the size of your largest save, times the number of slots, and double it. **File Bytes** in a save tells how large it is.
2. Set **Number of files allowed per user**. A slot is one file. A deleted slot is a very small file until it is forgotten, so give some extra.
3. If your game is already released, turn on **Enable cloud support for developers only** while you test.
4. Choose **Save**, and then publish the change.
5. Wait up to 10 minutes, or restart Steam.

**Get Steam Cloud Status** then says **Available**, and **Total Bytes** is your quota. Turn off the developers option and publish again when your game is ready.

### A demo and the full game

A demo has its own App ID, so its saves are in another folder and in another cloud. There are two ways to continue in the full game with a save from the demo. Both games must use the same Save Game class.

- **Shared cloud APP ID** in the Steam Cloud settings of the demo lets the two apps share the player's cloud files. **Load Game from Steam Cloud** in the full game then also loads the demo's slots. Give the demo a slot name of its own, for example `Demo`, and never save in that slot in the full game.
- **Load Game from Another App** reads a save of the demo from the same computer. **App ID** is the App ID of the demo. The node only reads. It changes nothing in the demo's folder and writes no save for the full game, so you decide what happens with the save that the player already has. The answer is **Local Only** when it worked.

[DLC and Demo](dlc-and-demo.md#10-keep-the-progress-from-the-demo) has the whole flow, why the demo needs its own slot, and where the node can find the save.

## 12. Steam Auto-Cloud

Auto-Cloud is Steam's own way to copy a folder to the cloud without code. Use Cloud Saves or Auto-Cloud for a file, never both. Two systems would write over each other's files.

- Do not add `Saved/SteamCore3/CloudSaves`, or a folder above it, as an Auto-Cloud path. Files in other folders can use Auto-Cloud as before.
- If SteamCore sees that Auto-Cloud handles the folder, it writes a warning in the log. **Auto Cloud Overlap** in **Get Steam Cloud Status** is then on. The game continues to work.
- The warning can also come when an Auto-Cloud path points to a folder above, without **Recursive**. The files are then safe, but choose a more exact path anyway.

### Move from Save Game to Slot

Your old saves are not changed. Load one with Unreal's **Load Game from Slot** and give the object to **Save Game to Steam Cloud**. Remove the Auto-Cloud path for the old folder when your players have moved over. The other way works too: an object from **Load Game from Steam Cloud** can be saved with **Save Game to Slot**.

```text
When your game finds an old save
  > Load Game from Slot            Slot Name: Slot 1
  > Is Valid
      Is Valid > Save Game to Steam Cloud    Save Game: the object, Slot Name: Slot 1
```

![Blueprint graph: When your game finds an old save](images/bp-more-oldsave.png)

## 13. C++

Add `SteamCoreAPI` to your `Build.cs`. The save game, `MySaveGame.h`:

```cpp
#pragma once

#include "CoreMinimal.h"
#include "Cloud/SteamCoreCloudSaveGame.h"
#include "GameFramework/SaveGame.h"
#include "MySaveGame.generated.h"

UCLASS(BlueprintType)
class UMySaveGame : public USaveGame, public ISteamCoreCloudSaveGame
{
	GENERATED_BODY()

public:
	virtual int32 GetSaveVersion_Implementation() const override;
	virtual bool MigrateSave_Implementation(int32 FromVersion, int32 ToVersion) override;

	UPROPERTY(BlueprintReadWrite, Category = "Save")
	int32 Coins = 0;
};
```

`MySaveGame.cpp`:

```cpp
#include "MySaveGame.h"

int32 UMySaveGame::GetSaveVersion_Implementation() const
{
	return 2;
}

bool UMySaveGame::MigrateSave_Implementation(int32 FromVersion, int32 ToVersion)
{
	if (FromVersion < 2)
	{
		Coins *= 100;
	}
	return true;
}
```

A component that saves, loads and handles a conflict, `CloudSaveComponent.h`:

```cpp
#pragma once

#include "CoreMinimal.h"
#include "Cloud/SteamCoreCloudTypes.h"
#include "Components/ActorComponent.h"
#include "CloudSaveComponent.generated.h"

UCLASS(meta = (BlueprintSpawnableComponent))
class UCloudSaveComponent : public UActorComponent
{
	GENERATED_BODY()

public:
	void Save(const FString& SlotName, int32 Coins);
	void Load(const FString& SlotName);
	void Choose(const FString& SlotName, ESteamCoreCloudChoice Choice);

private:
	void HandleSaved(const FSteamCoreCloudSaveInfo& Info);
	void HandleLoaded(USaveGame* SaveGame, const FSteamCoreCloudSaveInfo& Info);
	void HandleChosen(const FSteamCoreCloudSaveInfo& Info);
	void AskPlayer(const FSteamCoreCloudSave& Save);
};
```

`CloudSaveComponent.cpp`:

```cpp
#include "CloudSaveComponent.h"
#include "Cloud/SteamCoreCloudSubsystem.h"
#include "Kismet/GameplayStatics.h"
#include "MySaveGame.h"

void UCloudSaveComponent::Save(const FString& SlotName, int32 Coins)
{
	USteamCoreCloudSubsystem* const CloudSaves = USteamCoreCloudSubsystem::Get(this);
	UMySaveGame* const SaveGame = Cast<UMySaveGame>(UGameplayStatics::CreateSaveGameObject(UMySaveGame::StaticClass()));
	if (CloudSaves == nullptr || SaveGame == nullptr)
	{
		return;
	}
	SaveGame->Coins = Coins;
	const TWeakObjectPtr<UCloudSaveComponent> WeakThis(this);
	CloudSaves->SaveGame(SaveGame, SlotName, TEXT("Level 3"), [WeakThis](const FSteamCoreCloudSaveInfo& Info)
	{
		if (UCloudSaveComponent* const Self = WeakThis.Get())
		{
			Self->HandleSaved(Info);
		}
	});
}

void UCloudSaveComponent::Load(const FString& SlotName)
{
	if (USteamCoreCloudSubsystem* const CloudSaves = USteamCoreCloudSubsystem::Get(this))
	{
		const TWeakObjectPtr<UCloudSaveComponent> WeakThis(this);
		CloudSaves->LoadGame(SlotName, UMySaveGame::StaticClass(), false, [WeakThis](USaveGame* SaveGame, const FSteamCoreCloudSaveInfo& Info)
		{
			if (UCloudSaveComponent* const Self = WeakThis.Get())
			{
				Self->HandleLoaded(SaveGame, Info);
			}
		});
	}
}

void UCloudSaveComponent::Choose(const FString& SlotName, ESteamCoreCloudChoice Choice)
{
	if (USteamCoreCloudSubsystem* const CloudSaves = USteamCoreCloudSubsystem::Get(this))
	{
		const TWeakObjectPtr<UCloudSaveComponent> WeakThis(this);
		CloudSaves->ResolveConflict(SlotName, Choice, [WeakThis](const FSteamCoreCloudSaveInfo& Info)
		{
			if (UCloudSaveComponent* const Self = WeakThis.Get())
			{
				Self->HandleChosen(Info);
			}
		});
	}
}

void UCloudSaveComponent::HandleSaved(const FSteamCoreCloudSaveInfo& Info)
{
	if (Info.Result == ESteamCoreCloudResult::Conflict)
	{
		AskPlayer(Info.Save);
		return;
	}
	const TCHAR* const Place = Info.bAcceptedBySteam ? TEXT("here and in Steam") : Info.bWrittenOnThisComputer ? TEXT("here") : TEXT("nowhere");
	UE_LOG(LogTemp, Log, TEXT("The save is %s. %s"), Place, *Info.Message);
}

void UCloudSaveComponent::HandleLoaded(USaveGame* SaveGame, const FSteamCoreCloudSaveInfo& Info)
{
	if (const UMySaveGame* const Loaded = Cast<UMySaveGame>(SaveGame))
	{
		UE_LOG(LogTemp, Log, TEXT("The player has %d coins"), Loaded->Coins);
	}
	else if (Info.Result == ESteamCoreCloudResult::Conflict)
	{
		AskPlayer(Info.Save);
	}
	else
	{
		UE_LOG(LogTemp, Log, TEXT("Nothing was loaded. %s"), *Info.Message);
	}
}

void UCloudSaveComponent::HandleChosen(const FSteamCoreCloudSaveInfo& Info)
{
	if (Info.IsCompleted())
	{
		Load(Info.SlotName);
	}
}

void UCloudSaveComponent::AskPlayer(const FSteamCoreCloudSave& Save)
{
	UE_LOG(LogTemp, Log, TEXT("This computer: %s. Steam Cloud: %s"), *Save.ThisComputer.SavedAt.ToString(), *Save.SteamCloud.SavedAt.ToString());
}
```

- Every function gives an operation ID and answers once on the game thread, never before the function has returned. **Cancel** stops an operation.
- The other functions are `DeleteGame`, `FindGame`, `ListGames`, `SyncGames`, `RestoreBackup`, `ImportGameSavedWithoutSteam` and `LoadGameFromApp`.
- If you cannot change the Save Game class, give the version and the conversion to the subsystem instead. Do it each time the game starts:

```cpp
#include "MyGameInstance.h"
#include "Cloud/SteamCoreCloudSubsystem.h"
#include "MySaveGame.h"

void UMyGameInstance::Init()
{
	Super::Init();
	if (USteamCoreCloudSubsystem* const CloudSaves = USteamCoreCloudSubsystem::Get(this))
	{
		CloudSaves->SetSaveVersion(UMySaveGame::StaticClass(), 2, [](USaveGame& SaveGame, int32 FromVersion, int32 ToVersion)
		{
			CastChecked<UMySaveGame>(&SaveGame)->Coins *= 100;
			return true;
		});
	}
}
```

The rule also counts for child classes, and it goes before the interface.

## 14. Your own files in Steam Cloud

Use this part for files that are not saves, for example a level that the player has built, a replay or key bindings. A file has a name and bytes. It has no slots, no backups and no question when two computers differ: the last one that was written wins.

| You have | Use |
|---|---|
| The player's progress | Slots, sections 1 to 13 |
| A file for the same player on another computer | A cloud file |
| A file that other players may read | A shared cloud file |

### Write and read a file

```text
When the player saves the level
  > Write Cloud File               File Name: levels/castle.lvl
                                   Data: the bytes
      On Success          > Print String    Saved
      On Stored Locally   > Print String    Info: Message
      On Failure          > Print String    Info: Message

When the player opens the level
  > Read Cloud File                File Name: levels/castle.lvl
      On Success          > use Data
      On Not Found        > start with an empty level
      On Failure          > Print String    Info: Message
```

![Blueprint graph: Write and read a file, When the player saves the level, part 1 of 2](images/bp-cloud-file-1.png)

![Blueprint graph: Write and read a file, When the player saves the level, part 2 of 2](images/bp-cloud-file-2.png)

| Node | Does |
|---|---|
| **List Cloud Files** | Gives the name, the size and the time of each file. **In Steam Cloud** is on when Steam also keeps the file outside this computer |
| **Read Cloud File** | Reads a whole file |
| **Write Cloud File** | Writes a whole file, and replaces a file with the same name. **Compress** makes it smaller |
| **Delete Cloud File** | **Everywhere** deletes the file on all the player's computers. **Only from Steam Cloud** keeps the file on this computer |
| **Get Cloud File Status** | Says if Steam Cloud can be used, and how much space is left |
| **Can Use Cloud File Name** | Checks a file name and says what is wrong with it |

- **On Success** after a write means that Steam has the file on this computer and sends it by itself. It is not a proof that another computer already has it.
- **On Stored Locally** means that the file is safe on this computer, but that Steam does not send it. The usual reason is that the player has turned off Steam Cloud.
- Calls for the same file run one at a time, in the order that you made them. Cloud files and Cloud Saves share the same queue.
- **Compress** adds a small head to the file, so only SteamCore can read it. **Read Cloud File** sees by itself if a file is compressed. Leave it off for a file that another program or an older version of your game must read.
- If the player changes Steam account while a node works, it ends through **On Failure** with the result **Account Changed**. A read gives no data. After a write, look at **Info > Steam Can Have File**: when it is on, the earlier account can have the new file.
- The setting **Use Steam Cloud** is for Cloud Saves. It does not turn off cloud files.

### Cancel

Save **Async Action** in a variable and call **Cancel** on it. The node ends once, through **On Failure**, with the result **Cancelled**.

A write cannot be taken back when Steam has started with it. Look at **Info > Steam Can Have File**. When it is off, nothing was sent. When it is on, Steam can have the new file.

```text
When the player continues
  > Load Game from Steam Cloud     Slot Name: Slot 1, Save Game Class: BP_MySave
      then        > Set Load Action     Async Action
      On Failure  > Print String        Info: Message

When the player presses Cancel
  > Is Valid (Load Action)
      Is Valid > Cancel             Target: Load Action
```

![Blueprint graph: When the player continues](images/bp-more-cloudcancel.png)

### File names

- A file name can have folders, for example `levels/castle.lvl`. It has at most 259 bytes in UTF-8, and Steam makes it lowercase.
- Your own files keep the exact name that you give them. A file from an older version of your game, or from a game that used SteamCore PRO, is found under its old name.
- An old file whose name has one of the characters `< > : " | ? *` can be read, shared and deleted. It cannot be written again. Write it under a new name.
- **The files of Cloud Saves are protected.** Names such as `steamcore-….scsave` and names in the folder `steamcore3/cloudsaves/` are refused, and they are not in the list. A mistake with a cloud file can never damage a save.

### Share a file with other players

A private file and a shared file are two different things. Nobody else can read a private file. A shared file has a **handle**, and everybody who has the handle can read the file.

```text
The player who shares
  > Write Shared Cloud File        File Name: levels/castle.lvl
                                   Data: the bytes
      On Success   > To String (Info: Shared File)  > send the text to the other player
      On Failure   > Print String    Info: Message

The player who reads
  > UGCHandle From String  > Read Shared Cloud File
      On Success     > use Data
      On Not Found   > the file is gone
      On Failure     > Print String    Info: Message
```

![Blueprint graph: Share a file with other players, The player who shares, part 1 of 2](images/bp-cloud-shared-1.png)

![Blueprint graph: Share a file with other players, The player who shares, part 2 of 2](images/bp-cloud-shared-2.png)

- **Share Cloud File** shares a file that is already in Steam Cloud.
- If the Steam account changes before Steam has answered, you get no handle. Share the file again when the right player is signed in.
- A handle is a number. It is not a secret and it cannot be taken back. Share only what everybody may see.
- When you write the file again, share it again and send the new handle.
- Set **Max Bytes** when you read files from strangers. The limit counts twice: for the file that is downloaded, and for the data when SteamCore has unpacked it. A larger file fails with **Too Large** before memory is used for it, and **Data** is empty. 0 means 200 MB for both.
- Wait for the answer of **Write Cloud File** before the game closes. A file that is still being written when the game ends is not saved. The log then says so, with the size of the file.
- **Info > Shared by** is the player who shared the file. Treat the bytes as you treat everything from the network: check them before you use them.
- For things that players browse, rate and subscribe to, use the Workshop instead, see [Steam Workshop](workshop.md).

### C++

Add `SteamCoreAPI` to the modules in your `.Build.cs`.

```cpp
#include "Cloud/SteamCoreCloudFileSubsystem.h"

void AMyLevelEditor::SaveLevel(const TArray<uint8>& Bytes)
{
	USteamCoreCloudFileSubsystem* const Files = USteamCoreCloudFileSubsystem::Get(this);
	if (Files == nullptr)
	{
		return;
	}
	const TWeakObjectPtr<AMyLevelEditor> WeakThis(this);
	WriteOperation = Files->WriteFile(TEXT("levels/castle.lvl"), Bytes, false, [WeakThis](const FSteamCoreCloudFileInfo& Info)
	{
		if (AMyLevelEditor* const Self = WeakThis.Get())
		{
			Self->ShowSaveResult(Info.IsSuccess(), Info.Message);
		}
	});
}

void AMyLevelEditor::StopSaving()
{
	if (USteamCoreCloudFileSubsystem* const Files = USteamCoreCloudFileSubsystem::Get(this))
	{
		Files->Cancel(WriteOperation);
	}
}
```

| Function | Same as |
|---|---|
| `ListFiles`, `ReadFile`, `WriteFile`, `DeleteFile` | The nodes above. `WriteFile` can also report progress |
| `ShareFile`, `WriteSharedFile`, `ReadSharedFile` | The nodes for shared files. `ReadSharedFile` can also report progress |
| `Cancel` | **Cancel** on the node. Give it the number that the call returned |
| `GetReport` | The numbers that Diagnostics shows. It has no file names |

Your function runs once, on the game thread, and never inside the call. It does not run after the game instance has ended.

### Unreal's online interfaces

With `DefaultPlatformService=SteamCore3` the online subsystem offers the same files through Unreal's own interfaces. They use the same queue and the same protection for Cloud Saves. Add `OnlineSubsystem` and `OnlineSubsystemUtils` to your `Build.cs`.

```cpp
#include "Interfaces/OnlineUserCloudInterface.h"
#include "OnlineSubsystemUtils.h"

const IOnlineUserCloudPtr UserCloud = Online::GetUserCloudInterface(GetWorld());
if (UserCloud.IsValid())
{
	UserCloud->AddOnReadUserFileCompleteDelegate_Handle(FOnReadUserFileCompleteDelegate::CreateUObject(this, &AMyLevelEditor::OnFileRead));
	UserCloud->ReadUserFile(*UserId, TEXT("levels/castle.lvl"));
}
```

**`IOnlineUserCloud`** has the player's private files.

- Only the player who is signed in to Steam can be used. Another ID gives a failure in the delegate, and nothing is sent.
- `EnumerateUserFiles`, then `GetUserFileList`. `ReadUserFile`, then `GetFileContents`. The contents stay in memory until you call `ClearFile` or `ClearFiles`, or until you write or read the same file again. A write does not keep what it wrote in memory: call `ReadUserFile` before `GetFileContents`, or keep your own copy.
- `WriteUserFile` with `bCompressBeforeUpload` compresses in the same way as **Compress**.
- `CancelWriteUserFile` ends the write with `OnWriteUserFileComplete` and *false*. Then `OnWriteUserFileCanceled` comes once. It is *true* when nothing was sent. It is *false* when Steam can have the file, or when there was nothing to cancel.
- `DeleteUserFile` with both flags deletes the file everywhere. Only the cloud flag removes it from Steam Cloud and keeps it on the computer. Only the local flag clears the copy in memory.
- `RequestUsageInfo` answers with the used bytes and the quota.
- `DumpCloudState` and `DumpCloudFileState` write counts and sizes to the log, never file names.

**`IOnlineSharedCloud`** has shared files.

- `WriteSharedFile` writes the file and then shares it. The delegate gives the handle.
- The handle has a text form: `ToString()`. The other player makes it back with `FSharedContentHandleSteamCore3::FromString` from `OnlineSubsystemSteamCore3Types.h`. A text that is not a handle gives an empty pointer.
- `ReadSharedFile`, then `GetSharedFileContents`. A write does not keep the contents in memory, so read the file first. Clear what you no longer need with `ClearSharedFile` or `ClearSharedFiles`.
- `GetDummySharedHandlesForTest` gives nothing. Steam has no shared files that always exist. Share a file of your own for a test.

### In the editor

With **Enable Local Matchmaking in PIE** on, these nodes fail with a message that says that there is no Steam.

To test them, turn the setting off, start Steam and press Play again.

### Limits

| | Limit |
|---|---|
| A file in Steam Cloud | 200 MB. This is Steam's limit |
| A file before **Compress** | 512 MB. The result must be 200 MB or less |
| The smallest file | 1 byte. An empty file is refused |
| Without a quota | Files cannot be written. Set up section 11 first |
| A dedicated server | Has no cloud files. They belong to a player |

### If you come from SteamCore PRO

| PRO | SteamCore 3 |
|---|---|
| Files up to 100 MB | Up to 200 MB |
| `GetFileContents` and `GetSharedFileContents` gave the contents right after a write | They give false until you have called `ReadUserFile` or `ReadSharedFile` |
| The compress flag did nothing | It compresses |
| `CancelWriteUserFile` did nothing | It cancels, and says if Steam can have the file |
| `RequestUsageInfo` always failed | It gives the used bytes and the quota |
| `DeleteUserFile` with only the local flag deleted the file everywhere | It clears the copy in memory only |
| `DumpCloudState` wrote file names to the log | It writes counts and sizes |
| `GetDummySharedHandlesForTest` gave a fixed list of handles | It gives nothing |

### Steam's own functions

The nodes in **SteamCore > RemoteStorage** are Steam's own functions, one node for each. Use them when you need something that the nodes above do not do, for example files in parts or preview images.

**They have no protection.** With these nodes you can also change the files of Cloud Saves. Do not write, delete, rename or share files that start with `steamcore-`.

| Node | Does |
|---|---|
| File Write Async, File Read Async | Write or read a whole file, or a part of it, while the game goes on. Use these first |
| File Write, File Read | The same, but the game stands still until Steam is ready. For small files |
| File Write Stream Open, File Write Stream Write Chunk, File Write Stream Close, File Write Stream Cancel | Write a file in parts. Needed above 100 MB |
| File Exists, Get File Size, Get File Timestamp, Get File Count, Get File Name and Size | Look at the files |
| File Delete | Deletes the file on all the player's computers |
| File Forget | Removes the file from Steam Cloud and keeps it on this computer |
| File Persisted | On when the file is in Steam Cloud's folder. It is not a proof that it has been uploaded |
| Is Valid Cloud File Name | Checks a file name and says what is wrong with it |
| Begin File Write Batch, End File Write Batch | Put these around files that belong together, so that a sleeping Steam Deck gets all of them or none |
| Get Local File Change Count, Get Local File Change | Which files Steam changed while the game was running. Read them on **On Remote Storage Local File Change** |
| Download UGC File | Downloads a shared file or its preview from its content handle |

- **Set Sync Platforms** chooses the systems that get a file. Add the numbers: 1 Windows, 2 macOS, 8 Linux and Steam Deck, 32 Android, 64 iOS, and -1 for all.
- **Set Cloud Enabled for App** changes the player's own switch. Call it only when the player asks for it.
- The old Workshop nodes in the same category are marked **(Deprecated)**. Each one names its replacement in **SteamCore > UGC**.

## 15. Test with two computers

Local tests cannot show that Steam moves a file. You need two computers, one Steam account that owns the game, and a build that is installed from the Steam library on both. Set up section 11 first. Call the computers A and B.

Make a small test level where keys call the nodes and print **Result**, **Message**, **Accepted by Steam** and **Seen on Another Computer**. Use the slot name `test` and a Save Game with a text.

Always start the game from the Steam library. Before you change computer, close the game and wait until Steam shows that the cloud files are synced.

**Look only.** These steps change nothing.

| | Computer | Do | You see |
|---|---|---|---|
| 1 | A and B | Open **Settings > Cloud** in Steam, and **Properties** for the game | Steam Cloud is on in both places |
| 2 | A | **Get Steam Cloud Status** | **Available**. **Total Bytes** is your quota. **Auto Cloud Overlap** is off |
| 3 | A | **List Games in Steam Cloud** | No slot called `test` |

**These steps change the files in the account's Steam Cloud.** Use a test account, or slots that nobody needs.

| | Computer | Do | You see |
|---|---|---|---|
| 4 | A | Save the text `A1` | **On Success**. **Accepted by Steam** is on, **Seen on Another Computer** is off. Close the game |
| 5 | B | Load | **On Success** with `A1`. **Read from Cloud** and **Seen on Another Computer** are on |
| 6 | B | Save `B1` | **On Success**. Close the game |
| 7 | A | List, then load | **Newer in Cloud** in the list. **On Success** with `B1` |
| 8 | A | Close the game. Turn off Steam Cloud for the game under **Properties**. Start, load and save `A2` | **On Saved Locally**. **Message** says that Steam Cloud is turned off for the game. Close the game |
| 9 | B | Load and save `B2` | **On Success**. Close the game |
| 10 | A | Turn on Steam Cloud for the game again. Start and load | **On Conflict** with `A2` on this computer and `B2` in Steam Cloud |
| 11 | A | Resolve with **Keep This Computer**, then load | `A2`. The backups have `B2`. Close the game |
| 12 | B | Load | `A2`, without a question |
| 13 | A and B | Do 8 to 10 again with new texts, and resolve with **Use Steam Cloud** | The text from B. The backups have the text from A |
| 14 | A | Delete | **On Success**. Close the game |
| 15 | B | Load, close the game, start and load again | **On No Save** both times. The save does not come back |
| 16 | A | Save twice in the slot `damage`. Close the game. Open `damage.scsave` in a text editor, remove some characters and save it. Start, and load with **Only This Computer** on | **On Success** with the first of the two texts. **Restored from Backup** is on. Load again: it is off |
| 17 | A | Disconnect the network. Start Steam in offline mode, start the game and save. Connect again, start Steam online and start the game | The save is on B after the next sync. Write down which pin the save went to |
| 18 | A | Sign in to Steam with another account that owns the game, and list | None of the first account's saves |
| 19 | A | Delete the test slots | The list is empty |

**Cloud files and shared files.** Steps 20 to 22 only look. The others change files in the account's Steam Cloud. Step 26 needs a second Steam account that owns the game.

| | Computer | Do | You see |
|---|---|---|---|
| 20 | A | **Get Cloud File Status** | **Available**, with your quota |
| 21 | A | **List Cloud Files** | Your own files. No name that starts with `steamcore-` |
| 22 | A | **Read Cloud File** with the name `nothing.dat` | **On Not Found** |
| 23 | A | **Write Cloud File** with the name `test/one.dat`. Read it. Close the game | **On Success** both times, with the same bytes |
| 24 | B | **Read Cloud File** with `test/one.dat` | **On Success** with the bytes from A |
| 25 | A | Write a file of 50 MB, and cancel at once | **On Failure** with **Cancelled**. **Message** says if Steam can have the file. List the files and compare |
| 26 | A, then B with the other account | **Write Shared Cloud File** on A. Read the handle on B | **On Success** with the bytes from A. **Shared by** is the account on A |
| 27 | A | **Delete Cloud File** with **Only from Steam Cloud**, then list | The file is still there, with **In Steam Cloud** off |
| 28 | A | Turn off Steam Cloud for the game under **Properties**. Write a file | **On Stored Locally**. Turn Steam Cloud on again |
| 29 | A | Delete the test files, and read the shared handle again on B | Write down what Steam answers |

The file in step 16 is in `Saved/SteamCore3/CloudSaves/<App ID>/<Steam ID>`. Capital letters and spaces in a slot name are written with codes in the file name, so the test uses small letters. In a Shipping build, `Saved` is in `%LOCALAPPDATA%\<your project>`.

If a step gives something else, write down the step, **Result**, **Message**, **Steam Result Code** and the time, and save `logs\cloud_log.txt` from the Steam folder.

**With one computer** you can test the game's part, but not Steam's. Save, close the game and move the folder `CloudSaves` to another place. The game now sees Steam Cloud as a new computer does.

To test a Steam Deck that wakes up with new files, open the Steam console with `steam://open/console`, write `@cloud_testdynamicsyncapp <App ID>` and start the game. Write `prepare_for_suspend`, play on the other computer, and then write `resume_suspended_games` on the first one. **On Save Changed** comes in the game.

## 16. Limits

| | Limit |
|---|---|
| Slot Name | 1 to 128 bytes in UTF-8. Names that Windows keeps for devices, such as `CON`, `NUL` and `COM1`, are refused |
| Description | 1024 bytes in UTF-8 |
| A save in Steam Cloud | 200 MB after compression. This is Steam's limit for a file |
| A save on the computer | 512 MB |
| Backups | 0 to 10 for each slot |

Keep saves small. Large files take time to send, and Steam sends them when the player wants to start or stop playing. Do not save graphics settings and other things that belong to one computer.

## 17. When something does not work

**SteamCore Diagnostics** in the editor shows the state of Cloud Saves, the latest problem and what to do about it. The log has the same messages in the category `LogSteamCore`.

| Message or problem | Usual reason |
|---|---|
| … local matchmaking in PIE runs without Steam … | You play in the editor with **Enable Local Matchmaking in PIE** on. The save is kept on this computer. This is normal |
| Steam Cloud has no space for this app | The quota is 0, or the change is not published. See section 11 |
| Steam Cloud is turned off for this game in Steam … or it is not set up for the app in Steamworks | The player's switch is off, or section 11 is not done. With the developers option on, only accounts with a developer license see the cloud |
| Steam did not take the save. The number of files … can be used up | Raise **Number of files allowed per user** |
| The save needs … and the player has … left | Raise **Byte quota per user**, or let the player delete saves |
| **On Conflict** the first time the player saves on a new computer | The game saved without loading the slot first. See section 1 |
| The save was made with the class … and the class … was asked for | You load with another class. With a parent class, the class that made the save must be loaded in memory |
| The save game object has a class that cannot be loaded again | The object is a plain **Save Game**. Make a class of your own |
| Get Save Version … returned … Return 1 or more | The function in your class gives a negative number |
| The save on this computer could not be opened. Another program is using it | Another copy of the game, a backup program or a virus scanner has the file. The node waited 5 seconds |
| … belongs to another Steam account | Somebody has copied the file from another account. It is not used |
| Steam Auto-Cloud also handles the folder | See section 12 |
| SteamCore Cloud Saves belongs to a running game | The node was called without a game, for example from an editor tool. In C++, `Get` gives `nullptr` |
| A save that was made without Steam is not in the list | Steam runs the game with another App ID than the one in Project Settings. The log says so when Steam starts. Each App ID has its own folder |
| App ID … has no save in this slot on this computer | **Load Game from Another App** found nothing. The slot name or the account is different, or the two games do not use the same `Saved` folder. If the message also says that the Steam account is not known, call the node again when **Is Steam Ready** is on. See [where the node looks](dlc-and-demo.md#where-the-node-finds-the-demos-save) |
| The file belongs to SteamCore Cloud Saves | You used the name of a save in a cloud file node. Give your own file another name |
| Steam has no shared file with this handle | The handle is from another app, or the player has deleted the file |
| Nothing came from Steam for 60 seconds, so the download was stopped | The connection is gone or Steam is busy. Read the shared file again |
| The save is not on the other computer | The first computer had not sent it yet. Look at the cloud status of the game in the Steam library |

## 18. Good to know

- Wait for **On Success** or **On Saved Locally** before your game quits. If the game closes while it saves, SteamCore finishes the files on the disk first, and sends them the next time. It waits about 10 seconds at most for all of them together, also when another program has the files open. The log names a save that was not written, or that may not have been. A disk that does not answer at all can hold the game longer, because Unreal waits for its own threads too. Your graph gets no answer then.
- Every asynchronous node has the pin **Async Action**. Save it in a variable and call **Cancel** on it to stop the node, for example when the player leaves a menu. **Info: Message** says what had already happened. A save that has begun is finished on the disk.
- Nodes for the same slot run one at a time, in the order that you called them. Different slots can run at the same time.
- Compression, checksums and the disk do not stop the game. Unreal writes the object to memory on the game thread, so a very large object can take a moment there, as with Unreal's own nodes.
- Checksums find damaged files. They do not stop a player who wants to cheat. The file has the Steam ID, the slot name, the class and the description in plain text, so do not put secrets there.
- Actors and other objects in the world are not saved. A reference is saved as a name, as with Unreal's own nodes.
- **Local Player Save Game** works, but Unreal's own start of the object is not done. Call `InitializeSaveGame` yourself after loading.
- A map change does not stop a node. The node belongs to the game instance.
- The saves are in `Saved/SteamCore3/CloudSaves` on the computer, and they are called `steamcore-….scsave` in Steam Cloud.

## 19. Leave it out

Cloud Saves and cloud files make no folder, read no file and send nothing until your game has used them. A game that never calls them needs no change.

To keep the nodes but not the cloud, turn off **Use Steam Cloud**. To go back to Unreal's own saves, load each slot with **Load Game from Steam Cloud**, save it with **Save Game to Slot** and remove the nodes. You can leave the quota in Steamworks, or set it to 0 and publish.
