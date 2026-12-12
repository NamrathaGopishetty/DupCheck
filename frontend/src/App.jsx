import { useCallback, useEffect, useState } from 'react'
import {
  Activity, BarChart3, CheckCircle2, Clock3, CreditCard,
  Database, LayoutDashboard, Menu, RefreshCw, Search, ShieldCheck,
  Zap, XCircle
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Reusable components are declared OUTSIDE App.

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${color}`}><Icon size={19} /></span>
      </div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-subtitle">{subtitle}</div>
    </div>
  )
}

function TransactionTable({ items, money }) {
  if (!items.length) {
    return <div className="empty-table">No transactions have been processed yet.</div>
  }

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Amount</th>
            <th>Bloom Filter</th>
            <th>Hash Set</th>
            <th>Status</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={`${item.transactionId}-${item.timestamp}-${index}`}>
              <td className="id-cell">{item.transactionId}</td>
              <td>{money(item.amount)}</td>
              <td>{item.bloomFilter?.result || '—'}</td>
              <td>{item.hashSet?.result || '—'}</td>
              <td>
                <span className={`badge ${item.status === 'ACCEPTED' ? 'accepted' : 'duplicate'}`}>
                  {item.status}
                </span>
              </td>
              <td>{item.timestamp ? new Date(item.timestamp).toLocaleTimeString() : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Dashboard({ stats, history, error, loadData, setPage, money }) {
  const [benchmarkData, setBenchmarkData] = useState(null)

  useEffect(() => {

    async function fetchBenchmark() {

      try {

        const response = await fetch(`${API}/api/benchmark`)

        const result = await response.json()

        if (response.ok && result.success) {
          setBenchmarkData(result.data)
        }

      } catch (error) {

        console.error('Unable to load benchmark:', error)

      }
    }

    fetchBenchmark()

  }, [])

  const benchmarkResult = benchmarkData?.results?.find(
    item => Number(item.datasetSize) === stats?.expectedCapacity &&
      Math.abs(Number(item.targetFalsePositiveRate) - stats?.targetFalsePositiveRate) < 0.000001
  )

  const memoryReduction =
    benchmarkResult?.memoryReductionPercentage
  const chartData = [...history]
    .slice(0, 12)
    .reverse()
    .map((item, index) => ({
      name: `#${index + 1}`,
      amount: item.amount,
      status: item.status
    }))

  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2>Dashboard</h2>
          <p className="muted">Monitor duplicate transaction detection in real time.</p>
        </div>
        <button className="refresh-btn" onClick={loadData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="stats-grid">
        <StatCard title="Total Requests" value={stats?.totalRequests}
          subtitle="Total recorded transaction requests" icon={Activity} color="purple" />
        <StatCard title="Accepted Transactions" value={stats?.acceptedTransactions}
          subtitle="Successfully accepted" icon={CheckCircle2} color="green" />
        <StatCard title="Duplicate Transactions" value={stats?.duplicateTransactions}
          subtitle="Duplicate requests blocked" icon={ShieldCheck} color="red" />
        <StatCard title="False Positives" value={stats?.falsePositives}
          subtitle="Bloom positives verified as new" icon={Zap} color="orange" />
      </div>


<section className="panel table-panel">

  <div className="panel-heading">

    <div>

      <p className="eyebrow">
        PERFORMANCE MONITORING
      </p>

      <h3>Algorithm & Storage Analytics</h3>

      <p className="muted">
        Monitor algorithm capacity, accuracy
        and storage efficiency.
      </p>

    </div>

    <BarChart3 size={22} />

  </div>

  <div className="stats-grid analytics-grid">

    {/* Total unique transactions */}

    <StatCard
      title="Total Unique Transactions"
      value={
        stats?.totalUniqueTransactions
          ?.toLocaleString('en-IN') ?? '—'
      }
      subtitle="Initial and accepted transactions"
      icon={Database}
      color="green"
    />

    {/* Bloom Filter capacity */}

    <StatCard
      title="Bloom Filter Capacity"
      value={
        stats?.capacityUsagePercentage != null
          ? `${stats.capacityUsagePercentage.toFixed(2)}%`
          : '—'
      }
      subtitle={
        stats
          ? `${stats.totalUniqueTransactions.toLocaleString('en-IN')} / ${stats.expectedCapacity.toLocaleString('en-IN')} entries`
          : 'Configured filter capacity'
      }
      icon={Activity}
      color={
        stats?.capacityExceeded
          ? 'orange'
          : 'purple'
      }
    />

    {/* Target false-positive rate */}

    <StatCard
      title="Target FPR"
      value={
        stats
          ? `${stats.targetFalsePositiveRate}%`
          : '—'
      }
      subtitle="Configured false-positive rate"
      icon={Zap}
      color="purple"
    />

    <StatCard title="Estimated Current FPR"
      value={stats?.estimatedFalsePositiveRate != null ? `${stats.estimatedFalsePositiveRate.toPrecision(3)}%` : '—'}
      subtitle="Theoretical probability at current load" icon={Activity} color="purple" />
    <StatCard title="Hash Count" value={stats?.hashCount ?? '—'}
      subtitle="Hash positions per transaction" icon={Zap} color="orange" />

    {/* Bloom Filter memory */}

    <StatCard
      title="Filter Memory"
      value={
        stats
          ? `${(stats.bloomFilterMemoryBytes / 1024).toFixed(2)} KiB`
          : '—'
      }
      subtitle="Packed bit array storage"
      icon={CreditCard}
      color="blue"
    />

    {/* Benchmark memory reduction */}

    <StatCard
      title="Memory Reduction"
      value={
        memoryReduction != null
          ? `${memoryReduction.toFixed(2)}%`
          : '—'
      }
      subtitle={stats ? `${stats.expectedCapacity.toLocaleString('en-IN')} entries · ${stats.targetFalsePositiveRate}% FPR benchmark` : 'Benchmark comparison'}
      icon={BarChart3}
      color="green"
    />

    {/* JSON database records */}

    <StatCard
      title="Persisted Records"
      value={
        stats?.persistedRecords
          ?.toLocaleString('en-IN') ?? '—'
      }
      subtitle="Saved JSON database records"
      icon={Database}
      color="blue"
    />

  </div>

  {stats?.capacityExceeded ? (
    <div className="note-box" style={{ marginTop: '18px', borderColor: '#f59e0b', color: '#fbbf24' }}>
      <strong>Capacity Warning: </strong>
      The Bloom Filter contains {(stats.totalUniqueTransactions - stats.expectedCapacity).toLocaleString('en-IN')} entries above its designed capacity.
      <button className="text-btn" onClick={() => setPage('Benchmark')} style={{ marginLeft: '8px' }}>Increase Capacity</button>
    </div>
  ) : stats ? (
    <div className="note-box" style={{ marginTop: '18px', borderColor: '#34d399', color: '#34d399' }}>
      <strong>Within designed capacity. </strong>
      {stats.remainingCapacity?.toLocaleString('en-IN')} additional unique transactions can be accommodated.
    </div>
  ) : null}

  <div
    className="note-box"
    style={{ marginTop: '18px' }}
  >

    The target false-positive rate is the configured
    probability, not the measured rate. Memory
    reduction represents estimated standalone data
    structure memory savings from the benchmark.

  </div>

</section>


      <div className="content-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Transaction activity</h3>
              <p className="muted">Amounts from recent processed transactions</p>
            </div>
            <span className="live-label"><span /> LIVE</span>
          </div>

          {chartData.length ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="amountFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b7cff" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#8b7cff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#252a3a" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#7d8499" />
                  <YAxis stroke="#7d8499" />
                  <Tooltip
                    contentStyle={{
                      background: '#171c2b',
                      border: '1px solid #30364a',
                      borderRadius: 10
                    }}
                    formatter={(value) => [money(value), 'Amount']}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#9485ff"
                    strokeWidth={2.5} fill="url(#amountFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-chart">
              <BarChart3 size={34} />
              <p>No transaction activity yet</p>
              <span>Process a transaction to see real data here.</span>
            </div>
          )}
        </section>

        <section className="panel system-panel">
          <div className="panel-heading">
            <div>
              <h3>System status</h3>
              <p className="muted">Backend and algorithm information</p>
            </div>
            <span className="status-dot"><span /> Online</span>
          </div>
          <div className="system-item">
            <span>Backend API</span><strong className="green-text">Connected</strong>
          </div>
          <div className="system-item">
            <span>Initial transactions</span><strong>{stats?.initialTransactions ?? '—'}</strong>
          </div>
          <div className="system-item">
            <span>Total unique transactions</span><strong>{stats?.totalUniqueTransactions ?? '—'}</strong>
          </div>
          <div className="system-item">
            <span>Bloom Filter memory</span>
            <strong>{stats ? `${(stats.bloomFilterMemoryBytes / 1024).toFixed(2)} KiB` : '—'}</strong>
          </div>
          <div className="system-item">
            <span>Target false-positive rate</span>
            <strong>{stats ? `${stats.targetFalsePositiveRate}%` : '—'}</strong>
          </div>
          {stats?.capacityExceeded && (
            <p className="warning-text">Bloom Filter capacity has been exceeded.</p>
          )}
        </section>
      </div>

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent transactions</h3>
            <p className="muted">Latest requests recorded by PayGuard</p>
          </div>
          <button className="text-btn" onClick={() => setPage('History')}>View all</button>
        </div>
        <TransactionTable items={history.slice(0, 5)} money={money} />
      </section>
    </>
  )
}

