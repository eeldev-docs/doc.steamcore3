---
sidebar_label: Workshop
sidebar_position: 5
format: md
---

# Steam Workshop

Let players find, download and use items that other players made, and let them publish their own. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| A finished browser with search, lists, filters and details | **SteamCore Workshop Browser** in the UMG Palette | No |
| The browser in the multiplayer menu | **Show Workshop** on **SteamCore Multiplayer Menu** | No |
| Our browser with your own rows | **Item Entry Widget Class** on the browser | No |
| The details or the downloads in another place | **SteamCore Workshop Details**, **SteamCore Workshop Download Queue** | No |
| A form where players publish | **SteamCore Workshop Uploader** | No |
| One item in your own widget | **SteamCore Workshop Item** | No |
| Read and change items in a graph | The **SteamCore Workshop Subsystem**, and the nodes in section 4 | No |
| Your own rules for what may be published | The settings in section 9, or a C++ function | Only for the function |
| Every function of ISteamUGC | The nodes under **SteamCore > UGC** | No |

This version is built in Unreal Engine 5.9. Its automatic tests use a local Workshop. On real Steam, searching has been tested with an app that has no Workshop items, so the lists were empty. Showing, subscribing to, downloading and publishing real items have not been tested there yet, see section 12.

## 1. A minimal example

You need real Steam and a Workshop that is turned on for your App ID, see section 10.

**With the finished widget**

1. Open your Widget Blueprint and drag **SteamCore Workshop Browser** from the **SteamCore 3** category in the Palette.
2. The Designer shows examples marked **Preview**. They never come from Steam.
3. Play. The widget searches and shows the items. The player chooses one and presses **Subscribe**.

**With your own graph**

```text
When the player opens your Workshop page
  > Find SteamCore Workshop Items      Query: Make SteamCoreWorkshopQuery
                                       Page: 1
      On Success > For Each Loop       Array: Page > Items
                     > Print String    Title
      On Failure > Print String        Page > Message

When the player chooses an item
  > Subscribe to SteamCore Workshop Item    Item ID: from the item
      On Success > Print String             "Subscribed"
      On Failure > Print String             Info > Message
```

![Blueprint graph: A minimal example, When the player opens your Workshop page, part 1 of 2](images/bp-shop-first-1.png)

![Blueprint graph: A minimal example, When the player opens your Workshop page, part 2 of 2](images/bp-shop-first-2.png)

Steam starts the download itself after a subscription. These nodes wait for Steam, so they can be placed in an event graph but not in a function.

Opening a widget or starting a search never subscribes, downloads or publishes anything.

## 2. Words

| Word | Meaning |
|---|---|
| Item | Something that a player has published, for example a map. It has an **Item ID** |
| Subscribe | The player wants the item. Steam downloads it and keeps it up to date |
| Installed | The files are on the disk of the player |
| Agreement | The Steam Workshop legal agreement. A new item stays hidden until its owner has accepted it |
| Unfinished item | An item that Steam created, but whose files were never uploaded |

An **Item ID** is a value of its own, not a number. It is too large for an integer.

## 3. Search and read

A search node gives one page. If your page stays on the screen, use an open search instead. It keeps the list, adds pages and removes duplicates.

```text
Event Construct
  > Bind Event to On Search Changed    Target: SteamCore Workshop Subsystem
  > Open Workshop Search               Query: what you want to see
  > Set My Search                      the Search ID

On Search Changed
  > Branch                             Condition: Search ID == My Search
      True
        > Get Workshop Search Items    Search ID: My Search
        > For Each Loop                make one row for each item

When the player reaches the end of the list
  > Load More Workshop Items           Search ID: My Search

Event Destruct
  > Close Workshop Search              Search ID: My Search
```

The event also runs for your other open searches, so compare its **Search ID** with your own. The node is **Equal (Workshop Search ID)** and shows `==`.

![Blueprint graph: Search and read, Event Construct, part 1 of 2](images/bp-shop-search-1.png)

![Blueprint graph: Search and read, Event Construct, part 2 of 2](images/bp-shop-search-2.png)

Several searches can be open at the same time, at most 32. An answer goes only to its own search. When you close a search, its late answer is thrown away.

