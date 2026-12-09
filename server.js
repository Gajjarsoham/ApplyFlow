require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const mongoose = require('mongoose');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        const server = app.listen(PORT, () => {
            logger.info(
                `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
            );
        });

        const shutdown = async (signal) => {
            logger.info(`${signal} received. Shutting down gracefully...`);

            server.close(async () => {
                await mongoose.connection.close();
                logger.info('Server and database connections closed.');
                process.exit(0);
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

    } catch (error) {
        logger.error('Server startup failed', {
            message: error.message
        });
        process.exit(1);
    }
};

startServer();