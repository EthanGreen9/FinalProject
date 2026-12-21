const { db, User, Book, ReadingList } = require('./setup');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
    try {
        await db.authenticate();
        console.log('Connected to database for seeding.');

        const hashedPassword = await bcrypt.hash('password123', 10);
const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

        // Sample users
        await User.bulkCreate([
            {
                username: 'john',
                email: 'john@example.com',
                password: hashedPassword,
                role: 'user'
            },
            {
                username: 'sarah',
                email: 'sarah@example.com',
                password: hashedPassword,
                role: 'user'
            },
            {
                username: 'mike',
                email: 'mike@example.com',
                password: adminPassword,
                role: 'admin'
            }
        ]);

        // Sample books
        await Book.bulkCreate([
            { title: 'The Hobbit', author: 'J.R.R. Tolkien' },
            { title: '1984', author: 'George Orwell' },
            { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald' },
            { title: 'Dune', author: 'Frank Herbert' },
            { title: 'The Hunger Games', author: 'Suzanne Collins' },
            { title: 'The Fellowship of the Ring', author: 'J.R.R. Tolkien' },
            { title: 'The Maze Runner', author: 'James Dashner' },
            { title: 'Animal Farm', author: 'George Orwell' },
            { title: 'The Giver', author: 'Lois Lowry' },
            { title: 'The Lightning Thief', author: 'Rick Riordan' }
        ]);

        // Sample reading lists
        await ReadingList.bulkCreate([
            { userId: 1, bookId: 1, status: 'completed' },
            { userId: 1, bookId: 2, status: 'currently reading' },
            { userId: 1, bookId: 4, status: 'want to read' },
            { userId: 2, bookId: 3, status: 'completed' },
            { userId: 2, bookId: 5, status: 'currently reading' },
            { userId: 2, bookId: 7, status: 'want to read' },
            { userId: 3, bookId: 6, status: 'completed' },
            { userId: 3, bookId: 8, status: 'want to read' },
            { userId: 3, bookId: 9, status: 'currently reading' }
        ]);

        console.log('Sample data inserted successfully.');

        const users = await User.findAll();
        const books = await Book.findAll();
        const readingLists = await ReadingList.findAll();

        console.log('Users in database:', users.length);
        console.log('Books in database:', books.length);
        console.log('Reading lists in database:', readingLists.length);

        await db.close();
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}

seedDatabase();