| In the query | Meaning |
|---|---|
| List | **All**, or a list of the player: **Published**, **Subscribed**, **Followed**, **Favorites**, **Made by Friends**, **Favorites Of Friends**, **Made by Followed Players**. **Items** loads the IDs that you give, at most 50 |
| Sort By | **Trend**, **Rating**, **Newest**, **Recently Updated**, **Subscribers**, **Title** and more. Steam cannot sort every list in every way |
| Search Text | Words to look for |
| Required Tags, Excluded Tags | Filters. **Match Any Tag** needs only one of the required tags |
| Max Cache Seconds | Above 0, Steam may answer with an older result. Use it for lists that are opened often |

Steam can only search by text among all items. In the lists of the player, SteamCore looks for the text in the items that it has loaded.

| Node | Gives |
|---|---|
| **Find Workshop Search** | If the search is running, the total count, if there is more, and the last problem |
| **Find Workshop Item** | Title, description, tags, owner, size, votes, visibility and times of an item that is loaded |
| **Load Workshop Item Details** | Asks for the full description of one item |
| **Get Workshop Item Status** | The state, the progress, the installed version and the folder |
| **Get Installed Workshop Items** | The items that are on the disk |
| **Get Workshop Status** | If the Workshop can be used now, and why not |

**State** of an item:

| State | Meaning |
|---|---|
| Unknown | Steam has not told anything about the item yet, or the Workshop cannot be used |
| Not Subscribed | The player does not have it |
| Subscribed | The player wants it, but it is not here yet |
| Waiting for Download, Downloading | It is on its way |
| Download Failed | **Problem** says why. Use **Retry Workshop Download** |
| Update Needed | There is a newer version than the installed one |
| Installed | The files are here, but the item is not ready |
| Ready to Play | Subscribed, installed, newest version and turned on |
| Disabled | The player has turned it off |
| Gone | The owner or Steam has removed or hidden it. The files can still be on the disk |

**Favorite** is known after a search in the list **Favorites**, or when the player changed it in this session. **Voted Up** and **Voted Down** are known only for votes in this session.

### Pictures

**Get Workshop Preview** on the subsystem for previews (choose **Get SteamCoreWorkshopPreviewSubsystem**) gives the preview image of an item that is loaded. The first call returns nothing and starts the download. **On Preview Changed** tells when the image is there. The finished widgets do this for you.

An image is loaded only from the address that Steam gave for the item, only with https, and only from the hosts of Steam and the ones in your settings. Large files and files that are not pictures are refused. The cache holds at most 256 images.

## 4. Change items

| Node | Does |
|---|---|
| **Subscribe to SteamCore Workshop Item** | Adds the item to the player. Steam downloads it |
| **Unsubscribe from SteamCore Workshop Item** | Removes it. Steam deletes the files after the game has closed |
| **Set SteamCore Workshop Favorite** | Adds or removes a favorite |
| **Vote for SteamCore Workshop Item** | Votes up or down |
| **Download SteamCore Workshop Item** | Downloads now. **High Priority** puts it first |
| **Set Workshop Item Enabled** | Turns an installed item on or off without removing it |

Every node ends once. **Result** and **Message** say what happened. After **Timed Out** or **Cancelled**, Steam can still have made the change, so read the state again.

The queue is on the subsystem: **Get Workshop Downloads**, **Pause Workshop Downloads**, **Retry Workshop Download** and **Clear Finished Workshop Downloads**. A download that has not started after a minute ends as **Timed Out**, unless the downloads are paused.

For example, the buttons of one item:

```text
On Clicked (UpButton)
  > Vote for SteamCore Workshop Item       Item ID: from the item, Vote Up: on
      On Failure > Print String            Info: Message

On Clicked (FavoriteButton)
  > Set SteamCore Workshop Favorite        Item ID: from the item, Favorite: on
      On Failure > Print String            Info: Message

On Clicked (DisableButton)
  > Set Workshop Item Enabled              Target: Get SteamCoreWorkshopSubsystem
                                           Item ID: from the item, Enabled: off
```

![Blueprint graph: On Clicked (UpButton), part 1 of 2](images/bp-more-vote-1.png)

![Blueprint graph: On Clicked (UpButton), part 2 of 2](images/bp-more-vote-2.png)

## 5. Use the content in the game

**SteamCore never opens, mounts or runs downloaded files.** It gives you the folder. What your game does with it is your responsibility, because every player can publish.

```text
> Get Installed Workshop Items       Only Ready to Play: on
> For Each Loop
    > Installed Folder               read your own files here
```

![Blueprint graph: Use the content in the game, Get Installed Workshop Items](images/bp-shop-installed.png)

Check this before you use a file:

