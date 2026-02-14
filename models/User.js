const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
            trim: true,
        },
        lastName: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 6,
        },
        role: {
            type: String,
            enum: ["superadmin", "admin", "employee"],
            default: "admin",
        },
        accountType: {
            type: String,
            enum: ["business", "personal"],
            required: function () {
                return this.role === "admin";
            },
        },
        companyName: {
            type: String,
            trim: true,
            required: function () {
                return this.role === "admin" && this.accountType === "business";
            },
        },
        address: {
            street: String,
            locality: String,
            city: String,
            state: String,
            pincode: String,
            landmark: String,
        },
        personalAddress: {
            type: String,
        },
        identityId: {
            type: String,
            unique: true,
        },
        refreshToken: {
            type: String,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ role: 1, isDeleted: 1 });
userSchema.index({ identityId: 1 });

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        { id: this._id, role: this.role },
        process.env.ACCESS_TOKEN_SECRET || "access_secret",
        { expiresIn: "1h" }
    );
};

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        { id: this._id },
        process.env.REFRESH_TOKEN_SECRET || "refresh_secret",
        { expiresIn: "7d" }
    );
};

module.exports = mongoose.model("User", userSchema);
