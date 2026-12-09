const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
        logger.info('HTTP request', {
            method: req.method,
            url: req.path,
            statusCode: res.statusCode,
            responseTime: `${Date.now() - startTime}ms`
        });
    });

    next();
};

module.exports = requestLogger;