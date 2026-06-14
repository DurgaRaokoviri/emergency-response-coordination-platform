export const setupSocket = (io) => {
  
  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

   
    socket.on('register_user', (userId) => {
      if (!userId) return;
      socket.userId = String(userId);

      if (!connectedUsers.has(socket.userId)) {
        connectedUsers.set(socket.userId, new Set());
      }
      connectedUsers.get(socket.userId).add(socket.id);

      
      io.emit('online_users', Array.from(connectedUsers.keys()));
      console.log(`User ${socket.userId} registered (socket: ${socket.id})`);
    });

    
    socket.on('join_emergency', (emergencyId) => {
      if (emergencyId) socket.join(`emergency_${emergencyId}`);
    });

    socket.on('leave_emergency', (emergencyId) => {
      if (emergencyId) socket.leave(`emergency_${emergencyId}`);
    });

    socket.on('disconnect', (reason) => {
      if (socket.userId) {
        const userSockets = connectedUsers.get(socket.userId);
        if (userSockets) {
          userSockets.delete(socket.id);
          
          if (userSockets.size === 0) {
            connectedUsers.delete(socket.userId);
          }
        }
        io.emit('online_users', Array.from(connectedUsers.keys()));
      }
      console.log(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};
