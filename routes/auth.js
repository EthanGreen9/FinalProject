const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../Database/setup');
const { requireAuth } = require('../middleware/auth');

module.exports = (app) => {

    // Register a new user
    app.post('/api/register', async (req, res, next) => {
        try {
            const { username, email, password } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({
                    error: 'Username, email, and password are required'
                });
            }

            const existingUser = await User.findOne({
                where: { email }
            });

            if (existingUser) {
                return res.status(400).json({
                    error: 'User with this email already exists'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = await User.create({
                username,
                email,
                password: hashedPassword,
                role: 'user'
            });

            res.status(201).json({
                message: 'User registered successfully',
                user: {
                    id: newUser.id,
                    username: newUser.username,
                    email: newUser.email,
                    role: newUser.role
                }
            });
        } catch (error) {
            next(error);
        }
    });

    // User login
    app.post('/api/login', async (req, res, next) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    error: 'Email and password are required'
                });
            }

            const user = await User.findOne({
                where: { email }
            });

            if (!user) {
                return res.status(401).json({
                    error: 'Invalid email or password'
                });
            }

            const isValidPassword = await bcrypt.compare(
                password, user.password
            );

            if (!isValidPassword) {
                return res.status(401).json({
                    error: 'Invalid email or password'
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );

            res.json({
                message: 'Login successful',
                token: token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            next(error);
        }
    });

    // User logout
    app.post('/api/logout', requireAuth, (req, res) => {
        res.json({ message: 'Logout successful' });
    });
};