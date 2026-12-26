
const jwt = require('jsonwebtoken');

const getTokenMaxAge = (expiry) => {
    const supportedExpiries = {
        '15m': 15 * 60 * 1000,
        '1h': 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000
    };

    const maxAge = supportedExpiries[expiry];

    if (!maxAge) {
        throw new Error('Unsupported JWT_EXPIRES_IN value');
    }

    return maxAge;
};

const setAuthCookie = (res, userId) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }

    const tokenExpiry = process.env.JWT_EXPIRES_IN || '15m';

    const token = jwt.sign(
        { sub: userId.toString() },
        process.env.JWT_SECRET,
        {
            expiresIn: tokenExpiry,
            issuer: 'applyflow',
            audience: 'applyflow-api',
            algorithm: 'HS256'
        }
    );

    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: getTokenMaxAge(tokenExpiry)
    });
};

module.exports = setAuthCookie;
