# PayGuard – Duplicate Transaction Detection

PayGuard is a web-based duplicate transaction detection system that demonstrates and compares two data structures: **Bloom Filter** and **HashSet**.

The application simulates digital payment transactions and checks whether a transaction ID has already been encountered. It provides an interactive way to understand the differences between probabilistic and exact membership-checking approaches, particularly in terms of memory usage, execution time, and false positives.

---

## 1. Problem Statement

Digital payment systems must identify repeated transaction requests to avoid processing the same transaction more than once.

Storing every transaction ID for membership checking can consume considerable memory as the number of transactions increases.

The objective of this project is to implement and compare two approaches:

- **Bloom Filter:** A probabilistic data structure that checks whether an element may exist in a set using a compact bit array.
- **HashSet:** An exact data structure that stores transaction IDs and provides direct membership checking.

The project evaluates their performance using transaction data and demonstrates the trade-offs between memory efficiency and accuracy.

---

## 2. Chosen Algorithms and Why We Selected Them

### A. Bloom Filter

A Bloom Filter is a space-efficient probabilistic data structure used to test whether an element belongs to a set.

It uses a bit array and multiple hash positions to represent inserted elements.

**How it works:**

1. A transaction ID is passed to the Bloom Filter.
2. Multiple hash positions are calculated.
3. The corresponding bits in the bit array are set to 1.
4. During lookup, the same positions are checked.
5. If any bit is 0, the transaction is definitely not present.
6. If all bits are 1, the transaction might be present.

**Why we selected it:**

- Requires less memory than storing all transaction IDs.
- Supports fast membership checking.
- Suitable for large datasets.
- Demonstrates the trade-off between memory usage and false-positive probability.

**Implementation details:**

- SHA-256 hashing.
- Double hashing to generate multiple positions.
- `Uint8Array` for compact bit-array storage.
- Configurable expected number of items and target false-positive rate.

The implementation uses a default capacity of 10,000 items and a target false-positive rate of 1%.

### B. HashSet

HashSet is an exact membership-checking approach that stores transaction IDs in a JavaScript `Set`.

**How it works:**

1. A transaction ID is inserted into the Set.
2. JavaScript's Set data structure stores the transaction ID.
3. During lookup, the `has()` method checks whether the ID exists.
4. It returns an exact membership result.

**Why we selected it:**

- Provides exact membership checking.
- Does not produce Bloom Filter-style false positives.
- Simple to implement and understand.
- Serves as a baseline for comparing Bloom Filter performance.

---

## 3. Time and Space Complexity

Let:

- `n` = Number of stored transactions.
- `m` = Number of bits in the Bloom Filter.
- `k` = Number of hash positions used per transaction.

| Operation | Bloom Filter | HashSet |
|---|---|---|
| Insertion | O(k) | O(1) average |
| Membership check | O(k) | O(1) average |
| Space complexity | O(m) bits | O(n) average |

**Explanation:**

- Bloom Filter insertion and lookup require calculating and checking `k` hash positions.
- HashSet insertion and lookup take O(1) average time.
- Bloom Filter uses a fixed-size bit array based on its configured capacity and target false-positive rate.
- HashSet memory grows with the number and size of stored transaction IDs.

---

## 4. Trade-offs

| Feature | Bloom Filter | HashSet |
|---|---|---|
| Membership result | Probabilistic | Exact |
| False positives | Possible | Not produced by normal Set membership |
| False negatives | No, under normal operation | No |
| Memory usage | Low | Higher |
| Insertion time | Depends on number of hash positions | O(1) average |
| Lookup time | Depends on number of hash positions | O(1) average |
| Stores original transaction IDs | No | Yes |

### Bloom Filter Limitations

- False positives are possible.
- It cannot identify or retrieve the original transaction IDs.
- A standard Bloom Filter does not support safe deletion of individual elements.
- Its false-positive probability increases as more elements are inserted beyond its planned capacity.

### HashSet Limitations

- Requires memory to store all transaction IDs.
- Memory consumption increases as the dataset grows.

**Conclusion:** Bloom Filter is useful when memory efficiency is important and a small false-positive probability is acceptable. HashSet is preferable when exact membership checking is required.

---

## 5. Project Features

- Duplicate transaction ID checking.
- Bloom Filter implementation.
- HashSet implementation.
- Interactive algorithm testing.
- Comparison of memory consumption.
- Insertion-time comparison.
- False-positive demonstration.
- Dashboard for displaying algorithm results.

---

## 6. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js |
| Backend Framework | Express.js |
| Programming Language | JavaScript |
| Data Representation | JSON |
| Version Control | Git and GitHub |

---

## 7. Benchmark Results

The algorithms were evaluated using a dataset of **10,000 transactions**.

### Memory Usage Comparison

| Algorithm | Memory Usage |
|---|---:|
| Bloom Filter | 41.74 KiB |
| HashSet | 293.43 KiB |

### Insertion Time Comparison

| Algorithm | Insertion Time |
|---|---:|
| Bloom Filter | 23.66 ms |
| HashSet | 1.05 ms |

### Memory Reduction

Bloom Filter achieved approximately **85.77% lower memory usage** compared with HashSet in this benchmark.

Calculation:

`((293.43 - 41.74) / 293.43) × 100 = 85.77%`

### Benchmark Observation

- Bloom Filter consumed significantly less memory.
- HashSet performed faster during insertion in this benchmark.
- Bloom Filter provides memory efficiency at the cost of additional hashing operations.
- HashSet provides exact membership checking but requires more storage.

**Note:** These are the recorded benchmark results for this project. The target false-positive probability configured in the Bloom Filter is 1%; it should not be interpreted as a measured false-positive rate.

---

## 8. How to Run the Project

### Prerequisites

- Node.js
- npm
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/NamrathaGopishetty/DupCheck.git
```

### Step 2: Navigate to the Project

```bash
cd DupCheck
```

### Step 3: Start the Backend

Open a terminal:

```bash
cd backend
npm install
npm start
```

### Step 4: Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

### Step 5: Open the Application

Open the frontend URL displayed by the development server, normally:

```text
http://localhost:5173/
```

---

## 9. Application Screenshots
## Screenshots

### PayGuard Dashboard
![PayGuard Dashboard](screenshots/screenshot-1.jpeg)

### Algorithm Comparison
![Algorithm Comparison](screenshots/screenshot-2.jpeg)

### Transaction Detection
![Transaction Detection](screenshots/screenshot-3.jpeg)
## 10. Conclusion

PayGuard demonstrates how different data structures can be used for duplicate transaction detection.

Through the comparison of Bloom Filter and HashSet, the project highlights the trade-off between memory consumption, execution time, and membership accuracy.

The benchmark results demonstrate that Bloom Filter can significantly reduce memory usage, while HashSet provides faster insertion and exact membership checking in the measured experiment.

The project provides a practical understanding of probabilistic data structures and their applications in digital payment systems.

---

