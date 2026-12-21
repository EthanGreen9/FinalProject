const { requireAuth, requireAdmin } = require('../middleware/auth');
const { Book } = require('../Database/setup');

const {
    bookValidation,
    handleValidationErrors
} = require('../middleware/validation');

module.exports = (app) => {

    // GET all books
    app.get('/api/books', requireAuth, async (req, res, next) => {
        try {
            const books = await Book.findAll();

            res.json(books);
        } catch (error) {
            next(error);
        }
    });

    // GET book by ID
    app.get('/api/books/:id', requireAuth, async (req, res, next) => {
        try {
            const book = await Book.findByPk(req.params.id);

            if (!book) {
                return res.status(404).json({
                    error: 'Book not found'
                });
            }

            res.json(book);
        } catch (error) {
            next(error);
        }
    });

    // POST new book - Admin only
    app.post('/api/books', requireAuth, requireAdmin, bookValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { title, author } = req.body;

            const newBook = await Book.create({
                title,
                author
            });

            res.status(201).json(newBook);
        } catch (error) {
            next(error);
        }
    });

    // PUT existing book - Admin only
    app.put('/api/books/:id', requireAuth, requireAdmin, bookValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { title, author } = req.body;

            const [updatedRowsCount] = await Book.update(
                { title, author },
                { where: { id: req.params.id } }
            );

            if (updatedRowsCount === 0) {
                return res.status(404).json({
                    error: 'Book not found'
                });
            }

            const updatedBook = await Book.findByPk(req.params.id);

            res.json(updatedBook);
        } catch (error) {
            next(error);
        }
    });

    // DELETE book - Admin only
    app.delete('/api/books/:id', requireAuth, requireAdmin, async (req, res, next) => {
        try {
            const deletedRowsCount = await Book.destroy({
                where: { id: req.params.id }
            });

            if (deletedRowsCount === 0) {
                return res.status(404).json({
                    error: 'Book not found'
                });
            }

            res.json({ message: 'Book deleted successfully' });
        } catch (error) {
            next(error);
        }
    });
};