1. Read only the file types that your game expects, by name. Never run a program or a script from the folder, and never load a DLL.
2. Treat every value in a file as wrong until you have checked it: sizes, counts, names and paths. Refuse a path with `..` or with a drive.
3. Set a limit for the size of a file before you read it into memory.
4. Prefer simple data, such as text, JSON or images, and build the content from it.
5. In a multiplayer match, let the server decide which items are used, and compare the installed version on each computer.

**Pak files** need extra care. An Unreal package in a pak can hold Blueprints, and a Blueprint is code that runs in your game. Mount one only if you accept that risk, tell the player, and mount it only when the player has chosen that item. This is how a C++ game does it:

```cpp
#include "Misc/CoreDelegates.h"
#include "Misc/Paths.h"
#include "Workshop/SteamCoreWorkshopSubsystem.h"

bool UMyMods::MountChosenItem(const FSteamCorePublishedFileId& ItemID, const FString& ExpectedName)
{
	const USteamCoreWorkshopSubsystem* const Workshop = USteamCoreWorkshopSubsystem::Get(this);
	if (!Workshop || FPaths::GetCleanFilename(ExpectedName) != ExpectedName)
	{
		return false;
	}

	const FSteamCoreWorkshopItemStatus Status = Workshop->GetWorkshopItemStatus(ItemID);
	const FString File = Status.InstalledFolder / ExpectedName;
	if (!Status.bReadyToPlay || !FPaths::FileExists(File) || !FCoreDelegates::MountPak.IsBound())
	{
		return false;
	}

	return FCoreDelegates::MountPak.Execute(File, 0) != nullptr;
}
```

A pak must be cooked for the same engine version and platform as your game. Give the content of players its own folder name, so that it cannot replace the files of your game. If your paks are signed or encrypted, never give the key to players.

Do not write in the installed folder. Steam replaces it when the item is updated.

## 6. Publish

Publishing has two steps, and nothing is sent in the first one:

1. **Prepare SteamCore Workshop Item** checks the files and gives a **plan**: the game, the item, the number of files, the size, the largest files, the files that are left out and why, and who can see the item.
2. Show the plan to the player. When the player accepts, call **Publish SteamCore Workshop Item** with the **Plan ID**.

```text
When the player presses "Check files"
  > Prepare SteamCore Workshop Item    Request: Make SteamCoreWorkshopPublishRequest
                                         Content Folder: "MyMap"
                                         Preview File: "Preview.png"
                                         Title: "My map"
                                         Visibility: Private
      On Success > show the plan, Set Plan ID
      On Failure > Print String        Plan > Problem

When the player presses "Publish now"
  > Publish SteamCore Workshop Item    Plan ID
      On Progress > show Status > State and Progress
      On Success  > Print String       "Published"
      On Failure  > Print String       Status > Message
```

![Blueprint graph: Publish, When the player presses "Check files", part 1 of 2](images/bp-shop-publish-1.png)

![Blueprint graph: Publish, When the player presses "Check files", part 2 of 2](images/bp-shop-publish-2.png)

The **SteamCore Workshop Uploader** does all of this. It starts on **Back**, not on **Publish now**, so a quick double press publishes nothing.

What happens after the confirmation:

1. The files are copied to a folder of SteamCore, and only the copy is sent.
2. If a file changed after the plan was made, everything stops with **Changed**, and the player must check again.
3. A new item is created in Steam. Its ID is saved at once in `Saved/SteamCoreWorkshop/UnfinishedItems.json`. The file has the item, the app and the time, nothing else.
4. The copy is checked one last time and uploaded.

A plan is valid for 30 minutes. One player can publish one item at a time.

### Update an item

Set **Item ID** in the request. Only what you give is changed. An empty **Title** keeps the title, and an empty **Content Folder** keeps the files. For the description, tags, visibility and metadata, turn on **Change Description**, **Change Tags**, **Change Visibility** or **Change Metadata**. The player can update only own items of this game.

In **SteamCore Workshop Uploader**, the tags that the item already has are chosen from the start. The tags are only sent when the player changes them, and the form then says which tags are replaced. The player can also remove all tags. A tag that is not in your list is shown too, so that it is not lost by mistake.

```text
When the player checks an update
  > Prepare SteamCore Workshop Item     Request: Make SteamCoreWorkshopPublishRequest
                                          Item ID: the item
                                          Description: Now with a second floor
                                          Change Description: on
                                          Change Note: Version 2
      On Success > Set Plan ID          then publish it as above
      On Failure > Print String         Plan: Problem
```

