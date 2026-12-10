
const fs = require("fs");
const path = require("path");

const transactions = [];
const testTransactions = [];

// Generate 10,000 existing transaction IDs
for (let i = 1; i <= 10000; i++) {

    const transactionId =
        "TXN" + String(i).padStart(6, "0");

    transactions.push(transactionId);
}

// Generate 1,000 non-existing transaction IDs
for (let i = 10001; i <= 11000; i++) {

    const transactionId =
        "TXN" + String(i).padStart(6, "0");

    testTransactions.push(transactionId);
}

// Locate data folder
const dataDirectory = path.join(__dirname, "../data");

// Create data folder if it does not exist
fs.mkdirSync(dataDirectory, { recursive: true });

// Save existing transactions
fs.writeFileSync(
    path.join(dataDirectory, "transactions.json"),
    JSON.stringify(transactions, null, 2)
);

// Save non-existing transactions
fs.writeFileSync(
    path.join(dataDirectory, "testTransactions.json"),
    JSON.stringify(testTransactions, null, 2)
);

console.log("===== PAYGUARD DATASET GENERATION =====");

console.log("Existing transactions:", transactions.length);
console.log("Non-existing test transactions:", testTransactions.length);

console.log("\nDataset generated successfully!");
