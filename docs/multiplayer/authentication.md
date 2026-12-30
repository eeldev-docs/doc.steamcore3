---
sidebar_label: Authentication
sidebar_position: 8
format: md
---

# Steam Authentication

Find out if a player really owns the Steam account that they say they have, and if they own your game. Everything works in Blueprint and in C++.

| You want | Use | Section |
|---|---|---|
| No player enters your IP server before Steam has verified them | The setting **Verify Players Before Entry on IP** | 2 |
| Your server checks every player shortly after they have joined | The setting **Verify Player Tickets** | 2 |
| Check a player with your own messages, or let two players check each other | **Create SteamCore Session Ticket** and **Verify SteamCore Ticket** | 3 |
| Your web service knows who the player is | **Create SteamCore Web Ticket** | 4 |
| Your own server checks a player without asking Steam each time | **Create SteamCore Encrypted Ticket** | 5 |

This version is built in Unreal Engine 5.9. It is tested with a stand-in for Steam. Tickets between two players have been tested on real Steam with two accounts on two computers, in a Development build on Windows. **Verify Player Tickets** and **Verify Players Before Entry on IP** have been tested there on Unreal's IP driver, with a player as host and both computers on the same network. Steam approved both accounts, so a player whom Steam refuses at the door has not been tested there. A dedicated server, encrypted tickets, and a web ticket that a web service checks have not been tested there yet. Test the parts that you use on real Steam before release.

You need the **SteamCore 3** plugin and your Steam App ID. [SteamCore 3 Project Setup](../getting-started/project-setup.md) shows how to set them up. How to run a server is described in [Dedicated Servers](dedicated-servers.md).

## 1. Good to know first

A **ticket** is a short piece of data that Steam makes for one player. The one who gets the ticket asks Steam if it is real.

- **Sending a ticket proves nothing.** Only the answer from Steam does. In SteamCore the player is **Pending** until Steam has answered.
- **The answer can change.** Steam tells the server later if the player leaves, gets a ban or signs in somewhere else.
- **A ticket is a secret.** Whoever has it can pretend to be the player for a while. Send it only to the one who checks it.
- **Local play has no tickets.** With **Enable Local Matchmaking in PIE** on, the players are made up, so nobody is checked and the ticket nodes fail with a clear message. Test tickets with real Steam.

### Is this needed when the game uses Steam's network?

| Net driver | Without tickets | With **Verify Player Tickets** | With **Verify Players Before Entry on IP** |
|---|---|---|---|
| **SteamCore3SocketsNetDriver** | Steam has already proved which account the connection belongs to, before the player enters. SteamCore refuses a player who says another one | The server also knows that the player owns the game and has no ban. This answer comes after the player has entered | Not used. The account is already proved |
| Unreal's IP driver | The server only knows what the player's game says. It can be false | The server knows who the player is, that they own the game and have no ban. The player is in the game for a moment before the answer | The server knows all of that before the player enters |

**Recommended:** turn on **Verify Players Before Entry on IP** if your server uses the IP driver and trusts Steam IDs, for example for bans, progress or items.

## 2. Check every player who joins

### Turn it on

**Project Settings > Plugins > SteamCore 3 > Authentication**

| Setting | What it does |
|---|---|
| **Verify Players Before Entry on IP** | On Unreal's IP driver, the server holds the login until Steam has verified the player. Off from the start |
| **Verify Player Tickets** | The server asks every player for a ticket after they have joined. Off from the start |
| **Player Ticket Timeout** | How long the player's game and Steam have together. 30 seconds from the start |
| **Kick Unverified Players** | For **Verify Player Tickets**: removes a player whom Steam does not verify. On from the start |

This is all you need. It works on dedicated servers and when a player hosts. The player's game answers by itself, and you do not add anything to your player controller or game mode.

The server decides. The settings on the player's computer do not matter, and a player cannot turn the check off.

### Before entry, on the IP driver

