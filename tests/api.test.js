// Set up test environment
process.env.DB_NAME = 'booktracker_test.db';
process.env.JWT_SECRET = 'booktracker-test-secret';
process.env.JWT_EXPIRES_IN = '1h';

const express = require('express');
const request = require('supertest');
const app = require('../server');
const { db, User, Book, ReadingList } = require('../Database/setup');
const bcrypt = require('bcryptjs');

// Add Bearer token for testing
function withToken(token) {
    const testApp = express();

    testApp.use((req, res, next) => {
        req.headers.authorization = 'Bearer ' + token;
        next();
    });

    testApp.use(app);
    return testApp;
}

let reader;
let admin;

// Set up test database
beforeAll(async () => {
    expect(process.env.DB_NAME).toBe('booktracker_test.db');

    await db.sync({ force: true });

    const hashedPassword = await bcrypt.hash('password123', 10);

    await User.create({
        username: 'testjohn',
        email: 'testjohn@example.com',
        password: hashedPassword
    });

    await User.create({
        username: 'testadmin',
        email: 'testadmin@example.com',
        password: hashedPassword,
        role: 'admin'
    });

    // Login regular user
    const readerLogin = await request(app)
        .post('/api/login')
        .send({
            email: 'testjohn@example.com',
            password: 'password123'
        });

    // Login admin
    const adminLogin = await request(app)
        .post('/api/login')
        .send({
            email: 'testadmin@example.com',
            password: 'password123'
        });

    expect(readerLogin.status).toBe(200);
    expect(adminLogin.status).toBe(200);

    reader = withToken(readerLogin.body.token);
    admin = withToken(adminLogin.body.token);

    await Book.create({
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien'
    });

    await ReadingList.create({
        userId: 1,
        bookId: 1,
        status: 'completed'
    });
});

// Close database connection
afterAll(async () => {
    await db.close();
});

describe('Books API', () => {

    test('should return all books', async () => {
        const response = await request(reader)
            .get('/api/books');

        expect(response.status).toBe(200);
        expect(response.body[0].title).toBe('The Hobbit');
    });

    test('should create a new book', async () => {
        const response = await request(admin)
            .post('/api/books')
            .send({
                title: 'Dune',
                author: 'Frank Herbert'
            });

        expect(response.status).toBe(201);
        expect(response.body.title).toBe('Dune');
    });

    test('should return 404 for nonexistent book', async () => {
        const response = await request(reader)
            .get('/api/books/999');

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('error');
    });
});

