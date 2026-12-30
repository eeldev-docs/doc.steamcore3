---
sidebar_label: More Steam services
sidebar_position: 8
format: md
---

# Steam Services

Web requests, web pages in your game, party beacons, Remote Play, Steam's game recording, the player's music, Steam videos and parental locks. Everything works in Blueprint and in C++.

| You want | Use | Section |
|---|---|---|
| Ask a web server for something and read the answer | **Send SteamCore HTTP Request** | 2 |
| Show a web page in a menu | **SteamCore Web Browser** in the UMG Palette | 3 |
| Show a web page on a screen in the game world | **Create SteamCore Browser** and **On Texture Changed** | 3 |
| Tell a Steam chat group that your party has room | **Create Beacon** and **Join Party** | 4 |
| Fit the game to a phone, a tablet or a TV, and invite friends to Remote Play Together | The nodes in **SteamCore > Remote Play** | 5 |
| Mark good moments in Steam's game recording | The nodes in **SteamCore > Timeline** | 6 |
| Pause the player's Steam music during a cutscene | The nodes in **SteamCore > Music** | 7 |
| Play a video that is sold on Steam | **Request Video URL** | 8 |
| Respect what a parent has locked | The nodes in **SteamCore > Parental Settings** | 9 |

This version is built and tested in Unreal Engine 5.9 with a stand-in for Steam. Parts of it, such as web requests and the web browser, have been tested on real Steam, but not every function. See section 12.

You need the **SteamCore 3** plugin and your **Steam App ID**. [SteamCore 3 Project Setup](../getting-started/project-setup.md) shows how to set them up.

## 1. Good to know first

### Where you can test

Local matchmaking in the editor has matches between the windows. It has no web, phones or game recording.

| Where | What works |
|---|---|
| Play In Editor with **Enable Local Matchmaking in PIE** on | Nothing in this guide. The nodes fail and say why. They never use real Steam behind your back |
| Play In Editor with it off, and Steam running | Web requests and web pages, with one player and your own Steam account. What opens in the Steam overlay can be missing, because Steam did not start the editor as your game |
| The packaged game, started from Steam | Everything. Always test here before release |

You find the setting under **Project Settings > Plugins > SteamCore 3**. Turn it on again when you test matches.

### Nodes that wait for an answer

A node with **On Success** and **On Failure** waits for Steam. One of them runs, and it runs once. **Info > Message** or **Response > Message** says what went wrong. These nodes can be placed in an event graph but not in a function.

- Steam gets 60 seconds to answer. Change it with **Async Timeout Seconds** in the same project settings. Web requests have their own time limits, see section 2.
- When the game instance ends, everything that waits is stopped. Neither pin runs after that.

### Events

Each part of Steam has its own object with events. Right-click in a graph and choose for example **Get SteamCorePartiesEvents**. Drag from the node and choose **Assign** and the event.

### In C++

Add `SteamCoreAPI` to your `Build.cs`. The examples in this guide are functions in an Actor Component of your own, here called `UServiceExample`. Any object in a running game works in the same way, because `this` tells SteamCore which game it belongs to.

An answer arrives on the game thread, exactly once, and never before the function that asked has returned. The object that asked can be gone by then. Keep a weak pointer to it, as the examples do.

### Turn a part off

Nothing in this guide starts by itself, and there are no settings to turn off. A part that your game does not use does nothing.

### What is written to the log

The log says which call failed and why. It never contains addresses, headers, cookies, content from web pages or what your game sends and receives.

## 2. Web requests

### The first request

```text
When the menu opens
  > Make SteamCore HTTP Request Settings
      URL                 https://api.example.com/news
      Timeout Seconds     20
  > Send SteamCore HTTP Request
      On Success  > Get SteamCore HTTP Response Text   > show the text
      On Failure  > Print String                       In String: Response.Message
```

![Blueprint graph: The first request, When the menu opens](images/bp-http-news.png)

Everything about the answer is in **Response**:

| Field | What it is |
|---|---|
| Outcome | What happened, see the next table |
| Status Code | The number from the server, for example 200 or 404. It is 0 when no server answered |
| Body, Body Size | What the server sent, as bytes. **Get SteamCore HTTP Response Text** makes text of it |
| Headers | The response headers that you asked for in **Response Headers** |
| Message, Elapsed Seconds | What went wrong, and how long it took |

| Outcome | What happened | What to do |
|---|---|---|
| Succeeded | The server answered with a status from 200 to 299 | |
| HTTP Error | The server answered with another status, for example 404 | Check the address and what you sent. **Body** often has the reason |
| Network Failure | No server answered | Check the connection and that Steam is not in offline mode. Try again |
| Timed Out | It took too long | Try again, or raise the time limits |
| Body Too Large | The answer is larger than **Max Body Bytes** | Raise the limit, or ask the server for less |
| Cancelled | Your game stopped the request | |
| Not Started | A setting is wrong, or Steam is not ready | Read **Message** |

### Send something

```text
Make SteamCore HTTP Request Settings
    Method          POST
    URL             https://api.example.com/score
    Content Type    application/json
    Body Text       {"score": 42}
```

