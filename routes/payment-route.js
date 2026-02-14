const express = require("express");
const router = express.Router();
const {
    createOrder,
    verifyPayment,
    getAllSubscriptions,
    getMySubscription,
    toggleSubscriptionStatus,
} = require("../controller/paymentController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// All routes are protected
router.use(verifyToken);

// Admin (Company Owner) Routes
router.post("/create-order", authorizeRoles("admin"), createOrder);
router.post("/verify", authorizeRoles("admin"), verifyPayment);
router.get("/my-plan", authorizeRoles("admin"), getMySubscription);

// Super Admin Routes
router.get("/all", authorizeRoles("superadmin"), getAllSubscriptions);
router.patch("/status/:id", authorizeRoles("superadmin"), toggleSubscriptionStatus);

module.exports = router;
