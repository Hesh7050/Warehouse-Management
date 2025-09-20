const express = require("express");
const mongoose = require("mongoose");
const inventoryRoutes = require("./Route/inventoryRoute");

const app = express();

// Parse JSON request bodies
app.use(express.json());

// Routes
app.use("/inventory", inventoryRoutes);

// DB connect + start server
mongoose.connect(
  "mongodb+srv://Admin:mbKwOXQbkynJnMKA@cluster0.ebnqc1t.mongodb.net/",
  { useNewUrlParser: true, useUnifiedTopology: true }
).then(() => {
  console.log("✅ Connected to MongoDB");
  app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));
}).catch(err => {
  console.error("❌ MongoDB connection error:", err);
});
