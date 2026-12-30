---
sidebar_label: Stats and achievements
sidebar_position: 1
format: md
---

# Stats and achievements

Count things for a player, store them on Steam, and unlock and show achievements. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| Read, change and store stats and achievements | The **SteamCore Stats** subsystem | No |
| Wait for Steam's answer in a graph | **Store SteamCore Stats**, **Unlock SteamCore Achievement** | No |
| A finished achievement list | **SteamCore Achievements** in the UMG Palette | No |
| Our list with your own rows | **Achievement Entry Widget Class** on the list | No |
| One achievement on your HUD | **SteamCore Achievement Entry** in the UMG Palette | No |
| A list that is completely yours | **Get Achievements** and the events of **SteamCore Stats** | No |
| The achievements of a friend | **Read Player Achievements** | No |
| Unreal's own achievement nodes and `IOnlineAchievements` | The online service **SteamCore3**, see section 9 | No |

This version is built for Unreal Engine 5.9 and tested in the editor with a stand-in for Steam. Reading INT stats and achievements has been tested on real Steam. FLOAT and AVGRATE stats, saving stats and unlocking achievements have not been tested there yet.

## 1. A minimal example

You need a stat of type INT and an achievement that are published in Steamworks, see section 10. This guide uses `STAT_WINS` and `ACH_FIRST_WIN`. Replace them with your own API names.

Right-click in a graph and choose **Get SteamCoreStatsSubsystem**. The placed node is called **SteamCore Stats**. Connect it to **Target** on the other nodes.

```text
When the player wins
  > Add to Int Stat              Stat Name: STAT_WINS
                                 Amount: 1
  > Unlock Achievement           Achievement Id: ACH_FIRST_WIN
  > Store SteamCore Stats
      On Success > the values are on Steam
      On Failure > Print String  Info: Message
```

![Blueprint graph: A minimal example, When the player wins](images/bp-stats-win.png)

**Store SteamCore Stats** waits for Steam, so it can be placed in an event graph but not in a function. In a function, use **Store Stats** and the event **On Store Finished** instead.

SteamCore 3 starts Steam and reads its answers. There is nothing to request first: Steam has the player's values ready before the game starts. If you read very early, check **Ready** in **Get Stats Status**, or read again on **On Stats Changed**.

## 2. Stats

| Type in Steamworks | Read | Change |
|---|---|---|
| INT | **Get Int Stat** | **Set Int Stat**, **Add to Int Stat** |
| FLOAT | **Get Float Stat** | **Set Float Stat**, **Add to Float Stat** |
| AVGRATE | **Get Float Stat** | **Update Average Rate Stat** |

Each node returns false when it fails. The reason is in **Last Error** in **Get Stats Status** and in the log. Names are case sensitive.

An AVGRATE stat is an average over time, for example points per hour. Give what happened since the last update, not the total:

```text
When the round ends
  > Update Average Rate Stat     Stat Name: STAT_POINTS_PER_HOUR
                                 Count: the points in this round
                                 Session Length: the length of this round
```

![Blueprint graph: Stats, When the round ends](images/bp-stats-rate.png)

**Session Length** must use the same unit as **Window** in Steamworks.

## 3. Changed, storing, stored

A change is made on this computer first. It is safe on Steam only when Steam has confirmed it.

| State | Meaning |
|---|---|
| Changed | You can read the new value, but it has not been sent |
| Storing | SteamCore has asked Steam to store it and waits for the answer |
| Unconfirmed | Steam has answered, but SteamCore cannot be sure that the answer was about this change. Store again |
| Stored | There is no change that waits. Steam has the value |

**Get Stat State** and **Get Achievement State** give the state of one name. **Get Stats Status** gives an overview: **Pending Changes**, **Pending Names**, **Storing**, **Last Store Result**, **Last Store Time**, **Last Error** and **Schema Errors**, which lists names and types that do not match Steamworks.

Store at natural points: after a match, at a checkpoint, when an achievement is unlocked. Do not store on every kill or every frame, because Steam limits how often a game can store.

You can call store several times without harm. If a request is on its way, a new call waits for it. If something changed after it was sent, SteamCore sends one more request for all waiting calls.

This shows the player when something is not yet on Steam:

```text
Event Construct
  > Bind Event to On Stats Changed     Target: Get SteamCoreStatsSubsystem
  > Show State

Show State (a custom event)
  > Get Stats Status
  > Branch                             Pending Changes is more than 0
      True  > Set Text                 Not saved on Steam yet
      False > Set Text                 Saved
```

![Blueprint graph: Event Construct](images/bp-more-statsstatus.png)

### The result

