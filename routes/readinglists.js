const { ReadingList, User, Book } = require('../Database/setup');

module.exports = (app) => {

    // GET all reading lists
    app.get('/api/readinglists', async (req, res) => {
        try {
            const readingLists = await ReadingList.findAll();
            res.json(readingLists);
        } catch (error) {
            console.error('Error fetching reading lists:', error);
            res.status(500).json({ error: 'Failed to fetch reading lists' });
        }
    });

    // GET reading list by ID
    app.get('/api/readinglists/:id', async (req, res) => {
        try {
            const readingList = await ReadingList.findByPk(req.params.id);

            if (!readingList) {
                return res.status(404).json({
                    error: 'Reading list entry not found'
                });
            }

            res.json(readingList);
        } catch (error) {
            console.error('Error fetching reading list:', error);
            res.status(500).json({ error: 'Failed to fetch reading list' });
        }
    });

    // POST new reading list entry
    app.post('/api/readinglists', async (req, res) => {
        try {
            const { userId, bookId, status } = req.body;

            const user = await User.findByPk(userId);
            const book = await Book.findByPk(bookId);

            if (!user || !book) {
                return res.status(400).json({
                    error: 'Invalid userId or bookId'
                });
            }

            const newReadingList = await ReadingList.create({
                userId,
                bookId,
                status
            });

            res.status(201).json(newReadingList);
        } catch (error) {
            console.error('Error creating reading list:', error);
            res.status(500).json({ error: 'Failed to create reading list' });
        }
    });

    // PUT existing reading list entry
    app.put('/api/readinglists/:id', async (req, res) => {
        try {
            const { userId, bookId, status } = req.body;

            const readingList = await ReadingList.findByPk(req.params.id);

            if (!readingList) {
                return res.status(404).json({
                    error: 'Reading list entry not found'
                });
            }

            const user = await User.findByPk(userId);
            const book = await Book.findByPk(bookId);

            if (!user || !book) {
                return res.status(400).json({
                    error: 'Invalid userId or bookId'
                });
            }

            await readingList.update({
                userId,
                bookId,
                status
            });

            res.json(readingList);
        } catch (error) {
            console.error('Error updating reading list:', error);
            res.status(500).json({ error: 'Failed to update reading list' });
        }
    });

    // DELETE reading list entry
    app.delete('/api/readinglists/:id', async (req, res) => {
        try {
            const deletedRowsCount = await ReadingList.destroy({
                where: { id: req.params.id }
            });

            if (deletedRowsCount === 0) {
                return res.status(404).json({
                    error: 'Reading list entry not found'
                });
            }

            res.json({ message: 'Reading list entry deleted successfully' });
        } catch (error) {
            console.error('Error deleting reading list:', error);
            res.status(500).json({ error: 'Failed to delete reading list' });
        }
    });
};

// Test database connection
async function testConnection() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

// Only start server when running directly
if (require.main === module) {
    testConnection();
}
