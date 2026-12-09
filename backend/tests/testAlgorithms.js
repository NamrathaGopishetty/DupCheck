
const BloomFilter = require("../algorithms/bloomFilter");
const assert = require("assert");

const bloomFilter = new BloomFilter(10000, 0.01);

console.log("===== PAYGUARD BLOOM FILTER TEST =====");

console.log("\nFilter Configuration:");
console.log(bloomFilter.getStats());

// Test empty filter
assert.strictEqual(
    bloomFilter.contains("TXN000001"),
    false
);

console.log("\nEmpty filter test passed");

// Insert transactions
bloomFilter.add("TXN000001");
bloomFilter.add("TXN000002");
bloomFilter.add("TXN000003");

console.log("Three transactions inserted");

// Check existing transactions
assert.strictEqual(
    bloomFilter.contains("TXN000001"),
    true
);

assert.strictEqual(
    bloomFilter.contains("TXN000002"),
    true
);

assert.strictEqual(
    bloomFilter.contains("TXN000003"),
    true
);

console.log("Existing transaction tests passed");

// Duplicate insertion
bloomFilter.add("TXN000001");

assert.strictEqual(
    bloomFilter.contains("TXN000001"),
    true
);

console.log("Duplicate insertion test passed");

// Check new transaction
console.log(
    "\nTXN999999:",
    bloomFilter.contains("TXN999999")
        ? "Possibly present"
        : "Definitely not present"
);

console.log("\nAll Bloom Filter tests passed!");
