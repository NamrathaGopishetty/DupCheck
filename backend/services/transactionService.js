
const BloomFilter = require("../algorithms/bloomFilter");
const HashSet = require("../algorithms/hashSet");

const transactions = require("../data/transactions.json");

class TransactionService {

    constructor() {

        this.bloomFilter = new BloomFilter(10000, 0.01);
        this.hashSet = new HashSet();

        this.history = [];

        this.stats = {
            totalRequests: 0,
            acceptedTransactions: 0,
            duplicateTransactions: 0,
            falsePositives: 0
        };

        // Load existing transaction IDs
        for (const transactionId of transactions) {

            this.bloomFilter.add(transactionId);
            this.hashSet.add(transactionId);
        }

        console.log(
            "Loaded",
            this.hashSet.getSize(),
            "existing transactions"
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

            isFalsePositive: bloomResult && !hashResult
        };
    }

    // Process incoming transaction
    processTransaction(transactionId, amount) {

        const result = this.checkTransaction(transactionId);

        this.stats.totalRequests++;

        let status;
        let message;

        if (result.isDuplicate) {

            status = "DUPLICATE";
            message = "Transaction already processed";

            this.stats.duplicateTransactions++;

        } else {

            status = "ACCEPTED";
            message = "Transaction accepted successfully";

            if (result.isFalsePositive) {
                this.stats.falsePositives++;
            }

            this.bloomFilter.add(transactionId);
            this.hashSet.add(transactionId);

            this.stats.acceptedTransactions++;
        }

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

        this.history.unshift(record);

        // Keep only the latest 100 requests
        if (this.history.length > 100) {
            this.history.pop();
        }

        return record;
    }

    // Return transaction history
    getHistory() {
        return this.history;
    }

    // Return dashboard statistics
    getStats() {

        return {
            ...this.stats,

            initialTransactions: transactions.length,

            totalUniqueTransactions: this.hashSet.getSize(),

            bloomFilterMemoryBytes:
                this.bloomFilter.getMemoryUsage(),

            targetFalsePositiveRate:
                this.bloomFilter.falsePositiveRate * 100,

            expectedCapacity:
                this.bloomFilter.expectedItems,

            capacityExceeded:
                this.hashSet.getSize() >
                this.bloomFilter.expectedItems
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
                totalEntries: this.hashSet.getSize(),
                searchComplexity: "O(1) average",
                spaceComplexity: "O(n) for fixed-length IDs",
                type: "Exact"
            }
        };
    }
}

module.exports = TransactionService;
