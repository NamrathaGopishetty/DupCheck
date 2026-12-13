
const BloomFilter = require("../algorithms/bloomFilter");
const HashSet = require("../algorithms/hashSet");

const { performance } = require("node:perf_hooks");
const fs = require("fs");
const path = require("path");

const TARGET_FPRS = [
    0.1,
    0.05,
    0.01,
    0.001,
    0.0001
];
const TEST_COUNT = 1000;
const TRIALS = 5;

const DATASET_SIZES = [
    10000,
    50000,
    100000
];

// Generate fixed-length transaction IDs
function generateTransactions(start, count) {

    const transactions = [];

    for (let i = start; i < start + count; i++) {

        transactions.push(
            "TXN" + String(i).padStart(6, "0")
        );
    }

    return transactions;
}

// Request garbage collection
function collectGarbage() {

    if (global.gc) {
        global.gc();
    }
}

// Measure heap and ArrayBuffer memory
function getMemory() {

    const memory = process.memoryUsage();

    return memory.heapUsed + memory.arrayBuffers;
}

// Round numerical results
function round(value) {

    return Number(value.toFixed(4));
}

// Calculate median of repeated measurements
function median(values) {

    const sorted = [...values].sort((a, b) => a - b);

    const middle = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {

        return (
            sorted[middle - 1] + sorted[middle]
        ) / 2;
    }

    return sorted[middle];
}

// Benchmark one algorithm
function benchmarkAlgorithm(
    name,
    createAlgorithm,
    transactions,
    testTransactions
) {

    collectGarbage();

    const memoryBefore = getMemory();

    const algorithm = createAlgorithm();

    // Measure insertion time
    const insertionStart = performance.now();

    for (const transactionId of transactions) {

        algorithm.add(transactionId);
    }

    const insertionTime =
        performance.now() - insertionStart;

    collectGarbage();

    const memoryAfter = getMemory();

    const memoryUsed =
        memoryAfter - memoryBefore;

    // Measure existing transaction searches
    let falseNegatives = 0;

    const existingSearchStart = performance.now();

    for (const transactionId of transactions) {

        if (!algorithm.contains(transactionId)) {

            falseNegatives++;
        }
    }

    const existingSearchTime =
        performance.now() - existingSearchStart;

    // Measure non-existing transaction searches
    let falsePositives = 0;

    let falsePositiveExample = null;

    const absentSearchStart = performance.now();

    for (const transactionId of testTransactions) {

        if (algorithm.contains(transactionId)) {

            falsePositives++;

            if (falsePositiveExample === null) {

                falsePositiveExample = transactionId;
            }
        }
    }

    const absentSearchTime =
        performance.now() - absentSearchStart;

    const falsePositiveRate =
        (falsePositives / testTransactions.length) * 100;

    const totalSearchTime =
        existingSearchTime + absentSearchTime;

    const totalSearches =
        transactions.length + testTransactions.length;

    return {

        algorithm: name,

        datasetSize: transactions.length,

        testSize: testTransactions.length,

        memoryBytes: memoryUsed,

        insertionTimeMs: insertionTime,

        existingSearchTimeMs: existingSearchTime,

        absentSearchTimeMs: absentSearchTime,

        totalSearchTimeMs: totalSearchTime,

        averageSearchTimeUs:
            (totalSearchTime / totalSearches) * 1000,

        falsePositives,

        falseNegatives,

        falsePositiveRate,

        falsePositiveExample,

        bitArrayBytes:
            name === "Bloom Filter"
                ? algorithm.getMemoryUsage()
                : null
    };
}

// Summarize repeated benchmark trials
function summarize(trials) {

    const result = { ...trials[0] };

    const metrics = [

        "memoryBytes",

        "insertionTimeMs",

        "existingSearchTimeMs",

        "absentSearchTimeMs",

        "totalSearchTimeMs",

        "averageSearchTimeUs"
    ];

    for (const metric of metrics) {

        result[metric] = round(
            median(trials.map(trial => trial[metric]))
        );
    }

   result.memoryKB = round(
    result.memoryBytes / 1024
);

result.falsePositives = median(
    trials.map(trial => trial.falsePositives)
);

result.falseNegatives = median(
    trials.map(trial => trial.falseNegatives)
);

result.falsePositiveRate = round(
    (result.falsePositives / result.testSize) * 100
);
    return result;
}

