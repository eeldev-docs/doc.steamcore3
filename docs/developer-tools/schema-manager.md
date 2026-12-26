---
sidebar_label: Schema Manager
sidebar_position: 2
format: md
---

# Steam Schema Manager

Choose achievements, stats, leaderboards and inventory items from a list in Blueprint, instead of typing their API names. Schema Manager keeps the list in one file in your project, reads it from files that you already have, and finds names in your Blueprints that no longer exist.

| You want | Use | C++ needed |
|---|---|---|
| Read your definitions into the project | **Import...** in **Tools > SteamCore 3 > Schema Manager** | No |
| Choose a name on a node | The field on the pin | No |
| Choose a name in Class Defaults or in a level | The field in the Details panel | No |
| Find names that are misspelled or removed | **Check Blueprints** in Schema Manager | No |
| Use your own achievements, stats and leaderboards in local Play In Editor | **Use Schema Catalog for Local Test Players** in the settings | No |
| Choose names on your own nodes and properties | The mark in section 8 | Yes, for C++ functions and properties |

Schema Manager only exists in the editor. It never connects to Steam or the internet, and it never asks for a Web API key. It does not change anything in Steamworks.

This version is built in Unreal Engine 5.9. Its file formats are checked with made-up examples, not with files from a real Steamworks account.

## 1. A minimal example

1. Save this text as `stats.csv`, with the encoding UTF-8. Replace the names with your own API names from Steamworks.

```csv
api_name,type,display_name,default,min,max,max_change,increment_only,window,permission,aggregated
NumWins,INT,Matches won,0,0,1000000,5,true,,Client,true
```

2. Open **Tools > SteamCore 3 > Schema Manager** and choose **Import...**. Choose the file.
3. The page **Review the import** shows what is new. Nothing is written yet. Enter your App ID and choose **Use This App ID**.
4. Choose **Save to Catalog**.
5. Open a Blueprint, right-click in the graph and add **Add to Int Stat**. Click the field **Stat Name** and choose **Matches won (NumWins)**.

```text
When the player wins
  > Add to Int Stat              Stat Name: Matches won (NumWins)
                                 Amount: 1
  > Store SteamCore Stats
```

The node stores the API name, here `NumWins`. The readable name is only shown. The Blueprint works in the same way without the catalog.

## 2. The catalog

The catalog is the file `Config/SteamCore3/SteamCoreSchema.json` in your project. Add it to source control, so that your team has the same list.

- It is text in a fixed order. The same import gives the same file, so a comparison in source control shows real changes only.
- It is never cooked or packaged. Unreal packages `.ini` files from `Config`, and this file is not one. A packaged game cannot read it, and Steam never sees it.
- It has one App ID. A file for another app is refused.
- Fields that this version does not know are kept.
- The file says which version its format has. A file from a newer SteamCore 3 is not opened and not changed.

The game does not need the catalog. Steam's own schema for your app decides which names work.

## 3. Import

You can choose up to 16 files at the same time, for example definitions and texts. They are read together.

| Choice | What happens |
|---|---|
| **Merge** | New definitions are added and known ones are updated. Everything that the files do not mention stays |
| **Replace** | As Merge, and definitions of the same kind that are not in the files are removed. You have to confirm the number |

The page **Review the import** lists every definition as new, changed, removed or unchanged. Choose a name to see each value before and after. **Cancel** leaves the catalog as it was.

Things to know:

- A file that says its App ID must match the catalog. For a file that does not, you confirm that it belongs to your app.
- One file with an error stops the whole import. The message names the file and usually the line.
- If two files have different values for the same thing, the page says so and which value is used.
- A stat that changes its type is marked. Nodes for the old type stop working with it.
- **The names in the file are in** is shown for files with names in one language that do not say which one.
- An empty cell in a table of texts removes the text for that language.
- Names are case-sensitive. `NumWins` and `numwins` are two stats.

A file can be 32 MB and have 100,000 definitions. It must be saved as UTF-8, or as UTF-16 with a byte order mark. Other encodings are refused, because the names would be guessed.

## 4. Files that can be imported

The type of a file is found from its content, not from its name.