1. The player connects, and Unreal's login arrives at the server. SteamCore keeps it.
2. The server asks for a ticket. The player's game makes one and sends it on the same connection.
3. The server gives the ticket to Steam and waits for the final answer. A ticket that has arrived, or a check that has started, lets nobody in.
4. Steam verifies the player: the login goes on to your game mode, unchanged, and the player enters as usual.
5. Steam says no, or does not answer in time: the connection is closed with a reason. Your game mode never sees the login.

Until step 4 the player has no player controller, no pawn, no replication and no events. **Pre Login**, **Login** and **On Post Login** have not run. Your game mode needs no check of its own, also when it does not call the parent function.

- **Everybody needs this version.** A game without it is refused with *The server verifies players with Steam before they enter, and the player's game does not support it*. Update the game and the server together.
- **There is no way around it.** If Steam cannot check tickets, nobody enters. SteamCore never goes back to the check after entry by itself.
- **A server that is still logging on to Steam lets the player wait.** The check starts when the server is logged on. If that takes longer than **Player Ticket Timeout**, the player is refused and can try again.
- **The account must be the same.** The ticket, Steam's answer and the Steam ID in the login must all belong to one player.
- **It works on the first map too.** If the server opens a map before Steam has started, players who come too early are refused at once and can try again.
- **When a verified player loses the approval**, for example because of a ban or because Steam says that the player has left, the player is always removed. **Kick Unverified Players** does not change that. Steam is followed as long as it runs on the server.
- **Stop Server ends the checks.** Players who were verified before entry are then removed, because Steam no longer tells the server about them.

A player who is refused gets the reason through Unreal's normal connection error. It contains no ticket.

**Which address the players get.** When a player hosts a Steam session with Unreal's IP driver, SteamCore gives the other players the address on the network that the host's computer uses to reach the internet. Virtual adapters, for example from Hyper-V or VMware, are therefore not used. If you want another address, start the host with `-MULTIHOME=` and that address. Players outside the host's own network need a public address and an open port. SteamCore 3's own net driver needs none of this.

**A VPN on the host's computer.** Many VPN programs send all internet traffic through the VPN. The host's computer then reaches the internet through the VPN, so the other players get the VPN's address. A player on the same network finds the game and enters the lobby, but the connection ends with a timeout. Turn off the VPN on the host's computer, or tell the game which address to use:

1. On the host's computer, open a command prompt and run `ipconfig`.
2. Find the adapter for your own network, usually **Ethernet** or **Wi-Fi**. It has a **Default Gateway**, such as `192.168.1.1`. The adapter of the VPN often has the name of the VPN program and an address that starts with `10.`.
3. Copy the **IPv4 Address** of your own network, for example `192.168.1.20`.
4. Start the host's game with that address: `MyGame.exe -MULTIHOME=192.168.1.20`.

The game then listens only on that address, so use this only on the host and only when you need it. Some VPN programs also block other computers on the same network. The address does not help then, and the VPN must allow the local network or be off.

This is only about Unreal's IP driver in a Steam session. The LAN list finds its games in another way, see [LAN Multiplayer](lan-multiplayer.md), and SteamCore 3's own net driver connects through Steam.

### Together with a match password

A match that a player hosts can also have a password, see [Match Passwords](match-passwords.md). With both on, the player must pass both. The host checks the password first and asks for a ticket after. A right password never makes a player verified, and a verified account never replaces the password.

### After entry

This is what **Verify Player Tickets** does when the other setting is off, and always with **SteamCore3SocketsNetDriver**.

1. The player joins as before. The check starts after Unreal's login, so the player can already be in the game while Steam answers.
2. The player's game makes a ticket that only works for this server, and sends it.
3. The server gives the ticket to Steam.
4. Steam answers. The player is verified, or is reported and removed.

If a player should not do anything before the check is done, wait for **On Player Verified** before you give them a character.

With both settings on, an IP server uses the check before entry and does not check the same ticket again.

