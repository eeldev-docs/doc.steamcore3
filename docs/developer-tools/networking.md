---
sidebar_label: Networking
sidebar_position: 4
format: md
---

# Steam Networking

Send your own data between players through Steam: messages, connections, dedicated servers, ping and data centers. Everything works in Blueprint and in C++.

**Most games do not need this guide.** Unreal's own multiplayer, with replication and RPCs, already goes through Steam when you use SteamCore 3's net driver. Use these nodes when you want to send something beside it.

| You want | Use | Section |
|---|---|---|
| Ordinary Unreal multiplayer through Steam | Nothing here. SteamCore 3 does it for you | 9 |
| A connection of your own between two players | **Connect P2P And Wait** and **Manage Listen Socket** | 2 |
| Send a short message to a player without opening a connection first | **Send Message to User** | 4 |
| Connect to a server by its IP address | **Connect By IP Address And Wait** | 6 |
| Hide the address of a dedicated server | **Request Fake IP And Wait**, or Valve's hosted servers | 6 |
| Send the connection setup through your own server | **Connect P2PCustom Signaling** | 7 |
| Know the ping before the players connect | **Get Local Ping Location** and **Estimate Ping Time from Local Host** | 8 |
| Keep an old game with `ISteamNetworking` running | The nodes marked **(Deprecated)** | 11 |

This version is built in Unreal Engine 5.9. Messages and connections between two players have been tested on real Steam with two accounts. Section 15 lists what has not been tested.

You need the **SteamCore 3** plugin and your Steam App ID. [SteamCore 3 Project Setup](../getting-started/project-setup.md) shows how to set them up.

## 1. Good to know first

### Where you can test

| Where | What works |
|---|---|
| Play In Editor with **Enable Local Matchmaking in PIE** on | Nothing in this guide. The players use Unreal's local network driver. The nodes fail and say why, and they never use real Steam behind your back |
| Play In Editor with it off, and Steam running | One player with your own Steam account. **Create Socket Pair** gives you both ends of a connection in the same game, which is enough to try your messages |
| The packaged game on two computers with two Steam accounts | Everything between players. Always test here before release |

You find the setting under **Project Settings > Plugins > SteamCore 3**. Turn it on again when you test matches. Games on the local network use Unreal's IP net driver and not Steam networking, see [LAN Multiplayer](../multiplayer/lan-multiplayer.md). **Is Networking Available** on **SteamCore Networking** says if Steam networking can be used right now, and why not.

### Nodes that wait for an answer

A node with **On Success** and **On Failure** waits for Steam. One of them runs, and it runs once. **Info > Message** says what went wrong. These nodes can be placed in an event graph but not in a function.

| Node | It is done when |
|---|---|
| **Wait For Relay Network** | Steam's relay network can be used |
| **Wait For Networking Authentication** | The player or the server can prove who it is |
| **Connect P2P And Wait** | The connection to the other player is open |
| **Connect By IP Address And Wait** | The connection to the address is open |
| **Connect To Hosted Dedicated Server And Wait** | The connection to the server in Valve's data center is open |
| **Wait Until Connected** | A connection that you already have is open |
| **Request Fake IP And Wait** | Steam has given the server an address and ports |

**Timeout Seconds** is how long the node waits. It is 30 seconds, or 120 for a fake IP. A negative value uses **Async Timeout Seconds** in the project settings, and 0 waits without a limit.

When a node that waits for a connection fails, times out or is cancelled, it also closes the connection. That is true for **Wait Until Connected** too. You have nothing to clean up. **Info > Message** gives the real reason, also for a connection that you manage with **Manage Connection**.

### Stop waiting

Every node that waits has the output **Async Action**. Drag from it, choose **Promote to Variable**, and call **Cancel** on the variable when the player changes their mind:

```text
Join pressed
  > Connect P2P And Wait
      Async Action > Set JoinAction
      On Success   > Manage Connection
      On Failure   > show Info.Message

Back pressed
  > Is Valid (JoinAction)
      Is Valid > Cancel (Target: JoinAction)
```

![Blueprint graph: Stop waiting, Join pressed](images/bp-net-cancel.png)

The node then ends through **On Failure**. **Info > State** is **Cancelled**, so you can leave out the error text when the player stopped it. Calling **Cancel** on a node that is already done does nothing.

