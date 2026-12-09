const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not configured');
        }

        await mongoose.connect(process.env.MONGODB_URI);

        logger.info('MongoDB connected successfully');
    } catch (error) {
        logger.error('MongoDB connection failed', {
            message: error.message
        });

        throw error;
    }
};

module.exports = connectDB;