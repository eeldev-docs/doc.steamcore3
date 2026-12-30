---
sidebar_label: Leaderboards
sidebar_position: 2
format: md
---

# Steam leaderboards

Send scores to Steam and show the best players, friends, or the players around you. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| Send a score and show the new rank | **Submit SteamCore Score** | No |
| Read a leaderboard | **Read SteamCore Leaderboard**, **… Around Me**, **… For Friends**, **… For Players** | No |
| A finished leaderboard | **SteamCore Leaderboard Browser** in the UMG Palette | No |
| Our leaderboard with your own rows | **Entry Widget Class** on the browser | No |
| The player's own rank on a HUD | **SteamCore Leaderboard Entry** in the UMG Palette | No |
| A finished button that sends a score | **SteamCore Submit Score** in the UMG Palette | No |
| Unreal's own leaderboard nodes and `IOnlineLeaderboards` | The online service **SteamCore3**, see section 9 | No |

This version is built in Unreal Engine 5.9. Its automatic tests use a stand-in for Steam. On real Steam, finding one leaderboard and reading its single score has been tested with Steam's basic calls. Sending scores has not been tested there yet, and the browser, the nodes in the table above and Unreal's own leaderboard functions have not been tested there with a real leaderboard. Section 12 tells how to test it.

## 1. A minimal example

You need a leaderboard in Steamworks, see section 10. This guide uses `HIGH_SCORE`. Replace it with your own name. Names are case-sensitive. If you have put your leaderboards in the [Schema Manager](../developer-tools/schema-manager.md), you can choose the name from a list.

```text
When the match ends
  > Submit SteamCore Score       Leaderboard Name: HIGH_SCORE
                                 Score: the player's score
                                 Upload Method: Keep Best
      On Success > Print String  Score Result: New Rank
      On Failure > Print String  Score Result: Message
```

![Blueprint graph: A minimal example, When the match ends](images/bp-board-submit.png)

```text
When the player opens the leaderboard
  > Read SteamCore Leaderboard   Leaderboard Name: HIGH_SCORE
                                 First Rank: 1
                                 Count: 10
      On Success > For Each Loop Page: Rows
          each row has Player ID, Rank, Score, Details and Local Player
      On Failure > Print String  Page: Message
```

![Blueprint graph: A minimal example, When the player opens the leaderboard](images/bp-board-read.png)

These nodes wait for Steam, so they can be placed in an event graph but not in a function. In a function, use **Submit Leaderboard Score** on **SteamCore Leaderboards** (right-click and choose **Get SteamCoreLeaderboardSubsystem**) and the event **On Score Submitted**.

You do not need to find the leaderboard first. SteamCore finds it the first time and remembers it.

## 2. Find and create

| Node | What it does |
|---|---|
| Find SteamCore Leaderboard | Looks for the leaderboard. Gives its number of entries, sort method and display type. Never creates anything |
| Create SteamCore Leaderboard | Finds the leaderboard, or creates it when it does not exist |

Only **Create SteamCore Leaderboard** can create one. Reading, sending and every widget only look for it, so a misspelled name gives **Not Found** and not a new, empty leaderboard in your Steamworks account.

Make your leaderboards in Steamworks and leave the create node out of the game that you ship. A leaderboard that a game has created stays until you delete it in Steamworks. If it exists already, Steam keeps its old sort method and display type. **Message** tells you when they differ from what you asked for.

## 3. Send a score

| Upload Method | What Steam does |
|---|---|
| Keep Best | Keeps the better of the old and the new score. This is the usual choice |
| Force Update | Always writes the new score, also when it is worse |

**Score Result** tells what happened:

| Field | Meaning |
|---|---|
| Result | **Succeeded** when Steam has handled the score |
| Changed | On when Steam wrote the new score. Off when the old one was better or the same |
| New Rank, Previous Rank | The rank after and before. 0 when Steam did not tell |
| Message | The reason in plain text |

A score that was not better is a success with **Changed** off. It is not an error.

A score is a whole number. For a time, choose a time as display type in Steamworks and send whole seconds or milliseconds.

This tells the player if the score was better than before:

```text
When the player sends a score
  > Submit SteamCore Score       Leaderboard Name: HIGH_SCORE, Score, Upload Method: Keep Best
      On Success > Branch        Score Result: Changed
                       True      > Print String    New rank: New Rank
                       False     > Print String    Your old score was better
      On Failure > Print String  Score Result: Message
```

![Blueprint graph: When the player sends a score](images/bp-more-scoreresult.png)

### Details