After **Stop Server**, players who were checked after entry stay in the game. They no longer count as verified, and they are not checked again.

### See which check is used

**Get Player Check** on the subsystem tells how this server verifies players right now. Diagnostics and Project Setup show the same thing.

| Value | Meaning |
|---|---|
| **Before Entry** | Steam checks a ticket before the player enters |
| **After Entry** | Steam checks a ticket after the player has entered |
| **Steam Connection** | The Steam connection proves the Steam ID before entry. No ticket is checked |
| **Steam Connection and Ticket** | The same, and Steam checks a ticket after entry |
| **Lan Without Steam** | A LAN game. Steam does not verify anybody |
| **Local Test** | A local test without Steam. Steam does not verify anybody |
| **Unchecked** | Steam does not verify the players, so a player can claim any Steam ID |
| **No Server** | The game is not a server now |

### Follow it in Blueprint

Right-click in a graph and choose **Get SteamCoreAuthSubsystem**. Do this on the server, for example in the game mode.

```text
Event BeginPlay
  > Bind Event to On Player Verified   Target: Get SteamCoreAuthSubsystem
  > Bind Event to On Player Rejected   Target: Get SteamCoreAuthSubsystem

On Player Verified (Player Controller, Session)
  > let the player start

On Player Rejected (Player Controller, Session)
  > Print String (Session.Message)
```

![Blueprint graph: Follow it in Blueprint, Event BeginPlay, part 1 of 2](images/bp-auth-events-1.png)

![Blueprint graph: Follow it in Blueprint, Event BeginPlay, part 2 of 2](images/bp-auth-events-2.png)

| Node | Gives |
|---|---|
| **Get Player Session** | The state of one player, also after they were refused |
| **Get Player Check** | How this server verifies players, from the settings and the connection. It does not say that Steam can answer now |
| **Is Authentication Ready** | If Steam runs here, so that tickets can be made and checked. **Reason** says what is missing |
| **Is Player Validation Enabled** | If one of the two settings is on. It does not say that this server can check anybody now. For that, **Is Authentication Ready** must be true, and on a dedicated server **Is Server Logged On** too |
| **Set Player Validation Enabled** | Turns the check after entry on or off. On applies to the players who join after it. Off also ends the check of the players who are already in the game: **Is Player Verified** becomes false for them, and a later ban is not noticed. It never turns off the check before entry |
| **Is Player Verified** | If this player is verified now. On a dedicated server it becomes false after **Stop Server**. If Steam ends in another way while the game runs, for example because another plugin shuts it down, the value stays as it was, and a later ban is not noticed |

**On Player Verified** comes once for each player. With the check before entry it comes when the player has a player controller, and the player is then already verified in **On Post Login**.

**Player Controller** in **On Player Rejected** can be on its way out. Use it for the name and the Steam ID, not to give the player anything. A player who was refused before entry has no player controller, so the pin is empty. **Session** has the Steam ID and the reason.

With **Kick Unverified Players** off, the player stays and your game decides. The event comes in the same way.

### Who is not checked

- The player who hosts, and players on the host's own screen.
- Guests on a split screen. The first player on that computer is checked. With the check before entry, a guest cannot use somebody else's Steam ID.
- Players who were already in the game when you turned the check on.
- Players in a LAN game, and players in a local test without Steam. **Get Player Check** says so.

### When a player comes back

The player is checked again with a new ticket.

- **With SteamCore3SocketsNetDriver** a player can join again at once. If the old connection is still open on the server, it is closed.
- **With Unreal's IP driver** the new connection is refused as long as the old one is open, with the text *Another player on the server already uses this Steam ID*. Otherwise anybody could push a player out by using their Steam ID. The player can join when Unreal has noticed that the old connection is gone. With the check before entry, the new player waits about 5 seconds if the old connection is still active, and is then refused. If nothing comes from the old connection, the new player waits until Unreal has closed it, for at most **Player Ticket Timeout**.

