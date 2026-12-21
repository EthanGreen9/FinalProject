require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// Database connection
const db = new Sequelize({
    dialect: 'sqlite',
    storage: `Database/${process.env.DB_NAME || 'booktracker.db'}`,
    logging: false
});

// Import models
const User = require('./models/user')(db, DataTypes);
const Book = require('./models/book')(db, DataTypes);
const ReadingList = require('./models/readinglist')(db, DataTypes);

// Define relationships
User.hasMany(ReadingList, { foreignKey: 'userId' });
ReadingList.belongsTo(User, { foreignKey: 'userId' });

Book.hasMany(ReadingList, { foreignKey: 'bookId' });
ReadingList.belongsTo(Book, { foreignKey: 'bookId' });

// Set up database
async function setupDatabase() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');

        await db.sync({ force: false });
        console.log('Database synchronized successfully.');

        await db.close();
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

// Run setup if this file is executed directly
if (require.main === module) {
    setupDatabase();
}

module.exports = { db, User, Book, ReadingList };
