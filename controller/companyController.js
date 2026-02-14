const User = require("../models/User");

// -------------------- Get All Companies (Super Admin Only) --------------------
const getAllCompanies = async (req, res) => {
    try {
        const companies = await User.find({ role: "admin", isDeleted: false }).select("-password -refreshToken");
        res.status(200).json({
            message: "Companies fetched successfully",
            count: companies.length,
            data: companies,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- Update Company Details --------------------
const updateCompany = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    try {
        const company = await User.findOneAndUpdate(
            { _id: id, role: "admin" },
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password -refreshToken");

        if (!company) {
            return res.status(404).json({ message: "Company not found" });
        }

        res.status(200).json({
            message: "Company updated successfully",
            data: company,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- Soft Delete Company --------------------
const softDeleteCompany = async (req, res) => {
    const { id } = req.params;

    try {
        const company = await User.findOneAndUpdate(
            { _id: id, role: "admin" },
            { $set: { isDeleted: true } },
            { new: true }
        );

        if (!company) {
            return res.status(404).json({ message: "Company not found" });
        }

        res.status(200).json({
            message: "Company soft deleted successfully",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllCompanies,
    updateCompany,
    softDeleteCompany,
};
