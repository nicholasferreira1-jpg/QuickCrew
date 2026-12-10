// Sets up the Express app and its routes. 
const express = require('express');
const cors = require('cors');
const jobRoutes = require('./routes/jobRoutes');
const claimRoutes = require('./routes/claimRoutes');
const authRoutes = require('./routes/authRoutes');
const businessRoutes = require('./routes/businessRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/claims', claimRoutes);;
app.use('/api/businesses', businessRoutes);
app.get('/', (req, res) => {
    res.send('QuickCrew API is running');
});
module.exports = app;