| File | Whose format | Has |
|---|---|---|
| Achievement definitions, CSV | Valve | Achievements with progress |
| Achievement texts, CSV | Valve | Names and descriptions in every language |
| Raw settings for stats, VDF | Valve, but not documented by Valve | Stats and achievements with most values |
| `GetSchemaForGame` answer, JSON or VDF | Valve, also the format that SteamCore PRO imports | Achievements and stats in one language |
| Inventory item definitions, JSON | Valve | Items |
| Data table exported as JSON | SteamCore PRO | Achievements or stats |
| Stats table, CSV | SteamCore 3 | Stats |
| Leaderboard table, CSV | SteamCore 3 | Leaderboards |
| Catalog, JSON | SteamCore 3 | Everything |

**Steamworks has no file with your leaderboards.** That is why SteamCore 3 has its own table for them.

All examples below are made up.

### Achievement definitions (Valve, CSV)

In Steamworks, open your app, **Stats & Achievements**, **Achievements** and the tab **Bulk Import/Export**. The file is called `<App ID>-achievements-definitions.csv`. Keep the name, because the App ID is read from it.

```csv
api_name (required),setid,permission,spoiler,archived,progress_stat_name,progress_stat_min,progress_stat_max
EXAMPLE_ACHIEVEMENT,,Client,false,false,,,
ACH_WIN_ONE,,Client,false,false,,,
ACH_WIN_100,,GameServer,true,false,NumWins,0,100
```

Rows that start with `EXAMPLE_` are Steamworks' own examples and are left out. A progress stat that is not in the catalog is shown under **Things to look at**. Import the stats too, or correct the name.

### Achievement texts (Valve, CSV)

The same tab in Steamworks has a file with the texts. Import it together with the definitions. Alone, it only changes achievements that are already in the catalog.

```csv
api_name,field,english,swedish
EXAMPLE_ACHIEVEMENT,name,Example,Exempel
ACH_WIN_ONE,name,Winner,Vinnare
ACH_WIN_ONE,description,"Win one match, any match.",Vinn en match.
ACH_WIN_100,name,Champion,Mästare
ACH_WIN_100,description,Win 100 matches.,
```

### Raw settings for stats (Valve, VDF)

In the Steamworks admin pages of your app, choose **Misc > View Raw Settings** and then **Stats**. Copy the text to a file. Valve shows this text but does not document its fields. SteamCore 3 reads the fields below and keeps the others under **Steamworks property**. If Valve changes the format, use the tables instead.

```text
"990001"
{
	"stats"
	{
		"1"
		{
			"type"		"INT"
			"name"		"NumWins"
			"permission"		"0"
			"incrementonly"		"1"
			"min"		"0"
			"max"		"1000000"
			"maxchange"		"5"
			"default"		"0"
			"aggregated"		"1"
			"display"
			{
				"name"		"Matches won"
			}
			"id"		"1"
		}
		"2"
		{
			"type"		"AVGRATE"
			"name"		"AverageSpeed"
			"windowsize"		"20"
			"default"		"0"
			"id"		"2"
		}
		"3"
		{
			"type"		"ACHIEVEMENTS"
			"id"		"3"
			"bits"
			{
				"0"
				{
					"name"		"ACH_WIN_100"
					"bit"		"0"
					"display"
					{
						"name"
						{
							"english"		"Champion"
							"swedish"		"Mästare"
							"token"		"NEW_ACHIEVEMENT_1_0_NAME"
						}
						"desc"
						{
							"english"		"Win 100 matches."
							"swedish"		"Vinn 100 matcher."
						}
						"hidden"		"0"
						"icon"		"champion.jpg"
						"icon_gray"		"champion_gray.jpg"
					}
					"progress"
					{
						"min_val"		"0"
						"max_val"		"100"
						"value"
						{
							"operation"		"statvalue"
							"operand1"		"NumWins"
						}
					}
				}
			}
		}
	}
	"version"		"4"
}
```

A **permission** other than `0` is kept as the number in the file and not translated, because Valve does not explain the numbers.

### Answer from GetSchemaForGame (Valve, JSON or VDF)

This is the answer of `ISteamUserStats/GetSchemaForGame` in Steam's Web API, and the format that SteamCore PRO imports. SteamCore 3 does not fetch it. If you already have such a file, you can import it.

```json
{
	"game": {
		"gameName": "Example Game",
		"gameVersion": "4",
		"availableGameStats": {
			"achievements": [
				{ "name": "ACH_WIN_ONE", "defaultvalue": 0, "displayName": "Winner", "hidden": 0, "description": "Win one match.", "icon": "https://cdn.example.com/win.jpg", "icongray": "https://cdn.example.com/win_gray.jpg" },
				{ "name": "ACH_SECRET", "defaultvalue": 0, "displayName": "Secret", "hidden": 1, "icon": "https://cdn.example.com/secret.jpg", "icongray": "https://cdn.example.com/secret_gray.jpg" }
			],
			"stats": [
				{ "name": "NumWins", "defaultvalue": 0, "displayName": "Matches won" },
				{ "name": "FeetTraveled", "defaultvalue": 0, "displayName": "" }
			]
		}
	}
}
```

