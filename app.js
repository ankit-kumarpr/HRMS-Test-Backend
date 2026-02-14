const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const connectToDb = require("./db/db");
const authRoute = require("./routes/auth-route");
const companyRoute = require("./routes/company-route");
const paymentRoute = require("./routes/payment-route");
const apiLimiter = require("./middleware/rateLimiter");

const app = express();

// Connect to Database
connectToDb();

// Middleware
app.use(helmet()); // Security headers
app.use(morgan("dev")); // Logging
app.use(cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Apply rate limiter to all api routes
app.use("/api", apiLimiter);

// Routes
app.use("/api/auth", authRoute);
app.use("/api/companies", companyRoute);
app.use("/api/payment", paymentRoute);


// Error Handling Middleware
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        message: err.message || "Internal Server Error",
        stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
});

module.exports = { app };