![Blueprint graph: When the player checks an update](images/bp-more-update.png)

### When something goes wrong

- **Can Retry** is on when the same upload can be tried again. Use **Retry SteamCore Workshop Publish**. If the item was already created, the retry uses the same ID, so the player does not get two items.
- After a restart, **Get Unfinished Workshop Items** gives the items without files. Publish with that **Item ID** to continue, or call **Forget Unfinished Workshop Item**. Forgetting does not delete anything in Steam.
- **Cancel Workshop Publish** stops the work. Steam cannot stop an upload that has started. **Upload May Go on** is then on, and the change can still appear.
- If Steam creates an item but its answer is lost, for example because the network fails, the game does not know the ID. The message asks the player to look at the own items in Steam before trying again.
- **Needs Agreement** is on when the player has not accepted the Steam Workshop agreement. The item stays hidden until then. **Open Workshop Agreement** shows it.

## 7. What may be published

The game decides. SteamCore refuses everything outside the allowed folders, and the kinds of files below.

| Always refused | Examples |
|---|---|
| Files outside the allowed folder | A path with `..`, a full path, a link or a junction |
| Programs and scripts | exe, dll, bat, ps1, js, py. A program with another ending is found by its first bytes |
| Keys and secrets | pem, pfx, `credentials.json`, a text file with a password or an access token in it |
| Hidden files and files of the operating system | `desktop.ini`, `Thumbs.db`, files whose name starts with a dot |
| Names that do not work everywhere | `CON.txt`, very long paths |

Files that are not in **Publish File Types** are refused too, for example saved games. If the player chose a whole folder, a refused file is left out and listed in the plan. If the player chose the files one by one, a refused file stops the plan.

These checks find common mistakes. They cannot find every secret, so always show the plan to the player.

The preview image must be PNG, JPEG or GIF, at least 16 bytes and smaller than 1 MB. In the uploader it is the file `Preview.png` or `Preview.jpg` in the content folder.

### Your own rules

**Set Workshop Publish Rules** changes the folders, file types and limits while the game runs. In C++ you can also look at every file. An empty text accepts it, and any other text is the reason that the player sees:

```cpp
Workshop->SetWorkshopFileFilter([](const FSteamCoreWorkshopFile& File) -> FString
{
	return File.Path.EndsWith(TEXT(".json")) && File.Size > 1024 * 1024 ? TEXT("A settings file can be 1 MB at most") : FString();
});
```

The function can only refuse. It cannot allow something that SteamCore refuses. It runs once for each file on the game thread, so keep it fast.

## 8. The widgets

| Widget | Shows |
|---|---|
| **SteamCore Workshop Browser** | Search, lists, sorting, filters, items and details |
| **SteamCore Workshop Details** | One item. It follows a browser in the same Widget Blueprint, or shows the item from **Set Item** |
| **SteamCore Workshop Item** | One row, alone or inside your own row |
| **SteamCore Workshop Download Queue** | What is downloaded, with **Pause all**, **Try again** and **Download first** |
| **SteamCore Workshop Uploader** | The form, the plan, the progress and the ending |

Everything works with mouse, keyboard and gamepad. A widget that is closed while Steam works does not stop the work. When it is opened again, it shows where the work is. A long description can be read to the end with the arrows, **Page Up**, **Page Down**, **Home**, **End**, the D-pad or the right stick.

**In the options of the browser:** **Lists** and **Sorts** are the buttons that are shown. **Tags** are the filters that the player can turn on. **Required Tags** and **Excluded Tags** are always used, and the player does not see them. Under **Details** you can hide each action, for example **Allow Vote**.

**In the multiplayer menu:** turn on **Show Workshop** on **SteamCore Multiplayer Menu**, see [SteamCore Multiplayer UI](../multiplayer/multiplayer-menu.md). It is off from the start. **Workshop** has the options of the browser, and **Workshop Widget Class** replaces the page with your own.

### Your own row

1. Create a Widget Blueprint with **SteamCoreWorkshopEntryWidget** as parent class.
2. Fill it in **On Entry Changed**, **On Preview Image Changed**, **On Selected Changed** and **On Released**. **Get Name Text**, **Get Owner Text**, **Get State Text** and **Get Votes Text** give finished texts.
3. Choose it as **Item Entry Widget Class**. Rows are used again for other items, so always set every part.

### C++

Add `SteamCoreAPI` to your `Build.cs`, and `SteamCore3MultiplayerUI` if you use the widgets.

