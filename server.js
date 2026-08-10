const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

// HTTP server aur WebSockets dono setup kar rahe hain
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('Ghost connected:', socket.id);

  // 1. Target Room Join Karna
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`Ghost ${socket.id} joined secure room: ${roomId}`);
    // Room mein pehle se maujud logon ko alert karo
    socket.to(roomId).emit('user-joined', socket.id);
  });

  // 2. Secret Envelopes (WebRTC Data) pass karna
  // Jab ek phone dusre ko 'Offer' bhejta hai
  socket.on('offer', (payload) => {
    io.to(payload.target).emit('offer', payload);
  });

  // Jab dusra phone 'Answer' bhejta hai
  socket.on('answer', (payload) => {
    io.to(payload.target).emit('answer', payload);
  });

  // Phones ko ek dusre ka rasta (IP) batane ke liye
  socket.on('ice-candidate', (incoming) => {
    io.to(incoming.target).emit('ice-candidate', incoming.candidate);
  });

  // Connection tootne par
  socket.on('disconnect', () => {
    console.log('Ghost vanished:', socket.id);
  });
});

// Server Start Command
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Blackout P2P Signaling Server is LIVE on port ${PORT}`);
});
