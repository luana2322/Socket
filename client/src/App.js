import React, { useState } from "react";
import Chat from "./components/Chat";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setJoined(true);
    }
  };

  if (!joined) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>Socket Chat</h1>
          <p>Tham gia phòng chat</p>
          <form onSubmit={handleJoin}>
            <input
              type="text"
              placeholder="Nhập tên của bạn..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />
            <button type="submit">Tham gia</button>
          </form>
        </div>
      </div>
    );
  }

  return <Chat username={username} />;
}

export default App;