### Who owns what

- What you create, you close: **Close Connection**, **Close Listen Socket**, **Destroy Poll Group**, **Close Session with User** and **Destroy Fake UDP Port**. If you forget, SteamCore does it when the game instance ends.
- A message is copied to your game at once and Steam gets its memory back. You never release a message.
- A connection belongs to the game instance that opened it. An incoming connection belongs to the one that has the listen socket. Only that game instance gets its events.
- When a listen socket is closed, Steam closes every connection that came through it.
- SteamCore's own connections, for the net driver and for voice, are never given to your game. A call that would touch them is refused.
- Connections made with the Steamworks SDK directly, outside SteamCore, are refused too. SteamCore does not know who owns them.

## 2. The first connection

Two players: one waits for connections, the other connects. Both need the same **virtual port**, a number that you choose between 0 and 65535. Do not use the port of your match, which normally is 7777 or one of the 31 numbers after it. This example uses 100.

**Get SteamCore Networking** gives you the object with the events and the nodes that look after connections.

### The player that waits

```text
When the player hosts
  > Create Listen Socket P2P
      Local Virtual Port   100
  > Manage Listen Socket (Target: SteamCore Networking)
      Listen Socket        the return value
      Accept Connections   on
```

![Blueprint graph: The player that waits, When the player hosts](images/bp-net-listen.png)

### The player that connects

```text
When the player joins
  > Connect P2P And Wait
      Identity Remote       Identity From Steam ID (the host's Steam ID)
      Remote Virtual Port   100
      On Success  > Manage Connection (Target: SteamCore Networking, Connection)
      On Failure  > Print String (Info.Message)
```

![Blueprint graph: The player that connects, When the player joins](images/bp-net-connect.png)

In a lobby, **Get Lobby Owner** gives you the host's Steam ID. Steam can still give an owner after the player has left the lobby, so do not use it to check whether the player is in the lobby. Use **Get Num Lobby Members** and **Get Lobby Member by Index**, and look for the player's own Steam ID.

### Both players

```text
To send
  > Send to Managed Connections (Target: SteamCore Networking)
      Data         Text To Networking Message ("Hello")
      Send Flags   8

On Message Received (assigned on SteamCore Networking)
  > Networking Message To Text (Message.Data)  > Print String
```

![Blueprint graph: Both players, To send](images/bp-net-send.png)

A message is bytes. **Text To Networking Message** and **Networking Message To Text** are for text. For anything else, decide what each byte means and write it down. **Never trust what another player sends.** Check the length and every value before you use it.

### What Manage does for you

When SteamCore manages a connection it reads its messages every frame, tells you when it opens and closes, and closes your end when the other side has left.

| Event | When |
|---|---|
| **On Connection Requested** | Somebody wants to connect, and **Accept Connections** is off. Answer with **Accept Connection** or **Close Connection** at once, because the other side does not wait long |
| **On Connection Opened** | Messages can be sent in both directions |
| **On Message Received** | One message. **Message > Connection** says from which connection |
| **On Connection Closed** | The other player left, or the connection was lost. **Info > End Reason** and **End Debug** say why. The last messages arrive before this event |

**On Connection Closed** runs once for each connection. It does not run when your own game closes the connection with **Close Connection** or **Close Listen Socket**, or cancels the node that waits for it. If a waiting node takes too long, SteamCore closes the connection and the event runs with **End Reason** 0.

**Stop Managing Connection** gives the connection back to you. SteamCore leaves it alone until you call **Manage Connection** again, or **Manage Listen Socket** on the listen socket that it came through.

If you do not let SteamCore manage a connection, you do these things yourself: listen to **On Steam Net Connection Status Changed Callback** in **SteamCoreNetworkingSocketsEvents**, read with **Receive Messages on Connection**, and call **Close Connection** even when the other side closed first.

## 3. The same in C++

Add `SteamCoreAPI` to your `Build.cs`. This Actor Component hosts, joins, sends text and cleans up. It expects to be the only part of the game that uses managed connections.

