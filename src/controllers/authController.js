const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { registerSchema } = require('../validations/authValidation');
const jwt = require('jsonwebtoken');
const { loginSchema } = require('../validations/authValidation')
const verifyGoogleIdToken = require('../services/googleAuthService');
const setAuthCookie = require('../utils/authToken');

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

const register = async (req, res, next) => {
    try {
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        const { name, email, password } = result.data;

        const existingUser = await User.findOne({
            $or: [{ name }, { email }]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists!"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            passwordHash
        });

        return res.status(201).json({
            message: 'Account created successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An account with this name or email already exists.'
            });
        }

        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        const { identifier, password } = result.data;

        const normalizedIdentifier = identifier.toLowerCase();

        const user = await User.findOne({
            $or: [
                { email: normalizedIdentifier },
                { name: identifier }
            ]
        }).select('+passwordHash');

        if (!user.passwordHash) {
            return res.status(401).json({
                message: 'Invalid name/email or password'
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: 'Invalid name/email or password'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        const tokenExpiry = process.env.JWT_EXPIRES_IN || '15m';

        setAuthCookie(res, user._id);

        return res.status(200).json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });


    } catch (err) {
        next(err);
    }
}

const googleLogin = async (req, res, next) => {
    try {
        const { idToken } = req.body;

        if (!idToken || typeof idToken !== 'string') {
            return res.status(400).json({
                message: 'Google ID token is required'
            });
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            throw new Error('GOOGLE_CLIENT_ID is not configured');
        }

        let googleUser;

        try {
            googleUser = await verifyGoogleIdToken(idToken);
        } catch (error) {
            return res.status(401).json({
                message: 'Invalid Google authentication token'
            });
        }

        // Find an existing Google account
        let user = await User.findOne({
            googleId: googleUser.googleId
        });

        // Prevent automatic linking of existing password accounts
        if (!user) {
            const existingEmailUser = await User.findOne({
                email: googleUser.email
            });

            if (existingEmailUser) {
                return res.status(409).json({
                    message: 'An account with this email already exists. Please log in using your existing method.'
                });
            }

            // Create a new Google user
            user = await User.create({
                name: googleUser.name,
                email: googleUser.email,
                googleId: googleUser.googleId
            });
        }

        // Create the normal ApplyFlow session
        setAuthCookie(res, user._id);

        return res.status(200).json({
            message: 'Google login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: 'An account with this information already exists.'
            });
        }

        next(err);
    }
};


const logout = async (req, res, next) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    });

    return res.status(200).json({
        message: 'Logout successful'
    });
}

module.exports = { register, login, logout, googleLogin };