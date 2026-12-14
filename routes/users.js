const {
    userValidation,
    userUpdateValidation,
    handleValidationErrors
} = require('../middleware/validation');
const { User } = require('../Database/setup');
const bcrypt = require('bcryptjs');

module.exports = (app) => {

    // GET all users
    app.get('/api/users', async (req, res, next) => {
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
    app.get('/api/users/:id', async (req, res, next) => {
        try {
            const user = await User.findByPk(req.params.id, {
                attributes: ['id', 'username', 'email', 'role']
            });

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json(user);
      } catch (error) {
    next(error);
}
    });

    // POST new user
   app.post('/api/users', userValidation, handleValidationErrors, async (req, res, next) => {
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
                password: hashedPassword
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
 app.put('/api/users/:id', userUpdateValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { username, email, password, role } = req.body;

            const user = await User.findByPk(req.params.id);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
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
    app.delete('/api/users/:id', async (req, res, next) => {
        try {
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
