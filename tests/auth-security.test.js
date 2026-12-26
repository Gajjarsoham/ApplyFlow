process.env.JWT_SECRET = 'test-only-secret-for-jest';
const User = require('../src/models/User');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const userId = '507f1f77bcf86cd799439011';

const createToken = (payload = { sub: userId }, options = {}) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
        issuer: 'applyflow',
        audience: 'applyflow-api',
        expiresIn: '15m',
        ...options
    });
};

describe('JWT Security', () => {
    it('should accept a valid JWT', async () => {
        const token = createToken();

        const findByIdSpy = jest
            .spyOn(User, 'findById')
            .mockReturnValue({
                select: jest.fn().mockResolvedValue({
                    _id: userId,
                    name: 'Test User',
                    email: 'test@example.com'
                })
            });

        const response = await request(app)
            .get('/api/auth/me')
            .set('Cookie', `token=${token}`);

        expect(response.status).toBe(200);
        expect(response.body.user).toEqual({
            id: userId,
            name: 'Test User',
            email: 'test@example.com'
        });

        expect(findByIdSpy).toHaveBeenCalledWith(userId);

        findByIdSpy.mockRestore();
    });

    it('should reject a malformed JWT', async () => {
        const response = await request(app)
            .get('/api/auth/me')
            .set('Cookie', 'token=invalid.token.value');

        expect(response.status).toBe(401);
    });

    it('should reject a JWT signed with an unsupported algorithm', async () => {
        const token = createToken(
            { sub: userId },
            { algorithm: 'HS384' }
        );

        const response = await request(app)
            .get('/api/auth/me')
            .set('Cookie', `token=${token}`);

        expect(response.status).toBe(401);
    });

    it('should reject a JWT with an invalid subject', async () => {
        const token = createToken({ sub: 'invalid-user-id' });

        const response = await request(app)
            .get('/api/auth/me')
            .set('Cookie', `token=${token}`);

        expect(response.status).toBe(401);
    });
});


describe('Authentication Rate Limiting', () => {
    it('should block login after 5 failed attempts', async () => {
        // The first 5 invalid requests should reach validation.
        for (let i = 0; i < 5; i++) {
            const response = await request(app)
                .post('/api/auth/login')
                .send({});

            expect(response.status).toBe(400);
        }

        // The sixth request should be rate limited.
        const response = await request(app)
            .post('/api/auth/login')
            .send({});

        expect(response.status).toBe(429);
        expect(response.body.message).toMatch(/too many login attempts/i);
    });

    it('should block registration after 5 attempts', async () => {
        // The first 5 invalid requests should reach validation.
        for (let i = 0; i < 5; i++) {
            const response = await request(app)
                .post('/api/auth/register')
                .send({});

            expect(response.status).toBe(400);
        }

        // The sixth request should be rate limited.
        const response = await request(app)
            .post('/api/auth/register')
            .send({});

        expect(response.status).toBe(429);
        expect(response.body.message).toMatch(/too many registration attempts/i);
    });
});


describe('CORS Security', () => {
    it('should allow the configured frontend origin', async () => {
        const response = await request(app)
            .get('/api/health')
            .set('Origin', 'http://localhost:5173');

        expect(response.headers['access-control-allow-origin'])
            .toBe('http://localhost:5173');
    });

    it('should allow credentials for the configured origin', async () => {
        const response = await request(app)
            .get('/api/health')
            .set('Origin', 'http://localhost:5173');

        expect(response.headers['access-control-allow-credentials'])
            .toBe('true');
    });

    it('should not grant CORS permission to an unapproved origin', async () => {
        const response = await request(app)
            .get('/api/health')
            .set('Origin', 'https://untrusted.example');

        expect(response.headers['access-control-allow-origin'])
            .toBeUndefined();
    });

    it('should allow requests without an Origin header', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(200);
    });
});
