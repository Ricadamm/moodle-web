require("dotenv").config();
const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/v1/auth",          require("./routes/auth"));
app.use("/api/v1/courses",       require("./routes/courses"));
app.use("/api/v1/assignments",   require("./routes/assignments"));
app.use("/api/v1/notifications", require("./routes/notifications"));

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Global error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
