
const crypto = require("crypto");

class BloomFilter {

    constructor(expectedItems = 10000, falsePositiveRate = 0.01) {

        if (!Number.isSafeInteger(expectedItems) || expectedItems <= 0) {
            throw new Error("Expected items must be a positive integer");
        }

        if (!(falsePositiveRate > 0 && falsePositiveRate < 1)) {
            throw new Error("False positive rate must be between 0 and 1");
        }

        this.expectedItems = expectedItems;
        this.falsePositiveRate = falsePositiveRate;

        this.size = this.calculateSize();
        this.hashCount = this.calculateHashCount();

        this.bitArray = new Uint8Array(Math.ceil(this.size / 8));
    }

    // Calculate required number of bits
    calculateSize() {
        return Math.ceil(
            -(this.expectedItems * Math.log(this.falsePositiveRate)) /
            (Math.log(2) ** 2)
        );
    }

    // Calculate optimal number of hash functions
    calculateHashCount() {
        return Math.max(
            1,
            Math.round((this.size / this.expectedItems) * Math.log(2))
        );
    }

    // Generate hash positions using double hashing
    getHashPositions(item) {

        const hash = crypto
            .createHash("sha256")
            .update(item)
            .digest();

        const hash1 = hash.readUInt32BE(0);
        const hash2 = hash.readUInt32BE(4) || 1;

        const positions = [];

        for (let i = 0; i < this.hashCount; i++) {
            positions.push(
                (hash1 + i * hash2) % this.size
            );
        }

        return positions;
    }

    // Set a particular bit to 1
    setBit(position) {

        const byteIndex = Math.floor(position / 8);
        const bitIndex = position % 8;

        this.bitArray[byteIndex] |= (1 << bitIndex);
    }

    // Check whether a particular bit is set
    getBit(position) {

        const byteIndex = Math.floor(position / 8);
        const bitIndex = position % 8;

        return (this.bitArray[byteIndex] & (1 << bitIndex)) !== 0;
    }

    // Insert transaction ID
    add(transactionId) {

        const positions = this.getHashPositions(transactionId);

        for (const position of positions) {
            this.setBit(position);
        }
    }

    // Check transaction ID membership
    contains(transactionId) {

        const positions = this.getHashPositions(transactionId);

        for (const position of positions) {

            if (!this.getBit(position)) {
                return false;
            }
        }

        return true;
    }

    // Return packed bit array storage in bytes
    getMemoryUsage() {
        return this.bitArray.byteLength;
    }

    // Return filter configuration
    getStats() {

        return {
            expectedItems: this.expectedItems,
            targetFalsePositiveRate: this.falsePositiveRate,
            bitArraySize: this.size,
            hashCount: this.hashCount,
            memoryBytes: this.getMemoryUsage()
        };
    }
}

module.exports = BloomFilter;