function Simulator({
  transactionId, setTransactionId, amount, setAmount,
  processTransaction, processing, result
}) {
  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">TRANSACTION TOOLS</p>
          <h2>Transaction Simulator</h2>
          <p className="muted">Submit a transaction and let PayGuard check for duplicates.</p>
        </div>
      </div>

      <div className="simulator-grid">
        <section className="panel simulator-panel">
          <div className="panel-heading">
            <div>
              <h3>New transaction</h3>
              <p className="muted">Enter transaction details</p>
            </div>
            <CreditCard size={21} />
          </div>

          <form onSubmit={processTransaction}>
            <label htmlFor="transactionId">Transaction ID</label>
            <input
              id="transactionId"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
              placeholder="e.g. TXN000001"
            />
            <small>Format: TXN followed by 6–20 digits.</small>

            <label htmlFor="amount">Transaction amount (₹)</label>
            <input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
            />

            <button className="primary-btn" type="submit" disabled={processing}>
              {processing
                ? <><RefreshCw size={17} className="spin" /> Processing...</>
                : <><Zap size={17} /> Process transaction</>}
            </button>
          </form>

          {result && (
            <div className={`result-box ${result.status.toLowerCase()}`}>
              <div className="result-title">
                {result.status === 'ACCEPTED' ? <CheckCircle2 /> :
                  result.status === 'DUPLICATE' ? <XCircle /> : <Activity />}
                <strong>{result.status}</strong>
              </div>
              <p>{result.message}</p>
              {result.data && (
                <div className="result-details">
                  <span>Bloom Filter: <strong>{result.data.bloomFilter?.result}</strong></span>
                  <span>Hash Set: <strong>{result.data.hashSet?.result}</strong></span>
                  <span>False positive: <strong>{result.data.isFalsePositive ? 'Yes' : 'No'}</strong></span>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="panel how-panel">
          <h3>How PayGuard checks a transaction</h3>
          <div className="step-item">
            <span>01</span>
            <div><strong>Bloom Filter check</strong><p>Quickly tests whether the transaction may exist.</p></div>
          </div>
          <div className="step-item">
            <span>02</span>
            <div><strong>Hash Set verification</strong><p>Checks the exact transaction ID to confirm membership.</p></div>
          </div>
          <div className="step-item">
            <span>03</span>
            <div><strong>Final decision</strong><p>Accepts new transactions and blocks confirmed duplicates.</p></div>
          </div>
          <div className="note-box">
            A Bloom Filter can produce false positives. The Hash Set provides the exact verification used for the final decision.
          </div>
        </section>
      </div>
    </>
  )
}

  

 
function Algorithms({ algorithms }) {
  const bloom = algorithms?.bloomFilter
  const hash = algorithms?.hashSet

  const [testId, setTestId] = useState('')
  const [checkResult, setCheckResult] = useState(null)
  const [checking, setChecking] = useState(false)
  const [checkError, setCheckError] = useState('')
  const [searchCount, setSearchCount] = useState(0)

  async function checkOne(transactionId) {
    const response = await fetch(`${API}/api/transactions/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactionId })
    })

    const json = await response.json()

    if (!response.ok || !json.data) {
      throw new Error(json.message || 'Transaction check failed.')
    }

    return json.data
  }

  async function checkTransaction() {
    setCheckResult(null)
    setCheckError('')
    setSearchCount(0)

    const id = testId.trim().toUpperCase()

    if (!/^TXN\d{6,20}$/.test(id)) {
      setCheckError('Enter a valid ID: TXN followed by 6–20 digits.')
      return
    }

    setChecking(true)

    try {
      const result = await checkOne(id)
      setCheckResult(result)
      setSearchCount(1)
    } catch (err) {
      setCheckError(err.message || 'Could not connect to backend.')
    } finally {
      setChecking(false)
    }
  }

  async function findFalsePositive() {
    setCheckResult(null)
    setCheckError('')
    setSearchCount(0)
    setChecking(true)

    try {
      const batchSize = 100
      const maxAttempts = 5000
      let checked = 0
      let found = null

      while (checked < maxAttempts && !found) {
        const batch = []

        for (let i = 0; i < batchSize; i++) {
          const randomId =
            'TXN' +
            String(Math.floor(Math.random() * 10000000000000000))
              .padStart(16, '0')

          batch.push(randomId)
        }

        const results = await Promise.all(
          batch.map(id => checkOne(id))
        )

        checked += batch.length
        setSearchCount(checked)

        found = results.find(result =>
          result.isFalsePositive === true
        ) || null
      }

      if (found) {
        setTestId(found.transactionId)
        setCheckResult(found)
      } else {
        setCheckError(
          `No false positive found after ${checked} checks. Try again later.`
        )
      }
    } catch (err) {
      setCheckError(err.message || 'Could not connect to backend.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">TECHNOLOGY</p>
          <h2>Algorithm comparison</h2>
          <p className="muted">
            Understand how PayGuard detects duplicate transactions.
          </p>
        </div>
      </div>

      <div className="algorithm-grid">
        <section className="panel algorithm-card">
          <div className="algorithm-icon purple"><Zap size={23} /></div>
          <h3>Bloom Filter</h3>
          <span className="algorithm-type">Probabilistic</span>
          <p className="muted">
            Memory-efficient membership checking. It may report false positives.
          </p>
          <div className="system-item">
            <span>Search complexity</span>
            <strong>{bloom?.searchComplexity || '—'}</strong>
          </div>
          <div className="system-item">
            <span>Space complexity</span>
            <strong>{bloom?.spaceComplexity || '—'}</strong>
          </div>
          <div className="system-item">
            <span>Expected capacity</span>
            <strong>{bloom?.expectedItems?.toLocaleString('en-IN') ?? '—'}</strong>
          </div>
          <div className="system-item">
            <span>Target false-positive rate</span>
            <strong>{bloom?.targetFalsePositiveRate != null ? `${bloom.targetFalsePositiveRate * 100}%` : '—'}</strong>
          </div>
          <div className="system-item">
            <span>Bit array size</span>
            <strong>{bloom?.bitArraySize?.toLocaleString() ?? '—'}</strong>
          </div>
          <div className="system-item">
            <span>Hash count</span>
            <strong>{bloom?.hashCount ?? '—'}</strong>
          </div>
          <div className="system-item">
            <span>Memory usage</span>
            <strong>{bloom ? `${(bloom.memoryBytes / 1024).toFixed(2)} KiB` : '—'}</strong>
          </div>
        </section>

        <section className="panel algorithm-card">
          <div className="algorithm-icon green"><Database size={23} /></div>
          <h3>Hash Set</h3>
          <span className="algorithm-type">Exact</span>
          <p className="muted">
            Stores exact transaction IDs and confirms whether an ID exists.
          </p>
          <div className="system-item">
            <span>Search complexity</span>
            <strong>{hash?.searchComplexity || '—'}</strong>
          </div>
          <div className="system-item">
            <span>Space complexity</span>
            <strong>{hash?.spaceComplexity || '—'}</strong>
          </div>
          <div className="system-item">
            <span>Total entries</span>
            <strong>{hash?.totalEntries?.toLocaleString() ?? '—'}</strong>
          </div>
        </section>
      </div>

      <section className="panel algorithm-card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">INTERACTIVE TEST</p>
            <h3>Duplicate Detection Lab</h3>
            <p className="muted">
              Test a transaction ID against both algorithms.
            </p>
          </div>
          <Activity size={22} />
        </div>

        <form onSubmit={(e) => {
          e.preventDefault()
          checkTransaction()
        }}>
          <label htmlFor="testTransactionId">Transaction ID</label>
          <input
            id="testTransactionId"
            value={testId}
            onChange={(e) => setTestId(e.target.value.toUpperCase())}
            placeholder="e.g. TXN987654321"
          />
          <button className="primary-btn" type="submit" disabled={checking}>
            {checking ? 'Checking...' : <><Search size={17} /> Run duplicate check</>}
          </button>
        </form>

        <button
          className="primary-btn"
          type="button"
          onClick={findFalsePositive}
          disabled={checking}
          style={{ marginTop: '12px' }}
        >
          {checking ? `Searching... ${searchCount} checked` : 'Find False Positive'}
        </button>

        {checking && (
          <p className="muted">
            Testing new IDs against the existing backend. Please wait...
          </p>
        )}

        {checkError && (
          <div className="error-banner">{checkError}</div>
        )}

        {checkResult && (
          <div className="result-details">
            <div className="system-item">
              <span>Transaction ID</span>
              <strong>{checkResult.transactionId}</strong>
            </div>
            <div className="system-item">
              <span>Bloom Filter</span>
              <strong>{checkResult.bloomFilter?.result}</strong>
            </div>
            <div className="system-item">
              <span>Hash Set</span>
              <strong>{checkResult.hashSet?.result}</strong>
            </div>
            <div className="system-item">
              <span>False positive</span>
              <strong>{checkResult.isFalsePositive ? 'Yes' : 'No'}</strong>
            </div>
            {searchCount > 1 && (
              <div className="system-item">
                <span>IDs checked</span>
                <strong>{searchCount.toLocaleString()}</strong>
              </div>
            )}

            <div className={`result-box ${checkResult.isDuplicate ? 'duplicate' : 'accepted'}`}>
              <div className="result-title">
                {checkResult.isDuplicate ? <XCircle /> : <CheckCircle2 />}
                <strong>
                  {checkResult.isFalsePositive
                    ? 'FALSE POSITIVE FOUND'
                    : checkResult.isDuplicate
                      ? 'DUPLICATE DETECTED'
                      : 'NEW TRANSACTION'}
                </strong>
              </div>
              <p>
                {checkResult.isFalsePositive
                  ? 'Bloom Filter reported a possible match, but Hash Set confirmed that this ID does not exist. This is a genuine false positive.'
                  : checkResult.isDuplicate
                    ? 'Hash Set confirms that this transaction ID already exists.'
                    : 'Hash Set confirms that this transaction ID is not present.'}
              </p>
            </div>
          </div>
        )}
      </section>
    </>
  )

}

function Benchmark({ stats, loadData }) {
  const [benchmark, setBenchmark] = useState(null)
  const selectedSize = String(
    stats?.expectedCapacity ?? 50000
  )

  const selectedFPR = String(
    stats?.targetFalsePositiveRate ?? 1
  )

  const [updatingConfig, setUpdatingConfig] =
    useState(false)
  const [loadingBenchmark, setLoadingBenchmark] = useState(true)
  const [benchmarkError, setBenchmarkError] = useState('')
  const [configError, setConfigError] = useState('')

  const loadBenchmark = useCallback(async () => {
    setLoadingBenchmark(true)
    setBenchmarkError('')

    try {
      const response = await fetch(`${API}/api/benchmark`)
      const json = await response.json()

      if (!response.ok || !json.success || !json.data?.results?.length) {
        throw new Error(json.message || 'Benchmark data is unavailable.')
      }

      setBenchmark(json.data)
    } catch (err) {
      setBenchmarkError(
        err.message || 'Could not connect to the benchmark endpoint.'
      )
    } finally {
      setLoadingBenchmark(false)
    }
  }, [])

  useEffect(() => {
    loadBenchmark()
  }, [loadBenchmark])

  async function updateFilterConfiguration(capacity, fprPercent) {
    setUpdatingConfig(true)
    setConfigError('')
    try {
      const response = await fetch(`${API}/api/config/filter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ capacity: Number(capacity), falsePositiveRate: Number(fprPercent) / 100 })
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Configuration update failed')
      }
      await loadData()
    } catch (error) {
      setConfigError(error.message || 'Unable to update filter configuration.')
    } finally {
      setUpdatingConfig(false)
    }
  }

  const selectedResult = benchmark?.results?.find(
    item => String(item.datasetSize) === selectedSize &&
      Math.abs(Number(item.targetFalsePositiveRate) - Number(selectedFPR)) < 0.000001
  )

  const bloom = selectedResult?.bloomFilter
  const hash = selectedResult?.hashSet

  const memoryChartData = selectedResult ? [
    { algorithm: 'Bloom Filter', memory: Number(bloom.memoryKB || 0) },
    { algorithm: 'Hash Set', memory: Number(hash.memoryKB || 0) }
  ] : []

  const insertionChartData = selectedResult ? [
    { algorithm: 'Bloom Filter', time: Number(bloom.insertionTimeMs || 0) },
    { algorithm: 'Hash Set', time: Number(hash.insertionTimeMs || 0) }
  ] : []

  const formatNumber = value => Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2
  })

  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">PERFORMANCE ANALYSIS</p>
          <h2>Benchmark comparison</h2>
          <p className="muted">
            Compare Bloom Filter and Hash Set using the backend benchmark results.
          </p>
        </div>
        <button className="refresh-btn" onClick={loadBenchmark} disabled={loadingBenchmark}>
          <RefreshCw size={16} className={loadingBenchmark ? 'spin' : ''} />
          {loadingBenchmark ? 'Loading...' : 'Refresh benchmark'}
        </button>
      </div>

      {benchmarkError && <div className="error-banner">{benchmarkError}</div>}
      {configError && <div className="error-banner">{configError}</div>}

      <section className="panel algorithm-card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">FILTER CONFIGURATION</p>
            <h3>Bloom Filter Configuration</h3>
            <p className="muted">Configure capacity and target false-positive rate. Changes are applied across all pages.</p>
          </div>
          <BarChart3 size={23} />
        </div>
        <div className="filter-config-grid">
          <div className="config-field">
            <label htmlFor="filterCapacity">Expected Transaction Capacity</label>
            <select id="filterCapacity" className="config-select" value={selectedSize}
              disabled={updatingConfig || !stats}
              onChange={event => updateFilterConfiguration(event.target.value, selectedFPR)}>
              <option value="10000">10,000 transactions</option>
              <option value="50000">50,000 transactions</option>
              <option value="100000">100,000 transactions</option>
            </select>
          </div>
          <div className="config-field">
            <label htmlFor="filterFPR">Target False Positive Rate</label>
            <select id="filterFPR" className="config-select" value={selectedFPR}
              disabled={updatingConfig || !stats}
              onChange={event => updateFilterConfiguration(selectedSize, event.target.value)}>
              <option value="10">10%</option>
              <option value="5">5%</option>
              <option value="1">1%</option>
              <option value="0.1">0.1%</option>
              <option value="0.01">0.01%</option>
            </select>
          </div>
        </div>
        {updatingConfig && <p className="muted">Rebuilding Bloom Filter and updating metrics...</p>}
        <div className="system-item"><span>Current hash count</span><strong>{stats?.hashCount ?? '—'}</strong></div>
        <div className="system-item"><span>Current bit array size</span><strong>{stats?.bitArraySize != null ? `${stats.bitArraySize.toLocaleString('en-IN')} bits` : '—'}</strong></div>
        <div className="system-item"><span>Current filter memory</span><strong>{stats?.bloomFilterMemoryBytes != null ? `${(stats.bloomFilterMemoryBytes / 1024).toFixed(2)} KiB` : '—'}</strong></div>
        {stats?.capacityExceeded && <div className="note-box" style={{ marginTop: '16px', borderColor: '#f59e0b', color: '#fbbf24' }}><strong>Capacity Warning: </strong>Current unique transactions exceed the configured capacity. Select a larger capacity.</div>}
      </section>

      {loadingBenchmark && !benchmark ? (
        <div className="loading-state"><RefreshCw className="spin" /> Loading benchmark results...</div>
      ) : selectedResult ? (
        <>
          <p className="muted" style={{ marginTop: '20px' }}>
            Benchmark dataset: {selectedResult.datasetSize.toLocaleString('en-IN')} transactions. Target FPR: {selectedResult.targetFalsePositiveRate}%. Test lookups: {selectedResult.bloomFilter.testSize?.toLocaleString('en-IN') ?? '—'}.
          </p>
          <div className="stats-grid" style={{ marginTop: '20px' }}>
            <StatCard
              title="Bloom Filter Memory"
              value={`${formatNumber(bloom.memoryKB)} KiB`}
              subtitle="Probabilistic structure"
              icon={Zap}
              color="purple"
            />
            <StatCard
              title="Hash Set Memory"
              value={`${formatNumber(hash.memoryKB)} KiB`}
              subtitle="Exact membership structure"
              icon={Database}
              color="green"
            />
            <StatCard
              title="Memory Reduction"
              value={`${formatNumber(selectedResult.memoryReductionPercentage)}%`}
              subtitle="Bloom Filter compared with Hash Set"
              icon={Activity}
              color="orange"
            />
            <StatCard
              title="Bloom False Positives"
              value={bloom.falsePositives ?? '—'}
              subtitle={`${formatNumber(bloom.falsePositiveRate)}% measured rate`}
              icon={BarChart3}
              color="blue"
            />
          </div>

          <div className="content-grid" style={{ marginTop: '20px' }}>
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Memory usage comparison</h3>
                  <p className="muted">Measured memory in KiB · lower is more memory-efficient</p>
                </div>
                <Database size={21} />
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={memoryChartData}>
                    <CartesianGrid stroke="#252a3a" strokeDasharray="3 3" />
                    <XAxis dataKey="algorithm" stroke="#7d8499" />
                    <YAxis stroke="#7d8499" />
                    <Tooltip
                      contentStyle={{ background: '#171c2b', border: '1px solid #30364a', borderRadius: 10 }}
                      formatter={value => [`${formatNumber(value)} KiB`, 'Memory']}
                    />
                    <Bar dataKey="memory" name="Memory (KiB)" fill="#9485ff" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Average search time</h3>
                  <p className="muted">Backend-reported average lookup time in microseconds</p>
                </div>
                <Activity size={21} />
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { algorithm: 'Bloom Filter', time: Number(bloom.averageSearchTimeUs || 0) },
                    { algorithm: 'Hash Set', time: Number(hash.averageSearchTimeUs || 0) }
                  ]}>
                    <CartesianGrid stroke="#252a3a" strokeDasharray="3 3" />
                    <XAxis dataKey="algorithm" stroke="#7d8499" />
                    <YAxis stroke="#7d8499" />
                    <Tooltip
                      contentStyle={{ background: '#171c2b', border: '1px solid #30364a', borderRadius: 10 }}
                      formatter={value => [`${formatNumber(value)} µs`, 'Average search time']}
                    />
                    <Bar dataKey="time" name="Average search (µs)" fill="#42cda0" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="content-grid" style={{ marginTop: '20px' }}>
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Insertion time comparison</h3>
                  <p className="muted">Time taken to insert the dataset, in milliseconds</p>
                </div>
                <RefreshCw size={21} />
              </div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={insertionChartData}>
                    <CartesianGrid stroke="#252a3a" strokeDasharray="3 3" />
                    <XAxis dataKey="algorithm" stroke="#7d8499" />
                    <YAxis stroke="#7d8499" />
                    <Tooltip
                      contentStyle={{ background: '#171c2b', border: '1px solid #30364a', borderRadius: 10 }}
                      formatter={value => [`${formatNumber(value)} ms`, 'Insertion time']}
                    />
                    <Bar dataKey="time" name="Insertion time (ms)" fill="#f2ad5c" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel system-panel">
              <div className="panel-heading">
                <div>
                  <h3>Accuracy and benchmark details</h3>
                  <p className="muted">Measured results for the selected dataset</p>
                </div>
                <ShieldCheck size={21} />
              </div>
              <div className="system-item">
                <span>Bloom false positives</span><strong>{bloom.falsePositives}</strong>
              </div>
              <div className="system-item">
                <span>Hash Set false positives</span><strong>{hash.falsePositives}</strong>
              </div>
              <div className="system-item">
                <span>Bloom false negatives</span><strong>{bloom.falseNegatives}</strong>
              </div>
              <div className="system-item">
                <span>Hash Set false negatives</span><strong>{hash.falseNegatives}</strong>
              </div>
              <div className="system-item">
                <span>Bloom insertion time</span><strong>{formatNumber(bloom.insertionTimeMs)} ms</strong>
              </div>
              <div className="system-item">
                <span>Hash Set insertion time</span><strong>{formatNumber(hash.insertionTimeMs)} ms</strong>
              </div>
            </section>
          </div>

          <section className="panel table-panel" style={{ marginTop: '20px' }}>
            <div className="panel-heading">
              <div>
                <h3>Benchmark methodology</h3>
                <p className="muted">Environment in which these backend results were generated</p>
              </div>
              <Activity size={21} />
            </div>
            <div className="system-item">
              <span>Measurement method</span><strong>{benchmark.measurementMethod || '—'}</strong>
            </div>
            <div className="system-item">
              <span>Memory method</span><strong>{benchmark.memoryMethod || '—'}</strong>
            </div>
            <div className="system-item">
              <span>Trials</span><strong>{benchmark.trials ?? '—'}</strong>
            </div>
            <div className="system-item">
              <span>Node.js version</span><strong>{benchmark.nodeVersion || '—'}</strong>
            </div>
            <div className="system-item">
              <span>Platform / architecture</span><strong>{benchmark.platform || '—'} / {benchmark.architecture || '—'}</strong>
            </div>
            <div className="system-item">
              <span>Generated at</span><strong>{benchmark.generatedAt ? new Date(benchmark.generatedAt).toLocaleString() : '—'}</strong>
            </div>
            <div className="note-box" style={{ marginTop: '16px' }}>
              These are the measurements returned by the backend benchmark endpoint. They describe the reported benchmark environment, not necessarily the computer currently displaying this page. Search speed and memory use are separate performance dimensions; the results should be interpreted together.
            </div>
          </section>
        </>
      ) : (
        <div className="note-box" style={{ marginTop: '20px' }}>
          <strong>Benchmark results unavailable</strong>
          <p className="muted">No matching results for this capacity and target FPR. Run npm run benchmark in the backend directory, then refresh benchmark.</p>
        </div>
      )}
    </>
  )
}