// Run benchmarks for one dataset size
function runBenchmark(datasetSize, targetFPR) {

    const transactions =
        generateTransactions(1, datasetSize);

    const testTransactions =
        generateTransactions(
            datasetSize + 1,
            TEST_COUNT
        );

    const bloomTrials = [];
    const hashTrials = [];

    // Warm-up both algorithms
    benchmarkAlgorithm(
        "Bloom Filter",
        () => new BloomFilter(datasetSize, targetFPR),
        transactions,
        testTransactions
    );

    benchmarkAlgorithm(
        "Hash Set",
        () => new HashSet(),
        transactions,
        testTransactions
    );

    // Repeat measurements
    for (let i = 0; i < TRIALS; i++) {

        const runBloom = () => benchmarkAlgorithm(
            "Bloom Filter",
            () => new BloomFilter(
                datasetSize,
                targetFPR
            ),
            transactions,
            testTransactions
        );

        const runHash = () => benchmarkAlgorithm(
            "Hash Set",
            () => new HashSet(),
            transactions,
            testTransactions
        );

        // Alternate execution order
        if (i % 2 === 0) {

            bloomTrials.push(runBloom());
            hashTrials.push(runHash());

        } else {

            hashTrials.push(runHash());
            bloomTrials.push(runBloom());
        }
    }

    const bloomResult = summarize(bloomTrials);
    const hashResult = summarize(hashTrials);

    // Verify correctness
    if (
        bloomResult.falseNegatives !== 0 ||
        hashResult.falseNegatives !== 0 ||
        hashResult.falsePositives !== 0
    ) {

        throw new Error(
            "Algorithm correctness test failed"
        );
    }

    // Calculate estimated runtime memory reduction
    const memoryReduction =
        hashResult.memoryBytes > 0 &&
        bloomResult.memoryBytes > 0

            ? round(
                (
                    1 -
                    bloomResult.memoryBytes /
                    hashResult.memoryBytes
                ) * 100
            )

            : null;

    // Raw identifier storage comparison
    const rawIdBytes = transactions.reduce(
        (total, id) =>
            total + Buffer.byteLength(id, "utf8"),
        0
    );

    const rawStorageReduction = round(
        (
            1 -
            bloomResult.bitArrayBytes / rawIdBytes
        ) * 100
    );

    console.log(
        `\n===== DATASET SIZE: ${datasetSize} =====`
    );

    console.table([

        {
            Algorithm: "Bloom Filter",
            "Memory (KiB)": bloomResult.memoryKB,
            "Insertion (ms)": bloomResult.insertionTimeMs,
            "Search (ms)": bloomResult.totalSearchTimeMs,
            "False Positives": bloomResult.falsePositives,
            "False Negatives": bloomResult.falseNegatives,
            "FPR (%)": bloomResult.falsePositiveRate
        },

        {
            Algorithm: "Hash Set",
            "Memory (KiB)": hashResult.memoryKB,
            "Insertion (ms)": hashResult.insertionTimeMs,
            "Search (ms)": hashResult.totalSearchTimeMs,
            "False Positives": hashResult.falsePositives,
            "False Negatives": hashResult.falseNegatives,
            "FPR (%)": hashResult.falsePositiveRate
        }
    ]);

    console.log(
        "Target false-positive rate:",
        targetFPR * 100 + "%"
    );

    console.log(
        "Observed false-positive rate:",
        bloomResult.falsePositiveRate + "%"
    );

    console.log(
        "Bloom Filter bit array:",
        bloomResult.bitArrayBytes,
        "bytes"
    );

    console.log(
        "Estimated runtime memory reduction:",
        memoryReduction === null
            ? "Measurement inconclusive"
            : memoryReduction + "%"
    );

    console.log(
        "Raw storage reduction:",
        rawStorageReduction + "%"
    );

    console.log(
        "Example false-positive ID:",
        bloomResult.falsePositiveExample || "None"
    );

    return {

        datasetSize,

        targetFalsePositiveRate: targetFPR * 100,

        bloomFilter: bloomResult,

        hashSet: hashResult,

        memoryReductionPercentage: memoryReduction,

        rawIdBytes,

        rawStorageReductionPercentage:
            rawStorageReduction
    };
}

// Main program
function main() {

    if (!global.gc) {

        console.error(
            "Run using: node --expose-gc benchmarks/benchmark.js"
        );

        process.exitCode = 1;

        return;
    }

    console.log("====================================");
    console.log("      PAYGUARD BENCHMARK REPORT");
    console.log("====================================");

    const results = [];

    for (const size of DATASET_SIZES) {

        for (const targetFPR of TARGET_FPRS) {

            results.push(
                runBenchmark(size, targetFPR)
            );
        }
    }

    const report = {

        project: "PayGuard",

        generatedAt: new Date().toISOString(),

        nodeVersion: process.version,

        platform: process.platform,

        architecture: process.arch,

        trials: TRIALS,

        measurementMethod:
            "Median of five trials after warm-up",

        memoryMethod:
            "Heap and ArrayBuffer memory delta after GC",

        results
    };

    const outputPath = path.join(
        __dirname,
        "results.json"
    );

    fs.writeFileSync(
        outputPath,
        JSON.stringify(report, null, 2)
    );

    console.log("\n====================================");
    console.log("BENCHMARK COMPLETED SUCCESSFULLY");
    console.log("====================================");

    console.log("Results saved to:", outputPath);
}

main();