```cpp
#pragma once

#include "CoreMinimal.h"
#include "API/SteamCoreHandles.h"
#include "Components/ActorComponent.h"
#include "Networking/SteamCoreNetworkingMessageTypes.h"
#include "MatchLinkComponent.generated.h"

UCLASS()
class UMatchLinkComponent : public UActorComponent
{
	GENERATED_BODY()

public:
	void Host();
	void Join(const FSteamID& HostID);
	void StopJoining();
	void Say(const FString& Text);

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type Reason) override;

private:
	void HandleMessage(const FSteamCoreNetworkingMessage& Message);

	static constexpr int32 VirtualPort = 100;
	FSteamCoreListenSocket ListenSocket;
	int64 JoinOperation = 0;
};
```

```cpp
#include "MatchLinkComponent.h"
#include "Networking/SteamCoreNetworkingAsync.h"
#include "Networking/SteamCoreNetworkingConnections.h"
#include "Networking/SteamCoreNetworkingMessaging.h"
#include "Networking/SteamCoreNetworkingSubsystem.h"
#include "Runtime/SteamCoreOperations.h"

void UMatchLinkComponent::BeginPlay()
{
	Super::BeginPlay();
	if (USteamCoreNetworkingSubsystem* const Networking = USteamCoreNetworkingSubsystem::Get(this))
	{
		Networking->OnMessageReceivedNative.AddUObject(this, &UMatchLinkComponent::HandleMessage);
	}
}

void UMatchLinkComponent::EndPlay(const EEndPlayReason::Type Reason)
{
	StopJoining();
	if (USteamCoreNetworkingSubsystem* const Networking = USteamCoreNetworkingSubsystem::Get(this))
	{
		Networking->OnMessageReceivedNative.RemoveAll(this);
		for (const FSteamCoreNetConnection& Connection : Networking->GetManagedConnections())
		{
			USteamCoreNetworkingConnections::CloseConnection(this, Connection, 1000, TEXT("The player left"), true);
		}
	}
	if (ListenSocket.IsValid())
	{
		USteamCoreNetworkingConnections::CloseListenSocket(this, ListenSocket);
	}
	Super::EndPlay(Reason);
}

void UMatchLinkComponent::Host()
{
	ListenSocket = USteamCoreNetworkingConnections::CreateListenSocketP2P(this, VirtualPort, {});
	USteamCoreNetworkingSubsystem* const Networking = USteamCoreNetworkingSubsystem::Get(this);
	if (ListenSocket.IsValid() && Networking != nullptr)
	{
		Networking->ManageListenSocket(ListenSocket);
	}
}

void UMatchLinkComponent::Join(const FSteamID& HostID)
{
	const TWeakObjectPtr<UMatchLinkComponent> WeakThis(this);
	JoinOperation = FSteamCoreNetworkingAsync::ConnectP2P(this, FSteamCoreNetworkingIdentity::FromSteamID(HostID), VirtualPort, {}, 30.0f, [WeakThis](const FSteamCoreCallInfo& Info, const FSteamCoreNetworkingConnectResult& Result)
	{
		UMatchLinkComponent* const Self = WeakThis.Get();
		if (Self == nullptr)
		{
			return;
		}
		Self->JoinOperation = 0;
		if (!Info.bSucceeded)
		{
			UE_LOG(LogTemp, Warning, TEXT("Could not join: %s"), *Info.Message);
			return;
		}
		if (USteamCoreNetworkingSubsystem* const Networking = USteamCoreNetworkingSubsystem::Get(Self))
		{
			Networking->ManageConnection(Result.Connection);
		}
	});
}

void UMatchLinkComponent::StopJoining()
{
	if (JoinOperation != 0)
	{
		FSteamCoreOperations::Cancel(JoinOperation);
	}
}

void UMatchLinkComponent::Say(const FString& Text)
{
	if (USteamCoreNetworkingSubsystem* const Networking = USteamCoreNetworkingSubsystem::Get(this))
	{
		Networking->SendToManagedConnections(USteamCoreNetworkingMessaging::TextToNetworkingMessage(Text));
	}
}

void UMatchLinkComponent::HandleMessage(const FSteamCoreNetworkingMessage& Message)
{
	UE_LOG(LogTemp, Log, TEXT("%s"), *USteamCoreNetworkingMessaging::NetworkingMessageToText(Message.Data));
}
```

An answer arrives on the game thread, exactly once, and never before the function that asked has returned. The object that asked can be gone by then, so keep a weak pointer to it.

