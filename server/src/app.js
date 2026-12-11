// Sets up the Express app and its routes. 
const express = require('express');
const cors = require('cors');
const jobRoutes = require('./routes/jobRoutes');
const claimRoutes = require('./routes/claimRoutes');
const authRoutes = require('./routes/authRoutes');
const businessRoutes = require('./routes/businessRoutes');
const { registerObservers } = require('./events/registerObservers');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
registerObservers();
app.use(cors());
app.use(express.json())

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/claims', claimRoutes);;
app.use('/api/businesses', businessRoutes);
app.use('/api/notifications', notificationRoutes);
app.get('/', (req, res) => {
    res.send('QuickCrew API is running');
});
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found.' });
});

// Express treats a middleware with 4 parameters as the error handler, so next has to stay even though it's unused
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Request body is not valid JSON.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
});
module.exports = app;