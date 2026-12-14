const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();

    console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);

    if (req.method === 'POST' || req.method === 'PUT') {
        if (req.originalUrl.startsWith('/api/books') ||
            req.originalUrl.startsWith('/api/readinglists')) {
            console.log('Request Body:',
                JSON.stringify(req.body, null, 2));
        }
    }

    next();
};

module.exports = requestLogger;