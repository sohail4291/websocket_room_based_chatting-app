
import { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [currentRoom, setCurrentRoom] = useState("");

    const roomRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const ws = new WebSocket("ws://localhost:8080");

        setSocket(ws);

        ws.onopen = () => console.log("Connected to server");

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === "joined") {
                setCurrentRoom(data.room);
                setMessages([]);
            }

            if (data.type === "message") {
                setMessages((prev) => [...prev, data]);
            }

            if (data.type === "error") {
                console.log(data.message);
            }
        };

        return () => ws.close();
    }, []);

    const joinRoom = () => {
        const room = roomRef.current?.value.trim();

        if (socket?.readyState === WebSocket.OPEN && room) {
            socket.send(JSON.stringify({
                type: "join",
                room,
                userId: "User1"
            }));
        }
    };

    const sendMessage = () => {
        const message = inputRef.current?.value.trim();

        if (socket?.readyState === WebSocket.OPEN && currentRoom && message) {
            socket.send(JSON.stringify({
                type: "chat",
                message
            }));

            inputRef.current.value = "";
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">

            <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="bg-slate-800 px-6 py-5 border-b border-slate-700">
                    <h1 className="text-2xl font-bold tracking-tight">
                        WebSocket Chat
                    </h1>

                    <p className="text-sm text-slate-400 mt-1">
                        Real-time messaging application
                    </p>
                </div>

                {/* Room Section */}
                <div className="p-6 border-b border-slate-800">
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                        Join a Chat Room
                    </label>

                    <div className="flex gap-3">
                        <input
                            ref={roomRef}
                            placeholder="Enter room name"
                            className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                        />

                        <button
                            onClick={joinRoom}
                            className="bg-indigo-600 hover:bg-indigo-500 px-5 py-3 rounded-lg text-sm font-semibold transition"
                        >
                            Join Room
                        </button>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${socket?.readyState === WebSocket.OPEN ? "bg-green-500" : "bg-red-500"}`}></span>

                        <span className="text-sm text-slate-400">
                            {socket?.readyState === WebSocket.OPEN ? "Connected" : "Disconnected"}
                        </span>

                        <span className="ml-auto text-sm text-slate-400">
                            Room: <span className="text-indigo-400 font-semibold">{currentRoom || "Not joined"}</span>
                        </span>
                    </div>
                </div>

                {/* Messages */}
                <div className="p-6">
                    <h2 className="text-lg font-semibold mb-4">
                        Messages
                    </h2>

                    <div className="h-80 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">

                        {messages.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                                No messages yet. Join a room and start chatting.
                            </div>
                        ) : (
                            messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className="bg-slate-800 rounded-lg p-3 border border-slate-700"
                                >
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-indigo-400 text-sm font-semibold">
                                            {msg.userId}
                                        </span>

                                        <span className="text-xs text-slate-500">
                                            {msg.room}
                                        </span>
                                    </div>

                                    <p className="text-sm text-slate-200 break-words">
                                        {msg.message}
                                    </p>
                                </div>
                            ))
                        )}

                    </div>

                    {/* Send Message */}
                    <div className="flex gap-3 mt-4">
                        <input
                            ref={inputRef}
                            placeholder="Type your message..."
                            onKeyDown={(e) => {
                                if (e.key === "Enter") sendMessage();
                            }}
                            disabled={!currentRoom}
                            className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition disabled:opacity-50"
                        />

                        <button
                            onClick={sendMessage}
                            disabled={!currentRoom}
                            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-semibold text-sm transition"
                        >
                            Send
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-800 text-center">
                    <p className="text-xs text-slate-500">
                        Powered by WebSockets
                    </p>
                </div>

            </div>
        </div>
    );
}

export default App;