## 3. Your own check, with a ticket for a server or another player

Use this when you send your own messages, for example with [Steam Networking](../developer-tools/networking.md), or when there is no server and players check each other.

**The one who wants to be verified**

```text
> Create SteamCore Session Ticket
    Receiver Steam ID   the Steam ID of the server or player that checks the ticket
    On Success (Info, Ticket)
      > save Ticket in a variable
      > send Ticket.Data and your own Steam ID to the receiver
    On Failure (Info, Ticket)
      > Print String (Info.Message)

When you leave
  > Cancel Ticket (Ticket)         Target: Get SteamCoreAuthSubsystem
```

![Blueprint graph: Your own check, with a ticket for a server or another player, Create SteamCore Session Ticket, part 1 of 2](images/bp-auth-ticket-1.png)

![Blueprint graph: Your own check, with a ticket for a server or another player, Create SteamCore Session Ticket, part 2 of 2](images/bp-auth-ticket-2.png)

**The one who checks**

```text
The ticket arrives
  > Verify SteamCore Ticket
      Ticket     the bytes that arrived
      Steam ID   the Steam ID that the player says they have
      On Success (Info, Session)
        > the player is verified
      On Failure (Info, Session)
        > refuse the player, show Session.Message

When the player leaves
  > End Session (Steam ID)         Target: Get SteamCoreAuthSubsystem
```

![Blueprint graph: Your own check, with a ticket for a server or another player, The ticket arrives](images/bp-auth-verify.png)

- Always fill in **Receiver Steam ID**. The ticket then works for that receiver only. If you leave it empty, whoever gets the ticket can use it somewhere else.
- Compare **Steam ID** with the one that the connection itself shows, when it has one. A ticket proves that the account exists and owns the game, not that a message came from it.
- Keep the ticket until you leave. **Cancel Ticket** tells Steam that you are gone, and the receiver hears it.
- A ticket can be used once. Make a new one when you connect again.
- Everything that you forget is released when the game ends. **Cancel All Tickets** does it earlier, for example when the player goes back to the main menu. **Get Held Ticket Count** says how many tickets there are.

### The answer can come again

Bind **On Session Changed** on the subsystem. It runs every time Steam says something new about a player.

| State | Meaning | What to do |
|---|---|---|
| **None** | The server has no session for this player | |
| **Pending** | Steam is checking the ticket | Wait. Do not trust the player yet |
| **Verified** | Steam knows the player, and the player owns the game | Let the player in |
| **Denied** | Steam said no. **Response** and **Message** say why | Refuse the player |
| **Cancelled** | The player cancelled the ticket, usually by leaving | Remove the player |
| **Expired** | The ticket is no longer valid | Ask for a new ticket |
| **Timed Out** | Steam did not answer in time | Refuse the player, or let them try again |

A player who was **Verified** can become **Denied** or **Cancelled** later. The node **Verify SteamCore Ticket** has already ended by then, so only the event tells you.

This removes a player who is no longer verified:

```text
Event BeginPlay (your Game Mode)
  > Bind Event to On Session Changed     Target: Get SteamCoreAuthSubsystem

On Session Changed (Session)             a custom event
  > Switch on State
      Denied      > Print String (Message)  > remove the player
      Cancelled   > remove the player
```

![Blueprint graph: Event BeginPlay (your Game Mode)](images/bp-auth-changed.png)

### One place for all tickets

Bind **On Ticket Result** on the subsystem to hear about every ticket that this game asked for, also the ones that other parts of your game started. It gives the kind of ticket and **Info**, never the ticket itself. It runs after the node that asked for the ticket has ended.

### Family sharing

**Shared Game** is on when the player borrowed the game from someone else. **Steam ID** is the player, and **Owner Steam ID** is the one who owns the game. If you ban somebody, think of both.

### DLC

**Has License** answers if a verified player owns an App ID, for example a DLC. It works only while the player has a session.