`FSteamCoreNetworkingAsync` has one function for each node in section 1. They return a number, and `FSteamCoreOperations::Cancel` with that number does the same as **Cancel** in Blueprint. Every event has a C++ version with `Native` at the end of the name.

## 4. Messages without a connection

**Send Message to User** sends to a Steam ID, and Steam opens and closes what is needed. It is the simplest way to send something now and then, for example an invitation or a chat line in a lobby.

```text
To send
  > Send Message to User
      Identity Remote   Identity From Steam ID (the other player)
      Data              Text To Networking Message ("Ready?")
      Send Flags        8
      Remote Channel    10

When the game starts
  > Start Receiving from Channel (Target: SteamCore Networking)   Channel 10
  > assign On Message Received

On Steam Networking Messages Session Request (SteamCoreNetworkingMessagesEvents)
  > is this player in my lobby?
      yes > Accept Session with User
      no  > Close Session with User
```

![Blueprint graph: Messages without a connection, To send, part 1 of 3](images/bp-net-messages-1.png)

![Blueprint graph: Messages without a connection, To send, part 2 of 3](images/bp-net-messages-2.png)

![Blueprint graph: Messages without a connection, To send, part 3 of 3](images/bp-net-messages-3.png)

- The first message from a new player waits until you answer the request. Sending something back to the player also accepts it.
- Only accept players that you expect. Anybody who owns your game can send a request.
- The request also comes for players in SteamCore's lobby voice. Accepting them does no harm.
- A conversation is shared by all channels. If lobby voice has already opened the conversation with a player, no request comes and your messages arrive at once. Check the sender of every message, and do not count on a request for each player.
- Let one of the two players send the first message, for example the one with the lowest Steam ID. If both send their first message at the same moment, Steam can stop the game for about a quarter of a second while it writes a warning file. All messages still arrive. Lobby voice already takes turns in this way.
- Choose your own channel numbers. Lobby voice uses channel 3303. You find the number under **Project Settings > Plugins > SteamCore 3 > Voice**. If your game reads a channel that voice takes over, SteamCore stops reading it for you and writes a warning.
- A channel is shared by everything that runs with the same Steam user. If two game instances read the same channel, each message goes to only one of them.
- **Close Session with User** ends the conversation with a player, also while lobby voice runs. If lobby voice talks with that same player, only the channels that your game has used are closed, and voice continues. An idle conversation ends by itself after a few minutes, and the next message starts it again.

## 5. Send well

### Send flags

**Make Networking Send Flags** makes the number for you. **Send Message to User**, **Send Message to Connection**, **Send to Managed Connections** and the messages for **Send Messages** start with 8, **Reliable**. Change it only when a message may be lost. **Send Message To Fake IP** starts with 0, because those messages are never reliable.

A **Send Message to User** or **Send Message to Connection** node that you placed with an earlier version started with 0, **Unreliable**. When the Blueprint is loaded or the node is refreshed, a node that still has 0 gets the new start value 8. Look at the pin once: if the message really may be lost, write 0 again. A number that you had changed to something else stays.

**Make Networking Send Flags** changes in the same way. Its **Send Type** started with **Unreliable** and now starts with **Reliable**. An old node that still has **Unreliable** becomes **Reliable**, also when it is connected to **Send Flags** on another node. Look at each of these nodes once, and choose **Unreliable** again where a message may be lost.

| Send type | What it means | Use it for |
|---|---|---|
| Reliable | Arrives, and in order | Chat, events, anything that matters. This is 8, the default |
| Reliable No Nagle | The same, but sent at once | The last message in a group |
| Unreliable | May be lost | Positions that you soon send again |
| Unreliable No Nagle | May be lost, sent at once | The last position in a frame |
| Unreliable No Delay | Is dropped if it cannot be sent right away | Voice and other things that are useless when they are late |

Steam waits a very short time to put small messages together. **No Nagle** skips that wait. **Flush Messages on Connection** sends what is waiting.

**Send Message to Connection** returns **OK** when Steam has taken the message. That does not mean that it has arrived. **Limit Exceeded** means that too much is waiting: send less, or wait. **Send Messages** sends many at once and tells you the result for each one.

### Several kinds of data on one connection

**Configure Connection Lanes** divides a connection into lanes, so that a large file does not hold up your chat. A lane with a lower priority number goes first. Lanes with the same number share by weight. The number of lanes can grow but never shrink.