![Blueprint graph: Send something, Make SteamCore HTTP Request Settings](images/bp-http-post.png)

| Setting | What it does |
|---|---|
| Method | GET to read, POST to send. HEAD, PUT, DELETE, OPTIONS and PATCH also work |
| URL | The whole address, with `https://` or `http://` |
| Headers | Headers to send, name and value |
| Parameters | Names and values. With GET they become part of the address. With POST they are sent like a form |
| Body Text or Body Bytes | What you send. Fill in one of them. A GET or HEAD request has no body, and a request with **Parameters** has none either |
| Content Type | What kind of body it is. Empty means `text/plain; charset=utf-8` for text and `application/octet-stream` for bytes |
| Response Headers | The names of the headers that you want to read in the answer |
| Cookie Container | See below |
| User Agent Info | Text that is added after Steam's own user agent, so that your server recognizes the game |
| Timeout Seconds | The longest time for the whole request, up to one day. 0 means no such limit |
| Inactivity Timeout Seconds | The longest silence. 0 means Steam's own limit, 60 seconds |
| Max Body Bytes | The largest answer to accept, from the start 16 MB |

### Stop a request

The node has the output **Request**. Save it in a variable and call **Cancel** on it. **On Failure** then runs with the outcome **Cancelled**. **Cancel All Requests** on **SteamCore HTTP** stops all of them. Right-click and choose **Get SteamCoreHTTPSubsystem** to get it.

A request goes on when the level changes. Send it from the Game Instance if you need the answer after that.

```text
Event Construct
  > Send SteamCore HTTP Request     Settings: Make SteamCore HTTP Request Settings
      then        > Set Request     Request
      On Success  > Get SteamCore HTTP Response Text  > show the text
      On Failure  > Print String    Response: Message

On Clicked (CancelButton)
  > Is Valid (Request)
      Is Valid > Cancel             Target: Request
```

![Blueprint graph: Event Construct](images/bp-more-httpcancel.png)

### Cookies

```text
Event BeginPlay                         in the Level Blueprint of your first map
  > Set Up Cookies                      Target: Get Game Instance, cast to your own class
Set Up Cookies                          a custom event in your Game Instance
  > Do Once
  > Create Cookie Container             Allow Responses to Modify: on
  > save the result in My Cookies, a variable in your Game Instance
Every request that uses them
  Make SteamCore HTTP Request Settings  Cookie Container: My Cookies
When you no longer need them
  > Release Cookie Container            Cookie Container: My Cookies
```

![Blueprint graph: Cookies, Event BeginPlay in the Level Blueprint of your, part 1 of 2](images/bp-http-cookie-level.png)

![Blueprint graph: Cookies, Event BeginPlay in the Level Blueprint of your, part 2 of 2](images/bp-http-cookie-gi.png)

**Do Once** keeps the same container when the player comes back to the first map. Without it you get a new, empty one each time. The cookies are only in memory. They are gone when you release the container or the game ends. With **Allow Responses to Modify** off, only the cookies that you add with **Set Cookie** are sent.

Let your web server set the cookies when you can. It needs no extra nodes: the container saves them and sends them back with the next request.

Use **Set Cookie** when the game has to add a cookie itself:

| Input | What to write |
|---|---|
| Host | The host exactly as in the address, without `https://`. Include the port when the address has one, for example `192.0.2.10:8080` |
| URL | The path that the cookie applies to. `/` means the whole site. Do not write the whole address here |
| Cookie | `name=value`. You can add `; Path=/` and `; Expires=Tue, 01 Jan 2030 00:00:00 GMT` |

**Set Cookie** can answer true even when the host or path does not match your request. The cookie is then never sent, so check on your web server that it arrives. A cookie with `; Secure` is not sent to an `http://` address.

### Large downloads in parts

A streamed answer is not kept in memory. You get it in parts and save each one:

```text
Start the download
  > Create HTTPRequest                       HTTPRequest Method: GET, Absolute URL: the address
  > save the result in Download
  > Send HTTPRequest and Stream Response     Request: Download
      On Success  > Release HTTPRequest      every part has arrived
      On Failure  > Release HTTPRequest      Info.Message says why
On HTTPRequest Data Received (Data)          Target: Get SteamCoreHTTPEvents
  > when Data.Request is Download
  > Get HTTPStreaming Response Body Data
      Offset              Data.Offset
      Bytes Received      Data.Bytes Received
  > save Body Data
```

![Blueprint graph: Large downloads in parts, Start the download, part 1 of 2](images/bp-http-download-1.png)

![Blueprint graph: Large downloads in parts, Start the download, part 2 of 2](images/bp-http-download-2.png)

Read each part inside the event. Steam removes it afterwards. To stop the download, call **Release HTTPRequest** while it is on its way. **On Failure** then runs.

### In C++

