---
sidebar_label: Inventory
sidebar_position: 4
format: md
---

# Steam Inventory

Show the Steam items of a player, and let the player use, split, combine, exchange and buy them. Everything is available in Blueprint and in C++.

| You want | Use | C++ needed |
|---|---|---|
| A finished inventory with search, sorting and details | **SteamCore Inventory** in the UMG Palette | No |
| Our inventory with your own rows | **Item Entry Widget Class** on the inventory | No |
| Your own question before an item is used | **Confirmation Widget Class** on the inventory | No |
| One item, one icon or the details in another place | **SteamCore Inventory Entry**, **SteamCore Item Icon**, **SteamCore Item Details** | No |
| Read the items in a graph | The **SteamCore Inventory Subsystem** | No |
| Wait for Steam's answer in a graph | **Consume SteamCore Item**, **Buy SteamCore Items** and the other nodes in section 4 | No |
| A server that checks what a player owns | **Create SteamCore Item Proof**, **Verify SteamCore Item Proof** | No |
| Every function of ISteamInventory | The nodes under **SteamCore > Inventory** | No |

This version is built and tested with made-up items in Unreal Engine 5.9. On real Steam, only asking for item definitions and prices has been tested, with an app that has no items, so the answers were empty. Real items, item proofs and purchases have not been tested there yet.

## 1. A minimal example

You need real Steam and an item schema that is published in Steamworks, see section 9. Without Steam you can use example items, see section 10.

**With the finished widget**

1. Open your Widget Blueprint and drag **SteamCore Inventory** from the **SteamCore 3** category in the Palette.
2. The Designer shows examples marked **Preview**. They never come from Steam.
3. Play. The widget loads the items of the player and updates itself.

**With your own graph**

Right-click in a graph and choose **Get SteamCoreInventorySubsystem**. The placed node is called **SteamCore Inventory Subsystem**. Connect it to **Target** on the other nodes.

```text
When the player opens the bag
  > Refresh SteamCore Inventory
      On Success > Get Items               Target: SteamCore Inventory Subsystem
                 > For Each Loop
                     > Get Item Definition   Definition: from the item
                     > Print String          Info: Name
      On Failure > Print String             Info: Message
```

![Blueprint graph: A minimal example, When the player opens the bag](images/bp-inv-first.png)

**Refresh SteamCore Inventory** waits for Steam, so it can be placed in an event graph but not in a function. In a function, use **Refresh Inventory** and the event **On Items Changed** instead.

## 2. Words

| Word | Meaning |
|---|---|
| Item definition | A kind of item, for example "Potion". It has a number from 1 that you choose in Steamworks |
| Item | Something that a player owns. It has an **Item ID**, a definition and a quantity |
| Stack | One item with a quantity above 1 |
| Dynamic property | A value on one item, for example an engraving |

In a graph, choose the definition on the pin, or type its number there. With [Schema Manager](../developer-tools/schema-manager.md) the list shows the names of your items. **Make SteamCoreItemDef** gives a definition from a number that you calculate. An **Item ID** always comes from an item that you have read. Do not save it as a number.

## 3. Read items

| Node | Gives |
|---|---|
| **Get Items** | All items of the player |
| **Find Item** | One item by its **Item ID** |
| **Get Owned Quantity** | How many pieces the player has of a definition, in all stacks |
| **Get Item Definition** | Name, description, type, tags, colors, recipes and icon addresses |
| **Get Loaded Definitions** | Every definition that is loaded |
| **Get Item Price**, **Get Item Prices** | The price now and the regular price, in the currency of the player |
| **Get Inventory Status** | The state, a message, and if something is running |
| **Is Item Busy** | If a change with the item waits for Steam |

A price is a whole number in hundredths, for example 499 for $4.99. Use **Price Text**, or **Format Price**, to show it.

**State** in **Get Inventory Status**:

| State | Meaning | What you do |
|---|---|---|
| Not Loaded | Nothing has asked for the items yet | **Refresh Inventory** |
| Loading | The first answer has not come | Wait |
| Ready | The items are there | Nothing |
| Failed | The first answer was an error. **Message** says why | **Refresh Inventory** |
| Unavailable | Steam is not running, nobody is signed in, or this is a dedicated server | Read **Message** |
| Not Supported Locally | This is a local test player | See section 10 |

What you see is always what Steam has confirmed:

