
const express = require('express');
const Redis = require('ioredis');

const app = express();

const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const redis = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3
});

// Home route
// app.get('/', (req, res) => {
//     res.send('Node.js + Redis application is running!');
// });
app.get('/', (req, res) => {
  res.send('Node.js Application - Version 2');
});

// Health check
app.get('/health', async (req, res) => {
    try {
        await redis.ping();

        res.json({
            status: 'OK',
            redis: 'connected'
        });
    } catch (error) {
        res.status(503).json({
            status: 'ERROR',
            redis: 'disconnected'
        });
    }
});

// Increment visit counter in Redis
app.get('/visits', async (req, res) => {
    try {
        const visits = await redis.incr('total_visits');

        res.json({
            message: 'Visit recorded',
            total_visits: visits
        });
    } catch (error) {
        res.status(500).json({
            error: 'Redis operation failed'
        });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