### Many connections

**Create Poll Group**, **Set Connection Poll Group** and **Start Receiving from Poll Group** let a server read all its players from one place.

SteamCore reads at most 256 messages per frame, and takes turns between your connections. The rest wait for the next frame. **Set Max Messages Per Frame** changes it, from 1 to 4096.

### Options

**Create Listen Socket** and **Connect** have a list of **Options**, for example how long a connection may take. Make each one with **Make Networking Option (Integer)**, **(Integer64)**, **(Float)** or **(String)**.

**Set Config Value** changes an option later. **Networking Options Of Connection**, **Networking Options Of Listen Socket**, **Networking Options Of All Sockets** and **Global Networking Options** say what it applies to. **The last two also apply to SteamCore's own net driver and voice**, so prefer the first two.

Four options are only for development, because they turn off protection or invent a ping: **IP Allow Without Auth**, **IPLocal Host Allow Without Auth**, **Unencrypted** and **SDRClient Fake Cluster Ping**. Never ship a game with them.

Options that take a function are refused. SteamCore delivers those answers as events.

**Enable Diagnostics UI** is off. SteamCore turns it off when Steam starts, because a game can crash inside Steam when it closes shortly after a connection has ended while this option is on. Steam's own network window therefore does not show the connections of your game. You can turn the option on with **Set Config Value** while you look for a problem. Do not do that in a game you ship.

## 6. Dedicated servers

On a dedicated server the same nodes use the server's own Steam login. Wait until the server is logged on to Steam, except where this section says something else.

### Through an IP address

The server calls **Create Listen Socket IP** with an empty address and a port, and **Manage Listen Socket**. The player calls **Connect By IP Address And Wait**. The port must be open in the server's firewall. Everybody who connects sees the server's address.

### Fake IP

Steam can give a server an address that is not real. The traffic goes through Steam's network, and nobody sees where the server is.

The server must ask for the address after Steam has started, but before the server logs on. With **SteamCore Game Server** there is one place for that: the function that gives the server's token. So the server needs a token, see [Dedicated Servers](../multiplayer/dedicated-servers.md#a-server-that-keeps-its-steam-id). A server that logs on anonymously has no such place.

```text
Before you start the server
  > Set Token Provider           Provider: your function Give Token

Give Token (a function that returns a String)
  > Begin Async Request Fake IP  Num Ports 1
  > Return Node                  Return Value: your token

On Server Logged on
  > Request Fake IP And Wait     Num Ports 1
      On Success  > Create Listen Socket P2PFake IP   Idx Fake Port 0
```

![Blueprint graph: Fake IP, Before you start the server, part 1 of 2](images/bp-net-fakeip-1.png)

![Blueprint graph: Fake IP, Before you start the server, part 2 of 2](images/bp-net-fakeip-2.png)

- Set **Logon** to **Token** in the config that you start the server with, and turn **Start Game Server Automatically** off.
- **Request Fake IP And Wait** does not ask again. It waits for the answer to the question that **Give Token** asked.
- **Give Token** must return the token at once. It cannot wait for anything.
- Never write the token in the Blueprint. Read it from the place where you keep your secrets.
- A server with a Fake IP has not been tested on real Steam yet.

A server can have up to 4 ports. **Result > Ports** always has 8 numbers, and the ones that are not used are 0. Players connect to the fake address with **Connect By IP Address And Wait**.

**Create Fake UDP Port** is for a network protocol that you already have and that sends ordinary UDP packets. Keep the object in a variable. When nothing refers to it, it is closed. These messages are never reliable, and they should not be larger than 1200 bytes.

### Servers in Valve's data centers

This needs an agreement with Valve. Without it these nodes fail.

| Who | Does what |
|---|---|
| The server | **Create Hosted Dedicated Server Listen Socket**. Valve sets the environment variable `SDR_LISTEN_PORT` for the server |
| The server | **Get Hosted Dedicated Server Address** or **Get Game Coordinator Server Login**, and sends the result to your own backend |
| Your backend | Checks the login and makes a ticket with Valve's Game Coordinator SDK, which is not part of this plugin |
| The player | **Received Relay Auth Ticket** with the ticket, and then **Connect To Hosted Dedicated Server And Wait** |