```cpp
#include "Workshop/SteamCoreWorkshopSubsystem.h"

void UMyWorkshopPage::FindMaps()
{
	USteamCoreWorkshopSubsystem* const Workshop = USteamCoreWorkshopSubsystem::Get(this);
	if (!Workshop)
	{
		return;
	}

	FSteamCoreWorkshopQuery Query;
	Query.SortBy = ESteamCoreWorkshopSort::Rating;
	Query.RequiredTags.Add(TEXT("Map"));

	const TWeakObjectPtr<UMyWorkshopPage> WeakThis(this);
	Workshop->FindWithResult(Query, 1, [WeakThis](const FSteamCoreWorkshopPage& Page)
	{
		if (UMyWorkshopPage* const Self = WeakThis.Get())
		{
			if (Page.IsSucceeded())
			{
				Self->ShowMaps(Page.Items);
			}
			else
			{
				Self->ShowProblem(Page.Message);
			}
		}
	});
}
```

The other functions with an ending are `RunWithResult`, `DownloadWithResult`, `PrepareWithResult`, `ConfirmWithResult` and `RetryWithResult`. Each one ends once, on the game thread, and never inside the call. When the game instance ends, the function is not called.

## 9. Settings

**Project Settings > Plugins > SteamCore 3 > Workshop**

| Setting | Default | Does |
|---|---|---|
| Load Workshop Preview Images | On | Loads preview images from the web servers of Steam |
| More Preview Image Hosts | Empty | More hosts that preview images may come from |
| Publish Folders | Empty | Folders that players may publish from. Empty uses `Saved/SteamCoreWorkshop/Publish` |
| Publish File Types | Empty | Empty uses pak, ucas, utoc, png, jpg, jpeg, json, csv, txt, ogg and wav |
| Most Files in an Item | 5000 | The largest number of files |
| Largest File (MB) | 1024 | The largest size of one file |
| Largest Item (MB) | 4096 | The largest size of all files together |

Restart the editor after a change. Remove pak, ucas and utoc from the file types if your game never mounts paks from players.

## 10. Set up Steamworks

Do this on the Steamworks partner site, for your own App ID.

1. Open the Steam Workshop configuration of your app and turn on **Enable ISteamUGC for file transfer**.
2. Set a **Steam Cloud** quota for the app. Steam stores the preview images there.
3. Add the tags that your game uses.
4. Choose who can see the Workshop. Let only developers and testers see it until your game is ready.
5. **Publish** the changes. Nothing works in the game before that.

The account must own the app. Valve's own pages: [Steam Workshop](https://partner.steamgames.com/doc/features/workshop), [Implementation Guide](https://partner.steamgames.com/doc/features/workshop/implementation), [ISteamUGC](https://partner.steamgames.com/doc/api/ISteamUGC).

### On a dedicated server

A [dedicated server](../multiplayer/dedicated-servers.md) can search and download, but it has no player. It cannot subscribe, vote or publish, and it has no lists of a player. Call **BInit Workshop for Game Server** under **SteamCore > UGC** before the first download. Use **Download SteamCore Workshop Item** with the IDs that the server needs, and wait for **On Success**.

## 11. In the editor

The Steam Workshop needs real Steam. With **Enable Local Matchmaking in PIE** on, the state is **Unavailable**, and the widgets say why. Nothing is sent to Steam.

### Your own source

A C++ game can replace Steam with an own source, for example a list of files on a server or a local list for a demo. Implement `ISteamCoreWorkshopSource` and give it to the subsystem:

```cpp
Workshop->SetWorkshopSource(MakeShared<FMyWorkshopSource>());
```

The browser, the queue and the uploader then work with your source, and nothing is read from Steam. The widgets show the text from `GetLabel`, so that nobody takes the items for Steam items. A source that returns false from `CanSubscribe` or `CanPublish` turns those actions off, and SteamCore answers them with the reason. `SetWorkshopSource(nullptr)` goes back to Steam. Your source also works in a Shipping build.

**A source of your own does not show that the game works on Steam.** Test it as in section 12.

## 12. Test with real Steam

Use an account that is made for tests, because subscriptions and items are real.

**These steps only read**

1. Turn on the Workshop for the app, start Steam and start a packaged Development build.
2. Open the browser. The items have names, owners and pictures.
3. Search, change the list and the sorting, and go to the end of a long list. No item is shown twice.
4. Disconnect the network and refresh. The widget explains the problem, and **Refresh** works when the network is back.

**These steps change the account or the Workshop**

