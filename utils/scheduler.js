const cron = require("node-cron");
const Subscription = require("../models/Subscription");

// Run every 10 minutes
const initScheduler = () => {
    cron.schedule("*/10 * * * *", async () => {
        try {
            console.log("Running subscription activation job...");

            // Find subscriptions that are pending and were updated/purchased more than 1 hour ago
            const oneHourAgo = new Date();
            oneHourAgo.setHours(oneHourAgo.getHours() - 1);

            const subscriptionsToActivate = await Subscription.find({
                status: "pending",
                updatedAt: { $lte: oneHourAgo }
            });

            for (let sub of subscriptionsToActivate) {
                sub.status = "active";
                sub.activatedAt = new Date();
                await sub.save();
                console.log(`Auto-activated subscription for Order ID: ${sub.orderId}`);
            }
        } catch (error) {
            console.error("Scheduler Error:", error);
        }
    });
};

module.exports = { initScheduler };
