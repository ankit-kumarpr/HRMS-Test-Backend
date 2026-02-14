const User = require("../models/User");

/**
 * Generates a custom identity ID
 * Format: (Company Name 4 letters or PERS/SUPR) + TN + (First Name 3 letters) + (Sequence 0001)
 */
const generateIdentityId = async (user) => {
    let prefix = "";
    let namePart = user.firstName.substring(0, 3).toUpperCase();

    if (user.role === "superadmin") {
        prefix = "SUPR";
    } else if (user.accountType === "business") {
        prefix = user.companyName.substring(0, 4).toUpperCase().padEnd(4, "X");
    } else {
        prefix = "PERS";
    }

    const baseId = `${prefix}TN${namePart}`;

    // Find the last user with a similar identityId pattern
    const lastUser = await User.findOne({
        identityId: new RegExp(`^${baseId}`)
    }).sort({ createdAt: -1 });

    let sequence = 1;
    if (lastUser && lastUser.identityId) {
        const lastSequenceStr = lastUser.identityId.slice(-4);
        const lastSequence = parseInt(lastSequenceStr);
        if (!isNaN(lastSequence)) {
            sequence = lastSequence + 1;
        }
    }

    const sequenceStr = sequence.toString().padStart(4, "0");
    return `${baseId}${sequenceStr}`;
};

module.exports = { generateIdentityId };
