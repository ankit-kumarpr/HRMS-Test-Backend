const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendWelcomeEmail = async (email, userName, planName) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: email,
            subject: "Welcome to HRMS - Plan Purchased Successfully",
            html: `
                <h1>Welcome, ${userName}!</h1>
                <p>Thank you for purchasing the <strong>${planName}</strong> plan.</p>
                <p>Your plan will be activated within one hour. You can also contact super admin for immediate activation.</p>
                <p>Best Regards,<br>HRMS Team</p>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Welcome email sent to ${email}`);
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

module.exports = { sendWelcomeEmail };
