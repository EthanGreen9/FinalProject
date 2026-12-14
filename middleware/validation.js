const { body, validationResult } = require('express-validator');

// Book validation
const bookValidation = [
    body('title')
        .isString()
        .trim()
        .isLength({ min: 1 })
        .withMessage('Title is required'),

    body('author')
        .isString()
        .trim()
        .isLength({ min: 1 })
        .withMessage('Author is required')
];

// User creation validation
const userValidation = [
    body('username')
        .isString()
        .trim()
        .isLength({ min: 1 })
        .withMessage('Username is required'),

    body('email')
        .isEmail()
        .withMessage('Valid email is required'),

    body('password')
        .isString()
        .isLength({ min: 1 })
        .withMessage('Password is required')
];

// User update validation
const userUpdateValidation = [
    body('username')
        .isString()
        .trim()
        .isLength({ min: 1 })
        .withMessage('Username is required'),

    body('email')
        .isEmail()
        .withMessage('Valid email is required'),

    body('password')
        .optional()
        .isString()
        .isLength({ min: 1 })
        .withMessage('Password cannot be empty'),

    body('role')
        .optional()
        .isIn(['user', 'admin'])
        .withMessage('Role must be user or admin')
];

// Reading list validation
const readingListValidation = [
    body('userId')
        .isInt({ min: 1 })
        .withMessage('Valid user ID is required'),

    body('bookId')
        .isInt({ min: 1 })
        .withMessage('Valid book ID is required'),

    body('status')
        .isIn(['want to read', 'currently reading', 'completed'])
        .withMessage('Invalid reading status')
];

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const errorMessages =
            errors.array().map(error => error.msg);

        return res.status(400).json({
            error: 'Validation failed',
            messages: errorMessages
        });
    }

    next();
};

module.exports = {
    bookValidation,
    userValidation,
    userUpdateValidation,
    readingListValidation,
    handleValidationErrors
};