To show DLC to the player and to lock maps, see [DLC and Demo](../steam-features/dlc-and-demo.md).

## 4. Your web service

Use this when your own web service, for example with accounts or a shop, has to know who the player is. This runs in the player's game.

```text
> Create SteamCore Web Ticket
    Service Identity   a short name for your service, for example my-game-accounts
    On Success (Info, Ticket)
      > Get Ticket As Hex Text (Ticket)
      > send the text to your web service over HTTPS
      > when the service has answered: Cancel Ticket (Ticket)
    On Failure (Info, Ticket)
      > Print String (Info.Message)
```

![Blueprint graph: Your web service, Create SteamCore Web Ticket](images/bp-auth-web.png)

Your **web service** then calls Steam's Web API:

`ISteamUserAuth/AuthenticateUserTicket` on `partner.steam-api.com`, with your publisher key, your App ID, the ticket as text and the same **identity** as in **Service Identity**. Steam answers with the player's Steam ID. Trust that one, not a Steam ID that the game sent.

- **The publisher key belongs on your web service only.** Never put it in the game, in a config file or in the project. SteamCore has no place for it on purpose.
- Use one identity for each service. A ticket for one service then does not work for another.
- Do not send a ticket from section 3 to a web service, or the other way around. They are different kinds.

The older node **Get Auth Ticket for Web Api** is still there. It asks Steam for one ticket each time it runs, and you must wait for the event **On Get Ticket for Web Api Response** and cancel the ticket yourself. **Create SteamCore Web Ticket** makes one ticket, waits for it and gives it to you. Use that one.

In earlier versions the older node had no white execution pins. If your graph uses it, run it once where you ask for the ticket, for example when the player presses **Log in**, and save **Return Value** in a variable. In **On Get Ticket for Web Api Response**, compare **Auth Ticket** with the variable and use the ticket there. Never run the node in that event, because each run asks for a new ticket.

## 5. Encrypted tickets

An encrypted ticket is checked by your own trusted server with a secret key, without a question to Steam. It suits a service with very many logins. For most games, section 2 or 4 is easier.

**In the player's game**

```text
> Create SteamCore Encrypted Ticket
    Data To Include   empty, or a little data of your own, for example a number from your server
    On Success (Info, Ticket)
      > send Ticket.Data to your trusted server
```

![Blueprint graph: Encrypted tickets, Create SteamCore Encrypted Ticket](images/bp-auth-encrypted.png)

Steam gives a player one encrypted ticket per minute. The data that you include is not secret for the player.

**On the trusted server**, in C++ with `FSteamCoreEncryptedTicketReader`:

```cpp
#include "Auth/SteamCoreEncryptedTicketReader.h"

bool ReadPlayer(const TArray<uint8>& EncryptedTicket, int32 AppID, FSteamID& OutPlayer)
{
	FSteamCoreEncryptedTicketReader Reader;
	FSteamCoreDecryptedTicket Ticket;
	FString Problem;
	const bool bRead = Reader.OpenLibrary(TEXT("D:/Server/sdkencryptedappticket64.dll"), Problem)
		&& Reader.SetKeyFromFile(TEXT("D:/Secrets/TicketKey.txt"), Problem)
		&& Reader.Read(EncryptedTicket, Ticket, Problem);
	if (!bRead)
	{
		UE_LOG(LogTemp, Warning, TEXT("The ticket was not read. %s"), *Problem);
		return false;
	}
	const FTimespan Age = FDateTime::UtcNow() - Ticket.IssueTime;
	OutPlayer = Ticket.SteamID;
	return Reader.IsForApp(Ticket, AppID) && Reader.OwnsApp(Ticket, AppID) && Age < FTimespan::FromMinutes(10);
}
```

