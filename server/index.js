const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");

const app = express();

// Enable CORS for local testing
app.use(cors());

// Proxy setup: forward requests starting with /api to pnytraining.com
app.use(
  "/api",
  createProxyMiddleware({
    target: "https://pnytraining.com",
    changeOrigin: true,
    pathRewrite: {
      "^/api": "", // remove /api prefix when sending to backend
    },
  })
);

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});
