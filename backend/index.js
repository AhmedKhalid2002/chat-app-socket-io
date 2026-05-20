import express from 'express';
import { Server } from 'socket.io';

const app = express();

const server = app.listen(3000, () => {
  console.log('Server is running on port 3000');
});

const io = new Server(server, {
  cors: { origin: '*' },
});

const users = {};

io.use((socket, next) => {
  const user = socket.handshake.auth.username;

  if (!user) {
    return next(new Error('Authentication error'));
  }

  socket.user = user;

  next();
});

io.on('connection', (socket) => {
  console.log(socket.user, 'connected');

  // save user
  users[socket.user] = socket.id;

  // send all users
  io.emit('users', Object.keys(users));

  // receive private message
  socket.on('message', ({ to, message }) => {
    const targetSocketId = users[to];

    if (targetSocketId) {
      io.to(targetSocketId).emit('message', {
        user: socket.user,
        message,
      });

      // send message to sender too
      socket.emit('message', {
        user: socket.user,
        message,
      });
    }
  });

  // disconnect
  socket.on('disconnect', () => {
    delete users[socket.user];

    io.emit('users', Object.keys(users));

    console.log(socket.user, 'disconnected');
  });
});