process.env.DB_NAME = 'booktracker_test.db';

const request = require('supertest');
const app = require('../server');
const { db, User, Book } = require('../Database/setup');
const bcrypt = require('bcryptjs');

// Set up test database
beforeAll(async () => {
    await db.sync({ force: true });

    const hashedPassword = await bcrypt.hash('password123', 10);

    await User.create({
        username: 'testjohn',
        email: 'testjohn@example.com',
        password: hashedPassword
    });

    await Book.create({
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien'
    });
});

// Close database connection
afterAll(async () => {
    await db.close();
});

describe('Books API', () => {

    test('should return all books', async () => {
        const response = await request(app).get('/api/books');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
    });

    test('should create a new book', async () => {
        const response = await request(app)
            .post('/api/books')
            .send({
                title: 'Dune',
                author: 'Frank Herbert'
            });

        expect(response.status).toBe(201);
        expect(response.body.title).toBe('Dune');
    });

    test('should return 404 for nonexistent book', async () => {
        const response = await request(app)
            .get('/api/books/999');

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('error');
    });
});

describe('Users API', () => {

    test('should return all users', async () => {
        const response = await request(app).get('/api/users');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
    });

    test('should create a new user', async () => {
        const response = await request(app)
            .post('/api/users')
            .send({
                username: 'testsarah',
                email: 'testsarah@example.com',
                password: 'password123'
            });

        expect(response.status).toBe(201);
        expect(response.body.username).toBe('testsarah');
        expect(response.body.role).toBe('user');
    });

    test('should reject duplicate email', async () => {
        const response = await request(app)
            .post('/api/users')
            .send({
                username: 'anotheruser',
                email: 'testjohn@example.com',
                password: 'password123'
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });
});

describe('Reading Lists API', () => {

    test('should create a reading list entry', async () => {
        const response = await request(app)
            .post('/api/readinglists')
            .send({
                userId: 1,
                bookId: 1,
                status: 'completed'
            });

        expect(response.status).toBe(201);
        expect(response.body.status).toBe('completed');
    });

    test('should reject invalid reading status', async () => {
        const response = await request(app)
            .post('/api/readinglists')
            .send({
                userId: 1,
                bookId: 1,
                status: 'finished'
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });

    test('should reject invalid foreign key', async () => {
        const response = await request(app)
            .post('/api/readinglists')
            .send({
                userId: 999,
                bookId: 1,
                status: 'completed'
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });
});