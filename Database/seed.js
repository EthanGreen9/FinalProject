const { db, User, Book } = require('./setup');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
    try {
        await db.authenticate();
        console.log('Connected to database for seeding.');

        await db.sync({ force: false });

        // Check if admin already exists
        const existingAdmin = await User.findOne({
            where: { role: 'admin' }
        });

        if (!existingAdmin) {
            const adminPassword = await bcrypt.hash(
                process.env.ADMIN_PASSWORD, 10
            );

            await User.create({
                username: 'mike',
                email: 'mike@example.com',
                password: adminPassword,
                role: 'admin'
            });

            console.log('Admin account created.');
        }

        // Check if books already exist
        const books = await Book.findAll();

        if (books.length === 0) {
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

            console.log('Sample books created.');
        }

        console.log('Database seeded successfully.');

        await db.close();
    } catch (error) {
        console.error('Error seeding database:', error.message);
        process.exitCode = 1;
        await db.close();
    }
}

seedDatabase();