**Store SteamCore Stats**, **Unlock SteamCore Achievement** and **On Store Finished** give an **Info** with **Result**, **Message**, **Stored Names**, **Rejected Names** and **Unlocked Achievements**.

| Result | Meaning | What you do |
|---|---|---|
| Stored | Steam has confirmed the changes. **Stored Names** lists them. The list is empty when nothing was waiting, and then nothing was sent | Nothing |
| Unconfirmed | Steam said OK, but the answer can belong to an earlier request | Store again. The next answer settles it |
| Rejected | At least one value broke a rule in Steamworks. Steam put the old value back | Check **Rejected Names** against the limits in section 10 |
| Failed | Steam refused the request or could not store. The changes are still waiting | Store again later |
| Timed Out | No answer within 60 seconds. The changes are still waiting | Store again later |
| Cancelled | The caller cancelled, or the game ended | Nothing. A request that was already sent can still be stored |
| Unavailable | Steam is not available | Check that Steam is running |

SteamCore does not try again by itself. The next store sends everything that is still waiting, so a natural place for a new try is the next time your game stores. A late answer after a timeout is still used. **Late** is then on in **On Store Finished**.

### Why Unconfirmed exists

Steam's answer to a store does not say which request it belongs to. If an earlier request has not been answered yet, an OK can be the answer to that one, and your latest change can still be on its way. SteamCore counts the requests that it has sent and the answers that have come back. It says **Stored** only when the answer must cover your change. Otherwise it waits a few seconds for one more answer and then says **Unconfirmed**.

This is rare. It can happen when:

- you store again after a timeout, before the late answer has come
- you call **Show Achievement Progress** or a direct store node at the same moment as you store
- another part of your game talks to Steam without SteamCore. SteamCore cannot see such calls and cannot count them

Two habits avoid it: wait for **On Success** or **On Failure** before you store again, and show progress from **On Success** of the store.

A newly unlocked achievement is safer. Steam answers with its name, so SteamCore can confirm it by name.

## 4. Achievements

- **Unlock Achievement** unlocks on this computer. Call **Store Stats** or **Store SteamCore Stats** afterwards. Steam shows its message when the unlock has been stored.
- **Unlock SteamCore Achievement** unlocks, stores and waits for the answer, all in one node.
- **Is Achievement Unlocked** answers yes or no. **Get Achievement** gives name, description, time, state and progress. **Get Achievements** gives all of them.
- **Get Achievement Icon** gives a texture. If **Loading** is on, Steam is still fetching it. Ask again on **On Achievement Icon Loaded**.
- **On Achievement Unlocked** runs when Steam has confirmed an unlock, not when you call **Unlock Achievement**. **Get Achievement** already gives the new state inside the event.

This shows the icon of an achievement, also when Steam has to fetch it first:

```text
Event Construct
  > Bind Event to On Achievement Icon Loaded    Target: Get SteamCoreStatsSubsystem
  > Show Icon

Show Icon (a custom event)
  > Get Achievement Icon     Achievement Id: ACH_FIRST_WIN
  > Is Valid
      Is Valid  > Set Brush from Texture

On Achievement Icon Loaded (Achievement Id)
  > Branch                   Achievement Id equals ACH_FIRST_WIN
      True  > Show Icon
```

![Blueprint graph: Event Construct](images/bp-more-icon.png)

### Progress is not an unlock

**Show Achievement Progress** asks Steam to show a message such as "3 of 5". It never unlocks anything and never changes a stat, not even when the number is close to the goal. Call **Unlock Achievement** when the player reaches the goal, or let Steam do it with a **Progress Stat**, see section 10.

Steam does not tell a game which stat belongs to an achievement. To show progress in a list, make the link once, for example when the game starts:

```text
Event BeginPlay (Level Blueprint of your first map)
  > Link Achievement Progress    Achievement Id: ACH_WIN_5
                                 Stat Name: STAT_WINS
                                 Max Progress: 5
```

![Blueprint graph: Progress is not an unlock, Event BeginPlay (Level Blueprint of your first map)](images/bp-stats-link.png)

Do not use **Event Init** in the Game Instance. Unreal runs it before the subsystems exist, so the link is never made there.

With **Max Progress** 0, the largest value from Steamworks is used. Making a link changes nothing on Steam. Without a link, a locked achievement has no known progress.

If your game counts in percent, use **Set Achievement Progress Percent**. It changes the linked stat, because Steam cannot store a percent for an achievement. It rounds down to a whole number for an INT stat, never lowers the stat, and never unlocks by itself. Store afterwards.

### The achievements of another player

