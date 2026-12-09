
const express = require('express');
const Redis = require('ioredis');
const prom = require('@prometheus-io/client');

const app = express();


const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const redis = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3
});

// Collect Node.js CPU, memory and runtime metrics
prom.collectDefaultMetrics();

// Count HTTP requests
const httpRequests = new prom.Counter({
  name: 'node_api_http_requests_total',
  help: 'Total HTTP requests received by Node.js API',
  labelNames: ['method', 'status_code']
});

app.use((req, res, next) => {
  if (req.path !== '/metrics') {
    res.on('finish', () => {
      httpRequests.inc({
        method: req.method,
        status_code: String(res.statusCode)
      });
    });
  }

  next();
});
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    if (req.path === '/metrics') return;

    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      service: 'node-api',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration_ms: Date.now() - start
    }));
  });

  next();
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

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', prom.register.contentType);
    res.end(await prom.register.metrics());
  } catch (error) {
    res.status(500).send('Metrics unavailable');
  }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