**Details** are up to 64 whole numbers that are stored with the score, for example the level, the character or the number of kills. Every player can read them. They follow the score: when Steam keeps the old score, it also keeps the old details.

### Steam's limit

Steam accepts 10 scores in 10 minutes from one player, and one at a time. SteamCore sends your scores in order, and lets the next one wait when the limit is reached. **On Success** and **On Failure** then come later. **Get Leaderboard Report** shows **Waiting Scores** and **Seconds Until Next Upload**. At most 100 scores can wait. After that the result is **Queue Full**.

Send a score when a match ends. Do not send one for every point.

A read does not wait for a score that is still on its way. To show the new score in a list, read the list on **On Success**. SteamCore then asks Steam again and does not use an older answer. A read that started before the score was stored can still show the old rows. With Unreal's leaderboard interface, call `FlushLeaderboards` and read in `OnLeaderboardFlushComplete`. The finished widgets do this for you.

If the game ends while a score is waiting, that score is not sent. SteamCore does not save scores to disk.

## 4. Read

| Node | Rows |
|---|---|
| Read SteamCore Leaderboard | From **First Rank**, and **Count** rows. At most 1000 |
| Read SteamCore Leaderboard Around Me | The player, with **Rows Before** and **Rows After** |
| Read SteamCore Leaderboard For Friends | The friends that have a score, and the player |
| Read SteamCore Leaderboard For Players | The players that you choose. At most 1000 |

The rows come in Steam's order, by rank. **Has Previous** and **Has Next** tell if there are more rows. For the next page, read again with the last rank plus 1 as **First Rank**.

- A player who has no score is listed in **Players Without Score** in the last node.
- **Around Me** gives no rows when the player has no score yet. That is a success.
- **Partial** means that some rows could not be read. The rows that were read are there, and the node continues on **On Success**. Look at **Result** if it matters to you.
- Two reads of the same thing at the same time share one request to Steam. If one of them is cancelled, the other one still gets its answer.
- **Get Cached Leaderboard Page** gives the latest answer at once, without asking Steam. Use it to fill a menu while you read again.

Steam gives Steam IDs, not names. The finished widgets fetch names and pictures by themselves. In your own list, use **Get Friend Persona Name** and the avatar functions, see [Friends and Invitations](../multiplayer/friends-and-invitations.md).

**Format Leaderboard Score** turns a score into a text by its display type: a number, a time in seconds, or a time in milliseconds.

This shows the player's own place with the players around it, and the friends when the player asks for them:

```text
Event Construct
  > Read SteamCore Leaderboard Around Me     Leaderboard Name: HIGH_SCORE, Rows Before: 4, Rows After: 5
      On Success > For Each Loop (Page: Rows) > Show Row
      On Failure > Print String (Page: Message)

When the player chooses Friends
  > Read SteamCore Leaderboard For Friends   Leaderboard Name: HIGH_SCORE
      On Success > For Each Loop (Page: Rows) > Show Row

Show Row (Row)
  > Get Friend Persona Name                  Player ID of the row
  > add a line with Rank, name and Score
```

![Blueprint graph: Event Construct, part 1 of 2](images/bp-more-aroundme-1.png)

![Blueprint graph: Event Construct, part 2 of 2](images/bp-more-aroundme-2.png)

## 5. Results

| Result | Meaning | What you do |
|---|---|---|
| Succeeded | Steam has answered | Nothing |
| Partial | Some rows could not be read | Read again |
| Not Found | There is no leaderboard with this name | Check the name, or create it in Steamworks |
| Invalid Input | A name, a rank or the details are wrong. Nothing was sent | Read **Message** and correct the values |
| Failed | Steam said no, or the connection was lost | See section 13 |
| Timed Out | No answer within 60 seconds. A score can still have been stored | Read the leaderboard before you send again |
| Cancelled | The caller cancelled, or the game ended | Nothing |
| Unavailable | Steam is not available | Check that Steam is running |
| Queue Full | 100 scores are already waiting | Send fewer scores |

Each node ends once, on one of its pins.

## 6. The finished widgets

Drag them from the **SteamCore 3** category in the Palette of a Widget Blueprint, and choose **Leaderboard Name**. The Designer shows examples marked **Preview**. They never come from Steam.

**Opening a widget only reads.** It never creates a leaderboard and never sends a score.

### SteamCore Leaderboard Browser

Shows **Global**, **Friends** and **Around me**, with pages. The player's own row is marked.

