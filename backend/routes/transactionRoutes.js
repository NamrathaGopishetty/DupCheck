
const express = require("express");

function createTransactionRoutes(service) {

    const router = express.Router();

    // Validate transaction ID
    function isValidTransactionId(id) {

        return (
            typeof id === "string" &&
            /^TXN\d{6,20}$/.test(id)
        );
    }

    // Check transaction membership
    router.post("/check", (req, res) => {

        const { transactionId } = req.body || {};

        if (!isValidTransactionId(transactionId)) {

            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        const result =
            service.checkTransaction(transactionId);

        res.status(200).json({
            success: true,
            data: result
        });
    });

    // Process transaction
    router.post("/process", (req, res) => {

        const { transactionId, amount } = req.body || {};

        if (!isValidTransactionId(transactionId)) {

            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        if (
            typeof amount !== "number" ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Amount must be a positive number"
            });
        }

        const result = service.processTransaction(
            transactionId,
            amount
        );

        const statusCode =
            result.status === "DUPLICATE" ? 409 : 201;

        res.status(statusCode).json({
            success: result.status === "ACCEPTED",
            data: result
        });
    });

    // Get transaction history
    router.get("/history", (req, res) => {

        res.status(200).json({
            success: true,
            data: service.getHistory()
        });
    });

    return router;
}

module.exports = createTransactionRoutes;
