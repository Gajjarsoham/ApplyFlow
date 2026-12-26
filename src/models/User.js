const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    },

    passwordHash: {
        type: String,
        required: false,
        select: false
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
}, { timestamps: true });

const userModel = mongoose.model("User", userSchema);

module.exports = userModel;