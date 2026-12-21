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
            register: 'POST /api/register',
            login: 'POST /api/login',
            logout: 'POST /api/logout',
            users: '/api/users',
            books: '/api/books',
            readinglists: '/api/readinglists'
        }
    });
});

// Import routes
require('./routes/auth')(app);
require('./routes/users')(app);
require('./routes/books')(app);
require('./routes/readinglists')(app);

// Error handling
app.use(errorHandler);

// Test database connection
async function testConnection() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');

        await db.sync({ force: false });
        console.log('Database synchronized successfully.');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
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