- An amount changes when Steam has answered, not when the player presses the button.
- A result that belongs to another Steam account is not used.
- An answer that comes twice changes nothing the second time.
- When another account signs in, the items of the first one are removed at once.
- **Needs Refresh** is on when Steam may have changed something that the game has not seen, for example after a timeout. Refresh then.

A definition can be unknown, for example when you have published a new item and the player has not restarted Steam. **Known** is then off and the name is "Item 999". The item still belongs to the player.

Do not refresh every frame or on a short timer. Steam limits how often a game can ask. Changes that the game makes itself come with the answer and need no refresh.

## 4. Change items

Every change is one node that waits for Steam. None of them runs by itself: the game or the player must ask for it.

| Node | Does | Needs in Steamworks |
|---|---|---|
| **Consume SteamCore Item** | Uses up pieces of an item. Cannot be undone | Nothing |
| **Split SteamCore Item** | Moves pieces to a new stack | Nothing |
| **Stack SteamCore Items** | Moves pieces to another stack of the same definition | Nothing |
| **Exchange SteamCore Items** | Gives materials and gets one new item | **exchange** on the new item |
| **Claim SteamCore Promo Items** | Gives items that the player has earned by a rule. An empty list asks for all of them | **promo** on the item |
| **Check SteamCore Item Drop** | Asks if the player has played long enough for a drop | A **playtimegenerator** |
| **Set SteamCore Item Properties** | Changes dynamic properties, at most 100 items at a time | The property must be open for the game |
| **Buy SteamCore Items** | Starts a purchase, see section 5 | **price** or **price_category** |

```text
When the player drinks a potion
  > Is Item Busy                 Target: Get SteamCoreInventorySubsystem
                                 Item ID: from the item
  > Branch
      true  > do nothing. The first press is not finished
      false > Consume SteamCore Item       Item ID: from the item
                                           Quantity: 1
                  On Success > heal the player
                  On Failure > Print String  Info: Message
```

![Blueprint graph: Change items, When the player drinks a potion](images/bp-inv-consume.png)

- Give the effect in **On Success**, not next to the node. Then a refused or lost call gives nothing for free.
- **Ask Is Item Busy first.** Two equal requests become one, and **On Success** then runs once for each of them. Without the check, a player who presses twice quickly uses one potion and is healed twice.

**Find Exchange Materials** finds the items for a recipe. It returns false when the player does not have enough. If an item fits more than one part of the recipe, the node finds a combination that works. It looks only at tags in the item definition. If your recipe needs a tag that is on the player's own item, choose the item yourself and give it to **Exchange SteamCore Items**.

```text
When the player presses Craft
  > Find Exchange Materials        Output: definition 110
      true > Exchange SteamCore Items   Output: definition 110
                                        Materials: Materials
                                        Material Quantities: Material Quantities
```

![Blueprint graph: Change items, When the player presses Craft](images/bp-inv-craft.png)

A drop that is not ready is not an error. **Check SteamCore Item Drop** then runs **On Success** with an empty **Changed Items**. Call it at natural points, for example after a match. Steam counts the time, not the game.

### The result

**Info** has **Result**, **Message**, **Changed Items** and **Needs Refresh**.

| Result | Meaning | What you do |
|---|---|---|
| Succeeded | Steam has confirmed it | Nothing |
| Refused | The request was wrong. Nothing was sent to Steam | Read **Message**. It says what to change |
| Failed | Steam said no | Read **Message**. Refresh if **Needs Refresh** is on |
| Timed Out | No answer within 60 seconds. Steam can still have done it | Refresh before the player tries again |
| Cancelled | The caller cancelled, or the game ended | See below |
| Unavailable | Steam is not available | Check that Steam is running |

**Can Submit Inventory Request** tells in advance if a request would be refused, and why. Use it to disable a button.

### Repeated clicks and Cancel

- Two equal requests become one. Steam gets one call, and each caller gets its own **On Success**. If **On Success** gives the player something, ask **Is Item Busy** before the call, as in the example above, or turn off the button until the answer comes.
- A request for an item that is already busy with something else is refused.
- Each node has the output **Async Action**. Save it in a variable and call **Cancel** to stop waiting.
- **Cancel** ends only your own node, with **Cancelled**. If a widget waits for the same refresh, it still gets its answer.
- A refresh that nobody waits for is stopped.
- A change or a purchase that was sent goes on, because Steam cannot take it back. Its result still updates the inventory.

