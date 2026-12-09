const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
    const statusCode =
        Number.isInteger(err.statusCode) &&
            err.statusCode >= 400 &&
            err.statusCode <= 599
            ? err.statusCode
            : 500;

    const message = statusCode >= 500
        ? 'Internal Server Error'
        : err.message || 'Request failed';

    if (statusCode >= 500) {
        logger.error('Unhandled API error', {
            message: err.message,
            stack: err.stack,
            method: req.method,
            path: req.path
        });
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;
