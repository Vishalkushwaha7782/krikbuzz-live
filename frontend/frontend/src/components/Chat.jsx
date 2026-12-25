import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function Chat() {
  const { id } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let socket;
    let active = true;

    const addMessage = (newMessage) => {
      setMessages((previous) => {
        if (previous.some((message) => message._id === newMessage._id)) {
          return previous;
        }
        return [...previous, newMessage];
      });
    };

    const loadChat = async () => {
      try {
        const { data } = await api.get(`/matches/${id}/chat`);

        if (!active) return;

        setMessages(data.messages || []);

        socket = new WebSocket(
          `${import.meta.env.VITE_WS_URL || "ws://localhost:5000"}/ws?matchId=${id}&since=999999999`,
        );

        socket.onmessage = (event) => {
          if (!active) return;

          const eventData = JSON.parse(event.data);

          if (eventData.type === "chat") {
            addMessage(eventData.chat);
          }
        };

        socket.onerror = () => {
          if (active) setError("Chat connection failed.");
        };
      } catch (err) {
        if (active) setError("Unable to load chat.");
      }
    };

    loadChat();

    return () => {
      active = false;
      if (socket) socket.close();
    };
  }, [id]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    try {
      setError("");

      const { data } = await api.post(`/matches/${id}/chat`, {
        text: text.trim(),
      });

      setMessages((previous) => {
        if (previous.some((message) => message._id === data.chat._id)) {
          return previous;
        }
        return [...previous, data.chat];
      });

      setText("");
    } catch (err) {
      setError(err.response?.data?.message || "Message could not be sent.");
    }
  };

  return (
    <section className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-4">Live Fan Chat</h2>

      <div className="h-64 overflow-y-auto space-y-3 mb-4">
        {messages.map((message) => (
          <div key={message._id} className="bg-slate-800 rounded-lg p-3">
            <p className="text-green-400 text-sm font-bold">
              {message.userName}
            </p>
            <p className="text-slate-200">{message.text}</p>
          </div>
        ))}

        {messages.length === 0 && (
          <p className="text-slate-400">No messages yet. Start chatting!</p>
        )}
      </div>

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Write a message..."
          className="flex-1 min-w-0 bg-slate-800 rounded-lg p-3 outline-none"
        />

        <button
          type="submit"
          className="bg-green-500 text-black font-bold px-5 rounded-lg"
        >
          Send
        </button>
      </form>
    </section>
  );
}
