require("dotenv").config();

const http = require("http");
const { app } = require("./app");
const { initScheduler } = require("./utils/scheduler");

const port = process.env.PORT || 3000;
const server = http.createServer(app);

// Start Scheduler
initScheduler();

server.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});

