
import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });

const rooms = new Map<string, Set<CustomWebSocket>>();

interface CustomWebSocket extends WebSocket {
    room?: string;
    userId?: string;
}

type Payload =
    | { type: "join"; room: string; userId: string }
    | { type: "chat"; message: string };

wss.on("connection", (socket: CustomWebSocket) => {

    console.log("Server connected");

    socket.on("error", () => {
        console.log("Error in connection");
    });

    socket.on("message", (data) => {

        const payload: Payload = JSON.parse(data.toString());

        // JOIN ROOM
        if (payload.type === "join") {

            const room = payload.room.toLowerCase();

            // Remove from previous room
            if (socket.room) {
                rooms.get(socket.room)?.delete(socket);
            }

            // Create room if it doesn't exist
            if (!rooms.has(room)) {
                rooms.set(room, new Set());
            }

            // Assign user details
            socket.room = room;
            socket.userId = payload.userId;

            // Add user to room
            rooms.get(room)!.add(socket);

            socket.send(JSON.stringify({
                type: "joined",
                room,
                message: `Joined ${room} room`
            }));

            console.log(`${socket.userId} joined ${room}`);
        }

        // SEND CHAT MESSAGE
        if (payload.type === "chat") {

            const room = socket.room;

            if (!room) {
                socket.send(JSON.stringify({
                    type: "error",
                    message: "Join a room first"
                }));
                return;
            }

            const users = rooms.get(room);

            users?.forEach((user) => {

                if (user.readyState === WebSocket.OPEN) {

                    user.send(JSON.stringify({
                        type: "message",
                        room,
                        userId: socket.userId,
                        message: payload.message
                    }));

                }
            });
        }
    });

    // DISCONNECT
    socket.on("close", () => {

        if (socket.room) {
            const users = rooms.get(socket.room);

            users?.delete(socket);

            if (users?.size === 0) {
                rooms.delete(socket.room);
            }
        }

        console.log("Client disconnected");
    });
});

console.log("WebSocket server running on port 8080");