The answer does not say the App ID, the type of a stat or the description of a hidden achievement. Stats without a type are offered on every stat node. Import a stats table too to add the types. The file must not contain your Web API key, and the answer has none.

### Inventory item definitions (Valve, JSON)

The file that you upload to Steamworks for the Inventory Service. See Valve's page [Item definitions](https://partner.steamgames.com/doc/features/inventory/schema).

```json
{
	"appid": 990001,
	"items": [
		{
			"itemdefid": 100,
			"type": "item",
			"name": "Red Hat",
			"name_swedish": "Röd hatt",
			"description": "A hat that is red.",
			"icon_url": "https://cdn.example.com/hat.png",
			"icon_url_large": "https://cdn.example.com/hat_large.png",
			"tradable": true,
			"marketable": false,
			"price": "1;USD100,EUR90",
			"tags": "color:red;slot:head",
			"own_field": "kept"
		},
		{ "itemdefid": 200, "type": "bundle", "name": "Hat Pack", "bundle": "100x2;300" }
	]
}
```

A list without `appid` works too. Your own properties are kept. A bundle or a recipe that names an item that is missing is shown under **Things to look at**. In this example that is item 300.

### Data table exported as JSON (SteamCore PRO)

SteamCore PRO saves its import in the data tables `DT_SteamAchievements` and `DT_SteamStats`. In the PRO project, right-click the table and choose **Export as JSON**.

```json
[
	{ "Name": "ACH_WIN_ONE", "DisplayName": "Winner", "Description": "Win one match.", "bHidden": false, "IconURL": "https://cdn.example.com/win.jpg", "IconGrayURL": "https://cdn.example.com/win_gray.jpg" }
]
```

A table with the column `DefaultValue` is read as stats.

### Stats table (SteamCore 3, CSV)

```csv
api_name,type,display_name,default,min,max,max_change,increment_only,window,permission,aggregated
NumWins,INT,Matches won,0,0,1000000,5,true,,Client,true
FeetTraveled,FLOAT,Feet traveled,0,,,,,,,
AverageSpeed,AVGRATE,Average speed,0,,,,,20,GameServer,
```

| Column | Value |
|---|---|
| `api_name` | Required. The API name in Steamworks, at most 127 bytes |
| `type` | The column is required. `INT`, `FLOAT` or `AVGRATE`. Empty means not known |
| `display_name` | A readable name in English |
| `default`, `min`, `max`, `max_change` | Numbers with a decimal point. Empty means no limit |
| `increment_only`, `aggregated` | `true` or `false` |
| `window` | Only for `AVGRATE` |
| `permission` | `Client`, `GameServer` or `OfficialGameServer` |

You can leave out every column except `api_name` and `type`. The columns can be separated by commas, semicolons or tabs. A value that is not valid stops the import and names the line.

### Leaderboard table (SteamCore 3, CSV)

```csv
name,display_name,sort_method,display_type,trusted_writes,friends_reads
Fastest Lap,Fastest lap,Ascending,Milliseconds,true,false
HighScore,High score,Descending,Numeric,,
```

| Column | Value |
|---|---|
| `name` | Required. The name of the leaderboard in Steamworks, exactly as it is written there |
| `sort_method` | The column is required. `Ascending` or `Descending` |
| `display_type` | `Numeric`, `Seconds` or `Milliseconds` |
| `trusted_writes` | `true` when only trusted servers write scores |
| `friends_reads` | `true` when players only see their friends |

### Catalog (SteamCore 3, JSON)

The catalog of another project, or one that a script has made. Only `format`, `version` and the name of each definition are required. A value that is the default is not written.

```json
{
	"format": "SteamCoreSchema",
	"version": 1,
	"app_id": 990001,
	"achievements": [
		{
			"name": "ACH_WIN_100",
			"display_name": {
				"english": "Champion"
			},
			"description": {
				"english": "Win 100 matches."
			},
			"hidden": true,
			"progress_stat": "NumWins",
			"progress_max": 100
		}
	],
	"stats": [
		{
			"name": "NumWins",
			"type": "INT",
			"max": 1000000,
			"increment_only": true
		}
	],
	"leaderboards": [
		{
			"name": "Fastest Lap",
			"sort": "Ascending",
			"display": "Milliseconds"
		}
	],
	"items": [
		{
			"id": 100,
			"display_name": {
				"english": "Red Hat"
			},
			"tradable": true
		}
	]
}
```

