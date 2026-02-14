const Razorpay = require("razorpay");
const crypto = require("crypto");
const Subscription = require("../models/Subscription");
const User = require("../models/User");
const { sendWelcomeEmail } = require("../utils/emailService");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Plan configurations
const PLANS = {
    "1 Month": { duration: 1, amount: 999 }, // Amount in INR
    "3 Month": { duration: 3, amount: 2499 },
    "6 Month": { duration: 6, amount: 4499 },
    "1 Year": { duration: 12, amount: 7999 },
};

// @desc    Create Razorpay Order
// @route   POST /api/payment/create-order
// @access  Private (Admin/Company Owner)
exports.createOrder = async (req, res) => {
    try {
        const { planName } = req.body;
        if (!PLANS[planName]) {
            return res.status(400).json({ success: false, message: "Invalid plan name" });
        }

        const plan = PLANS[planName];
        const options = {
            amount: plan.amount * 100, // amount in the smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        // Save subscription as created
        const subscription = await Subscription.create({
            user: req.user.id,
            planName,
            durationMonths: plan.duration,
            amount: plan.amount,
            orderId: order.id,
            status: "created",
        });

        res.status(200).json({
            success: true,
            order,
            subscriptionId: subscription._id,
        });
    } catch (error) {
        console.error("Create Order Error:", error);
        res.status(500).json({ success: false, message: "Order creation failed", error: error.message });
    }
};

// @desc    Verify Razorpay Payment
// @route   POST /api/payment/verify
// @access  Private (Admin/Company Owner)
exports.verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest("hex");

        const isSignatureValid = expectedSignature === razorpay_signature;

        if (!isSignatureValid) {
            return res.status(400).json({ success: false, message: "Invalid payment signature" });
        }

        // Update subscription
        const subscription = await Subscription.findOne({ orderId: razorpay_order_id });
        if (!subscription) {
            return res.status(404).json({ success: false, message: "Subscription record not found" });
        }

        subscription.paymentId = razorpay_payment_id;
        subscription.signature = razorpay_signature;
        subscription.status = "pending"; // Initially pending as per user requirement "within 1 hour active हो जाये"

        // Calculate dates (start date is now, but end date is based on duration)
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + subscription.durationMonths);

        subscription.startDate = startDate;
        subscription.endDate = endDate;

        await subscription.save();

        // Send Email
        const user = await User.findById(req.user.id);
        await sendWelcomeEmail(user.email, user.firstName, subscription.planName);

        res.status(200).json({
            success: true,
            message: "Payment verified successfully. Your plan will be active within 1 hour.",
            subscription,
        });
    } catch (error) {
        console.error("Verify Payment Error:", error);
        res.status(500).json({ success: false, message: "Payment verification failed", error: error.message });
    }
};

// @desc    Get all subscriptions (Super Admin)
// @route   GET /api/payment/all
// @access  Private (Super Admin)
exports.getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Subscription.find().populate("user", "firstName lastName email companyName identityId");
        res.status(200).json({ success: true, subscriptions });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch subscriptions", error: error.message });
    }
};

// @desc    Get my subscription (Admin)
// @route   GET /api/payment/my-plan
// @access  Private (Admin)
exports.getMySubscription = async (req, res) => {
    try {
        const subscriptions = await Subscription.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, subscriptions });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch plan data", error: error.message });
    }
};

// @desc    Toggle Subscription Status (Super Admin)
// @route   PATCH /api/payment/status/:id
// @access  Private (Super Admin)
exports.toggleSubscriptionStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // active, deactivated

        const subscription = await Subscription.findById(id);
        if (!subscription) {
            return res.status(404).json({ success: false, message: "Subscription not found" });
        }

        subscription.status = status;
        if (status === "active") {
            subscription.activatedAt = new Date();
        }

        await subscription.save();

        res.status(200).json({ success: true, message: `Subscription ${status} successfully`, subscription });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to update status", error: error.message });
    }
};