```cpp
#include "HTTP/SteamCoreHTTPSubsystem.h"

void UServiceExample::LoadNews()
{
	USteamCoreHTTPSubsystem* const HTTP = USteamCoreHTTPSubsystem::Get(this);
	if (HTTP == nullptr)
	{
		return;
	}
	FSteamCoreHTTPRequestSettings Settings;
	Settings.URL = TEXT("https://api.example.com/news");
	Settings.TimeoutSeconds = 20.0f;
	const TWeakObjectPtr<UServiceExample> WeakThis(this);
	NewsRequest = HTTP->SendRequest(Settings, [WeakThis](const FSteamCoreHTTPResponse& Response)
	{
		if (UServiceExample* const Self = WeakThis.Get())
		{
			Self->ShowNews(Response.HasSucceeded() ? USteamCoreHTTPSubsystem::GetResponseText(Response) : Response.Message);
		}
	});
}

void UServiceExample::StopLoadingNews()
{
	if (USteamCoreHTTPSubsystem* const HTTP = USteamCoreHTTPSubsystem::Get(this))
	{
		HTTP->CancelRequest(NewsRequest);
	}
}
```

`NewsRequest` is an `int64`.

### Keep in mind

- Never put a secret key for a server in your game. Everyone who has the game can read it. Let your own server keep the key.
- Use `https://`. Steam checks the certificate of the server.
- There is nothing to set up in Steamworks.

## 3. Web pages

### A page in a menu

1. Open your Widget Blueprint and add **SteamCore Web Browser** from the Palette, under **SteamCore 3**. Give it the size that you want.
2. Write the address in **Settings > URL**, for example `https://example.com/news`.
3. Show the widget as usual, with a mouse cursor and with input for the UI.

The widget starts the browser, shows the page, and passes on the mouse, the keyboard and the gamepad. It closes the page when it goes away.

To change the page and to know when it is ready:

```text
Event Construct
  > Load URL                              Target: your SteamCore Web Browser
      URL     https://example.com/news
On Browser Opened (Browser)               an event on the widget
  > save Browser in Page
  > Assign On Load Finished               Target: Browser
```

![Blueprint graph: A page in a menu, Event Construct](images/bp-web-menu.png)

| Setting on the widget | What it does |
|---|---|
| URL | The first page. It can be empty |
| Width, Height | The size of the page in pixels when **Fit to Widget** is off |
| DPIScale | How large everything on the page is. 1 is normal |
| User Agent | Text that is added to the browser's user agent, so that your website recognizes the game |
| User CSS | CSS for every page, for example to hide the scroll bars |
| Open New Tabs Here | A link that wants a new tab opens in the same browser |
| Create Browser | Turn it off to give the widget a browser of your own with **Set Browser** |
| Fit to Widget | The page always has the size of the widget |
| Accept Input | Turn it off for a page that is only for looking at |
| Show Dialogs | The widget shows messages and yes-or-no questions from the page. A long message can be scrolled with keyboard and gamepad. At most 2,000 characters are shown |
| Wheel Step | How many pixels one step of the mouse wheel scrolls |

With a gamepad, the shoulder buttons move between the links on the page, the accept button follows a link, and the right stick scrolls. The D-pad and the left stick move the focus to the next widget in your menu. **Escape** and the back button go to your game, so that the player can always leave.

A browser that the widget made is closed with the widget. To keep a page while the widget is gone, create the browser yourself with **Create SteamCore Browser** and give it to the widget with **Set Browser**.

### A page on a screen in the world

You need a material with a texture parameter, here called `Page`, and a Dynamic Material Instance on your screen.

```text
Event BeginPlay
  > Make SteamCore Browser Settings       URL, Width 1024, Height 576
  > Create SteamCore Browser
      On Ready    > save Browser in Page
                  > Assign On Texture Changed      Target: Browser
      On Failure  > Print String                   In String: Message
On Texture Changed (Browser, Texture)
  > Set Texture Parameter Value           Parameter Name: Page, Value: Texture
Event EndPlay
  > Close                                 Target: Page
```

![Blueprint graph: A page on a screen in the world, Event BeginPlay](images/bp-web-screen.png)

If the browser cannot be created, drag from **Async Action** on the node and choose **Get Info**. **State** says why. **Timed Out** and **IOFailure** can be tried again. **Not Started** means that a setting is wrong or that Steam is not ready.

**On Texture Changed** comes with the first picture and when the size changes. In between, the same texture is updated.

Nothing is passed on by itself here. Use **Send Mouse Move**, **Send Mouse Button**, **Send Mouse Wheel**, **Type Text** and **Send Key**. Positions are pixels on the page, from its upper left corner.

### When the page asks for something

A web page waits until it gets an answer. SteamCore always answers, also when your game does not:

| The page wants to | Event | Your answer | Without an answer from you |
|---|---|---|---|
| Open an address | On Navigation Requested | **Answer Navigation** | Web addresses are opened. Everything else is stopped |
| Show a message | On Alert | **Answer Dialog** | The message is closed |
| Ask yes or no | On Confirm | **Answer Dialog** | No |
| Get files from the player | On File Dialog | **Answer File Dialog** | Cancelled |

Answer inside the event. If the player has to choose first, call **Answer Later** in the event, and answer when the player has chosen. The page stands still until then.

**Answer File Dialog** takes full paths to files that exist. An empty list means cancel.

To keep the player on your own website:

```text
On Navigation Requested (Browser, URL, Is Redirect, Allowed by Default)
  > Answer Navigation                     Target: Browser
      Allow    URL starts with https://example.com/
```

