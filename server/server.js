const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

console.log('signaling server is starting');

// when a user connects
io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  // user joins a room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`${socket.id} joined room: ${roomId}`);
    
    // Tell others in the room
    socket.to(roomId).emit('user-joined', socket.id);
  });

  // forward offer
  socket.on('offer', (data) => {
    console.log('forwarding offer from', socket.id, 'to', data.target);
    io.to(data.target).emit('offer', {
      offer: data.offer,
      sender: socket.id
    });
  });

  // forward answer
  socket.on('answer', (data) => {
    console.log('forwarding answer from', socket.id, 'to', data.target);
    io.to(data.target).emit('answer', {
      answer: data.answer,
      sender: socket.id
    });
  });

  // forward ICE candidates
  socket.on('ice-candidate', (data) => {
    console.log('forwarding ICE candidate from', socket.id, 'to', data.target);
    io.to(data.target).emit('ice-candidate', {
      candidate: data.candidate,
      sender: socket.id
    });
  });

  // user disconnects
  socket.on('disconnect', () => {
    console.log('user disconnected:', socket.id);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`signaling server running on http://localhost:${PORT}`);
});