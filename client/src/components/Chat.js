import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:4000");

function Chat({ username }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const [users, setUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    socket.emit("user_join", username);

    socket.on("receive_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("user_join", ({ username: name }) => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), system: true, text: `${name} đã tham gia phòng chat` },
      ]);
    });

    socket.on("user_leave", ({ username: name }) => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), system: true, text: `${name} đã rời phòng chat` },
      ]);
    });

    socket.on("users_list", (userList) => {
      setUsers(userList);
    });

    socket.on("typing", ({ username: name }) => {
      setTypingUser(name);
    });

    socket.on("stop_typing", () => {
      setTypingUser("");
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_join");
      socket.off("user_leave");
      socket.off("users_list");
      socket.off("typing");
      socket.off("stop_typing");
    };
  }, [username]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("send_message", { text });
    socket.emit("stop_typing");
    setText("");
  };

  const handleTyping = () => {
    socket.emit("typing");
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop_typing");
    }, 1500);
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chat-container">
      <div className="sidebar">
        <h2>Người dùng ({users.length})</h2>
        <ul className="user-list">
          {users.map((user, i) => (
            <li key={i}>
              <span className="dot"></span>
              {user} {user === username && "(bạn)"}
            </li>
          ))}
        </ul>
      </div>

      <div className="chat-main">
        <div className="chat-header">Phòng Chat - {username}</div>

        <div className="chat-messages">
          {messages.map((msg) =>
            msg.system ? (
              <div key={msg.id} className="system-message">
                {msg.text}
              </div>
            ) : (
              <div
                key={msg.id}
                className={`message ${msg.username === username ? "own" : ""}`}
              >
                <div className="meta">
                  <span className="username">{msg.username}</span>
                  <span className="time">{formatTime(msg.timestamp)}</span>
                </div>
                <div className="text">{msg.text}</div>
              </div>
            )
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="typing-indicator">
          {typingUser && `${typingUser} đang nhập...`}
        </div>

        <form className="chat-input" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Nhập tin nhắn..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              handleTyping();
            }}
            autoFocus
          />
          <button type="submit">Gửi</button>
        </form>
      </div>
    </div>
  );
}

export default Chat;