![Blueprint graph: When the page asks for something, On Navigation Requested (Browser, URL, Is Redirect, Allowed by Default](images/bp-web-navigation.png)

### What else a browser can do

| You want | Node or event on the browser |
|---|---|
| Your own buttons | **Go Back**, **Go Forward**, **Reload**, **Stop Loading**, and **On History Changed** to show which ones work |
| The address and the title | **Get URL**, **Get Page Title**, **On URLChanged**, **On Title Changed** |
| Search on the page | **Find Text**, **Stop Finding**, **On Find Results** |
| Larger text | **Set Page Zoom**, up to 2. 1 is normal |
| Run a script on the page | **Run Java Script**. There is no return value |
| Save power while the page is hidden | **Set Background Mode** |
| Send a header with every request | **Add Request Header**, before **Load URL** |
| Set a cookie | **Set Cookie** on **SteamCore Browser Service**. Hostname is without `https://`. In our tests the cookie did not reach the web server, so let the web server set it when you can, see section 12 |
| Know if Steam restarted the browser | **On Restarted**. The page is loaded again by itself, at most three times in a row |

### In C++

```cpp
#include "Engine/Texture2D.h"
#include "HTMLSurface/SteamCoreBrowser.h"
#include "HTMLSurface/SteamCoreBrowserSubsystem.h"
#include "Materials/MaterialInstanceDynamic.h"

void UServiceExample::OpenPage()
{
	USteamCoreBrowserSubsystem* const Browsers = USteamCoreBrowserSubsystem::Get(this);
	if (Browsers == nullptr)
	{
		return;
	}
	FSteamCoreBrowserSettings Settings;
	Settings.URL = TEXT("https://example.com/news");
	Settings.Width = 1024;
	Settings.Height = 576;
	Page = Browsers->CreateBrowser(Settings);
	Page->OnTextureChangedNative.AddUObject(this, &UServiceExample::HandleTexture);
	Page->OnStateChangedNative.AddUObject(this, &UServiceExample::HandleState);
}

void UServiceExample::HandleTexture(USteamCoreBrowser& Browser)
{
	ScreenMaterial->SetTextureParameterValue(TEXT("Page"), Browser.GetTexture());
}

void UServiceExample::HandleState(USteamCoreBrowser& Browser)
{
	if (Browser.GetState() == ESteamCoreBrowserState::Failed)
	{
		UE_LOG(LogTemp, Warning, TEXT("%s"), *Browser.GetStatus());
	}
}

void UServiceExample::ClosePage()
{
	if (Page != nullptr)
	{
		Page->Close();
		Page = nullptr;
	}
}
```

`Page` and `ScreenMaterial` are properties with `UPROPERTY(Transient)`. The widget is `USteamCoreWebBrowser` in the module `SteamCore3MultiplayerUI`.

### Limits

- Each side of a page is 1 to 16384 pixels.
- A browser takes memory and processor time. Close the ones that you do not need.
- A browser that you create stays open until you close it or the game instance ends. A new level does not close it.
- A closed browser cannot be opened again. Create a new one. The closed one remembers its address and nothing else from the page, not even the picture.
- SteamCore has no window for choosing files. Show your own and use **Answer File Dialog**.
- Text can be typed and pasted, but the window that Windows shows for Chinese, Japanese and Korean text does not work on the page.
- Show only websites that you trust. A page can show anything, and players see it as part of your game.
- There is nothing to set up in Steamworks.

## 4. Party beacons

A beacon shows in a Steam chat group that your party has room. When a player follows it, Steam keeps a place for that player and starts the game with your connect text.

**A beacon is not the party in the SteamCore menu.** [Parties](../multiplayer/parties.md) describes that one: a group that invites players, chooses Ready and goes from game to game together. Its nodes are in **SteamCore 3 > Party**. **Join Party** in this section follows a beacon. **Join Party Game** joins the game that the party is in. A beacon does not let a player into such a party, because the player needs an invitation for that.

### Show your party

```text
When the player opens the party
  > Get Available Beacon Locations
      an empty list: this player has no place to put a beacon
  > Create Beacon
      Open Slots         how many more players you want
      Beacon Location    one of Locations
      Connect String     +connect_lobby and the ID of your lobby
      Metadata           your own text, for example Team Battle
      On Success  > save Data.Beacon ID in My Beacon
      On Failure  > Print String                       In String: Info.Message
On Reservation Notification Callback (Data)            Target: Get SteamCorePartiesEvents
  > show that Data.Steam IDJoiner is on the way
When that player is in your party
  > On Reservation Completed        a node: Beacon: My Beacon, Steam IDUser: the player
When the party is full, or you stop looking
  > Destroy Beacon                  Beacon: My Beacon
```

![Blueprint graph: Show your party, When the player opens the party, part 1 of 3](images/bp-beacon-host-1.png)

![Blueprint graph: Show your party, When the player opens the party, part 2 of 3](images/bp-beacon-host-2.png)

![Blueprint graph: Show your party, When the player opens the party, part 3 of 3](images/bp-beacon-host-3.png)

**Get Beacon Location Data** with **Name** gives the name of a chat group for your menu.

### Join another party

```text
When the player opens the list
  > Get Num Active Beacons
  > For Loop                        from 0 to the number minus 1
  > Get Beacon by Index
  > Get Beacon Details              gives Steam IDBeacon Owner, Location and Metadata
When the player chooses one
  > Join Party                      Beacon ID: the beacon
      On Success  > Data.Connect String tells your game where to go
      On Failure  > Print String    In String: Info.Message
```

![Blueprint graph: Join another party, When the player opens the list](images/bp-beacon-join.png)

**On Active Beacons Updated** tells you that the list has changed.

### Rules

- A game can have one beacon at a time. Destroy the old one before you create the next.
- **Connect String** has at most 255 bytes and **Metadata** at most 8191.
- Call **On Reservation Completed** when a player has arrived. Otherwise Steam believes that the player never came, and opens the place again after a while. Call **Cancel Reservation** when you know that the player is not coming.
- When players join in another way, call **Change Num Open Slots** with the number of new players that you still want.
- The beacon is destroyed by itself when the game instance ends. A player who is already on the way can still arrive.

### The connect text

You decide what **Connect String** says. SteamCore's own multiplayer understands `+connect_lobby` followed by a space and the ID of a lobby when the game starts. With your own text, read it with **Get Launch Command Line**.

Steam's documentation does not say how the text reaches a game that is already running. Listen to **On Game Rich Presence Join Requested** too, and test both ways with two accounts.

### In C++

```cpp
#include "Parties/SteamCorePartyBeacons.h"

void UServiceExample::ShowParty(const FString& ConnectText)
{
	TArray<FSteamCorePartyBeaconLocation> Locations;
	if (!USteamCorePartyBeacons::GetAvailableBeaconLocations(this, Locations) || Locations.Num() == 0)
	{
		return;
	}
	const TWeakObjectPtr<UServiceExample> WeakThis(this);
	FSteamCorePartyBeaconsAsync::CreateBeacon(this, 3, Locations[0], ConnectText, TEXT("Team Battle"), [WeakThis](const FSteamCoreCallInfo& Info, const FSteamCoreCreateBeaconCallback& Data)
	{
		if (!Info.bSucceeded)
		{
			UE_LOG(LogTemp, Warning, TEXT("%s"), *Info.Message);
			return;
		}
		if (UServiceExample* const Self = WeakThis.Get())
		{
			Self->Beacon = Data.BeaconID;
		}
	});
}

void UServiceExample::HandlePlayerArrived(const FSteamID& Player)
{
	USteamCorePartyBeacons::OnReservationCompleted(this, Beacon, Player);
}
```

`Beacon` is an `FSteamCorePartyBeaconID`. `FSteamCorePartiesAsync::JoinParty` in `API/SteamCorePartiesAsync.h` follows a beacon.

## 5. Remote Play

Players can stream your game to a phone, a tablet, a TV or another computer. With Remote Play Together, friends join a local multiplayer game over the internet, and only the host needs the game.

### Fit the game to the screen

```text
Event BeginPlay                                        in the Level Blueprint of your first map
  > Watch Remote Play                                  Target: Get Game Instance, cast to your own class
Watch Remote Play                                      a custom event in your Game Instance
  > Assign On Steam Remote Play Session Connected      Target: Get SteamCoreRemotePlayEvents
On Steam Remote Play Session Connected (Data)
  > Get Session Client Form Factor                     Session ID: Data.Session ID
      Phone     > larger text and larger buttons
      TV        > show the buttons of a gamepad
  > BGet Session Client Resolution                     gives Resolution X and Resolution Y
```

![Blueprint graph: Fit the game to the screen, Event BeginPlay in the Level Bl, part 1 of 2](images/bp-remote-level.png)

![Blueprint graph: Fit the game to the screen, Event BeginPlay in the Level Bl, part 2 of 2](images/bp-remote-gi.png)

Do not use **Event Init** in the Game Instance. Unreal runs it before the subsystems exist, so **Get SteamCoreRemotePlayEvents** gives nothing there. The custom event is in the Game Instance because a Level Blueprint disappears when the map changes, and its events with it.

A player can already be connected when your game starts. Go through them with **Get Session Count** and **Get Session ID**.

**Get Session Steam ID**, **Get Session Guest ID** and **Get Session Client Name** tell you who it is. **Get Large Session Avatar** gives the picture. It works like the pictures in [Steam Utilities and Screenshots](utilities-and-screenshots.md): use **Read Image**, and when the number is -1, wait for **On Steam Remote Play Session Avatar Loaded**.

### Invite

| Node | What it does |
|---|---|
| Show Remote Play Together UI | Opens Steam's own window, where the player invites friends |
| BSend Remote Play Together Invite | Invites one friend. With an empty Steam ID it creates a link for a guest. The link arrives in **On Steam Remote Play Together Guest Invite** as **Data > Connect URL** |

Both give false when it is not possible, for example when the game is not set up for Remote Play Together.

### One mouse and keyboard for each player

Normally, Steam mixes the mouse and keyboard of every player into one. With direct input, your game gets them separately:

```text
When the game with friends starts
  > BEnable Remote Play Together Direct Input
Event Tick
  > Get Input
  > For Each Loop                 Array: Input
      Session ID        the player
      Type              what the player did: moved the mouse, pressed a key and so on
When it ends
  > Disable Remote Play Together Direct Input
```

![Blueprint graph: One mouse and keyboard for each player, When the game with friends starts](images/bp-remote-input.png)

- **Get Input** gives at most **Max Events** at a time. The rest comes the next time.
- Direct input ends by itself when the game instance ends.
- Each player can have a cursor. Make it once with **Create Mouse Cursor from Colors** and give it to a player with **Set Mouse Cursor**. A cursor has sides of 1 to 1024 pixels. Turn on direct input first.
- Steam's documentation gives two different orders for the colors of a cursor. Check yours on a real screen. If red and blue have changed places, swap them in the picture.

### In C++

```cpp
#include "API/SteamCoreRemotePlay.h"
#include "API/SteamCoreRemotePlayEvents.h"
#include "Engine/GameInstance.h"
#include "Engine/World.h"

void UServiceExample::WatchRemotePlay()
{
	USteamCoreRemotePlayEvents* const Events = GetWorld()->GetGameInstance()->GetSubsystem<USteamCoreRemotePlayEvents>();
	Events->OnSteamRemotePlaySessionConnectedNative.AddUObject(this, &UServiceExample::HandleSession);
}

void UServiceExample::HandleSession(const FSteamCoreRemotePlaySessionConnected& Data)
{
	const bool bPhone = USteamCoreRemotePlay::GetSessionClientFormFactor(this, Data.SessionID) == ESteamCoreDeviceFormFactor::Phone;
	UseLargeText(bPhone);
}
```

### In Steamworks

Choose the Remote Play features under **Basic Info** for your store page. A phone or a tablet needs a touch configuration, and a TV needs full support for gamepads. Remote Play Together is on from the start for games with local multiplayer or split screen.

## 6. Timeline and game recording

Steam can record the game while the player plays. Your game tells Steam what happens, and the player finds the good moments again.

### Mark a match and its moments

```text
When the match starts
  > Set Timeline Game Mode               Mode: Playing
  > Start Game Phase
  > Set Game Phase ID                    Phase ID: the ID of the match
When the player wins a round
  > Add Instantaneous Timeline Event
      Title                  Round won
      Description            Captured the harbour
      Icon                   steam_trophy
      Icon Priority          500
      Start Offset Seconds   0
      Possible Clip          Featured
When the match ends
  > Add Game Phase Tag                   Tag Name: Victory, Tag Icon: steam_star
                                         Tag Group: Result, Priority: 500
  > End Game Phase
  > Set Timeline Game Mode               Mode: Menus
```

![Blueprint graph: Mark a match and its moments, When the match starts](images/bp-timeline-match.png)

A game phase is one part of the game, for example a match or a chapter. There is one at a time.

### Something that takes time

```text
When the boss fight starts
  > Start Range Timeline Event           save the result in Boss Fight
When it ends
  > End Range Timeline Event             Event: Boss Fight, End Offset Seconds: 0
```

![Blueprint graph: Something that takes time, When the boss fight starts](images/bp-timeline-range.png)

- Change the texts on the way with **Update Range Timeline Event**. Connect **Keep Current Timeline Priority** to **Priority** when only the texts change.
- If you already know how long it was, use **Add Range Timeline Event** with **Duration** afterwards.
- End every event before the game closes. Steam throws the unfinished ones away.

### Show the recording

```text
When the player selects a moment
  > Does Event Recording Exist           Event: the moment
      On Success  > when Data.Recording Exists is true
                  > Open Overlay to Timeline Event
```

![Blueprint graph: Show the recording, When the player selects a moment](images/bp-timeline-show.png)

**Does Game Phase Recording Exist** and **Open Overlay to Game Phase** do the same for a match. They use the ID from **Set Game Phase ID**, so they also work the next time the game runs. An event only works until the game closes.

### Rules

| | Limit |
|---|---|
| Icon Priority, Priority | 0 to 1000. A higher number is shown first when it is crowded. **Update Range Timeline Event** also takes the number from **Keep Current Timeline Priority**, which is 1000000 |
| Start Offset Seconds, End Offset Seconds, Time Delta | Seconds from now. A negative number means that it has already happened. SteamCore accepts up to one day |
| Duration | 0 to 600 seconds |
| Phase ID | 63 bytes |
| Icon, Tag Icon | One of Steam's, for example `steam_marker`, `steam_achievement`, `steam_trophy`, `steam_bolt`, `steam_death`, `steam_star` or `steam_1`. Or the name of an icon that you have uploaded in Steamworks |
| Texts | In the language from **Get Steam UILanguage**. The player reads them in Steam, not in your game |

A value outside a limit is refused before anything is sent to Steam, and the log says why.

### In C++

```cpp
#include "API/SteamCoreTimeline.h"

void UServiceExample::HandleMatchStarted(const FString& MatchId)
{
	USteamCoreTimeline::SetTimelineGameMode(this, ESteamCoreTimelineGameMode::Playing);
	USteamCoreTimeline::StartGamePhase(this);
	USteamCoreTimeline::SetGamePhaseID(this, MatchId);
}

void UServiceExample::HandleRoundWon(const FString& Title, const FString& Description)
{
	LastMoment = USteamCoreTimeline::AddInstantaneousTimelineEvent(this, Title, Description, TEXT("steam_trophy"), 500, 0.0f, ESteamCoreTimelineEventClipPriority::Featured);
}
```

`LastMoment` is an `FSteamCoreTimelineEventHandle`. `FSteamCoreTimelineAsync` in `API/SteamCoreTimelineAsync.h` asks about recordings.

The player turns recording on in Steam. Your game does not need to know. If the player's Steam client is too old for the timeline, these nodes do nothing and the rest of Steam works as usual.

## 7. Steam music

The player can listen to their own music in Steam while playing. Pause it when your game needs silence, and start it again afterwards:

```text
When the cutscene starts
  > BIs Playing                          save the result in Was Playing
  > Branch                               Condition: Was Playing
      True  > Pause
When it ends
  > Branch                               Condition: Was Playing
      True  > Play
```

![Blueprint graph: Steam music, When the cutscene starts](images/bp-music-cutscene.png)

**Play Next**, **Play Previous** and **Set Volume** also work. The volume is 0 to 1. **On Playback Status Has Changed** and **On Volume Has Changed** on **Get SteamCoreMusicEvents** tell you when the player changes something in Steam. **BIs Enabled** is false when there is no music player to control.

Always give the music back as it was. It belongs to the player.

```cpp
#include "API/SteamCoreMusic.h"

void UServiceExample::HandleCutsceneStarted()
{
	bWasPlaying = USteamCoreMusic::BIsPlaying(this);
	if (bWasPlaying)
	{
		USteamCoreMusic::Pause(this);
	}
}

void UServiceExample::HandleCutsceneEnded()
{
	if (bWasPlaying)
	{
		USteamCoreMusic::Play(this);
	}
}
```

## 8. Steam videos and broadcasts

This is for videos that are sold or given away on Steam with their own App ID.

```text
When the player chooses the video
  > Request Video URL                    Video App ID: the App ID of the video
      On Success  > open URL in your media player
      On Failure  > Print String         In String: Info.Message
```

![Blueprint graph: Steam videos and broadcasts, When the player chooses the video](images/bp-video-url.png)

- The address is for an MPEG-DASH stream. Your media player must be able to play that format. Unreal's **Electra Player** plugin has support for it.
- When **Info > Result Name** says `InvalidParam`, the App ID is not a video, or the player does not own it.
- **Request OPFSettings** gives the description of a 360 degree video as text. Steam hands it out once for each request, so save it if you need it again.
- **Is Broadcasting** tells you if the player is broadcasting the game on Steam, and **Num Viewers** how many are watching. **On Broadcast Upload Start** and **On Broadcast Upload Stop** are on **Get SteamCoreVideoEvents**.

```cpp
#include "Video/SteamCoreVideoRequests.h"

void UServiceExample::PlayTrailer(int32 VideoAppID)
{
	const TWeakObjectPtr<UServiceExample> WeakThis(this);
	FSteamCoreVideoAsync::RequestVideoURL(this, VideoAppID, [WeakThis](const FSteamCoreCallInfo& Info, const FSteamCoreGetVideoURLResult& Data)
	{
		UServiceExample* const Self = WeakThis.Get();
		if (Self != nullptr && Info.bSucceeded)
		{
			Self->OpenVideo(Data.URL);
		}
	});
}
```

## 9. Parental locks

A parent can lock parts of Steam for a child. Your game can hide what is locked instead of showing an error:

```text
Before you show the button to the store
  > BIs Feature Blocked                  Feature: Feature Store
      true  > hide the button
On Steam Parental Settings Changed       Target: Get SteamCoreParentalSettingsEvents
  > check again
```

![Blueprint graph: Parental locks, Before you show the button to the store](images/bp-parental.png)

| Node | True when |
|---|---|
| BIs Parental Lock Enabled | The account has parental locks |
| BIs Parental Lock Locked | The locks are on right now |
| BIs Feature Blocked | The player cannot use this part of Steam now |
| BIs App Blocked | The player cannot use this game or program now |
| BIs Feature in Block List, BIs App in Block List | It is on the list, even if the lock is open right now |

```cpp
#include "API/SteamCoreParentalSettings.h"

bool UServiceExample::CanShowStore() const
{
	return !USteamCoreParentalSettings::BIsFeatureBlocked(this, ESteamCoreParentalFeature::FeatureStore);
}
```

These nodes answer false when Steam is not available. Check **Is Steam Ready** first if the difference matters. If Steam was not running when the game started, call **Initialize Steam Client** to try again.

## 10. Every Steam call

The nodes above are enough for most games. Under **SteamCore > HTTP**, **HTMLSurface**, **Parties**, **Remote Play**, **Timeline**, **Music**, **Video** and **Parental Settings** you find one node for each call in Steam's own interface, with the names from Steam's documentation.

Three things are good to know if you use the calls for web pages directly:

- When your game listens to **On HTML Start Request**, **On HTML JSAlert**, **On HTML JSConfirm** or **On HTML File Open Dialog**, it must also answer, or the page stops. When nobody listens, SteamCore answers as in section 3.
- Call **Shutdown** once for each **Init**. **Create Browser** needs no **Init**.
- Do not remove a browser that belongs to a **SteamCore Browser** in this way. Use **Close** on it.

What you create yourself, you release yourself: **Release HTTPRequest**, **Release Cookie Container**, **Remove Browser** and **Destroy Beacon**. If you forget, SteamCore does it when the game instance ends.

### Calls from your own C++ threads

Call SteamCore from the game thread when you can. If your own thread calls SteamCore, stop it before the game closes, for example in `Shutdown` of your game instance, and wait until it has finished. A new call during the shutdown gives the default value, but a call that is already running when Steam closes can crash the game.

### Three calls that are only in C++

In some of our tests on real Steam, the Steam client itself closed with an error after a game had ended. This closes Steam for the player, not only your game. **The reason is not known yet, and the problem is not solved.** Until it is, three calls are not Blueprint nodes:

| Function on `USteamCoreApps` | Why it is not a node |
|---|---|
| `SetGamePerformanceSetting` | Suspected. It was called in the tests where Steam closed. We only tried `NotSet` |
| `SetDlcContext` | Suspected. It was called in the same tests |
| `SetGameRenderResolution` | A precaution. Steam has not closed because of it in any test that we know of. It belongs to the same group of settings as `SetGamePerformanceSetting` |

The three functions are still in C++ and work as before. The log gets one warning for each of them, the first time the game calls it. The warning does not contain the values that you send.

- **Leave them out of a game that you release.** Your game gets nothing back from the two settings, so nothing is lost. Without `SetDlcContext`, Steam does not see which DLC the player is playing.
- **If you must use one,** test the packaged game on real Steam first. Start and end it several times without restarting Steam. Steam can close during this test, so do not run other games or downloads. A test that goes well does not prove that the call is safe.
- **A Blueprint that already has one of these nodes** shows an error when you compile. Remove the node. If you cannot do without it, call the function from a C++ function of your own.

## 11. When something does not work

| Message or problem | Usual reason |
|---|---|
| … local matchmaking in PIE runs without Steam … | Turn off **Enable Local Matchmaking in PIE**, start Steam and press Play again, see section 1 |
| … but it does not have … Update the Steam client if the game needs it | The player's Steam client is older than this part of Steam |
| The URL does not start with https:// or http:// | Write the whole address |
| Steam did not send the request. A request can only be sent once | Create a new request each time. **Send SteamCore HTTP Request** does it for you |
| The cookie container is not open | It was released too early, or it was never created |
| **Set Cookie** answers true, but the web server does not get the cookie | Write the host with its port when the address has one, and only the path under URL. See **Cookies** in section 2 |
| There was no answer from the server | No connection, a wrong address, or Steam is in offline mode |
| **Web pages are not available right now** in the widget | Steam is not running, or local matchmaking is on. The line below says which |
| **There is no page to show** in the widget | The address is empty, or **Create Browser** is off and the widget has no browser |
| The page is empty | Wait for **On Load Finished**. Test the address in an ordinary web browser |
| A link does nothing | It is not a web address, for example a mail link. Allow it in **On Navigation Requested** |
| Load URL did nothing because the address is not complete | Start the address with `https://` |
| The page made the browser stop several times, so it was not loaded again | Something on the page is too heavy or broken. Load another page |
| Steam did not start the call. A game can have one beacon at a time … | Destroy the old beacon, and use a location that you have just read |
| **Get Available Beacon Locations** gives an empty list | The player has no chat group where your game can put a beacon |
| **BSend Remote Play Together Invite** gives false | Remote Play Together is not turned on for the game in Steamworks |
| **Get Input** is always empty | **BEnable Remote Play Together Direct Input** has not been called, or nobody plays from another screen |
| Timeline events are not visible | The player has not turned on recording in Steam, or a value was outside its limit. The log then says which |

**Get Status** on **SteamCore HTTP** and **SteamCore Browser Service** says if they are ready, and why not. **Tools > SteamCore 3 > Diagnostics** shows the state of Steam itself, see [Steam Diagnostics](../getting-started/diagnostics.md).

## 12. Not tested yet

- Only parts of this guide have been tested on real Steam. Web requests and web pages have been tested with a small web server on the same computer, but not with `https://` addresses. The finished **SteamCore Web Browser** widget has not been tested there. Adding events to the timeline has been tested, but not how they look in a recording. For music, parental locks and broadcasts, only reading the state has been tested. Showing or joining a party beacon, Remote Play with another screen, controlling the music and playing a video have not been tested. For web requests, cookies from the web server and cookies that the game sets have both been tested. For web pages, cookies from the web server work, but a cookie that the game set with **Set Cookie** on **SteamCore Browser Service** did not reach the small web server. A direct call to Steam without SteamCore gave the same result, and an ordinary web address has not been tried. Test the parts that you use in a packaged game before release, with two accounts for party beacons and Remote Play Together.
- Web requests are made for dedicated servers too, through Steam's interface for game servers. That part has not been run on a server yet.
