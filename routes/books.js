const { Book } = require('../Database/setup');

module.exports = (app) => {

    // GET all books
    app.get('/api/books', async (req, res) => {
        try {
            const books = await Book.findAll();
            res.json(books);
        } catch (error) {
            console.error('Error fetching books:', error);
            res.status(500).json({ error: 'Failed to fetch books' });
        }
    });

    // GET book by ID
    app.get('/api/books/:id', async (req, res) => {
        try {
            const book = await Book.findByPk(req.params.id);

            if (!book) {
                return res.status(404).json({ error: 'Book not found' });
            }

            res.json(book);
        } catch (error) {
            console.error('Error fetching book:', error);
            res.status(500).json({ error: 'Failed to fetch book' });
        }
    });

    // POST new book
    app.post('/api/books', async (req, res) => {
        try {
            const { title, author } = req.body;

            const newBook = await Book.create({
                title,
                author
            });

            res.status(201).json(newBook);
        } catch (error) {
            console.error('Error creating book:', error);
            res.status(500).json({ error: 'Failed to create book' });
        }
    });

    // PUT existing book
    app.put('/api/books/:id', async (req, res) => {
        try {
            const { title, author } = req.body;

            const [updatedRowsCount] = await Book.update(
                { title, author },
                { where: { id: req.params.id } }
            );

            if (updatedRowsCount === 0) {
                return res.status(404).json({ error: 'Book not found' });
            }

            const updatedBook = await Book.findByPk(req.params.id);
            res.json(updatedBook);
        } catch (error) {
            console.error('Error updating book:', error);
            res.status(500).json({ error: 'Failed to update book' });
        }
    });

    // DELETE book
    app.delete('/api/books/:id', async (req, res) => {
        try {
            const deletedRowsCount = await Book.destroy({
                where: { id: req.params.id }
            });

            if (deletedRowsCount === 0) {
                return res.status(404).json({ error: 'Book not found' });
            }

            res.json({ message: 'Book deleted successfully' });
        } catch (error) {
            console.error('Error deleting book:', error);
            res.status(500).json({ error: 'Failed to delete book' });
        }
    });
};