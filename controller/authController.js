const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { generateIdentityId } = require("../utils/generateId");

const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        throw new Error("Error generating tokens");
    }
};

// -------------------- Super Admin Register --------------------
const registerSuperAdmin = async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    try {
        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: "superadmin",
        });

        user.identityId = await generateIdentityId(user);
        await user.save();

        res.status(201).json({
            message: "Super Admin registered successfully",
            data: {
                id: user._id,
                identityId: user.identityId,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- Admin (Company Owner) Register --------------------
const registerAdmin = async (req, res) => {
    const {
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
        accountType,
        companyName,
        address,
        personalAddress,
    } = req.body;

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match" });
    }

    try {
        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: "admin",
            accountType,
            companyName,
            address,
            personalAddress,
        });

        user.identityId = await generateIdentityId(user);
        await user.save();

        res.status(201).json({
            message: "Admin registered successfully",
            data: {
                id: user._id,
                identityId: user.identityId,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- Common Login --------------------
const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email, isDeleted: false });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

        res.status(200).json({
            message: "Login successful",
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                identityId: user.identityId,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- Refresh Token --------------------
const refreshToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(401).json({ message: "Refresh token is required" });
    }

    try {
        const user = await User.findOne({ refreshToken });

        if (!user) {
            return res.status(403).json({ message: "Invalid refresh token" });
        }

        const tokens = await generateAccessAndRefreshTokens(user._id);

        res.status(200).json({
            message: "Token refreshed",
            ...tokens,
        });
    } catch (error) {
        res.status(403).json({ message: "Invalid or expired refresh token" });
    }
};

module.exports = {
    registerSuperAdmin,
    registerAdmin,
    login,
    refreshToken,
};
