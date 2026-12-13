
# WebSocket Room-Based Chat Application

A real-time chat application built using **React, TypeScript, Node.js, and WebSockets (`ws`)**. Users can join different chat rooms and exchange messages in real time. Messages are broadcast only to users connected to the same room.

## 1. Features

- Real-time, bidirectional communication using WebSockets.
- Create and join chat rooms dynamically.
- Send messages to users in the same room.
- Display incoming messages without refreshing the page.
- Track each client's room membership.
- Handle client disconnections and remove inactive connections.
- Support multiple rooms simultaneously.

## 2. Tech Stack

| Technology    | Purpose                    |
| ------------- | -------------------------- |
| React         | Frontend UI                |
| TypeScript    | Type safety                |
| Node.js       | Backend runtime            |
| `ws`        | WebSocket server           |
| WebSocket API | Browser-side communication |

## 3. Architecture

```text
                 React Client
                      |
                      | WebSocket Connection
                      |
                      v
              WebSocket Server
                 (Port 8080)
                      |
                Message Handler
                      |
             +--------+--------+
             |                 |
          Join Room         Chat Message
             |                 |
             v                 v
        Room Management    Find User's Room
             |                 |
             v                 v
       rooms Map          Get Room Members
                               |
                               v
                         Broadcast Message
                               |
                  +------------+------------+
                  |            |            |
                User A       User B       User C
```

## 4. Project Structure

```text
websocket-chat/
│
├── backend/
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── App.css
    │   └── main.tsx
    ├── package.json
    └── index.html
```

## 5. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install ws
npm install -D typescript tsx @types/node @types/ws
```

Start the WebSocket server:

```bash
npx tsx src/index.ts
```

The WebSocket server listens on:

```text
ws://localhost:8080
```

## 6. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm run dev
```

Open the URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 7. WebSocket Communication Protocol

The client and server communicate using JSON messages.

### A. Join Room

Client sends:

```json
{
  "type": "join",
  "room": "developers"
}
```

Server responds:

```json
{
  "type": "joined",
  "room": "developers"
}
```

### B. Send Chat Message

Client sends:

```json
{
  "type": "chat",
  "message": "Hello everyone!"
}
```

Server broadcasts:

```json
{
  "type": "message",
  "room": "developers",
  "message": "Hello everyone!",
  "userId": "User1"
}
```

### C. Error Response

Server responds:

```json
{
  "type": "error",
  "message": "Join a room before sending messages."
}
```

## 8. Understanding Room Management

The backend uses a JavaScript `Map` to manage rooms.

```ts
const rooms = new Map<string, Set<CustomWebSocket>>();
```

Example:

```text
rooms
 |
 +-- developers
 |      |
 |      +-- User A Socket
 |      +-- User B Socket
 |
 +-- testers
        |
        +-- User C Socket
        +-- User D Socket
```

**Why Map?**

A Map stores room names as keys and their connected WebSocket clients as values.

**Why Set?**

A Set stores unique WebSocket connections, preventing the same socket from being added multiple times to a room.

## 9. Important WebSocket Concepts

| Concept             | Explanation                                |
| ------------------- | ------------------------------------------ |
| `WebSocketServer` | Creates the WebSocket server.              |
| `connection`      | Event triggered when a client connects.    |
| `message`         | Event triggered when a client sends data.  |
| `socket.send()`   | Sends data to a connected client.          |
| `socket.close()`  | Closes a WebSocket connection.             |
| `readyState`      | Represents the current connection state.   |
| `socket.room`     | Custom property storing the client's room. |
| `Map`             | Maintains room-to-client mappings.         |
| `Set`             | Stores unique clients in each room.        |
| `close` event     | Handles client disconnection.              |

## 10. How the Application Works

1. The React application establishes a WebSocket connection with the Node.js server.
2. The user enters a room name and clicks **Join Room**.
3. The frontend sends a `join` event with the room name.
4. The backend creates the room if it does not exist.
5. The backend adds the client's socket to the room's Set.
6. The backend stores the room name on the socket.
7. When the user sends a message, the frontend sends a `chat` event.
8. The backend identifies the sender's room.
9. The backend broadcasts the message to connected clients in that room.
10. When a client disconnects, the backend removes its socket from the room.

## 11. Example Scenario

Suppose four users connect to the application.

| User   | Room       |
| ------ | ---------- |
| User A | Developers |
| User B | Developers |
| User C | Testers    |
| User D | Testers    |

If User A sends:

```text
Hello Developers!
```

Only User A and User B receive the message.

Users C and D do not receive it because they belong to a different room.

## 12. Future Improvements

- User authentication using JWT.
- Private messaging between users.
- Support joining multiple rooms.
- Display online users in each room.
- Typing indicators.
- Message timestamps.
- Persistent chat history using PostgreSQL or MongoDB.
- Reconnection handling.
- Message validation and rate limiting.
- Deploy backend and frontend to production.

## 13. Security Considerations

This project is intended as a learning implementation. Before production deployment:

- Authenticate WebSocket connections.
- Derive user identity from a verified JWT instead of trusting a client-supplied `userId`.
- Validate incoming JSON payloads.
- Restrict allowed origins.
- Use `wss://` instead of `ws://` in production.
- Add message-size limits and rate limiting.
- Handle malformed messages and unexpected disconnections.

---

**Project Goal:** Understand WebSocket fundamentals, persistent connections, event-driven communication, room management, and real-time message broadcasting using Node.js and React.