**Get Certificate Request** and **Set Certificate** are for servers that get their certificate in another way than from Steam. Treat tickets, logins and certificates as secrets. SteamCore never writes them to the log.

## 7. Your own signaling

Two players must exchange a few small messages before they can connect directly. Steam normally carries them. With your own signaling, your game carries them, for example through your own web server.

A **Route** is a text that you choose. It tells you where a signal should go, for example a player's name in your own system.

```text
To connect
  > Connect P2PCustom Signaling    Route "player-7", Peer Identity, Remote Virtual Port

On Signal (SteamCore Networking)
  > send Signal.Data to the player that Signal.Route names

When data arrives from the other player
  > Received P2PCustom Signal      Route = where answers should go, Signal = the data
      New Connections           Accept, Wait, Reject or Ignore
```

![Blueprint graph: Your own signaling, To connect, part 1 of 2](images/bp-net-signal-1.png)

![Blueprint graph: Your own signaling, To connect, part 2 of 2](images/bp-net-signal-2.png)

- **Accept** lets a new connection in, and **Wait** keeps it until you call **Accept Connection**. **Reject** tells the other side no. **Ignore** says nothing.
- A signal that belongs to a connection you already have is not affected by the choice.
- Signals may arrive late, twice or not at all. Steam sends them again. Do not send them through something slow.
- In C++, `ConnectP2PCustomSignalingNative` and `ReceivedP2PCustomSignalNative` take functions of your own, so that you can decide for each request.

## 8. Ping and data centers

Steam can say how far away a host is before anybody connects. The host sends a short text with its **ping location**, and the other player compares it with their own.

```text
The host, when the lobby is made
  > Wait for Ping Data
      On Success  > save Ping Data: Location in the lobby
      On Failure  > Print String    Info: Message

The player, for each lobby in the list
  > Get Ping to Host    Host Location: the text from the lobby
```

![Blueprint graph: Ping and data centers, The host, when the lobby is made](images/bp-net-ping.png)

| Node | Does |
|---|---|
| **Wait for Ping Data** | Waits until Steam has measured, and gives the location. **Max Age Seconds** is how old the data may be |
| **Get Ping Data** | The location, its age and its state at once. It does not start a measurement |
| **Get Ping to Host** | The estimated ping from this computer to a host |
| **Get Ping Between Hosts** | The estimated ping between two other computers, for example to choose the best host |
| **Is Measuring Ping** | If Steam measures now |
| **Refresh Ping Data** | Starts a new measurement if the data is too old. It is *true* when the data is fresh enough |

- **With Unreal's sessions or the finished menu you do not need this.** The host publishes its location in the lobby by itself, and each search result has the ping in **Ping in Ms**. Use the nodes for lobbies that you make yourself.
- The result is an estimate in milliseconds. It is -1 when Steam does not know.
- Measuring takes some seconds the first time, so start it in the menu.
- Do not measure often. Five minutes is a good **Max Age Seconds**. The player's place in the network does not change during a game.
- The text says roughly where the host is in the network. It has no IP address and no name.
- Local matchmaking in the editor has no ping data. The ping is -1, and the node says why.

In C++, include `Networking/SteamCorePing.h` and use `USteamCorePing` and `FSteamCorePingAsync::WaitForPingData`.

The nodes in **SteamCore > NetworkingUtils**, such as **Get Local Ping Location** and **Parse Ping Location String**, are Steam's own functions, one node for each.

**Get Networking Data Centers** lists Valve's data centers with the ping to each one. **POP ID To Code** gives the short name, for example `sto` for Stockholm.

## 9. What SteamCore 3 already does

| Part | What it uses | What it means for you |
|---|---|---|
| The net driver, **SteamCore3Sockets** | Its own listen socket and connections, on the port of the match | Replication and RPCs go through Steam. Do not build your own copy of that. [Steam Diagnostics](../getting-started/diagnostics.md) shows its route, ping and packet loss |
| Voice chat | One message channel for the lobby | Leave that channel alone |
| Steam Runtime | Calls Steam every frame and delivers its events | You never call **Run Callbacks** |

Your connections and SteamCore's live side by side. Closing yours does not affect the match, and losing the match does not close yours.

## 10. Settings and Steamworks

