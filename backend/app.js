const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const TransactionService = require("./services/transactionService");
const createTransactionRoutes = require("./routes/transactionRoutes");

function createApp(databasePath ) {

    const app = express();

    app.use(cors());
    app.use(express.json());

    const service = new TransactionService(databasePath);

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

    app.get("/api/database", (req, res) => {

        const records = service.getDatabaseRecords();

        res.status(200).json({

            success: true,

            totalRecords: records.length,

            data: records
        });
    });


    // Update Bloom Filter capacity and target FPR
    app.post("/api/config/filter", (req, res) => {

        const {
            capacity,
            falsePositiveRate
        } = req.body || {};

        const allowedCapacities = [
            10000,
            50000,
            100000
        ];

        const allowedRates = [
            0.1,
            0.05,
            0.01,
            0.001,
            0.0001
        ];

        if (!allowedCapacities.includes(capacity)) {

            return res.status(400).json({
                success: false,
                message: "Invalid Bloom Filter capacity"
            });
        }

        if (!allowedRates.includes(falsePositiveRate)) {

            return res.status(400).json({
                success: false,
                message: "Invalid false-positive rate"
            });
        }

        try {

            const result = service.updateConfiguration(
                capacity,
                falsePositiveRate
            );

            return res.status(200).json({
                success: true,
                data: result
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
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


    app.post("/api/config/filter", (req, res) => {

        const {
            capacity,
            falsePositiveRate
        } = req.body || {};

        const allowedCapacities = [
            10000,
            50000,
            100000
        ];

        const allowedRates = [
            0.1,
            0.05,
            0.01,
            0.001,
            0.0001
        ];

        if (!allowedCapacities.includes(capacity)) {

            return res.status(400).json({

                success: false,

                message: "Invalid Bloom Filter capacity"
            });
        }

        if (!allowedRates.includes(falsePositiveRate)) {

            return res.status(400).json({

                success: false,

                message: "Invalid false-positive rate"
            });
        }

        const result = service.updateConfiguration(
            capacity,
            falsePositiveRate
        );

        res.status(200).json({

            success: true,

            data: result
        });
    });
    return app;
}

module.exports = createApp;