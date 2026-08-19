const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

const users = new Map();

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on("user_join", (username) => {
    users.set(socket.id, username);
    io.emit("user_join", { username, timestamp: new Date() });
    io.emit("users_list", Array.from(users.values()));
    console.log(`${username} joined the chat`);
  });

  socket.on("send_message", (data) => {
    const message = {
      id: Date.now(),
      username: users.get(socket.id) || "Anonymous",
      text: data.text,
      timestamp: new Date(),
    };
    io.emit("receive_message", message);
  });

  socket.on("typing", () => {
    const username = users.get(socket.id);
    if (username) {
      socket.broadcast.emit("typing", { username });
    }
  });

  socket.on("stop_typing", () => {
    const username = users.get(socket.id);
    if (username) {
      socket.broadcast.emit("stop_typing", { username });
    }
  });

  socket.on("disconnect", () => {
    const username = users.get(socket.id);
    users.delete(socket.id);
    if (username) {
      io.emit("user_leave", { username, timestamp: new Date() });
      io.emit("users_list", Array.from(users.values()));
      console.log(`${username} left the chat`);
    }
  });
});

app.get("/", (req, res) => {
  res.send("Chat Server is running");
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
