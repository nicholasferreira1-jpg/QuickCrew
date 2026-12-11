require('dotenv').config({ quiet: true });
const http = require('http');
const app = require('./src/app');
const sequelize = require('./src/config/database');
const { setupSockets } = require('./src/sockets/setupSockets');

const PORT = process.env.PORT || 3000;

// Socket.IO needs the underlying HTTP server, so Express and Socket.IO share one port
const httpServer = http.createServer(app);
setupSockets(httpServer);

// SQLite can't safely alter linked tables, so only PostgreSQL updates existing tables in place.
// Locally, delete database.sqlite after changing a model.
sequelize.sync({ alter: sequelize.getDialect() === 'postgres' }).then(() => {
    httpServer.listen(PORT, () => {
        console.log(`QuickCrew server running on http://localhost:${PORT}`);
    });
});