const { requireAuth, requireAdmin } = require('../middleware/auth');
const {
    userValidation,
    userUpdateValidation,
    handleValidationErrors
} = require('../middleware/validation');
const { User } = require('../Database/setup');
const bcrypt = require('bcryptjs');

module.exports = (app) => {

    // GET all users - Admin only
    app.get('/api/users', requireAuth, requireAdmin, async (req, res, next) => {
        try {
            const users = await User.findAll({
                attributes: ['id', 'username', 'email', 'role']
            });

            res.json(users);
        } catch (error) {
            next(error);
        }
    });

    // GET user by ID
    app.get('/api/users/:id', requireAuth, async (req, res, next) => {
        try {
            const user = await User.findByPk(req.params.id, {
                attributes: ['id', 'username', 'email', 'role']
            });

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            if (req.user.role !== 'admin' && user.id !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only view your own account'
                });
            }

            res.json(user);
        } catch (error) {
            next(error);
        }
    });

    // POST new user - Admin only
    app.post('/api/users', requireAuth, requireAdmin, userValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { username, email, password } = req.body;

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
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            });
        } catch (error) {
            next(error);
        }
    });

    // PUT existing user
    app.put('/api/users/:id', requireAuth, userUpdateValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { username, email, password, role } = req.body;

            const user = await User.findByPk(req.params.id);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            if (req.user.role !== 'admin' && user.id !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only update your own account'
                });
            }

            if (req.user.role !== 'admin' && role !== undefined) {
                return res.status(403).json({
                    error: 'Only admins can change roles'
                });
            }

            if (password !== undefined) {
                user.password = await bcrypt.hash(password, 10);
            }

            await user.update({
                username,
                email,
                password: user.password,
                role
            });

            res.json({
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            });
        } catch (error) {
            next(error);
        }
    });

    // DELETE user
    app.delete('/api/users/:id', requireAuth, async (req, res, next) => {
        try {
            const user = await User.findByPk(req.params.id);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            if (req.user.role !== 'admin' && user.id !== req.user.id) {
                return res.status(403).json({
                    error: 'You can only delete your own account'
                });
            }

            const deletedRowsCount = await User.destroy({
                where: { id: req.params.id }
            });

            if (deletedRowsCount === 0) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json({ message: 'User deleted successfully' });
        } catch (error) {
            next(error);
        }
    });
};