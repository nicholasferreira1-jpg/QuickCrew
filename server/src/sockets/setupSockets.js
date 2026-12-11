const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/auth');
const { jobEvents } = require('../events/jobEvents');
const { LiveUpdates } = require('../notifications/LiveUpdates');

function setupSockets(httpServer) {
    const io = new Server(httpServer, { cors: { origin: '*' } });

    // Reads the same sign-in token the API uses, to know which user each connection belongs to
    io.use((socket, next) => {
        try {
            const payload = jwt.verify(socket.handshake.auth.token, getJwtSecret());
            socket.data.userId = payload.id;
        } catch (error) {
            socket.data.userId = null;
        }
        next();
    });

    io.on('connection', (socket) => {
        if (socket.data.userId) {
            socket.join(`user:${socket.data.userId}`);
        }
    });

    jobEvents.addObserver(new LiveUpdates(io));
    return io;
}

module.exports = { setupSockets };