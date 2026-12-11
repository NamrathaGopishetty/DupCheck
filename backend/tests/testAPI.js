
const assert = require("node:assert/strict");
const createApp = require("../app");

const testTransactions =
    require("../data/testTransactions.json");

async function runTests() {

    const app = createApp(null);

    const server = app.listen(0);

    try {

        await new Promise((resolve, reject) => {

            if (server.listening) {
                resolve();
            } else {
                server.once("listening", resolve);
                server.once("error", reject);
            }
        });

        const port = server.address().port;

        const baseURL = `http://localhost:${port}`;

        async function post(endpoint, body) {

            const response = await fetch(
                baseURL + endpoint,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                }
            );

            return {
                status: response.status,
                body: await response.json()
            };
        }

        console.log("\n===== PAYGUARD API TESTS =====");

        // Test 1: Health check
        const health = await fetch(
            baseURL + "/api/health"
        );

        assert.equal(health.status, 200);

        console.log("[PASS] Health check");

        // Test 2: Existing transaction
        const existing = await post(
            "/api/transactions/check",
            {
                transactionId: "TXN000001"
            }
        );

        assert.equal(existing.status, 200);
        assert.equal(existing.body.data.isDuplicate, true);

        console.log("[PASS] Existing transaction detection");

        // Test 3: Find a false-positive example
        let falsePositiveId = null;

        for (const transactionId of testTransactions) {

            const result = await post(
                "/api/transactions/check",
                { transactionId }
            );

            assert.equal(result.status, 200);

            if (result.body.data.isFalsePositive) {
                falsePositiveId = transactionId;
                break;
            }
        }

        let expectedFalsePositives = 0;

        if (falsePositiveId) {

            const result = await post(
                "/api/transactions/process",
                {
                    transactionId: falsePositiveId,
                    amount: 500
                }
            );

            assert.equal(result.status, 201);
            assert.equal(
                result.body.data.isFalsePositive,
                true
            );

            expectedFalsePositives = 1;

            console.log("[PASS] False positive handled");

        } else {

            console.log(
                "[INFO] No false positive observed"
            );
        }

        // Test 4: New transaction
        const newTransaction = await post(
            "/api/transactions/process",
            {
                transactionId: "TXN999999",
                amount: 2500
            }
        );

        assert.equal(newTransaction.status, 201);

        assert.equal(
            newTransaction.body.data.status,
            "ACCEPTED"
        );

        if (newTransaction.body.data.isFalsePositive) {
            expectedFalsePositives++;
        }

        console.log("[PASS] New transaction accepted");

        // Test 5: Duplicate transaction
        const duplicate = await post(
            "/api/transactions/process",
            {
                transactionId: "TXN999999",
                amount: 2500
            }
        );

        assert.equal(duplicate.status, 409);

        assert.equal(
            duplicate.body.data.status,
            "DUPLICATE"
        );

        console.log("[PASS] Duplicate transaction rejected");

        // Test 6: Invalid transaction ID
        const invalid = await post(
            "/api/transactions/process",
            {
                transactionId: "ABC",
                amount: 500
            }
        );

        assert.equal(invalid.status, 400);

        console.log("[PASS] Invalid ID validation");

        // Test 7: Invalid amount
        const invalidAmount = await post(
            "/api/transactions/process",
            {
                transactionId: "TXN999998",
                amount: -100
            }
        );

        assert.equal(invalidAmount.status, 400);

        console.log("[PASS] Invalid amount validation");

        // Test 8: Dashboard statistics
        const statsResponse = await fetch(
            baseURL + "/api/stats"
        );

        const stats = await statsResponse.json();

        const acceptedCount = falsePositiveId ? 2 : 1;

        assert.equal(
            stats.data.totalUniqueTransactions,
            10000 + acceptedCount
        );

        assert.equal(
            stats.data.acceptedTransactions,
            acceptedCount
        );

        assert.equal(
            stats.data.duplicateTransactions,
            1
        );

        assert.equal(
            stats.data.falsePositives,
            expectedFalsePositives
        );

        console.log("[PASS] Dashboard statistics");

        // Test 9: Transaction history
        const historyResponse = await fetch(
            baseURL + "/api/transactions/history"
        );

        const history = await historyResponse.json();

        assert.equal(
            history.data.length,
            acceptedCount + 1
        );

        console.log("[PASS] Transaction history");

        // Test 10: Unknown endpoint
        const notFound = await fetch(
            baseURL + "/api/unknown"
        );

        assert.equal(notFound.status, 404);

        console.log("[PASS] Unknown endpoint handling");

        console.log("\nALL API TESTS PASSED!");

    } finally {

        await new Promise(resolve => server.close(resolve));
    }
}

runTests().catch(error => {

    console.error(error);

    process.exitCode = 1;
});