- **Check the age yourself.** Steam lets an encrypted ticket live for 21 days, so a stolen one works for a long time. Ten minutes is usually enough.
- **Valve's library is not included.** Take `sdkencryptedappticket64` from `public/steam/lib` in the Steamworks SDK and put it on the server.
- **Several readers can use the library at the same time.** Each reader keeps its own hold on it, and it is unloaded when the last one closes. If your own code also loads the same file, take your own reference with `LoadLibrary` or `GetModuleHandleEx`. Unreal's `GetDllHandle` does not add one on Windows for a file that is already loaded, so freeing it can unload the library for the readers.
- **The key** is on the Steamworks website, in the settings of your app. Put it in a file outside the game's folder, with the 64 characters and nothing else.
- The reader works on a dedicated server, in a commandlet and in the editor. A game client is refused, because it must never have the key.

## 6. C++

Add `SteamCoreAPI` to the modules in your `.Build.cs`.

```cpp
#include "Auth/SteamCoreAuthSubsystem.h"

void AMyPlayer::SignInToMyService()
{
	USteamCoreAuthSubsystem* const Authentication = USteamCoreAuthSubsystem::Get(this);
	if (Authentication == nullptr)
	{
		return;
	}
	const TWeakObjectPtr<AMyPlayer> WeakThis(this);
	Authentication->CreateWebTicket(TEXT("my-game-accounts"), [WeakThis](const FSteamCoreCallInfo& Info, const FSteamCoreAuthTicket& Ticket)
	{
		AMyPlayer* const Self = WeakThis.Get();
		if (Self == nullptr)
		{
			return;
		}
		if (!Info.bSucceeded)
		{
			UE_LOG(LogTemp, Warning, TEXT("No ticket. %s"), *Info.Message);
			return;
		}
		Self->WebTicket = Ticket;
		Self->SendToMyService(Ticket.ToHex());
	});
}
```

| Function | Same as |
|---|---|
| `CreateSessionTicket` | **Create SteamCore Session Ticket**. It takes a networking identity, so it can also be bound to an IP address |
| `CreateWebTicket` | **Create SteamCore Web Ticket** |
| `CreateEncryptedTicket` | **Create SteamCore Encrypted Ticket** |
| `VerifyTicket` | **Verify SteamCore Ticket** |
| `CancelTicket`, `CancelAllTickets`, `GetHeldTicketCount` | The nodes with the same names |
| `IsPlayerVerified`, `GetPlayerSession`, `GetPlayerCheck` | The nodes with the same names |
| `IsConnectionVerified` | If Steam has approved a ticket from the player on this connection. It works before the player has a player controller, for example in your own **PreLogin** code or for your own control messages. It is about tickets, so it is false in a LAN game, and with **SteamCore3SocketsNetDriver** when **Verify Player Tickets** is off |
| `GetReport` | The numbers that Diagnostics shows. It has no tickets, names or Steam IDs |

Your function runs once, on the game thread. It does not run after the game instance has ended.

In C++ you can listen without a dynamic delegate. Each event comes just before the Blueprint event with the same name.

| Delegate | Gives |
|---|---|
| `OnTicketResultNative` | The kind of ticket and the result |
| `OnSessionChangedNative` | The session that changed |
| `OnPlayerVerifiedNative`, `OnPlayerRejectedNative` | The player controller and the session |

### Stop waiting

Every node in this guide that waits has the output **Async Action**. Save it in a variable and call **Cancel** on it, for example when the player closes a menu. The node then ends through **On Failure** with **Info > State** set to **Cancelled**. **Timeout Seconds** sets the longest wait. **Create SteamCore Encrypted Ticket** does not have that pin, and uses the ordinary limit. With -1 it is 60 seconds, or `AsyncTimeoutSeconds` in the section `[SteamCore3]` of `DefaultEngine.ini`.

## 7. Set up in Steamworks

| Flow | What you need |
|---|---|
| Section 2 and 3 | Your own App ID. The players must own the game. Everybody owns the test app 480 |
| Section 4 | A publisher Web API key, made on the Steamworks website under **Users & Permissions** |
| Section 5 | An encrypted app ticket key, made in the settings of your app |