## 5. Purchases

**A started purchase is not a delivered item.** The player pays in the Steam overlay, and Steam does not tell the game when the player closes it.

```text
When the player presses Buy
  > Buy SteamCore Items             Definitions: definition 100
                                    Quantities: 1
      On Waiting for Player > show "Finish the purchase in Steam"
      On Delivered          > show Purchase: Delivered Items
      On Failure            > show Purchase: Message
```

![Blueprint graph: Purchases, When the player presses Buy](images/bp-inv-buy.png)

| State | Meaning |
|---|---|
| Starting | Steam has been asked |
| Waiting for Player | The overlay is open. Nothing is bought yet |
| Confirmed | The items are in the inventory of the player |
| Not Confirmed | The overlay was closed and no items came within 30 seconds |
| Failed | Steam did not start the purchase. Nothing was bought |

- **Not Confirmed** does not mean that the player did not pay. Items that come within ten minutes after it still make the purchase **Confirmed** in **On Purchase Changed**. Later ones are shown after the next refresh.
- One purchase can be open at a time, with at most 64 different items.
- The Steam overlay must work. It does not work in the Unreal editor, so test purchases in a packaged build that is started from Steam.
- The inventory must be loaded before the player can buy. Call **Refresh SteamCore Inventory** first, then **Load SteamCore Item Prices**, and show the price before the player presses the button.
- If the player buys the same item twice within a few minutes, a late delivery of the first purchase can be shown as the second. The inventory is still right.

## 6. The finished widgets

### SteamCore Inventory

| Setting under Options | Does |
|---|---|
| Layout | **List** or **Grid** |
| Show Search, Show Sort, Show Refresh | Shows these controls |
| Sort By, Reverse Sort | The order at the start: name, received, amount or type |
| Icon Size, Tile Size | Sizes in the list and in the grid |
| Placeholder Icon | A picture for items without an icon. Without it the first letter of the name is shown |
| Item Entry Widget Class | Your own row, see section 7 |
| Show Details | Shows the details beside the list, or below it in a small window |

| Setting under Options > Details | Default | Does |
|---|---|---|
| Allow Use | Off | Shows **Use**, which consumes the item |
| Allow Split, Allow Combine | On | Shows **Split** and **Combine** for stacks |
| Allow Exchange | On | Shows the recipes that use the item |
| Allow Buying | Off | Shows the price and **Buy** |
| Show Price | Off | Shows the price without a button |
| Show Properties | On | Shows dynamic properties |
| Confirmation Widget Class | None | Your own question, see section 7 |

- **Allow Use** and **Allow Buying** are off because your game must know what they mean. **Use** removes the item. Bind **On Action Finished** and give the effect there.
- Each action that changes something asks a question first. The focus starts on **Cancel**.
- The search finds words in the name, the type and the tags, and the definition number.
- **On Item Selected** runs when the player chooses an item. **On Item Activated** runs on a double click or an accept key. **Select Item** selects from your graph and does not send the event.
- Arrows, Home, End, Tab and the D-pad work everywhere. In the details, they and the right stick also scroll a long description. Escape or B goes back from the details to the list.
- Closing the widget changes nothing. Requests belong to the game, not to the widget.

### The other parts

- **SteamCore Item Details** shows one item. In the same Widget Blueprint it follows the selection of **SteamCore Inventory**. Turn off **Show Details** on the inventory then. You can also call **Set Item** or **Set Definition**.
- **SteamCore Inventory Entry** shows icon, name and amount of one item or one definition.
- **SteamCore Item Icon** shows only the icon.

### Icons

The widgets and **Get Item Icon** look in this order:

1. An icon that you gave with **Set Item Icon**.
2. The function that you gave with **Set Item Icon Function**.
3. A Data Table that you gave with **Set Item Icon Table**. Its row structure is **SteamCoreItemIconRow**, and the row name is the definition number.
4. Your own source, see section 10.
5. The web address in **icon_url** or **icon_url_large** in the item schema.

The nodes belong to **SteamCore Item Icons**, which you get with **Get SteamCoreItemIconSubsystem**. **On Item Icon Changed** tells when an icon has arrived.

Icons from the web are PNG or JPEG over https, at most 4 MB and 4096 x 4096 pixels. The game keeps at most 256 icons and 64 MB. **The web host sees the IP address of the player.** Use your own icons, or limit the hosts, if you do not want that. See section 8.

