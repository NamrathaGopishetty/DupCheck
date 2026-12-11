
const fs = require("fs");
const path = require("path");

class JsonDatabase {

    constructor(filePath) {

        this.filePath = filePath;

        this.data = {
            transactions: []
        };

        if (this.filePath === null) {
            return;
        }

        if (fs.existsSync(this.filePath)) {

            this.data = JSON.parse(
                fs.readFileSync(this.filePath, "utf8")
            );

        } else {

            this.save(this.data);
        }
    }

    // Save data to JSON file
    save(data) {

        if (this.filePath !== null) {

            const tempPath = this.filePath + ".tmp";

            fs.writeFileSync(
                tempPath,
                JSON.stringify(data, null, 2),
                "utf8"
            );

            fs.renameSync(tempPath, this.filePath);
        }

        this.data = data;
    }

    // Store a transaction record
    addTransaction(transaction) {

        const updatedData = {

            ...this.data,

            transactions: [
                ...this.data.transactions,
                transaction
            ]
        };

        this.save(updatedData);
    }

    // Retrieve all transaction records
    getTransactions() {

        return this.data.transactions;
    }

    // Retrieve accepted transactions
    getAcceptedTransactions() {

        return this.data.transactions.filter(
            transaction =>
                transaction.status === "ACCEPTED"
        );
    }

    // Retrieve duplicate transactions
    getDuplicateTransactions() {

        return this.data.transactions.filter(
            transaction =>
                transaction.status === "DUPLICATE"
        );
    }

    // Retrieve recent transaction history
    getHistory(limit = 100) {

        return this.data.transactions
            .slice(-limit)
            .reverse();
    }
}

module.exports = JsonDatabase;