function History({ history, loadData, money }) {
  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">RECORDS</p>
          <h2>Transaction history</h2>
          <p className="muted">Latest transaction requests stored by the backend.</p>
        </div>
        <button className="refresh-btn" onClick={loadData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h3>All recorded requests</h3>
            <p className="muted">The backend retains up to 100 recent requests.</p>
          </div>
          <span className="count-label">{history.length} records</span>
        </div>
        <TransactionTable items={history} money={money} />
      </section>
    </>
  )
}

// Main application

function App() {
  const [page, setPage] = useState('Dashboard')
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [algorithms, setAlgorithms] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [transactionId, setTransactionId] = useState('')
  const [amount, setAmount] = useState('')
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState(null)
  const [mobileMenu, setMobileMenu] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [statsResponse, historyResponse, algorithmsResponse] =
        await Promise.all([
          fetch(`${API}/api/stats`),
          fetch(`${API}/api/transactions/history`),
          fetch(`${API}/api/algorithms`)
        ])

      if (!statsResponse.ok || !historyResponse.ok || !algorithmsResponse.ok) {
        throw new Error('One or more backend endpoints returned an error.')
      }

      const statsJson = await statsResponse.json()
      const historyJson = await historyResponse.json()
      const algorithmsJson = await algorithmsResponse.json()

      setStats(statsJson.data)
      setHistory(historyJson.data || [])
      setAlgorithms(algorithmsJson.data)
      setError('')
    } catch {
      setError('Cannot connect to PayGuard backend. Check that it is running on port 8080.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [loadData])

  async function processTransaction(event) {
    event.preventDefault()
    setResult(null)

    if (!/^TXN\d{6,20}$/.test(transactionId)) {
      setResult({
        status: 'ERROR',
        message: 'Transaction ID must look like TXN000001.'
      })
      return
    }

    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setResult({
        status: 'ERROR',
        message: 'Enter an amount greater than zero.'
      })
      return
    }

    setProcessing(true)

    try {
      const response = await fetch(`${API}/api/transactions/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          amount: numericAmount
        })
      })

      const json = await response.json()

      setResult({
        status: json.data?.status || 'ERROR',
        message: json.data?.message || json.message || 'Request failed.',
        data: json.data
      })

      await loadData()
    } catch {
      setResult({
        status: 'ERROR',
        message: 'Could not reach the backend. Check that it is running.'
      })
    } finally {
      setProcessing(false)
    }
  }

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Simulator', icon: CreditCard },
    { name: 'Algorithms', icon: Database },
    { name: 'Benchmark', icon: BarChart3 },
    { name: 'History', icon: Clock3 }
  ]

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2
    })}`

  const pageContent = {
    Dashboard: (
      <Dashboard
        stats={stats}
        history={history}
        error={error}
        loadData={loadData}
        setPage={setPage}
        money={money}
      />
    ),
    Simulator: (
      <Simulator
        transactionId={transactionId}
        setTransactionId={setTransactionId}
        amount={amount}
        setAmount={setAmount}
        processTransaction={processTransaction}
        processing={processing}
        result={result}
      />
    ),
    Algorithms: <Algorithms algorithms={algorithms} />,
    Benchmark: <Benchmark stats={stats} loadData={loadData} />,
    History: <History history={history} loadData={loadData} money={money} />
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={24} /></div>
          <div><strong>PAYGUARD</strong><span>PAYMENT INTELLIGENCE</span></div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <XCircle size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-link ${page === name ? 'active' : ''}`}
              onClick={() => {
                setPage(name)
                setMobileMenu(false)
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
              {page === name && <span className="active-marker" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-pulse" />
            <div>
              <strong>System operational</strong>
              <small>API · localhost:8080</small>
            </div>
          </div>
          <div className="sidebar-footer">PAYGUARD <span>v1.0.0</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
          <div className="topbar-right">
            <span className="environment">
              <span /> LOCAL ENVIRONMENT
            </span>
          </div>
        </header>

        <div className="page-content">
          {loading
            ? <div className="loading-state"><RefreshCw className="spin" /> Loading PayGuard data...</div>
            : pageContent[page]}

          {error && page !== 'Dashboard' && (
            <div className="error-banner">{error}</div>
          )}
        </div>

        <footer className="main-footer">
          <span>© 2026 PayGuard · Duplicate Transaction Detection</span>
          <span>Educational simulation · No real payments processed</span>
        </footer>
      </main>
    </div>
  )
}

export default App