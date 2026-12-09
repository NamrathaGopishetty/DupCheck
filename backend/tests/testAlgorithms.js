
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


const HashSet = require("../algorithms/hashSet");

const hashSet = new HashSet();

console.log("\n===== PAYGUARD HASH SET TEST =====");

// Test empty Hash Set
assert.strictEqual(
    hashSet.contains("TXN000001"),
    false
);

console.log("Empty Hash Set test passed");

// Insert transactions
hashSet.add("TXN000001");
hashSet.add("TXN000002");
hashSet.add("TXN000003");

// Check existing transaction
assert.strictEqual(
    hashSet.contains("TXN000001"),
    true
);

console.log("Existing transaction test passed");

// Check new transaction
assert.strictEqual(
    hashSet.contains("TXN999999"),
    false
);

console.log("New transaction test passed");

// Insert duplicate
hashSet.add("TXN000001");

assert.strictEqual(hashSet.getSize(), 3);

console.log("Duplicate insertion test passed");

console.log("Total unique transactions:", hashSet.getSize());

console.log("\nAll Hash Set tests passed!");

