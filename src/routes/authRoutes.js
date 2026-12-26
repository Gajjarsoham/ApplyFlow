const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middlewares/authMiddleware');
const {
    register,
    login,
    logout,
    googleLogin
} = require('../controllers/authController');
const { loginLimiter, registrationLimiter } = require('../middlewares/rateLimitMiddleware');

const router = express.Router();

router.post("/register", registrationLimiter, register);
router.post("/login", loginLimiter, login);
router.post('/google', loginLimiter, googleLogin);
router.post("/logout", logout);

router.get('/me', authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id)
            .select('_id name email');

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
});


module.exports = router;