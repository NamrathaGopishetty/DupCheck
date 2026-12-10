
const assert = require("assert");

const BloomFilter = require("../algorithms/bloomFilter");
const HashSet = require("../algorithms/hashSet");

const transactions = require("../data/transactions.json");
const testTransactions = require("../data/testTransactions.json");

console.log("======================================");
console.log("       PAYGUARD ALGORITHM TESTS");
console.log("======================================");

// 1. Constructor validation
assert.throws(() => new BloomFilter(0, 0.01));
assert.throws(() => new BloomFilter(10000, 0));

console.log("\n[PASS] Constructor validation");

// 2. Initialize algorithms
const bloomFilter = new BloomFilter(10000, 0.01);
const hashSet = new HashSet();

// 3. Empty structure testing
assert.strictEqual(
    bloomFilter.contains("TXN000001"),
    false
);

assert.strictEqual(
    hashSet.contains("TXN000001"),
    false
);

console.log("[PASS] Empty structure test");

// 4. Validate datasets
assert.strictEqual(transactions.length, 10000);
assert.strictEqual(testTransactions.length, 1000);

assert.strictEqual(
    new Set(transactions).size,
    transactions.length
);

assert.strictEqual(
    new Set(testTransactions).size,
    testTransactions.length
);

console.log("[PASS] Dataset size and uniqueness test");

// 5. Insert all existing transactions
for (const transactionId of transactions) {

    bloomFilter.add(transactionId);
    hashSet.add(transactionId);
}

assert.strictEqual(hashSet.getSize(), 10000);

console.log("[PASS] Inserted 10,000 transactions");

// 6. Check all existing transactions
let bloomFalseNegatives = 0;
let hashFalseNegatives = 0;

for (const transactionId of transactions) {

    if (!bloomFilter.contains(transactionId)) {
        bloomFalseNegatives++;
    }

    if (!hashSet.contains(transactionId)) {
        hashFalseNegatives++;
    }
}

assert.strictEqual(bloomFalseNegatives, 0);
assert.strictEqual(hashFalseNegatives, 0);

console.log("[PASS] All existing transactions detected");

// 7. Duplicate insertion test
const duplicateId = transactions[0];

const previousBits = bloomFilter.bitArray.slice();

bloomFilter.add(duplicateId);
hashSet.add(duplicateId);

assert.strictEqual(hashSet.getSize(), 10000);
assert.deepStrictEqual(bloomFilter.bitArray, previousBits);

assert.strictEqual(
    bloomFilter.contains(duplicateId),
    true
);

console.log("[PASS] Duplicate insertion test");

// 8. Check non-existing transactions
let bloomFalsePositives = 0;
let hashFalsePositives = 0;

let falsePositiveExample = null;

for (const transactionId of testTransactions) {

    // Ensure test transaction is actually absent
    assert.strictEqual(hashSet.contains(transactionId), false);

    if (bloomFilter.contains(transactionId)) {

        bloomFalsePositives++;

        if (falsePositiveExample === null) {
            falsePositiveExample = transactionId;
        }
    }

    if (hashSet.contains(transactionId)) {
        hashFalsePositives++;
    }
}

assert.strictEqual(hashFalsePositives, 0);

console.log("[PASS] Non-existing transaction tests");

// 9. Calculate preliminary false-positive rate
const observedFalsePositiveRate =
    (bloomFalsePositives / testTransactions.length) * 100;

// 10. Display results
console.log("\n===== BLOOM FILTER CONFIGURATION =====");
console.log(bloomFilter.getStats());

console.log("\n===== TEST RESULTS =====");

console.table([
    {
        Algorithm: "Bloom Filter",
        ExistingEntries: transactions.length,
        TestEntries: testTransactions.length,
        FalseNegatives: bloomFalseNegatives,
        FalsePositives: bloomFalsePositives
    },
    {
        Algorithm: "Hash Set",
        ExistingEntries: transactions.length,
        TestEntries: testTransactions.length,
        FalseNegatives: hashFalseNegatives,
        FalsePositives: hashFalsePositives
    }
]);

console.log("Target false-positive rate: 1%");

console.log(
    "Observed false-positive rate:",
    observedFalsePositiveRate.toFixed(2) + "%"
);

console.log(
    "Bloom Filter bit array storage:",
    bloomFilter.getMemoryUsage(),
    "bytes"
);

console.log(
    "Example false-positive transaction:",
    falsePositiveExample || "None observed"
);

console.log("\n======================================");
console.log("       ALL ALGORITHM TESTS PASSED");
console.log("======================================");
