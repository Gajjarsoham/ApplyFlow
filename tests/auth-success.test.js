
process.env.JWT_SECRET = 'test-only-secret-for-jest';

jest.mock('../src/models/User');

const request = require('supertest');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const app = require('../src/app');


describe('Authentication Cookie Security', () => {
    const originalExpiry = process.env.JWT_EXPIRES_IN;
    const originalNodeEnv = process.env.NODE_ENV;

    const passwordHash = '$2b$10$abcdefghijklmnopqrstuu';

    const mockLoginUser = () => {
        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue({
                _id: { toString: () => '507f1f77bcf86cd799439011' },
                name: 'Test User',
                email: 'test@example.com',
                passwordHash
            })
        });

        // Use a successful password comparison without depending
        // on the placeholder hash above.
        jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);
    };

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NODE_ENV = 'test';
        delete process.env.JWT_EXPIRES_IN;
    });

    afterEach(() => {
        jest.restoreAllMocks();

        if (originalExpiry === undefined) {
            delete process.env.JWT_EXPIRES_IN;
        } else {
            process.env.JWT_EXPIRES_IN = originalExpiry;
        }

        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }
    });

    it.each([
        ['15m', 'Max-Age=900'],
        ['1h', 'Max-Age=3600'],
        ['7d', 'Max-Age=604800']
    ])('should set matching cookie lifetime for %s', async (expiry, expected) => {
        process.env.JWT_EXPIRES_IN = expiry;
        mockLoginUser();

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                identifier: 'test@example.com',
                password: 'StrongPass123'
            });

        expect(response.status).toBe(200);

        const cookie = response.headers['set-cookie'].find(
            value => value.startsWith('token=')
        );

        expect(cookie).toContain(expected);
        expect(cookie).toMatch(/HttpOnly/i);
        expect(cookie).toMatch(/SameSite=Lax/i);
        expect(cookie).not.toMatch(/;\s*Secure/i);
    });

    it('should set Secure cookie in production', async () => {
        process.env.NODE_ENV = 'production';
        mockLoginUser();

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                identifier: 'test@example.com',
                password: 'StrongPass123'
            });

        expect(response.status).toBe(200);

        const cookie = response.headers['set-cookie'].find(
            value => value.startsWith('token=')
        );

        expect(cookie).toMatch(/;\s*Secure/i);
    });

    it('should clear the authentication cookie on logout', async () => {
        const response = await request(app)
            .post('/api/auth/logout');

        expect(response.status).toBe(200);

        const cookie = response.headers['set-cookie'].find(
            value => value.startsWith('token=')
        );

        expect(cookie).toBeDefined();
        expect(cookie).toMatch(/HttpOnly/i);
        expect(cookie).toMatch(/SameSite=Lax/i);
        expect(cookie).toMatch(/Path=\//i);
        expect(cookie).toMatch(/Expires=/i);
    });
});
