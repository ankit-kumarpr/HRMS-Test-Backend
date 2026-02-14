const express = require("express");
const router = express.Router();
const {
    getAllCompanies,
    updateCompany,
    softDeleteCompany,
} = require("../controller/companyController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/all-admins", verifyToken, authorizeRoles("superadmin"), getAllCompanies);
router.patch("/update-admin/:id", verifyToken, authorizeRoles("superadmin"), updateCompany);
router.delete("/delete-admin/:id", verifyToken, authorizeRoles("superadmin"), softDeleteCompany);

module.exports = router;
