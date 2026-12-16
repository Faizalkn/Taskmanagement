require('dotenv').config()
const port =process.env.PORT || 5001;
const cors = require("cors")
const cookieParser = require("cookie-parser");
const errorHandler = require("./middleware/errorhandler");
const express = require("express")
const path = require("path")
const connectdb = require('./config/db')
const app = express();


const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// CORS configuration
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://taskmanagement-frontend-4c04.onrender.com/login"
    ],
    credentials: true
}));
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// Root route
app.get("/", (req, res) => {
    res.send("Task Management Backend is running successfully");
});

// API routes
app.use('/api',require('./routes/regrouter'))
app.use("/api/tasks", require("./routes/taskRouter"));
app.use("/api/profile", require("./routes/profileRouter"));
app.use(errorHandler)

// Database connection and server start
const startServer = async () => {
    try {
        await connectdb();

        app.listen(port, () => {
            console.log("Server is running on port", port);
        });
    } catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();