5. Subscribe to an item. It goes to **Ready to Play**, and the folder exists.
6. Turn it off and on, vote, add a favorite, and unsubscribe.
7. Publish a small item with the visibility **Private**. Accept the agreement if the uploader asks for it.
8. Change a file between the plan and **Publish now**. Nothing must be sent.
9. Disconnect the network while the files are uploaded, connect it again and choose **Try again**. There must be only one item in Steam.
10. Update the item with a second account. That must fail.
11. Delete the test item on its Steam page.

## 13. When something does not work

Search the Output Log for `SteamCore Workshop` and `ISteamUGC`. The console command `SteamCore.Workshop` shows the state, the counts and the last problem. [Steam Diagnostics](../getting-started/diagnostics.md) shows the same in the editor. None of them shows titles, IDs, paths or file names.

| You see | Usual reason |
|---|---|
| Steam Workshop only works with real Steam | This is a local test player, see section 11 |
| The browser is empty | No public items yet, a filter in **Required Tags**, or the Workshop is hidden for this account |
| Not Signed In | Steam is offline. Check the connection |
| No Permission | The account does not own the app, or the item belongs to another player |
| Limit Reached | Too many requests, a preview image that is too large, or a full Steam Cloud quota |
| The upload fails at once | **Enable ISteamUGC for file transfer** is off, or the change is not published in Steamworks |
| The item is published, but nobody finds it | It is **Private**, or the agreement is not accepted |
| Folder | The content folder is not inside **Publish Folders**, or it is a link |
| Changed | A file changed after the plan was made. Prepare again |
| A download is waiting for a long time | Steam does not download while another game runs, or the downloads are paused |
| cannot be used as Item Entry Widget Class | The class has the wrong parent, is abstract, or contains the browser itself |

## 14. Limits

- Steam gives 50 items in a page. A search node can ask for page 1 to 1000. An open search stops when it has loaded 2000 items, and **Limit Reached** is then on. Use filters or search words to find the rest.
- A title has at most 128 bytes, a description 7999 and the metadata 9999. Letters outside English take more than one byte.
- At most 500 downloads are in the queue, and the last 50 finished ones are kept.
- Additional preview images, videos, key-value tags, dependencies and playtime are not in the subsystem. Use the direct nodes.
- An item cannot be deleted from the subsystem or the widgets. The owner does it on the Steam page of the item.

## 15. The direct Steam nodes

The nodes under **SteamCore > UGC** are the functions of ISteamUGC, one to one. Use them for something that the subsystem does not have.

- A query handle that you create must be released with **Release Query UGCRequest**, also when the query failed. SteamCore releases a forgotten handle when the game instance ends. A handle that is released or unknown is refused with a message.
- The nodes do not check your files. The rules in section 7 are only for the subsystem and the uploader.
- Read items only after **Send Query UGCRequest** has succeeded, with an index from 0 to **Num Results Returned** minus 1. **Total Matching Results** is the number on all pages, not on this one. SteamCore refuses an index outside the result with a message, and nothing is sent to Steam.
- **Get Num Supported Game Versions** and **Get Supported Game Version Data** only work for a query that was sent with SteamCore and has succeeded. Code that sends the query directly with the Steamworks SDK must read these two values with the SDK too.
- **Get App Dependencies** gives at most 32 apps. Compare the number of **App IDs** with **Total Num App Dependencies** to see if some are missing.
- Do not publish with the subsystem and the direct nodes at the same time.

### If you come from SteamCore PRO

SteamCore PRO has the functions of ISteamUGC as nodes, and no Workshop service or widgets. The same functions are here under **SteamCore > UGC**. These things are different:

| In SteamCore PRO | Here |
|---|---|
| You create, send, read and release every query, one page at a time | **Find SteamCore Workshop Items** does all of it. The direct nodes are still there |
| An upload node gives up after 10 seconds | An upload has no time limit |
| Sizes are 32-bit numbers | Sizes are 64-bit, so files above 2 GB are shown right |
| A long tag is cut without a message when you publish | A tag that is too long is refused with a message |
| Item IDs, handles and enums have other types | Connect the pins again. There is no automatic conversion |
| You check the files yourself | The plan checks them, and only a checked copy is sent |

## 16. Leave it out

Nothing is asked for until a widget or a node asks. If your game has no Workshop, do not place the widgets, leave **Show Workshop** off and do not call the nodes. To be sure that no preview image is ever loaded from the web, turn off **Load Workshop Preview Images**.