## 8. How SteamCore protects secrets

- Tickets, keys and tokens are never written to the log, to Diagnostics or to an exported report.
- When a player is refused or Steam takes back an approval, the lines that start with **SteamCore Authentication** have only the last four digits of the Steam ID. Use **Get Player Session** or the event **On Player Rejected** if your game needs the whole ID.
- With **SteamCore3SocketsNetDriver**, the player's address is `steam.<Steam ID>:<port>`. SteamCore's own log lines show only the last four digits of a player's Steam ID, for example `steam.7931:7777`. The whole ID is written only when you turn on **Verbose** for the log category.
- Unreal's own `LogNet` still writes the whole address. Look through a log before you share it.
- SteamCore overwrites its own copies when they are no longer needed. A ticket that you save in a variable, or a text that you make from it, is yours to clear.
- A ticket is cancelled once, also when a node is cancelled or the game ends.
- Files with keys or tokens are refused when they are inside the game's folder.

Do not print **Ticket Data** or the hex text yourself, not even in a test build. Logs are often sent to others.

## 9. Problems

| Message or symptom | What to do |
|---|---|
| Steam did not make a ticket. The player must be signed in to Steam and own the game | Check that Steam runs and is online, and that the account owns the App ID |
| … local matchmaking in PIE runs without Steam … | Turn off **Enable Local Matchmaking in PIE**, or test in a packaged game |
| The player's game sent no ticket in time | The player's game is an older version, or the connection is very slow. Raise **Player Ticket Timeout** |
| The server verifies players with Steam before they enter, and the player's game does not support it | Update the player's game to the same version of SteamCore 3 as the server |
| The server verifies players with Steam before they enter, and this login was not checked | Something let a player around the check, for example your own code that logs players in. The player is refused. Log players in through Unreal's normal connection |
| The server cannot check tickets now | Steam is not running at the server. The text after the colon says why. On a dedicated server, see [Dedicated Servers](dedicated-servers.md) |
| The server is not logged on to Steam, so it cannot check the player | The server did not log on to Steam within **Player Ticket Timeout**. Check its internet connection and its login token. The player can try again when the server is logged on |
| Another player on the server already uses this Steam ID | The old connection is still open. The player can try again shortly |
| Steam stopped on the server before it had checked the player | The server lost Steam during the check. The player can try again when Steam is back |
| The server does not know the player's Steam ID | Set `DefaultPlatformService=SteamCore3`, or use **SteamCore3SocketsNetDriver** |
| The ticket was made for another server | The ticket was sent to the wrong receiver, or **Receiver Steam ID** was wrong |
| The ticket was made for another game | The game and the server have different App IDs |
| The ticket has already been used | Make a new ticket for every connection |
| The player has no license for the game | The account does not own the game. For a playtest, check that the player has been given the app |
| Steam did not answer in time | The server has lost its connection to Steam |
| Steam already has a session for this player that was started outside SteamCore Authentication | Your game also calls **Begin Auth Session**. Use one of them |
| Steam gives one encrypted ticket per minute for each player | Keep the ticket and use it again |
| Your web service gets the answer that the ticket is invalid | The identity differs, the ticket was cancelled too early, or it is a session ticket |

[Diagnostics](../getting-started/diagnostics.md) shows the last problem and what to do about it.

## 10. The direct Steam functions

The nodes in the category **SteamCore** do exactly what Steam's own functions do: **Get Auth Session Ticket**, **Begin Auth Session**, **End Auth Session**, **Cancel Auth Ticket** and **User Has License for App**. With them you wait for the callbacks and clean up yourself. Use either them or the flows in this guide for the same player, not both.

**Initiate Game Connection** and **Terminate Game Connection** are Valve's old way, marked as deprecated. They still work, but Valve has replaced them with session tickets. **Get App Ownership Ticket Data** gives a signed proof of ownership. It has the same content every time, so anybody who has seen it can send it again. Do not use it to sign a player in.

