const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const TransactionService = require("./services/transactionService");
const createTransactionRoutes = require("./routes/transactionRoutes");

function createApp() {

    const app = express();

    app.use(cors());
    app.use(express.json());

    const service = new TransactionService();

    // Home route
    app.get("/", (req, res) => {
        res.json({
            project: "PayGuard",
            message: "Duplicate Transaction Detection API",
            status: "Running"
        });
    });

    // Health check
    app.get("/api/health", (req, res) => {
        res.json({
            success: true,
            status: "Server is running"
        });
    });

    // Transaction routes
    app.use(
        "/api/transactions",
        createTransactionRoutes(service)
    );

    // Statistics API
    app.get("/api/stats", (req, res) => {
        res.json({
            success: true,
            data: service.getStats()
        });
    });

    // Algorithm details API
    app.get("/api/algorithms", (req, res) => {
        res.json({
            success: true,
            data: service.getAlgorithmDetails()
        });
    });

    // Benchmark API
    app.get("/api/benchmark", (req, res) => {

        const filePath = path.join(
            __dirname,
            "benchmarks",
            "results.json"
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "Benchmark results not found. Run npm run benchmark first."
            });
        }

        const results = JSON.parse(
            fs.readFileSync(filePath, "utf8")
        );

        res.status(200).json({
            success: true,
            data: results
        });
    });

    // Unknown endpoint - must come after all routes
    app.use((req, res) => {
        res.status(404).json({
            success: false,
            message: "API endpoint not found"
        });
    });

    // Error handling middleware
    app.use((err, req, res, next) => {

        if (err.type === "entity.parse.failed") {
            return res.status(400).json({
                success: false,
                message: "Invalid JSON request body"
            });
        }

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    });

    return app;
}

module.exports = createApp;