**Read Player Achievements** asks Steam for the achievements of a friend or another player.

```text
Read Player Achievements         Player ID: the friend's Steam ID
  > On Success                   Player: Achievements, Unlocked Count
  > On Failure                   Player: Message
```

![Blueprint graph: The achievements of another player, Read Player Achievements Player ID: the friend's Steam ID](images/bp-stats-friend.png)

A hidden achievement that the other player has unlocked is shown in full, also when your player has not unlocked it.

It fails when the player's game details are private or when the player has never played your game. Steam does not tell which of the two it is. You can only read. Nobody can change the achievements of another player from a game.

To know if it is worth trying again, read **State** in **Player > Info**. **Timed Out** and **IOFailure** mean that Steam did not answer, so try again later. **Failed** means that Steam said no. **Not Started** means that nothing was sent to Steam. If the node fails with **Succeeded**, Steam answered, but the achievements could not be read. Read the message and try again.

### Reset

**Reset Achievement** locks one achievement again. Store afterwards. **Reset All Stats** resets every stat, and the achievements too if **Achievements Too** is on. It stores by itself.

> A reset changes the signed-in player's real Steam account and cannot be undone. SteamCore never resets anything by itself. Use these nodes for your own tests, and keep them out of the game that you ship.

## 5. The achievement list

1. Open your Widget Blueprint and drag **SteamCore Achievements** from the **SteamCore 3** category in the Palette.
2. The Designer shows examples marked **Preview**. They never come from Steam.
3. Play. The list shows the player's achievements and updates itself.

| Setting under Options | Does |
|---|---|
| Show Hidden Achievements | Shows a row for hidden achievements that are still locked. The row never tells the name, the description, the icon or the progress. An unlocked one is always shown in full |
| Unlocked First | Puts unlocked achievements first, the latest at the top. Off: the order from Steam |
| Icon Size | The size of the icon |
| Placeholder Icon | A picture for achievements without an icon. Without it the first letter of the name is shown |
| Progress Stats | Links an achievement to a stat, the same as **Link Achievement Progress** |
| Achievement Entry Widget Class | Your own row, see section 6 |

- An unlock that Steam has not confirmed says **Unlocked, not stored yet** or **Unlocked, storing**.
- **On Achievement Selected** tells which row the player chose. **Select Achievement** selects a row from your graph and does not send the event.
- Arrows, Home, End and the D-pad move in the list. Call **Focus First Control** when you show it to a player with a gamepad or a keyboard.
- Closing the list changes nothing. Waiting changes and requests belong to the game, not to the widget.

**SteamCore Achievement Entry** shows one achievement, for example on a HUD. Set **Achievement Id**, or call **Set Achievement Id**.

## 6. Your own row

1. Create a Widget Blueprint with **SteamCoreAchievementEntryWidget** as parent class.
2. Build your row, and fill it in the events below.
3. Choose it as **Achievement Entry Widget Class** on the list.

| Event | When |
|---|---|
| On Achievement Changed | The row gets an achievement, or its data changed |
| On Icon Changed | There is a new icon, or none |
| On Selected Changed | The player selected the row or left it |
| On Released | The list no longer uses the row. Rows are used again |

```text
On Achievement Changed
  > Set Text (Name)              Get Name Text
  > Set Text (Status)            Get Status Text
  > Set Text (Progress)          Get Progress Text
```

![Blueprint graph: Your own row, On Achievement Changed](images/bp-stats-row.png)

The text functions keep the secret of a hidden achievement. You can also place a **SteamCore Achievement Entry** inside your row. It follows the row by itself.

## 7. Your own HUD

The finished widgets use the same public functions as you do.

```text
Event Construct
  > Bind Event to On Stats Changed           Target: SteamCore Stats
                                             Event: Update List
  > Bind Event to On Achievement Unlocked    Event: Show My Message
  > Update List

Update List
  > Get Achievements
  > For Each Loop                make one row for each achievement

Show My Message (Achievement Id)
  > Get Achievement              Achievement Id
  > Set Text                     Name

Event Destruct
  > Unbind both events
```

![Blueprint graph: Your own HUD, Event Construct, part 1 of 2](images/bp-stats-hud-1.png)

![Blueprint graph: Your own HUD, Event Construct, part 2 of 2](images/bp-stats-hud-2.png)

In an own HUD, look at **Secret** first. It is on for a hidden achievement that is still locked, and **Name** and **Description** are then empty. Show progress only when **Has Progress** is on, and a time only when **Has Unlock Time** is on. **Unlock Time** is in UTC.

| Event | When |
|---|---|
| On Stats Changed | A value, a state or the connection to Steam changed. Read again |
| On Store Finished | A request got its answer, or ended without one |
| On Achievement Unlocked | Steam confirmed an unlock |
| On Achievement Progress | Steam showed a progress message. Not an unlock |
| On Achievement Icon Loaded | An icon that you asked for is ready |

### C++

Add `SteamCoreAPI` to your `Build.cs`, and `SteamCore3MultiplayerUI` if you use the widgets.

```cpp
#include "UserStats/SteamCoreStatsSubsystem.h"

void AMyGameMode::HandleWin()
{
	USteamCoreStatsSubsystem* const Stats = USteamCoreStatsSubsystem::Get(this);
	if (!Stats)
	{
		return;
	}

	int32 Wins = 0;
	Stats->AddToIntStat(TEXT("STAT_WINS"), 1, Wins);
	Stats->UnlockAchievement(TEXT("ACH_FIRST_WIN"));
	Stats->StoreStatsWithResult([](const FSteamCoreStatsStoreInfo& Info)
	{
		UE_LOG(LogTemp, Log, TEXT("%s"), *Info.Message);
	});
}
```

Run it on the computer of the player who won. Stats belong to the player who is signed in to Steam there, so a server cannot count for its clients. Send the result to the client first, for example with a **Run on owning Client** event.

You can mix **SteamCore Stats** with the direct Steam nodes, but it is easier to use only one of them for a stat. SteamCore sees what its own direct nodes do: a store from **Store Stats** in **SteamCore|UserStats** is counted, and its answer also confirms what waits in **SteamCore Stats**.

## 8. Differences from SteamCore PRO

| SteamCore PRO | SteamCore 3 |
|---|---|
| Your graph sets a stat, calls **Store Stats** and listens for the callback | **Store SteamCore Stats** has the answer on its pins and says which names it covers |
| `OnUserStatsStored` for any request ends your wait | Only an answer that must cover your change says **Stored** |
| Achievements of the online service are listed in an `.ini` file | They are read from Steam. No list is needed |
| Any value above 0 in the online service unlocks the achievement. In a Shipping build every value does, also 0 | 100 or more unlocks. A lower value is progress, see section 9 |
| Achievements that the project's list does not have are skipped without an error | An unknown name fails, and nothing is changed |

There is no automatic conversion of Blueprints, and the two plugins cannot be on in the same project. [Moving from SteamCore PRO](../getting-started/moving-from-steamcore-pro.md) describes the order.

## 9. Unreal's online service

If your game uses Unreal's own achievement nodes, for example **Write Achievement Progress** and **Cache Achievements**, or `IOnlineAchievements` in C++, choose **SteamCore3** as the online service. It works on the same data as **SteamCore Stats**: an unlock in one of them is seen in the other.

| Unreal's function | What it does here |
|---|---|
| `QueryAchievements` | Reads the achievements of the signed-in player, or of another player |
| `QueryAchievementDescriptions` | Reads names and descriptions in the player's language |
| `GetCachedAchievement`, `GetCachedAchievements`, `GetCachedAchievementDescription` | Return what the queries have read. Before that they say NotFound |
| `WriteAchievements` | 100 or more unlocks. The delegate says true only when Steam has confirmed it |
| `ResetAchievements` | Locks every achievement of the signed-in player again. Not in Shipping. Stats stay |
| `OnAchievementUnlocked` | Runs when Steam has confirmed an unlock |

A value between 0 and 100 is progress. Steam has no place for a percent, so the achievement must be linked to a stat first with **Link Achievement Progress**, see section 4. Without a link the write fails with a reason. Outside Shipping, 0 locks the achievement again.

If one name in a write is wrong, the whole write fails and nothing is changed. Only the signed-in player can be written.

Add `OnlineSubsystem` and `OnlineSubsystemUtils` to your `Build.cs`.

```cpp
#include "Interfaces/OnlineAchievementsInterface.h"
#include "Interfaces/OnlineIdentityInterface.h"
#include "OnlineSubsystemUtils.h"

void AMyPlayerController::UnlockFirstWin()
{
	const IOnlineSubsystem* const Online = Online::GetSubsystem(GetWorld());
	const IOnlineAchievementsPtr Achievements = Online ? Online->GetAchievementsInterface() : nullptr;
	const FUniqueNetIdPtr UserId = Online && Online->GetIdentityInterface() ? Online->GetIdentityInterface()->GetUniquePlayerId(0) : nullptr;
	if (!Achievements || !UserId)
	{
		return;
	}

	FOnlineAchievementsWriteRef Write = MakeShared<FOnlineAchievementsWrite, ESPMode::ThreadSafe>();
	Write->SetFloatStat(TEXT("ACH_FIRST_WIN"), 100.0f);
	Achievements->WriteAchievements(*UserId, Write, FOnAchievementsWrittenDelegate::CreateLambda([](const FUniqueNetId& PlayerId, bool bStored)
	{
		UE_LOG(LogTemp, Log, TEXT("Stored: %d"), bStored);
	}));
}
```

## 10. Set up a real Steamworks schema

Do this on the Steamworks partner site, for your own App ID.

1. Open your app under **Stats & Achievements**.
2. Add your stats. The API name is the name that you use in the nodes. With [Schema Manager](../developer-tools/schema-manager.md) you can choose it from a list.

| Field | Meaning |
|---|---|
| Type | INT, FLOAT or AVGRATE. It decides which nodes work, see section 2 |
| Set By | **Client**. Otherwise a game cannot change the value |
| Increment Only | The value can never go down. Good for counters |
| Max Change | The largest change from one set to the next. Leave it empty if you are not sure |
| Min Value, Max Value | The range |
| Default Value | The value for a new player |
| Window | Only AVGRATE. The length of the time that the average covers |

3. Add your achievements: API name, display name, description, **Set By** Client, and an icon for unlocked and one for locked. Turn on **Hidden** for a secret one.
4. To let Steam unlock an achievement from a stat, choose the stat as **Progress Stat** with its smallest and largest value. Steam then unlocks it when a stored value reaches the largest one.
5. **Publish** the changes. Nothing works in the game before that. Then restart Steam if the new names are not found.

A value that breaks a rule is accepted when you set it and refused when you store. The result is then **Rejected**.

Valve's own pages: [Stats and Achievements](https://partner.steamgames.com/doc/features/achievements), [Stats](https://partner.steamgames.com/doc/features/achievements/stats_guide), [Achievements](https://partner.steamgames.com/doc/features/achievements/ach_guide), [ISteamUserStats](https://partner.steamgames.com/doc/api/ISteamUserStats).

## 11. In the editor and on Steam

With **Enable Local Matchmaking in PIE** on, there are no achievements or stats, and the nodes say so. Nothing is sent to Steam.

To test them in the editor, turn that setting off, start Steam and press Play again. The game then uses your own account and what is published for your App ID, and what you store is real. [Leaderboards](leaderboards.md#11-in-the-editor) work the same way.

**Play In Editor does not show that your achievements work in the finished game.** Test them as in section 12.

## 12. Test with real Steam

Use an account that is made for tests, because the values are real. The account must own the app.

1. Publish the schema, start Steam and start a packaged Development build.
2. Show **Get Stats Status**. **Ready** is on and **Schema Errors** is empty after you have read each stat once.
3. Change one stat of each type that you use. The state is **Changed**.
4. Store. The state becomes **Storing** and then **Stored**.
5. Close the game, start it again and read the values.
6. Call **Show Achievement Progress**. Steam shows a message, and the achievement is still locked.
7. Unlock an achievement and store. Steam shows its message, **On Achievement Unlocked** runs, and the achievement is unlocked in the Steam library.
8. Set a value above **Max Value** and store. The result is **Rejected** and the old value is back.
9. Disconnect the network, change a stat and store. Note the result. Connect again, store, and check the value after a restart.
10. Reset the test account with **Reset All Stats** and **Achievements Too**.

## 13. When something does not work

Search the Output Log for `SteamCore Stats`. Each problem is written once, until the same call has worked.

| Message contains | Usual reason |
|---|---|
| Steam has no stat of type INT with this name | The name is misspelled, or the changes are not published |
| it is a stat of type FLOAT or AVGRATE in Steamworks, not INT | Use the nodes for that type, see section 2 |
| Steam did not accept the value | The type is wrong, or **Set By** is not Client |
| Steam has no achievement with this API name | You used the display name, the name is misspelled, or it is not published |
| Steam knows no achievements for this app | The App ID is wrong, or nothing is published |
| Steam rejected | A limit in section 10 was broken |
| Steam limits how often a game can store stats | Store less often. The changes are still waiting |
| Steam cannot store a percent for an achievement | Link the achievement to a stat first, see section 4 |
| its answer can belong to an earlier request | The result is **Unconfirmed**. Store again, see section 3 |

Leaderboards have their own guide: [Steam leaderboards](leaderboards.md). Global stats and the stats of other players are not part of **SteamCore Stats**. Use the direct Steam nodes for them.

## 14. Leave it out

Nothing happens until your game asks for a stat or an achievement. If you do not use this feature, do not place its nodes and widgets. There is no setting to turn off.