## 7. Your own widgets

### Your own row

1. Create a Widget Blueprint with **SteamCoreInventoryEntryWidget** as parent class.
2. Build your row, and fill it in the events below.
3. Choose it as **Item Entry Widget Class**.

| Event | When |
|---|---|
| On Entry Changed | The row gets an item, or its data changed. **Busy** in the entry is on while a change waits for Steam |
| On Icon Changed | There is a new icon, or none |
| On Selected Changed | The player selected the row or left it |
| On Released | The list no longer uses the row. Rows are used again |

```text
On Entry Changed
  > Set Text (Name)              Get Name Text
  > Set Text (Amount)            Get Quantity Text
```

![Blueprint graph: Your own row, On Entry Changed](images/bp-inv-row.png)

A **SteamCore Inventory Entry** or **SteamCore Item Icon** inside your row follows the row by itself.

### Your own question

1. Create a Widget Blueprint with **SteamCoreInventoryConfirmationWidget** as parent class.
2. Show **Question** and **Hint** in **On Confirmation Changed**.
3. Call **Confirm** or **Cancel** from your buttons, and **Choose Quantity** if **Can Choose Quantity** is true.
4. Choose it as **Confirmation Widget Class**.

### A widget that is completely yours

The finished widgets use the same public functions as you do.

```text
Event Construct
  > Bind Event to On Items Changed     Target: SteamCore Inventory Subsystem
                                       Event: Update Bag
  > Bind Event to On Status Changed    Event: Update Message
  > Refresh Inventory

Update Bag
  > Get Items
  > For Each Loop                      make one row for each item

Event Destruct
  > Unbind both events
```

![Blueprint graph: A widget that is completely yours, Event Construct, part 1 of 3](images/bp-inv-own-1.png)

![Blueprint graph: A widget that is completely yours, Event Construct, part 2 of 3](images/bp-inv-own-2.png)

![Blueprint graph: A widget that is completely yours, Event Construct, part 3 of 3](images/bp-inv-own-3.png)

| Event | When |
|---|---|
| On Status Changed | The state or the message changed |
| On Items Changed | Items were added, changed or removed |
| On Definitions Changed | Names, texts or recipes changed |
| On Prices Changed | The prices arrived |
| On Action Finished | A request ended, whoever started it |
| On Purchase Changed | The state of the purchase changed |

### C++

Add `SteamCoreAPI` to your `Build.cs`, and `SteamCore3MultiplayerUI` if you use the widgets.

```cpp
#include "Inventory/SteamCoreInventorySubsystem.h"

void AMyCharacter::DrinkPotion(const FSteamCoreItemInstanceID& ItemID)
{
	USteamCoreInventorySubsystem* const Inventory = USteamCoreInventorySubsystem::Get(this);
	if (!Inventory || Inventory->IsItemBusy(ItemID))
	{
		return;
	}

	const TWeakObjectPtr<AMyCharacter> WeakThis(this);
	Inventory->SubmitWithResult(FSteamCoreInventoryRequest::MakeConsume(ItemID, 1), [WeakThis](const FSteamCoreInventoryActionInfo& Info)
	{
		if (AMyCharacter* const Character = WeakThis.Get())
		{
			if (Info.IsSucceeded())
			{
				Character->Heal();
			}
			else
			{
				UE_LOG(LogTemp, Warning, TEXT("%s"), *Info.Message);
			}
		}
	});
}
```

## 8. Settings

**Project Settings > Plugins > SteamCore 3 > Inventory**

| Setting | Default | Does |
|---|---|---|
| Load Item Icons from the Web | On | Loads icons from the addresses in the item schema |
| Item Icon Hosts | Empty | Hosts that icons may come from, for example `cdn.example.com`. Empty allows every public https host |

Restart the editor after a change to the two icon settings.

## 9. Set up Steamworks

Do this on the Steamworks partner site, for your own App ID.

1. Open your app under **Community > Inventory Service** and turn the service on.
2. Upload an item schema. This is a small example with made-up items:

