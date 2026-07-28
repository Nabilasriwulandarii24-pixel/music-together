{
  "name": "music-together",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2"
  }
}
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let rooms = {};

io.on("connection", (socket) => {
  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        isPlaying: false,
        time: 0,
        videoId: "dQw4w9WgXcQ"
      };
    }

    socket.emit("sync", rooms[roomId]);
  });

  socket.on("play", (roomId) => {
    rooms[roomId].isPlaying = true;
    io.to(roomId).emit("play");
  });

  socket.on("pause", (roomId) => {
    rooms[roomId].isPlaying = false;
    io.to(roomId).emit("pause");
  });

  socket.on("seek", ({ roomId, time }) => {
    rooms[roomId].time = time;
    io.to(roomId).emit("seek", time);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0");
<!DOCTYPE html>
<html>
<head>
  <title>Music Together</title>
</head>
<body>
  <h2>🎧 Music Together</h2>

  <input id="room" placeholder="Room ID">
  <button onclick="join()">Join</button>

  <div id="player"></div>

  <button onclick="play()">Play</button>
  <button onclick="pause()">Pause</button>

  <script src="/socket.io/socket.io.js"></script>
  <script src="https://www.youtube.com/iframe_api"></script>
  <script src="app.js"></script>
</body>
</html>
const socket = io();
let player;
let roomId;

function onYouTubeIframeAPIReady() {
  player = new YT.Player("player", {
    height: "200",
    width: "300",
    videoId: "dQw4w9WgXcQ"
  });
}

function join() {
  roomId = document.getElementById("room").value;
  socket.emit("joinRoom", roomId);
}

function play() {
  socket.emit("play", roomId);
}

function pause() {
  socket.emit("pause", roomId);
}

socket.on("play", () => player.playVideo());
socket.on("pause", () => player.pauseVideo());
socket.on("seek", (t) => player.seekTo(t, true));

socket.on("sync", (state) => {
  player.loadVideoById(state.videoId);
  player.seekTo(state.time, true);

  state.isPlaying ? player.playVideo() : player.pauseVideo();
});