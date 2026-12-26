process.env.JWT_SECRET = 'test-only-secret-for-jest';
process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';

jest.mock('../src/models/User');
jest.mock('../src/services/googleAuthService', () => jest.fn());

const request = require('supertest');
const User = require('../src/models/User');
const verifyGoogleIdToken = require('../src/services/googleAuthService');
const app = require('../src/app');

describe('Google Authentication', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NODE_ENV = 'test';
        delete process.env.JWT_EXPIRES_IN;
    });

    it('should reject request when Google ID token is missing', async () => {
        const response = await request(app)
            .post('/api/auth/google')
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Google ID token is required');
    });

    it('should reject an invalid Google ID token', async () => {
        verifyGoogleIdToken.mockRejectedValue(
            new Error('Invalid Google token')
        );

        const response = await request(app)
            .post('/api/auth/google')
            .send({
                idToken: 'invalid-token'
            });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            'Invalid Google authentication token'
        );
    });

    it('should create a new user and log in with Google', async () => {
        verifyGoogleIdToken.mockResolvedValue({
            googleId: 'google-user-123',
            email: 'google@example.com',
            name: 'Google User'
        });

        User.findOne
            .mockResolvedValueOnce(null) // No existing Google account
            .mockResolvedValueOnce(null); // No existing email account

        User.create.mockResolvedValue({
            _id: { toString: () => '507f1f77bcf86cd799439011' },
            name: 'Google User',
            email: 'google@example.com'
        });

        const response = await request(app)
            .post('/api/auth/google')
            .send({
                idToken: 'valid-google-token'
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Google login successful');

        expect(User.create).toHaveBeenCalledWith({
            name: 'Google User',
            email: 'google@example.com',
            googleId: 'google-user-123'
        });

        expect(response.headers['set-cookie']).toBeDefined();
    });

});