```json
{
	"appid": 480,
	"items": [
		{
			"itemdefid": 100,
			"type": "item",
			"name": "Potion",
			"description": "Restores health.",
			"display_type": "Consumable",
			"icon_url": "https://cdn.example.com/potion.png",
			"icon_url_large": "https://cdn.example.com/potion_large.png",
			"tradable": true,
			"marketable": false,
			"price": "1;USD99"
		},
		{
			"itemdefid": 102,
			"type": "item",
			"name": "Crystal",
			"display_type": "Material",
			"tradable": true
		},
		{
			"itemdefid": 110,
			"type": "item",
			"name": "Amulet",
			"display_type": "Jewelry",
			"exchange": "102x5"
		},
		{
			"itemdefid": 200,
			"type": "bundle",
			"name": "Starter Pack",
			"bundle": "100x3;102x5",
			"price": "1;USD399"
		},
		{
			"itemdefid": 300,
			"type": "playtimegenerator",
			"name": "Playtime Drop",
			"bundle": "102x1",
			"drop_interval": 60
		}
	]
}
```

Replace `480` with your own App ID, and the addresses with your own.

| Field | Meaning |
|---|---|
| exchange | What the player gives, for example `102x5`. Several recipes are separated by `;` |
| promo | The rule for a promo item, for example `owns:` or `ach:` |
| drop_interval | Minutes of play between drops |
| hidden, game_only, store_hidden | Where the item is not shown |

3. **Publish** the changes. Nothing works in the game before that. Then restart Steam if the new items are not found.
4. Purchases need more on Steamworks: an agreement for microtransactions and a price for each item.

Valve's own pages: [Steam Inventory Service](https://partner.steamgames.com/doc/features/inventory), [Item schema](https://partner.steamgames.com/doc/features/inventory/schema), [ISteamInventory](https://partner.steamgames.com/doc/api/ISteamInventory), [IInventoryService](https://partner.steamgames.com/doc/webapi/IInventoryService).

### What needs a trusted server

A player can change the game on the own computer. Steam therefore decides what a game may do with items.

| You want | Who can do it |
|---|---|
| Read, consume, split, stack, exchange by recipe | The game of the player |
| Promo items and drops | The game asks, and the rules in the schema decide |
| Give any item to a player | A trusted server of your own, with **IInventoryService/AddItem** |
| Change properties that are not open for the game | A trusted server, with **IInventoryService/ModifyItems** |
| Create items for a test | **Generate Items**, only for developer accounts of your own app |

The Web API needs a publisher key. **Never put the key in the game or in a project that you ship.** SteamCore 3 has no node for it. A dedicated server that players can run themselves is not a trusted server.

**Generate Items** is under **SteamCore > Inventory > Developer Accounts Only**. It does not work for ordinary players.

### Show a server what a player owns

A server cannot read the inventory of a player. The game sends a proof that Steam has signed.

```text
On the computer of the player
  > Create SteamCore Item Proof      Items: the items that the server must know
      On Success > Run on Server event   Data: Proof > Data

On the server
  > Verify SteamCore Item Proof      Player ID: the Steam ID of the player
                                     Proof Data: Data
                                     Max Age Seconds: 300
      On Success > use Proof: Items
      On Failure > Proof: Message
```

![Blueprint graph: Show a server what a player owns, On the computer of the player, part 1 of 2](images/bp-inv-proof-client.png)

![Blueprint graph: Show a server what a player owns, On the computer of the player, part 2 of 2](images/bp-inv-proof-server.png)

- Give the player nothing unless **Verify SteamCore Item Proof** ends with **On Success**. On failure, **State** in **Proof > Info** says why:
  - **Succeeded**: Steam answered, but the proof is too old or has no items. Ask the player for a new proof.
  - **Failed**: the proof was refused. It can be changed, or belong to another player. Do not trust it. Only when **Result Name** is **ServiceUnavailable** is the problem at Steam, and then you can check again later.
  - **Timed Out**, **IOFailure** and **Cancelled**: the proof was not checked. Check it again.
  - **Not Started**: nothing was sent to Steam. Read the message.
- Take **Player ID** from the connection that the server has checked, never from the message of the player.
- Send only the items that the server needs. A proof for many items is large.
- A proof shows what the player had when it was made. The player can use the item up and send the same proof again until it is too old. Do not use it as a receipt.
- **Max Age Seconds** 0 accepts a proof of any age. Steam itself reports a result as expired after about an hour.

## 10. In the editor

With **Enable Local Matchmaking in PIE** on, the players are not Steam accounts. Steam Inventory works only with real Steam, so these players have no items, and the widget says so. Nothing is sent to Steam. To test with Steam, turn off **Enable Local Matchmaking in PIE**, start Steam and press Play again.