| Kind | Fields |
|---|---|
| All | `display_name` and `description` with one text for each language, `properties`, `source`, `source_file` |
| Achievement | `hidden`, `icon`, `icon_locked`, `permission`, `progress_stat`, `progress_min`, `progress_max`, `set`, `archived` |
| Stat | `type`, `default`, `min`, `max`, `max_change`, `increment_only`, `window`, `permission`, `aggregated` |
| Leaderboard | `sort`, `display`, `trusted_writes`, `friends_reads` |
| Item | `type`, `price`, `price_category`, `tradable`, `marketable`, `game_only`, `hidden`, `store_hidden`, `bundle`, `exchange`, `promo`, `tags`, `icon`, `icon_large` |

### Files that are not supported

| File | Why |
|---|---|
| Steamworks' VDF file with `lang` and `Tokens` for translation | It names the texts, not the achievements. Use the two CSV files |
| `UserGameStatsSchema_….bin` in the Steam folder | A private cache of the Steam client. Its format is not documented |
| XML from the Steam community | Use one of the other formats |

## 5. Choose names

A field for a name from Steamworks opens a list with a search field.

- The list shows the readable name, the API name and the type. **Get Int Stat** only lists INT stats.
- Search in readable names and API names. Press Enter when one name is left.
- To use a name that is not in the catalog, type it and choose **Use Typed Name**. The value is kept.
- **Clear** makes the field empty.
- A pin with a wire has no list. The wire decides.

| Text on the field | Meaning |
|---|---|
| **NumWins - Not in the catalog** | The name is misspelled, removed in Steamworks, or not imported yet |
| **NumWins - Not of the type ...** | The stat exists, but the node is for another type |

An import never changes a Blueprint. A name that disappears from the catalog stays on the node and is marked. If the catalog has no leaderboards at all, no leaderboard name is marked. The same is true for the other kinds.

Without a catalog the fields are ordinary text fields. An inventory item then has a field for its number.

Which fields have a list:

- Nodes for stats, achievements, leaderboards and items under **SteamCore 3** and **SteamCore**, also the ones in [Blueprint Nodes and Helpers](blueprint-nodes-and-helpers.md).
- Pins of the type `SteamCoreItemDef` on every node, also on your own.
- Properties of the SteamCore widgets, and your own properties with the mark in section 8.

Pins for a list of names or items have no picker. Use **Make Array** and choose an item on each of its pins.

## 6. Check your Blueprints

**Check Blueprints** compares the names in your Blueprints with the catalog. It looks at pins without a wire, Class Defaults, components and widgets. It changes nothing.

1. Save your Blueprints and choose **Check Blueprints**.
2. The editor's list of assets shows which Blueprints use SteamCore. Only these are loaded. You can stop at any time.
3. Choose **Open the node** or **Open the Blueprint** next to a problem.

The check cannot see:

- names that come from a wire, a variable, a data table or C++
- text on your own functions without the mark in section 8
- level Blueprints of levels that are not open. The result says how many there are
- values that you have changed on an actor in a level. Only the Blueprint's own values are checked

The compiler gives no warning for an unknown name. Use this check before a release.

## 7. Local test players

With **Enable Local Matchmaking in PIE**, local test players have example achievements, stats and leaderboards. Turn on **Use Schema Catalog for Local Test Players** in **Project Settings > Plugins > SteamCore 3 > Play In Editor** to use the ones in your catalog instead. It takes effect the next time you press Play.

- Types, limits, default values and progress are used.
- A stat without a type works as INT. Limits that do not fit together, and **Increment Only** on an AVGRATE stat, are left out. Schema Manager says how many.
- [Leaderboards](../steam-features/leaderboards.md) keep their sort method, display type, **Trusted Writes** and **Friends Reads**, and start without scores. One without a sort method has the highest score first. Schema Manager says how many.
- The catalog replaces all example names. If it has no leaderboards, local test players have none.
- Inventory items are not simulated. They have their own example file, see [Steam Inventory](../steam-features/inventory.md).
- It is never used with real Steam, and never in a packaged game.

The setting is off at first.

## 8. Your own nodes and properties

