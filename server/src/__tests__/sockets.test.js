const http = require('http');
const jwt = require('jsonwebtoken');
const { io: connectClient } = require('socket.io-client');
const { setupSockets } = require('../sockets/setupSockets');
const { getJwtSecret } = require('../config/auth');

let io;
let url;
let client;

beforeAll((done) => {
    const httpServer = http.createServer();
    io = setupSockets(httpServer);
    httpServer.listen(0, () => {
        url = `http://localhost:${httpServer.address().port}`;
        done();
    });
});

afterEach(() => client && client.disconnect());
afterAll(() => io.close());

function connect(token) {
    return new Promise((resolve) => {
        client = connectClient(url, { auth: { token }, transports: ['websocket'] });
        client.on('connect', () => resolve(client));
    });
}

async function roomsOf(connected) {
    const sockets = await io.fetchSockets();
    return [...sockets.find(s => s.id === connected.id).rooms];
}

describe('setupSockets', () => {
    test('a signed-in user joins their own room', async () => {
        const token = jwt.sign({ id: 5 }, getJwtSecret());

        const connected = await connect(token);

        expect(await roomsOf(connected)).toContain('user:5');
    });

    test('a bad token still connects but joins no user room', async () => {
        const connected = await connect('not-a-real-token');

        const rooms = await roomsOf(connected);
        expect(rooms.some(room => room.startsWith('user:'))).toBe(false);
    });

    test('no token still gets live job updates but no user room', async () => {
        const connected = await connect(undefined);

        const rooms = await roomsOf(connected);
        expect(rooms.some(room => room.startsWith('user:'))).toBe(false);
    });
});