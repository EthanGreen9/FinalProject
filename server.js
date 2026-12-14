const requestLogger = require('./middleware/logger');
require('dotenv').config();
const express = require('express');
const { db } = require('./Database/setup');

const app = express();
const PORT = process.env.PORT || 3000;
const errorHandler = require('./middleware/errorHandler');
// Middleware
app.use(express.json());
app.use(requestLogger);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the Personal Book Tracker API',
        endpoints: {
            users: '/api/users',
            books: '/api/books',
            readinglists: '/api/readinglists'
        }
    });
});

// Import routes
require('./routes/users')(app);
require('./routes/books')(app);
require('./routes/readinglists')(app);
app.use(errorHandler);
// Test database connection
async function testConnection() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

// Only start server when running directly
if (require.main === module) {
    testConnection();
}

module.exports = app;