const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        planName: {
            type: String,
            required: true,
            enum: ["1 Month", "3 Month", "6 Month", "1 Year"],
        },
        durationMonths: {
            type: Number,
            required: true,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            default: "INR",
        },
        orderId: {
            type: String,
            required: true,
        },
        paymentId: {
            type: String,
        },
        signature: {
            type: String,
        },
        status: {
            type: String,
            enum: ["created", "pending", "active", "deactivated", "expired"],
            default: "created",
        },
        startDate: {
            type: Date,
        },
        endDate: {
            type: Date,
        },
        activatedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Subscription", subscriptionSchema);