Mark a parameter or a property in C++. The field then has the same list. The type can be `FString` or `FName`, and for items `FSteamCoreItemDef`.

```cpp
UFUNCTION(BlueprintCallable, Category = "My Game")
void AddScore(UPARAM(meta = (SteamCoreSchema = "IntStat")) const FString& StatName, int32 Amount);

UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "My Game", meta = (SteamCoreSchema = "Leaderboard"))
FString LeaderboardName;

UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "My Game", meta = (SteamCoreSchema = "Achievement"))
TArray<FString> BonusAchievements;
```

| Mark | Lists |
|---|---|
| `Stat` | Every stat |
| `IntStat` | Stats of type INT |
| `FloatStat` | Stats of type FLOAT and AVGRATE |
| `AverageStat` | Stats of type AVGRATE |
| `Achievement` | Achievements |
| `Leaderboard` | Leaderboards |
| `InventoryItem` | Items. A parameter or property of the type `FSteamCoreItemDef` does not need the mark |

The mark only exists in the editor and needs no extra module in your `Build.cs`. An item parameter that is a reference also needs `AutoCreateRefTerm` with its name, otherwise Unreal wants a wire on it.

The catalog itself cannot be read from game code. Your game should not depend on it.

## 9. Saving, backups and source control

- Schema Manager writes a new file beside the catalog and then swaps them. If something fails, the old catalog is still there.
- A copy of the old catalog is saved before every change, in `Saved/SteamCore3/Schema/Backups`. Choose **Restore Backup...**, choose a time and review the differences. Restoring saves a backup too.
- If the file is write protected, nothing is written and your import stays open. With source control, choose **Check Out the Catalog** and save again. A new catalog can be marked with **Mark for Add**. Nothing is submitted.
- If somebody else changes the file while you review an import, their change is kept. The page is made again from the new file, and you save once more.
- **Change App ID...** changes the App ID of the catalog and keeps the definitions. It does not change the App ID of the project.

## 10. Differences from SteamCore PRO

| | SteamCore PRO | SteamCore 3 |
|---|---|---|
| Source | Downloads the schema with a Web API key | Reads files that you have. No key and no network |
| Kinds | Achievements and stats | Also leaderboards and inventory items |
| Stored in | Data tables under `/Game/SteamCore`, which can be packaged | One text file that is never packaged |
| Import again | Writes the tables again | Shows the differences first, with merge, replace and backups |
| Stat type and limits | Not in the tables | In the catalog when the file has them. Lists follow the type |
| Lists on pins | Names of achievements and stats | Also leaderboards, items, properties and your own marked functions |
| Names that no longer exist | Stay in the list on the pin | Stay on the pin, are marked, and can be found with **Check Blueprints** |

To move over, export PRO's two data tables as JSON and import them. Use the files from Steamworks afterwards to add types, limits and languages.

If your game reads PRO's data tables at runtime, for example to show names, use **Get Achievements** in [Stats and Achievements](../steam-features/stats-and-achievements.md) instead. Steam then gives the texts in the player's language.

## 11. When something does not work

| Message or problem | What to do |
|---|---|
| The file is not saved as UTF-8 | Open it in a text editor and save it as UTF-8. In Excel, choose **CSV UTF-8** |
| SteamCore 3 does not recognize this file | Compare it with the examples in section 4. The first row of a table must have the names of the columns |
| The file has ... twice | Remove one of them, so that it is clear which one counts |
| The file is for the app ..., and the catalog is for the app ... | Choose the file for your app, or change the App ID of the catalog if it is wrong |
| A stat is missing in the list on a node | The node is for another type, or the stat has not been imported |
| The catalog cannot be read | Choose **Restore Backup...**. This also happens after a merge in source control that left conflict marks in the file |
| The name is in the catalog but Steam does not know it | Publish the changes in Steamworks, and check the App ID of the project |
| The project runs with the App ID ... | Information only. It is normal while you test with App ID 480 |

## 12. Limits

- The catalog shows what you have imported. It is not a check of what is published in Steamworks. Import again after you have changed something there.
- One catalog for each project, with one App ID.
- Schema Manager cannot edit single definitions. Change the file that you import, or the catalog in a text editor. Schema Manager reads the catalog again when it changes.
- Icons are stored as addresses or file names. They are not downloaded and not shown.

## 13. Leave it out

Do not import anything. Without a catalog there is no file, no list on names and no check, and nothing runs in your game. To stop using it, delete `Config/SteamCore3/SteamCoreSchema.json`. Your Blueprints keep every name.