### Example items

Call **Use Example Inventory**. It works with local matchmaking. Each player then gets five made-up items. You can use, split, combine, exchange and buy them. They are marked **Example items** in the widget, are never mixed with items from Steam, and are gone when you stop. They do not exist in a Shipping build.

### Your own source

You can show your own items, for example from a Data Table:

1. Create a Blueprint with **SteamCoreInventorySource** as parent class.
2. Override **Read Items** and **Read Definitions**. Return true when it worked.
3. Override **Apply** if items can be changed. Return the changed items with their new amounts. An item with quantity 0 is gone.
4. Override **Get Label** with a text that is shown in the widget, for example "Test items".
5. Call **Set Inventory Source** when the game starts.

While a source is set, nothing is read from Steam. Call **Set Inventory Source** without a source to go back to Steam. Your own source also works in a Shipping build, so do not set it there by mistake.

**Play In Editor does not show that your items work on Steam.** Test them as in section 11.

## 11. Test with real Steam

Use an account that is made for tests, because the items are real. The account must own the app.

**These steps only read**

1. Publish the schema, start Steam and start a packaged Development build.
2. Open the inventory. The state is **Ready** and the items have names, texts and icons.
3. Call **Load SteamCore Item Prices**. The currency is the one of the account.
4. Disconnect the network and refresh. The old items stay, and the widget says that they can be out of date.
5. Create an item proof and verify it, first with the right Steam ID and then with another one. The second must fail.

**These steps change the real inventory**

6. Give the test account items, for example with **Generate Items** on a developer account.
7. Split a stack, combine it again, and consume one piece. Check the amounts after a restart.
8. Exchange items by a recipe.
9. Start a purchase and close the overlay. The state becomes **Not Confirmed**, and no item is shown.
10. Finish a purchase only if you want to pay for it. The state becomes **Confirmed** when the item is there.

## 12. When something does not work

Search the Output Log for `SteamCore Inventory` and `ISteamInventory`. The console command `SteamCore.Inventory` shows the state, the counts and the last problem.

| Message contains | Usual reason |
|---|---|
| Steam has no item definitions for this game | No schema is published for this App ID, or the App ID is wrong |
| Steam did not accept the request | The player is not signed in, or the game has no item definitions |
| A dedicated server has no player inventory | Make the call in the game of the player, and use an item proof |
| The inventory is not loaded. Refresh the inventory first | A purchase or a change was made before the items were loaded. Call **Refresh SteamCore Inventory** when the game starts |
| No Steam account is signed in | Steam is offline or not running |
| Steam Inventory only works with real Steam | This is a local test player, see section 10 |
| result InvalidParam | A wrong item, a wrong amount, or the schema does not allow it |
| result LimitExceeded | The game asks too often. Wait before the next try |
| result AccessDenied | The account does not have the right, for example for **Generate Items** |
| Another action with the same item is not finished | Wait for the first one. **Is Item Busy** tells when |
| Another purchase is not finished | Finish or close it in the overlay |
| The Steam overlay is not active in this game | Turn on the overlay in Steam and start the game from Steam |
| The item proof is too old | Make a new one |
| cannot be used as Item Entry Widget Class | The class has the wrong parent, is abstract, or contains the inventory itself |

## 13. The direct Steam nodes

The nodes under **SteamCore > Inventory** are the functions of ISteamInventory, one to one. Use them when you need something that the subsystem does not have.

- A function that asks for a result gives a **result handle**. Read it when it is ready, and call **Destroy Result** once. The nodes that end with **And Wait** do all of this for you.
- SteamCore closes a handle that you forgot when the game instance ends.
- Steam can also send a result by itself. If your game binds **On Steam Inventory Result Ready**, your game owns those handles and must destroy them. If it does not, SteamCore closes them.
- **Trade Items** is not supported by Steam any more, and **Send Item Drop Heartbeat** does nothing. They are there only because they are in the SDK.

Use either the **SteamCore Inventory Subsystem** or the direct nodes for the same change. After a direct change, call **Refresh Inventory**.

## 14. Leave it out

Nothing is asked for until a widget or a node asks. If your game has no items, do not place the widgets and do not call the nodes. No setting is needed. To be sure that no icon is ever loaded from the web, turn off **Load Item Icons from the Web**.
