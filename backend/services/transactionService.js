
const BloomFilter = require("../algorithms/bloomFilter");
const HashSet = require("../algorithms/hashSet");
const JsonDatabase = require("../database/jsonDatabase");

const path = require("path");

const transactions = require("../data/transactions.json");

class TransactionService {

    constructor(databasePath = path.join(
        __dirname,
        "../data/database.json"
    )) {

        // Initialize JSON database first
        this.database = new JsonDatabase(databasePath);

        // Retrieve saved capacity
        const capacity =
            this.database.data.expectedCapacity ?? 50000;

        // Retrieve saved false-positive rate
        const falsePositiveRate =
            this.database.data.falsePositiveRate ?? 0.01;

        // Initialize Bloom Filter
        this.bloomFilter = new BloomFilter(
            capacity,
            falsePositiveRate
        );

        // Initialize Hash Set
        this.hashSet = new HashSet();

        this.history = [];

        this.stats = {
            totalRequests: 0,
            acceptedTransactions: 0,
            duplicateTransactions: 0,
            falsePositives: 0
        };

        // Load initial 10,000 transactions
        for (const transactionId of transactions) {

            this.bloomFilter.add(transactionId);

            this.hashSet.add(transactionId);
        }

        // Restore previously saved transactions
        this.restoreTransactions();

        console.log(
            "Loaded",
            this.hashSet.getSize(),
            "existing transactions"
        );

        console.log("JSON database initialized");

        console.log("Bloom Filter capacity:", capacity);

        console.log(
            "Target FPR:",
            falsePositiveRate * 100 + "%"
        );

        console.log(
            "Hash count:",
            this.bloomFilter.hashCount
        );
    }

    // Restore database records after server restart
    restoreTransactions() {

        const records = this.database.getTransactions();

        for (const record of records) {

            this.stats.totalRequests++;

            if (record.status === "ACCEPTED") {

                this.bloomFilter.add(
                    record.transactionId
                );

                this.hashSet.add(
                    record.transactionId
                );

                this.stats.acceptedTransactions++;

                if (record.isFalsePositive) {

                    this.stats.falsePositives++;
                }

            } else if (record.status === "DUPLICATE") {

                this.stats.duplicateTransactions++;
            }
        }

        this.history = this.database.getHistory();

        console.log(
            "Restored",
            records.length,
            "saved transaction records"
        );
    }

    // Compare both algorithms
    checkTransaction(transactionId) {

        const bloomResult =
            this.bloomFilter.contains(transactionId);

        const hashResult =
            this.hashSet.contains(transactionId);

        return {

            transactionId,

            bloomFilter: {

                exists: bloomResult,

                result: bloomResult
                    ? "Possibly present"
                    : "Definitely not present"
            },

            hashSet: {

                exists: hashResult,

                result: hashResult
                    ? "Definitely present"
                    : "Definitely not present"
            },

            isDuplicate: hashResult,

            isFalsePositive:
                bloomResult && !hashResult
        };
    }

    // Process incoming transaction
    processTransaction(transactionId, amount) {

        const result =
            this.checkTransaction(transactionId);

        const status = result.isDuplicate
            ? "DUPLICATE"
            : "ACCEPTED";

        const message = result.isDuplicate
            ? "Transaction already processed"
            : "Transaction accepted successfully";

        const record = {

            transactionId,

            amount,

            status,

            message,

            bloomFilter: result.bloomFilter,

            hashSet: result.hashSet,

            isFalsePositive: result.isFalsePositive,

            timestamp: new Date().toISOString()
        };

        // Persist record before updating memory
        this.database.addTransaction(record);

        this.stats.totalRequests++;

        if (result.isDuplicate) {

            this.stats.duplicateTransactions++;

        } else {

            this.bloomFilter.add(transactionId);

            this.hashSet.add(transactionId);

            this.stats.acceptedTransactions++;

            if (result.isFalsePositive) {

                this.stats.falsePositives++;
            }
        }

        this.history.unshift(record);

        // Keep latest 100 records in dashboard
        if (this.history.length > 100) {

            this.history.pop();
        }

        return record;
    }

    // Return transaction history
    getHistory() {

        return this.history;
    }

    // Return complete database records
    getDatabaseRecords() {

        return this.database.getTransactions();
    }

    // Dynamically update Bloom Filter configuration
    updateConfiguration(capacity, falsePositiveRate) {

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

        // Validate capacity
        if (!allowedCapacities.includes(capacity)) {

            throw new Error("Invalid capacity");
        }

        // Validate false-positive rate
        if (!allowedRates.includes(falsePositiveRate)) {

            throw new Error("Invalid false-positive rate");
        }

        // Retrieve all existing unique transaction IDs
        const existingTransactions =
            this.hashSet.getAllTransactions();

        // Create Bloom Filter with new configuration
        const newBloomFilter = new BloomFilter(
            capacity,
            falsePositiveRate
        );

        // Reinsert all existing transaction IDs
        for (const transactionId of existingTransactions) {

            newBloomFilter.add(transactionId);
        }

        // Save configuration in JSON database
        this.database.save({

            ...this.database.data,

            expectedCapacity: capacity,

            falsePositiveRate: falsePositiveRate
        });

        // Replace old Bloom Filter
        this.bloomFilter = newBloomFilter;

        console.log("Bloom Filter configuration updated");

        console.log("New capacity:", capacity);

        console.log(
            "New target FPR:",
            falsePositiveRate * 100 + "%"
        );

        console.log(
            "New hash count:",
            this.bloomFilter.hashCount
        );

        return {

            message: "Bloom Filter configuration updated",

            stats: this.getStats(),

            algorithms: this.getAlgorithmDetails()
        };
    }

    // Return dashboard statistics
    getStats() {

        const totalUniqueTransactions =
            this.hashSet.getSize();

        const capacity =
            this.bloomFilter.expectedItems;

        const m = this.bloomFilter.size;

        const k = this.bloomFilter.hashCount;

        // Theoretical current false-positive probability
        const estimatedFPR = Math.pow(
            1 - Math.exp(
                -(k * totalUniqueTransactions) / m
            ),
            k
        ) * 100;

        return {

            ...this.stats,

            initialTransactions: transactions.length,

            totalUniqueTransactions,

            bloomFilterMemoryBytes:
                this.bloomFilter.getMemoryUsage(),

            targetFalsePositiveRate:
                this.bloomFilter.falsePositiveRate * 100,

            estimatedFalsePositiveRate:
                estimatedFPR,

            expectedCapacity: capacity,

            capacityExceeded:
                totalUniqueTransactions > capacity,

            capacityUsagePercentage:
                (totalUniqueTransactions / capacity) * 100,

            remainingCapacity:
                Math.max(
                    0,
                    capacity - totalUniqueTransactions
                ),

            hashCount: k,

            bitArraySize: m,

            persistedRecords:
                this.database.getTransactions().length
        };
    }

    // Return algorithm details
    getAlgorithmDetails() {

        return {

            bloomFilter: {

                ...this.bloomFilter.getStats(),

                searchComplexity: "O(k)",

                spaceComplexity: "O(m)",

                type: "Probabilistic"
            },

            hashSet: {

                totalEntries:
                    this.hashSet.getSize(),

                searchComplexity: "O(1) average",

                spaceComplexity:
                    "O(n) for fixed-length IDs",

                type: "Exact"
            }
        };
    }
}

module.exports = TransactionService;