describe('Users API', () => {

    test('should return all users', async () => {
        const response = await request(admin)
            .get('/api/users');

        expect(response.status).toBe(200);
        expect(response.body[0]).toHaveProperty('id');
        expect(response.body[0].password).toBe(undefined);
    });

    test('should create a new user', async () => {
        const response = await request(admin)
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
        const response = await request(admin)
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
        const response = await request(reader)
            .post('/api/readinglists')
            .send({
                bookId: 1,
                status: 'completed'
            });

        expect(response.status).toBe(201);
        expect(response.body.status).toBe('completed');
        expect(response.body.userId).toBe(1);
    });

    test('should reject invalid reading status', async () => {
        const response = await request(reader)
            .post('/api/readinglists')
            .send({
                bookId: 1,
                status: 'finished'
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });

    test('should reject invalid foreign key', async () => {
        const response = await request(reader)
            .post('/api/readinglists')
            .send({
                bookId: 999,
                status: 'completed'
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });
});

describe('Authentication and Roles', () => {

    test('should register a regular user', async () => {
        const response = await request(app)
            .post('/api/register')
            .send({
                username: 'student',
                email: 'student@example.com',
                password: 'password123',
                role: 'admin'
            });

        expect(response.status).toBe(201);
        expect(response.body.user.role).toBe('user');
        expect(response.body.user.password).toBe(undefined);
    });

    test('should reject missing password', async () => {
        const response = await request(app)
            .post('/api/register')
            .send({
                username: 'missing',
                email: 'missing@example.com'
            });

        expect(response.status).toBe(400);
    });

    test('should reject existing email', async () => {
        const response = await request(app)
            .post('/api/register')
            .send({
                username: 'duplicate',
                email: 'testjohn@example.com',
                password: 'password123'
            });

        expect(response.status).toBe(400);
    });

    test('should login and return a JWT', async () => {
        const response = await request(app)
            .post('/api/login')
            .send({
                email: 'testjohn@example.com',
                password: 'password123'
            });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('token');
    });

    test('should reject incorrect password', async () => {
        const response = await request(app)
            .post('/api/login')
            .send({
                email: 'testjohn@example.com',
                password: 'incorrect'
            });

        expect(response.status).toBe(401);
    });

    test('should reject missing token', async () => {
        const response = await request(app)
            .get('/api/users/1');

        expect(response.status).toBe(401);
    });

    test('should reject invalid token', async () => {
        const response = await request(withToken('invalid'))
            .get('/api/books');

        expect(response.status).toBe(401);
    });

    test('should return own account', async () => {
        const response = await request(reader)
            .get('/api/users/1');

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(1);
    });

    test('regular users cannot view all users', async () => {
        const response = await request(reader)
            .get('/api/users');

        expect(response.status).toBe(403);
    });

    test('regular users cannot create books', async () => {
        const response = await request(reader)
            .post('/api/books')
            .send({
                title: 'Dune',
                author: 'Frank Herbert'
            });

        expect(response.status).toBe(403);
    });

    test('regular users cannot change roles', async () => {
        const response = await request(reader)
            .put('/api/users/1')
            .send({
                username: 'testjohn',
                email: 'testjohn@example.com',
                role: 'admin'
            });

        expect(response.status).toBe(403);
    });

    test('regular users cannot view or edit another account', async () => {
        const result = await request(reader)
            .get('/api/users/2');

        expect(result.status).toBe(403);

        const update = await request(reader)
            .put('/api/users/2')
            .send({
                username: 'changed',
                email: 'changed@example.com'
            });

        expect(update.status).toBe(403);
    });

    test('regular users cannot edit or delete books', async () => {
        const update = await request(reader)
            .put('/api/books/1')
            .send({
                title: 'Updated',
                author: 'Example'
            });

        expect(update.status).toBe(403);

        const remove = await request(reader)
            .delete('/api/books/1');

        expect(remove.status).toBe(403);
    });

    test('regular users cannot delete other accounts', async () => {
        const response = await request(reader)
            .delete('/api/users/2');

        expect(response.status).toBe(403);
    });

    test('logout requires a token', async () => {
        const response = await request(app)
            .post('/api/logout');

        expect(response.status).toBe(401);
    });

    test('should logout successfully', async () => {
        const response = await request(reader)
            .post('/api/logout');

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Logout successful');
    });
});

describe('Reading List Ownership and Relationships', () => {

    test('should return reading list entries with book details', async () => {
        const response = await request(reader)
            .get('/api/readinglists');

        expect(response.status).toBe(200);
        expect(response.body[0].Book.title).toBe('The Hobbit');
    });

    test('should return reading list entry by ID', async () => {
        const response = await request(reader)
            .get('/api/readinglists/1');

        expect(response.status).toBe(200);
        expect(response.body.userId).toBe(1);
    });

    test('another account cannot access a private entry', async () => {
        const list = await request(admin)
            .get('/api/readinglists');

        expect(list.body).toHaveLength(0);

        const result = await request(admin)
            .get('/api/readinglists/1');

        expect(result.status).toBe(404);

        const update = await request(admin)
            .put('/api/readinglists/1')
            .send({
                bookId: 1,
                status: 'completed'
            });

        expect(update.status).toBe(404);

        const remove = await request(admin)
            .delete('/api/readinglists/1');

        expect(remove.status).toBe(404);
    });

    test('should use logged-in user ID when creating an entry', async () => {
        const response = await request(reader)
            .post('/api/readinglists')
            .send({
                userId: 2,
                bookId: 1,
                status: 'want to read'
            });

        expect(response.status).toBe(201);
        expect(response.body.userId).toBe(1);
    });

    test('should update a reading list entry', async () => {
        const response = await request(reader)
            .put('/api/readinglists/1')
            .send({
                bookId: 1,
                status: 'currently reading'
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('currently reading');
    });

    test('should delete a reading list entry', async () => {
        const entry = await ReadingList.create({
            userId: 1,
            bookId: 1,
            status: 'want to read'
        });

        const url = '/api/readinglists/' + entry.id;

        const response = await request(reader).delete(url);
        expect(response.status).toBe(200);

        const result = await request(reader).get(url);
        expect(result.status).toBe(404);

        const again = await request(reader).delete(url);
        expect(again.status).toBe(404);
    });
});

describe('Update and Delete Books and Users', () => {

    test('should update a book', async () => {
        const book = await Book.create({
            title: 'Dune',
            author: 'Frank Herbert'
        });

        const url = '/api/books/' + book.id;

        const response = await request(admin)
            .put(url)
            .send({
                title: 'Dune Messiah',
                author: 'Frank Herbert'
            });

        expect(response.status).toBe(200);
        expect(response.body.title).toBe('Dune Messiah');
    });

    test('should delete a book', async () => {
        const book = await Book.create({
            title: '1984',
            author: 'George Orwell'
        });

        const url = '/api/books/' + book.id;

        const response = await request(admin).delete(url);
        expect(response.status).toBe(200);

        const result = await request(reader).get(url);
        expect(result.status).toBe(404);

        const again = await request(admin).delete(url);
        expect(again.status).toBe(404);
    });

    test('should update own account', async () => {
        const response = await request(reader)
            .put('/api/users/1')
            .send({
                username: 'john',
                email: 'testjohn@example.com'
            });

        expect(response.status).toBe(200);
        expect(response.body.username).toBe('john');
    });

    test('should delete account as admin', async () => {
        const user = await User.create({
            username: 'temporary',
            email: 'temporary@example.com',
            password: await bcrypt.hash('password123', 10)
        });

        const url = '/api/users/' + user.id;

        const response = await request(admin).delete(url);
        expect(response.status).toBe(200);

        const result = await request(admin).get(url);
        expect(result.status).toBe(404);

        const again = await request(admin).delete(url);
        expect(again.status).toBe(404);
    });
});