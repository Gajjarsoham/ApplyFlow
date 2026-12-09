const express = require("express");
const errorHandler = require('./middlewares/errorHandler');
const requestLogger = require('./middlewares/requestLogger');
const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const cookieParser = require('cookie-parser');
const helmet = require('helmet')
const cors = require('cors');


const app = express();

const allowedOrigins = (
    process.env.CORS_ORIGIN || 'http://localhost:5173'
)
    .split(',')
    .map(origin => origin.trim().replace(/\/$/, ''));

app.use(helmet());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

// test route
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

// error handler
app.use(errorHandler);

module.exports = app;