| Setting under Options | Does |
|---|---|
| Title | The text at the top. Empty: the name of the leaderboard |
| Start View | The view that is shown first |
| Show Global, Show Friends, Show Around Me | Which views the player can choose |
| Rows Per Page | 1 to 100 |
| Show Avatars, Avatar Size | The pictures of the players |
| Detail Titles | A title for each detail that you want to show, for example Kills. Without titles no details are shown |
| Entry Widget Class | Your own row, see below |

Functions: **Set Leaderboard Name**, **Set Options**, **Show View**, **Show Previous Page**, **Show Next Page**, **Refresh**, **Select Player**, **Get Shown Page**. Events: **On Entry Selected** and **On Leaderboard Shown**.

- When Steam has stored a new score for the player, the browser reads its page again.
- If a new read fails, the old rows stay and the reason is shown below them.
- Arrows, Home, End and the D-pad move in the list. Call **Focus First Control** when you show it to a player with a gamepad or a keyboard.

### SteamCore Leaderboard Entry

Shows the player's own rank and score, for example on a HUD. Inside your own row it shows that row.

### SteamCore Submit Score

Shows a score and a button. Give it the score when the match ends:

```text
When the match ends
  > Set Score                    Target: the SteamCore Submit Score widget
                                 Score: the player's score
```

![Blueprint graph: SteamCore Submit Score, When the match ends](images/bp-board-widget.png)

The score is sent when the player presses the button, or when you call **Submit**. The widget then shows the rank before and after, or that the score was not better than before. **On Submit Finished** gives the same **Score Result** as the node.

### Your own row

1. Create a Widget Blueprint with **SteamCoreLeaderboardEntryWidget** as parent class.
2. Build your row, and fill it in **On Entry Changed**. Use **Get Player Name Text**, **Get Rank Text** and **Get Score Text**.
3. Choose it as **Entry Widget Class** on the browser.

| Event | When |
|---|---|
| On Entry Changed | The row gets a player, or the data changed |
| On Avatar Changed | There is a new picture, or none |
| On Selected Changed | The player selected the row or left it |
| On Released | The list no longer uses the row. Rows are used again |

## 7. Your own list

The finished widgets use the same public functions as you do. **SteamCore Leaderboards** has two events:

| Event | When |
|---|---|
| On Leaderboard Changed | Steam has stored a new score from this game. Read again |
| On Score Submitted | Every score that has ended, also the failed ones |

They tell about scores from this computer. Steam does not tell when another player gets a new score.

## 8. C++

Add `SteamCoreAPI` to your `Build.cs`, and `SteamCore3MultiplayerUI` if you use the widgets.

```cpp
#include "Leaderboards/SteamCoreLeaderboardSubsystem.h"

void UMyGameInstance::SendAndShow(int32 Score)
{
	USteamCoreLeaderboardSubsystem* const Leaderboards = USteamCoreLeaderboardSubsystem::Get(this);
	if (!Leaderboards)
	{
		return;
	}

	const TWeakObjectPtr<UMyGameInstance> WeakThis(this);
	Leaderboards->SubmitScore(TEXT("HIGH_SCORE"), Score, { 3, 12 }, ESteamCoreLeaderboardUploadScoreMethod::KeepBest, [WeakThis](const FSteamCoreScoreResult& Result)
	{
		UE_LOG(LogTemp, Log, TEXT("%s Rank %d"), *Result.Message, Result.NewRank);
		USteamCoreLeaderboardSubsystem* const Current = USteamCoreLeaderboardSubsystem::Get(WeakThis.Get());
		if (!Current)
		{
			return;
		}

		const FSteamCoreLeaderboardQuery Query = FSteamCoreLeaderboardQuery::MakeAroundPlayer(TEXT("HIGH_SCORE"), 5, 5);
		Current->ReadLeaderboard(Query, [](const FSteamCoreLeaderboardPage& Page)
		{
			for (const FSteamCoreLeaderboardRow& Row : Page.Rows)
			{
				UE_LOG(LogTemp, Log, TEXT("%d: %d"), Row.Rank, Row.Score);
			}
		});
	});
}
```

The list is read inside the answer from `SubmitScore`. A read that starts right after `SubmitScore` does not wait for the score, and shows the old one.

Each function returns a number for the call, and the function that you give is called once. To stop waiting, give the number to `FSteamCoreOperations::Cancel` in `Runtime/SteamCoreOperations.h`. In Blueprint, call **Cancel** on the object that the node returns. A score that has been sent cannot be taken back.

Scores belong to the player who is signed in to Steam on this computer, so a server cannot send a score for its clients with these functions. See **Trusted** in section 10.

## 9. Unreal's online service