### If you come from SteamCore PRO

PRO checked players in a packet handler that you added to `DefaultEngine.ini`. SteamCore 3 needs no packet handler. Remove PRO's component from `[PacketHandlerComponents]` and turn on **Verify Players Before Entry on IP**. The game and the server must both use SteamCore 3.

| PRO | SteamCore 3 |
|---|---|
| The packet handler component | **Verify Players Before Entry on IP** |
| `GetAuthTicket`, `GetAuthTicketForWebApi` | **Create SteamCore Session Ticket**, **Create SteamCore Web Ticket** |
| `RevokeTicket`, `RevokeAllTickets` | **Cancel Ticket**, **Cancel All Tickets** |
| `AuthenticateUser`, `EndAuthentication`, `RemoveUser` | **Verify SteamCore Ticket**, **End Session** |
| `MarkPlayerForKick` | **Kick Unverified Players** does it. To remove a player for another reason, use **Kick Player** on **SteamCore Player Access**, see [Blueprint Nodes and Helpers](../developer-tools/blueprint-nodes-and-helpers.md) |
| The delegates with the result of a player | **On Player Verified** and **On Player Rejected**. **Session > Response** has Steam's answer |
| The delegate that takes over a failure | Turn off **Kick Unverified Players** and decide in **On Player Rejected** |
| `IsSessionAuthEnabled`, `IsSteamAuthEnabled` | **Is Player Validation Enabled** for the setting, and **Get Player Check** for what the server does now |
| `RequestEncryptedAppTicket`, `GetEncryptedAppTicket` and its delegate | **Create SteamCore Encrypted Ticket**, and **On Ticket Result** |
| Console commands that wrote a ticket to the log | Not there. A ticket in a log can be used by others |

Three things are stricter than in PRO.

- The player waits for Steam's final answer. PRO let the player go on when the check had started, and removed the player later if Steam said no.
- The ticket must belong to the same Steam ID that the player logged in with.
- The ticket only works for the server that asked for it.
- With **SteamCore3SocketsNetDriver**, the player's game knows which Steam ID the connection belongs to. If the server asks for a ticket for another Steam ID, the game sends no ticket and writes a warning in the log.

## 11. Limits

- With **Verify Player Tickets** on Unreal's IP driver, a player is in the game for a moment before the check is done. Turn on **Verify Players Before Entry on IP**, or wait for **On Player Verified** before you give the player anything that matters.
- **An ordinary IP connection is not encrypted.** The ticket and the game's traffic can be read by somebody who controls the network between the player and the server. SteamCore limits what a stolen ticket can do: it is made for one server, it is used at once, and it is cancelled when the player leaves. It does not hide it. Somebody who can also change the traffic can take over a connection after the check. Only encryption prevents that. If you need it, use **SteamCore3SocketsNetDriver**, or add an encryption component from Unreal.
- **On an ordinary IP connection the player cannot check who the server is.** A false server can ask for a ticket for another server and try to use it there. Let players find your servers through Steam's server list, or use **SteamCore3SocketsNetDriver**, where Steam proves the server too.
- The check before entry covers Unreal's game connection. A beacon has a connection of its own and is not covered. In your own control messages on an IP server, ask `IsConnectionVerified` first.
- If your game also uses another voice system of Unreal, its voice packets can arrive before the login. SteamCore's own voice chat does not listen to a player before entry.
- A player who has a ban from VAC or from you is refused. Cheating is not discovered by a ticket.
- Steam must be reachable. When Steam is down, new players cannot be verified. With **Kick Unverified Players** on they are then removed.
- Diagnostics counts verified and refused players, but does not show who they are.

## 12. Leave the feature out

Keep **Verify Players Before Entry on IP** and **Verify Player Tickets** off and do not use the nodes. Then no ticket is made, and players log in exactly as before.
