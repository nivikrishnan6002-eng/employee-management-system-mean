
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const path = require("path");
const app = require("./api/app");

const PORT = process.env.PORT || 5000;

const frontendPath = path.join(
  __dirname,
  "frontend",
  "employee-management",
  "dist",
  "employee-management",
  "browser"
);

if (process.env.NODE_ENV !== "production") {
  app.use(express.static(frontendPath));

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();

    res.sendFile(path.join(frontendPath, "index.html"), (err) => {
      if (err) next();
    });
  });
}

app.listen(PORT, () => {
  console.log(`Employee Management app running at http://localhost:${PORT}`);
});