If your game uses `IOnlineLeaderboards` or Unreal's nodes **Read Leaderboard Integer** and **Write Leaderboard Integer**, choose **SteamCore3** as the online service, as in [Steam Online Subsystem](../developer-tools/online-subsystem.md). It uses the same leaderboards as the nodes above, so a score from one of them can be read with the other.

| Unreal's function | What it does here |
|---|---|
| `ReadLeaderboards` | The players that you give. A player without a score gets a row with rank -1 |
| `ReadLeaderboardsForFriends` | The friends that have a score, and the player |
| `ReadLeaderboardsAroundRank` | The ranks around a rank. At most 1000 rows |
| `ReadLeaderboardsAroundUser` | The rows around the player, or around another player |
| `WriteLeaderboards` | Sends the rated stat as the score, and the other stats as details |
| `FlushLeaderboards` | Ends when every score that was written for this session before the flush has its answer. True only when Steam accepted all of them |
| `FreeStats` | Empties the read object |
| `WriteOnlinePlayerRatings` | Always false. Steam has no such thing |

The read delegate says true only when everything was read. After a **Partial** answer it says false, and the rows that were read are in the read object.

### Which leaderboard a write can create

`WriteLeaderboards` creates a missing leaderboard only when you have set **SortMethod** in the write object. With `ELeaderboardSort::None` it only looks for it.

Unreal's node **Write Leaderboard Integer** always asks for a descending order and the best score. It therefore creates a leaderboard when the name is misspelled. Use **Submit SteamCore Score** if you do not want that.

### What Steam can store of Unreal's columns

Unreal lets a leaderboard have many named columns. Steam has one score and up to 64 whole numbers for each player. SteamCore stores your columns in those numbers.

| Unreal | On Steam |
|---|---|
| The rated stat | The score. It must fit in a 32-bit whole number. A fraction is rounded, and the log tells about it once |
| Other stats of type Int32, UInt32, Float and Bool | Two details each. At most 31 such columns |
| Other stats of type Int64, UInt64 and Double | Three details each. At most 20 such columns |
| Text and raw data | Cannot be stored. The write is refused and nothing is sent |

- The column names are not stored on Steam, only a short code for each. Use the same names when you read as when you wrote. Upper and lower case do not matter.
- To see details that were written without column names, for example by **Submit SteamCore Score**, ask for the columns `Detail0`, `Detail1` and so on.
- The columns belong to the score. When Steam keeps the old score, it keeps the old columns too.
- A column that a player does not have is empty.
- The rated stat, the sorted column and a column with the same name as the leaderboard all give the score.

## 10. Set up Steamworks

Do this on the Steamworks partner site, for your own App ID.

1. Open your app under **Stats & Achievements**, and then **Leaderboards**.
2. Add a leaderboard. **Name** is the name that you use in the nodes, at most 127 bytes.

| Field | Meaning |
|---|---|
| Community Name | The name on the Community Hub. Empty: the leaderboard is not shown there |
| Sort Method | Ascending: the lowest is best, for example a time. Descending: the highest is best |
| Display Type | Numeric, seconds or milliseconds. It decides how the score is written |
| Writes | Leave **Trusted** off if the game sends its own scores |
| Reads | **Friends** limits what a player can read to friends |

3. If Steamworks tells you that there are unpublished changes, publish them.

With **Trusted** on, Steam refuses every score from a game and only takes them from your own server through Valve's Web API. SteamCore 3 does not have that part, because the key for it must never be in a game.

A game that sends its own scores can be cheated. Do not give away anything of value from a leaderboard that is not trusted.

Valve's own pages: [Leaderboards](https://partner.steamgames.com/doc/features/leaderboards), [ISteamUserStats](https://partner.steamgames.com/doc/api/ISteamUserStats).

There are no settings for leaderboards in **Project Settings**.

## 11. In the editor

With **Enable Local Matchmaking in PIE** on, there are no leaderboards, and the nodes say so. Nothing is sent to Steam.

| What you want to see | How |
|---|---|
| How the widgets look | Open your widget in the Designer. It shows an example marked **Preview** |
| Your own leaderboard in the editor | Turn off **Enable Local Matchmaking in PIE**, start Steam and press Play again. The game then reads and writes the real leaderboards of your App ID with your own account |
| Two players in the same list | Two Steam accounts, see section 12 |

A score that you send from the editor with Steam running is real. Use a leaderboard that is made for tests.

## 12. Test with real Steam

Use an account that is made for tests, and a leaderboard that is made for tests, because the scores are real.

