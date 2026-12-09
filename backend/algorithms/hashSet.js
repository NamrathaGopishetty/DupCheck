
class HashSet {

    constructor() {
        this.transactions = new Set();
    }

    // Insert transaction ID
    add(transactionId) {
        this.transactions.add(transactionId);
    }

    // Check whether transaction exists
    contains(transactionId) {
        return this.transactions.has(transactionId);
    }

    // Return number of unique transactions
    getSize() {
        return this.transactions.size;
    }

    // Return all stored transaction IDs
    getAllTransactions() {
        return Array.from(this.transactions);
    }
}

module.exports = HashSet;
