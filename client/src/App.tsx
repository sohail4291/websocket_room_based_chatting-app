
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

        ws.onopen = () => {
            console.log("Connected to server");
        };

        ws.onmessage = (event) => {

            const data = JSON.parse(event.data);

            if (data.type === 'joined') {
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

    // JOIN ROOM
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

    // SEND MESSAGE
    const sendMessage = () => {

        const message = inputRef.current?.value.trim();

        if (
            socket?.readyState === WebSocket.OPEN &&
            currentRoom &&
            message
        ) {

            socket.send(JSON.stringify({
                type: "chat",
                message
            }));

            if(inputRef.current?.value !== "") {
                inputRef.current.value = "";
            }
        }
    };

    return (
        <>
            <h2>WebSocket Chat Rooms</h2>

            <input
                ref={roomRef}
                placeholder="Enter room name"
            />

            <button onClick={joinRoom}>
                Join Room
            </button>

            <h3>Current Room: {currentRoom || "Not joined"}</h3>

            <input
                ref={inputRef}
                placeholder="Enter message"
            />

            <button onClick={sendMessage}>
                Send
            </button>

            <h3>Messages</h3>

            {messages.map((msg, index) => (
                <p key={index}>
                    [{msg.room}] {msg.userId}: {msg.message}
                </p>
            ))}
        </>
    );
}

export default App;