1. Make a leaderboard in Steamworks. Start Steam and a packaged Development build.
2. Open the browser. It shows an empty list, not an error.
3. Read a name that does not exist. The result is **Not Found**, and no new leaderboard is in Steamworks.
4. Send a score. The rank is shown, and the browser shows the row.
5. Send a worse score with **Keep Best**. **Changed** is off, and the old score stays.
6. Send a worse score with **Force Update**. The new score is there.
7. Sign in with a second account on another computer, send a score, and look at both views and at **Friends**.
8. Send 12 scores in a row. The last two wait, and **Seconds Until Next Upload** counts down.
9. Disconnect the network and read. The old rows stay and the reason is shown.
10. Delete the test leaderboard in Steamworks.

## 13. When something does not work

Open **Tools > SteamCore 3 > Diagnostics** and look at **Leaderboards** on the page **Features**, see [Steam Diagnostics](../getting-started/diagnostics.md), or write `SteamCore.Leaderboards` in the console. Both show the last problem and what to do about it.

| Problem | Usual reason |
|---|---|
| Not Found | The name is misspelled, or the leaderboard belongs to another App ID. Names are case-sensitive |
| A score fails every time | **Trusted** is on in Steamworks, or the player is not online |
| Only friends are shown | **Reads** is set to **Friends** in Steamworks |
| Scores are sorted the wrong way | The sort method was chosen when the leaderboard was made. Change it in Steamworks |
| A score does not come for several minutes | More than 10 scores in 10 minutes, see section 3 |
| A name is missing | Steam has not sent it yet. The widgets show **Unknown player** until it comes |
| An achievement no longer counts after the move from SteamCore PRO | It is linked to a stat that PRO changed when it wrote a score. Set the stat yourself, see section 14 |
| Online columns are empty | They were written with other names, with another type, or by a game that used SteamCore PRO, see section 14 |

## 14. Differences from SteamCore PRO

| SteamCore PRO | SteamCore 3 |
|---|---|
| Find the leaderboard, keep its handle, then read entries one by one | One node with the name. The rows are ready in the answer |
| `FindOrCreateLeaderboard` is often used to find | Find and Create are two nodes. Reading never creates |
| Scores above Steam's limit fail | They wait in a queue |
| A list of players is cut to 100 without a word | Up to 1000 players, in several requests |
| Online service: the columns are stored as Steam stats with the name `Board_Stat`, and each one must be made in Steamworks | The columns are stored with the score. No stats are needed |
| Online service: a write always returns true | It returns false when nothing can be sent, and the flush tells if Steam accepted the scores |
| Online service: a flush stores the player's stats | A flush waits for the scores. To store stats, use the nodes in [Stats and Achievements](stats-and-achievements.md) |

There is no automatic conversion of Blueprints, and the two plugins cannot be on in the same project. [Moving from SteamCore PRO](../getting-started/moving-from-steamcore-pro.md) describes the order.

### If your game used PRO's online service

**Achievements can stop.** With PRO, writing a score through the online service also changed the player's stats: each column was stored in the stat `Board_Stat`, for example `HighScore_Kills`. SteamCore 3 stores the columns with the score and changes no stats. An achievement that is linked to such a stat in Steamworks therefore stops counting, without an error, until your game sets the stat itself.

**Old columns are not read automatically.** The scores that PRO has written can be read, because the score itself is stored in the same way. The other columns are only in the player's stats. A score from PRO looks like any score without columns, so SteamCore 3 cannot know where it comes from. The stat has only the latest value, which may belong to another round than the best score, and 0 can mean that nothing was written.

This is how you move:

1. Keep the stats `Board_Stat` in Steamworks. Do not rename them.
2. Look in Steamworks for achievements that use one of these stats as **Progress Stat**.
3. For each of those stats, set the stat in your game when you write the score, with the same name and the same value that you gave PRO. See [Stats and Achievements](stats-and-achievements.md).

```text
The round is over
  > write the score as before
  > Set Stat                    Name: HighScore_Kills, Value: the same as in the column
  > Store SteamCore Stats
```

![Blueprint graph: If your game used PRO's online service, The round is over](images/bp-board-pro.png)

4. Write new scores with SteamCore 3. The columns then follow the score.
5. To show old columns, call **Request User Stats** and then **Get User Stat** for the players whose row has no columns. Tell the player that the value is the latest one, and not the one from the best score.

SteamCore 3 never changes scores that are already on the leaderboard.

The direct Steam nodes are still there under **SteamCore|UserStats** for everything that is not in this guide, for example attaching a Workshop file to a score.

## 15. Leave it out

Nothing happens until your game uses a leaderboard node or widget. If you do not use this feature, do not place them. There is no setting to turn off.
