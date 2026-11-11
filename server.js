const express = require('express');

const app = express();

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('Hello! My first CI/CD application is live.');
});

app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Application is running'
    });
});

app.listen(PORT,'0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});