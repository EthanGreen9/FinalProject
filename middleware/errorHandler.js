function errorHandler(error, req, res, next) {
    console.error(error.message);

    if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: 'Invalid data'
        });
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({
            error: 'Username or email already exists'
        });
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            error: 'Invalid foreign key'
        });
    }

    if (error.name === 'SyntaxError' && error.status === 400) {
        return res.status(400).json({
            error: 'Invalid JSON'
        });
    }

    res.status(500).json({
        error: 'Internal server error'
    });
}

module.exports = errorHandler;