There are no settings of its own to turn on. Two settings under **Project Settings > Plugins > SteamCore 3** matter:

| Setting | What it does here |
|---|---|
| **Enable Local Matchmaking in PIE** | When it is on, everything in this guide is off in the editor |
| **Async Timeout Seconds** | Used when **Timeout Seconds** is negative |

In Steamworks, connections between players need nothing more than your App ID. Servers in Valve's data centers need an agreement with Valve.

## 11. Every Steam call

Under **SteamCore > Networking Sockets**, **Networking Messages**, **Networking Utils** and **Networking** you find one node for each call in Steam's own interfaces, with the names from Steam's documentation.

The nodes marked **(Deprecated)** are Steam's oldest interface, `ISteamNetworking`. They are there so that an old game can keep working. Valve can remove it. Use **Send Message to User** instead of **Send P2PPacket**, and connections instead of its sockets.

## 12. When something does not work

Begin with the log. A line that ends with **Nothing was sent to Steam** means that SteamCore stopped the call, and it says why.

| Message or problem | Usual reason and what to do |
|---|---|
| … local matchmaking in PIE runs without Steam … | Turn off **Enable Local Matchmaking in PIE**, start Steam and press Play again, or test the packaged game |
| … was not created or received by the game | The connection was never opened here, or it came from the Steamworks SDK directly |
| … has been closed | The handle is old. Clear your variable in **On Connection Closed** |
| … belongs to … | It is SteamCore's own. Use what your game has opened |
| Steam did not open the listen socket | The port is probably in use. Choose another one |
| Steam did not start the connection | Check the Steam ID or the address, and the options |
| The connection times out | The other player is not listening on the same virtual port, or did not accept in time. Both need the same App ID |
| **Wait For Relay Network** fails | No internet connection, Steam is in offline mode, or a firewall stops UDP |
| Messages are sent but never arrive | Nobody reads. Use **Manage Connection** or **Start Receiving from …** on the receiving side |
| Messages to a user never arrive | The receiver has not accepted the session, or reads another channel |
| A flag, a lane, a port or a reason is refused | The text says which values are allowed. A close reason is 0, or between 1000 and 2999 |
| It needs the Steam game server, which only a dedicated server has | The node is only for dedicated servers |

### See what Steam is doing

**Set Debug Output** with **Msg** or **Verbose** writes Steam's own explanation to the log, and to **On Debug Output**. Turn it off again with **None**. **The text comes from Steam and can hold network addresses**, so look through a log before you share it.

**Tools > SteamCore 3 > Diagnostics > Features** has the section **Networking calls** as soon as your game has opened something or a call has failed. It shows the relay network, the number of connections and messages, the last problem and what to do. It never shows addresses, Steam IDs or what you send. In C++, `GetReport()` on `USteamCoreNetworkingSubsystem` gives you the same.

The last problem belongs to one game instance. The numbers for SteamCore's own connections and for lost debug lines are for the whole process.

## 13. Limits

| What | Limit |
|---|---|
| One message | 512 KB |
| One message through a fake UDP port | 4096 bytes, and 1200 is recommended |
| Messages in one read | 4096 |
| Lanes on a connection | 255 |
| Ports for a fake IP | 4 |
| The text when you close a connection | 127 bytes |
| Tickets and certificates | 64 KB |
| Waiting lines of debug output | 512. Older lines are kept, and new ones are counted as lost |

SteamCore remembers a closed connection for 60 seconds, so that a late call gets a clear answer.

## 14. Leave it out

Nothing in this guide starts by itself. If you do not use the nodes, no connections are opened, no messages are read and nothing is written to the log. The net driver and voice work without them.

## 15. Not tested yet

- Messages, sockets, a connection set up with custom signaling, and the older networking calls have been tested between two accounts on real Steam. A connection by IP address has only been tested inside one game on one computer. Not every node has been tested there. Test the parts that you use with two accounts on two computers before release.
- Dedicated servers and Valve's hosted servers have not been run.
- For fake IP, real Steam has given the game an address and ports, and a listen socket was opened on one of them. No player has connected to a fake IP address yet.
- The format of **Get Game Coordinator Server Login** is not described in the Steamworks SDK. It has been compared with the header in Valve's Game Coordinator SDK, and every field, size and offset is the same. It has not been tested with a real login.
