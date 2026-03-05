// app.js file for the Express application
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const userRoutes = require("./routes/user.routes");
const PORT = process.env.PORT || 3000;
// Middleware
const app = express();
const corsConfig = {
  origin: "*",
  optionsSuccessStatus: 200,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
};

// middlewares
app.use(cors()); // enable cors

app.options("", cors(corsConfig));
app.use(express.json({ limit: "2mb" })); // parse json
app.use(express.urlencoded({ extended: true })); // parse form data

// Routes
app.get("/", (req, res) => {
  res.send("Welcome to the Express application!");
});

app.use("/api/user", userRoutes);

connectDB();

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
