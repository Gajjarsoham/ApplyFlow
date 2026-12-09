const express = require('express');
const request = require('supertest');
const errorHandler = require('../src/middlewares/errorHandler');

const app = express();

app.get('/server-error', (req, res, next) => {
    const error = new Error('Database connection failed');
    error.statusCode = 500;
    next(error);
});

app.get('/client-error', (req, res, next) => {
    const error = new Error('Invalid request data');
    error.statusCode = 400;
    next(error);
});

app.get('/invalid-status', (req, res, next) => {
    const error = new Error('Unexpected error');
    error.statusCode = 200;
    next(error);
});

app.use(errorHandler);

describe('Global Error Handler', () => {
    it('should hide internal details for server errors', async () => {
        const response = await request(app).get('/server-error');

        expect(response.status).toBe(500);
        expect(response.body.message).toBe('Internal Server Error');
        expect(response.body.message).not.toContain('Database connection failed');
    });

    it('should return the original message for client errors', async () => {
        const response = await request(app).get('/client-error');

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Invalid request data');
    });

    it('should use 500 for invalid status codes', async () => {
        const response = await request(app).get('/invalid-status');

        expect(response.status).toBe(500);
        expect(response.body.message).toBe('Internal Server Error');
    });
});