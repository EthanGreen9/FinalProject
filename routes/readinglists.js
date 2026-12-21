const { requireAuth } = require('../middleware/auth');
const { ReadingList, Book } = require('../Database/setup');

const {
    readingListValidation,
    handleValidationErrors
} = require('../middleware/validation');

module.exports = (app) => {

    // GET all reading list entries for logged-in user
    app.get('/api/readinglists', requireAuth, async (req, res, next) => {
        try {
            const readingLists = await ReadingList.findAll({
                where: { userId: req.user.id },
                include: [
                    {
                        model: Book
                    }
                ]
            });

            res.json(readingLists);
        } catch (error) {
            next(error);
        }
    });

    // GET reading list entry by ID
    app.get('/api/readinglists/:id', requireAuth, async (req, res, next) => {
        try {
            const readingList = await ReadingList.findOne({
                where: {
                    id: req.params.id,
                    userId: req.user.id
                }
            });

            if (!readingList) {
                return res.status(404).json({
                    error: 'Reading list entry not found'
                });
            }

            res.json(readingList);
        } catch (error) {
            next(error);
        }
    });

    // POST new reading list entry
    app.post('/api/readinglists', requireAuth, readingListValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { bookId, status } = req.body;

            const book = await Book.findByPk(bookId);

            if (!book) {
                return res.status(400).json({
                    error: 'Invalid bookId'
                });
            }

            const newReadingList = await ReadingList.create({
                userId: req.user.id,
                bookId,
                status
            });

            res.status(201).json(newReadingList);
        } catch (error) {
            next(error);
        }
    });

    // PUT existing reading list entry
    app.put('/api/readinglists/:id', requireAuth, readingListValidation, handleValidationErrors, async (req, res, next) => {
        try {
            const { bookId, status } = req.body;

            const readingList = await ReadingList.findOne({
                where: {
                    id: req.params.id,
                    userId: req.user.id
                }
            });

            if (!readingList) {
                return res.status(404).json({
                    error: 'Reading list entry not found'
                });
            }

            const book = await Book.findByPk(bookId);

            if (!book) {
                return res.status(400).json({
                    error: 'Invalid bookId'
                });
            }

            await readingList.update({
                bookId,
                status
            });

            res.json(readingList);
        } catch (error) {
            next(error);
        }
    });

    // DELETE reading list entry
    app.delete('/api/readinglists/:id', requireAuth, async (req, res, next) => {
        try {
            const deletedRowsCount = await ReadingList.destroy({
                where: {
                    id: req.params.id,
                    userId: req.user.id
                }
            });

            if (deletedRowsCount === 0) {
                return res.status(404).json({
                    error: 'Reading list entry not found'
                });
            }

            res.json({
                message: 'Reading list entry deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    });
};