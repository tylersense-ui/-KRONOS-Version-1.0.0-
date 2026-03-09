// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║                                                                              ║
// ║   ██╗  ██╗██████╗  ██████╗ ███╗   ██╗ ██████╗ ███████╗                      ║
// ║   ██║ ██╔╝██╔══██╗██╔═══██╗████╗  ██║██╔═══██╗██╔════╝                      ║
// ║   █████╔╝ ██████╔╝██║   ██║██╔██╗ ██║██║   ██║███████╗                      ║
// ║   ██╔═██╗ ██╔══██╗██║   ██║██║╚██╗██║██║   ██║╚════██║                      ║
// ║   ██║  ██╗██║  ██║╚██████╔╝██║ ╚████║╚██████╔╝███████║                      ║
// ║   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝                      ║
// ║                                                                              ║
// ║   🌌 Distributed Autonomous Bitburner Operating System                      ║
// ║   📦 Module: Central Metrics Aggregation System                             ║
// ║   🎯 Target: Bitburner 2.8.1 | System-Wide Monitoring                       ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file metrics-collector.js
 * @description Central metrics collection and aggregation system for KRONOS.
 *              Collects metrics from all modules and provides unified monitoring.
 * 
 * @module lib/metrics-collector
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 1.0 GB (multiple module imports and data processing)
 * Dependencies: constants.js, ports.js, logger.js, diagnostics.js, math.js
 * Thread Safe: Yes (stateless collection)
 * State: Metrics history tracking
 * Self-Tests: 8 tests (collection, aggregation, history, export)
 * 
 * @exports collectAllMetrics, aggregateMetrics, getMetricsHistory, exportMetrics
 */

import { PORTS } from "/lib/constants.js";
import { readPort, writePort, isPortEmpty } from "/lib/ports.js";
import { info, warn, error } from "/lib/logger.js";
import { collectMetrics, calculateHealth } from "/lib/diagnostics.js";
import { formatMoney, formatRAM, mean, sum } from "/lib/math.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "METRICS_COLLECTOR",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 METRICS HISTORY
// ═══════════════════════════════════════════════════════════════════════════════

const HISTORY = {
    samples: [],
    maxSamples: 120,  // Keep 2 minutes at 1 sample/sec
    startTime: Date.now()
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const STATS = {
    collectionsTotal: 0,
    collectionsSuccess: 0,
    collectionsFailed: 0,
    modulesMonitored: new Set(),
    lastCollection: null
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 CORE COLLECTION FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Collect all available metrics from system and modules
 * @param {NS} ns - Netscript object
 * @returns {Object} Comprehensive metrics snapshot
 */
export function collectAllMetrics(ns) {
    try {
        STATS.collectionsTotal++;
        
        const snapshot = {
            timestamp: Date.now(),
            timestampISO: new Date().toISOString(),
            
            // Core system metrics
            system: collectSystemMetrics(ns),
            
            // Module diagnostics
            modules: collectModuleDiagnostics(ns),
            
            // Port statistics
            ports: collectPortStats(ns),
            
            // Derived metrics
            derived: {}
        };
        
        // Calculate derived metrics
        snapshot.derived = calculateDerivedMetrics(snapshot);
        
        // Update history
        addToHistory(snapshot);
        
        // Update statistics
        STATS.collectionsSuccess++;
        STATS.lastCollection = snapshot.timestamp;
        
        return snapshot;
        
    } catch (e) {
        STATS.collectionsFailed++;
        error(ns, CONFIG.MODULE, `Metrics collection failed: ${e.message}`);
        return null;
    }
}

/**
 * Collect core system metrics
 * @param {NS} ns - Netscript object
 * @returns {Object} System metrics
 */
function collectSystemMetrics(ns) {
    try {
        const metrics = collectMetrics(ns);
        const health = calculateHealth(metrics);
        
        return {
            metrics: metrics,
            health: health,
            timestamp: Date.now()
        };
    } catch (e) {
        return {
            error: `System metrics failed: ${e.message}`,
            timestamp: Date.now()
        };
    }
}

/**
 * Collect diagnostics from all modules via ports
 * @param {NS} ns - Netscript object
 * @returns {Object} Module diagnostics
 */
function collectModuleDiagnostics(ns) {
    const diagnostics = {};
    
    // Read from METRICS_AGGREGATOR port
    try {
        while (!isPortEmpty(ns, PORTS.METRICS_AGGREGATOR)) {
            const data = readPort(ns, PORTS.METRICS_AGGREGATOR);
            
            if (data && data.module) {
                diagnostics[data.module] = data;
                STATS.modulesMonitored.add(data.module);
            }
        }
    } catch (e) {
        diagnostics.error = `Failed to collect module diagnostics: ${e.message}`;
    }
    
    return diagnostics;
}

/**
 * Collect port usage statistics
 * @param {NS} ns - Netscript object
 * @returns {Object} Port statistics
 */
function collectPortStats(ns) {
    const stats = {
        portsChecked: 0,
        portsEmpty: 0,
        portsFull: 0,
        messagesAvailable: 0
    };
    
    try {
        for (let i = 1; i <= 20; i++) {
            stats.portsChecked++;
            
            const handle = ns.getPortHandle(i);
            
            if (handle.empty()) {
                stats.portsEmpty++;
            }
            
            if (handle.full()) {
                stats.portsFull++;
            }
            
            // Peek to count messages (non-destructive)
            if (!handle.empty()) {
                stats.messagesAvailable++;
            }
        }
    } catch (e) {
        stats.error = `Port stats failed: ${e.message}`;
    }
    
    return stats;
}

/**
 * Calculate derived metrics from snapshot
 * @param {Object} snapshot - Metrics snapshot
 * @returns {Object} Derived metrics
 */
function calculateDerivedMetrics(snapshot) {
    const derived = {};
    
    try {
        // System-level derived metrics
        if (snapshot.system.metrics) {
            const sys = snapshot.system.metrics;
            
            derived.ramUtilizationPercent = sys.network.usagePercent * 100;
            derived.moneyFormatted = formatMoney(sys.money.current);
            derived.incomeFormatted = formatMoney(sys.money.incomePerSecond) + "/sec";
        }
        
        // Module count
        derived.modulesActive = Object.keys(snapshot.modules).length;
        
        // Port utilization
        if (snapshot.ports.portsChecked > 0) {
            derived.portUtilizationPercent = 
                ((snapshot.ports.portsChecked - snapshot.ports.portsEmpty) / snapshot.ports.portsChecked) * 100;
        }
        
        // Overall system score (0-100)
        if (snapshot.system.health) {
            derived.systemScore = snapshot.system.health.score;
        }
        
    } catch (e) {
        derived.error = `Derived metrics failed: ${e.message}`;
    }
    
    return derived;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 AGGREGATION FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Aggregate metrics over time period
 * @param {number} periodMs - Time period in milliseconds
 * @returns {Object} Aggregated metrics
 */
export function aggregateMetrics(periodMs = 60000) {
    try {
        const now = Date.now();
        const cutoff = now - periodMs;
        
        // Filter samples in period
        const samples = HISTORY.samples.filter(s => s.timestamp >= cutoff);
        
        if (samples.length === 0) {
            return {
                period: periodMs,
                samples: 0,
                aggregated: null
            };
        }
        
        // Aggregate system metrics
        const moneyValues = samples
            .filter(s => s.system?.metrics?.money?.current)
            .map(s => s.system.metrics.money.current);
        
        const healthScores = samples
            .filter(s => s.system?.health?.score)
            .map(s => s.system.health.score);
        
        const ramUsage = samples
            .filter(s => s.system?.metrics?.network?.usagePercent)
            .map(s => s.system.metrics.network.usagePercent);
        
        return {
            period: periodMs,
            samples: samples.length,
            startTime: samples[0].timestamp,
            endTime: samples[samples.length - 1].timestamp,
            
            aggregated: {
                money: {
                    min: moneyValues.length > 0 ? Math.min(...moneyValues) : 0,
                    max: moneyValues.length > 0 ? Math.max(...moneyValues) : 0,
                    avg: moneyValues.length > 0 ? mean(moneyValues) : 0,
                    total: moneyValues.length > 0 ? sum(moneyValues) : 0
                },
                
                health: {
                    min: healthScores.length > 0 ? Math.min(...healthScores) : 0,
                    max: healthScores.length > 0 ? Math.max(...healthScores) : 0,
                    avg: healthScores.length > 0 ? mean(healthScores) : 0
                },
                
                ram: {
                    min: ramUsage.length > 0 ? Math.min(...ramUsage) : 0,
                    max: ramUsage.length > 0 ? Math.max(...ramUsage) : 0,
                    avg: ramUsage.length > 0 ? mean(ramUsage) : 0
                }
            }
        };
        
    } catch (e) {
        return {
            period: periodMs,
            samples: 0,
            error: `Aggregation failed: ${e.message}`
        };
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 HISTORY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Add snapshot to history
 * @param {Object} snapshot - Metrics snapshot
 */
function addToHistory(snapshot) {
    HISTORY.samples.push(snapshot);
    
    // Keep only last N samples
    while (HISTORY.samples.length > HISTORY.maxSamples) {
        HISTORY.samples.shift();
    }
}

/**
 * Get metrics history
 * @param {number} count - Number of recent samples (default: all)
 * @returns {Object[]} Array of metric snapshots
 */
export function getMetricsHistory(count = null) {
    if (count === null || count >= HISTORY.samples.length) {
        return [...HISTORY.samples];
    }
    
    return HISTORY.samples.slice(-count);
}

/**
 * Clear metrics history
 */
export function clearHistory() {
    HISTORY.samples = [];
    HISTORY.startTime = Date.now();
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📤 EXPORT FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Export metrics to port
 * @param {NS} ns - Netscript object
 * @param {Object} snapshot - Metrics snapshot
 * @returns {boolean} Success
 */
export function exportToPort(ns, snapshot) {
    try {
        writePort(ns, PORTS.METRICS_AGGREGATOR, {
            type: "METRICS_SNAPSHOT",
            timestamp: snapshot.timestamp,
            snapshot: snapshot
        });
        
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Export metrics to file
 * @param {NS} ns - Netscript object
 * @param {Object} snapshot - Metrics snapshot
 * @param {string} filepath - File path
 * @returns {boolean} Success
 */
export function exportToFile(ns, snapshot, filepath) {
    try {
        const json = JSON.stringify(snapshot, null, 2);
        ns.write(filepath, json, "w");
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Get formatted summary for display
 * @param {Object} snapshot - Metrics snapshot
 * @returns {string} Formatted summary
 */
export function formatSummary(snapshot) {
    if (!snapshot) {
        return "No metrics available";
    }
    
    let summary = "";
    
    summary += `Timestamp: ${snapshot.timestampISO}\n`;
    summary += `\n`;
    
    if (snapshot.system.metrics) {
        const sys = snapshot.system.metrics;
        summary += `System Metrics:\n`;
        summary += `  Money: ${formatMoney(sys.money.current)}\n`;
        summary += `  Income: ${formatMoney(sys.money.incomePerSecond)}/sec\n`;
        summary += `  RAM Usage: ${(sys.network.usagePercent * 100).toFixed(1)}%\n`;
        summary += `  Scripts: ${sys.scripts.running}\n`;
        summary += `\n`;
    }
    
    if (snapshot.system.health) {
        const health = snapshot.system.health;
        summary += `System Health:\n`;
        summary += `  Score: ${health.score}/100 (${health.status})\n`;
        if (health.issues.length > 0) {
            summary += `  Issues: ${health.issues.join(", ")}\n`;
        }
        summary += `\n`;
    }
    
    if (snapshot.derived) {
        summary += `Derived Metrics:\n`;
        summary += `  Active Modules: ${snapshot.derived.modulesActive}\n`;
        summary += `  Port Utilization: ${snapshot.derived.portUtilizationPercent?.toFixed(1)}%\n`;
    }
    
    return summary;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the metrics-collector module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Collection statistics
        collectionsTotal: STATS.collectionsTotal,
        collectionsSuccess: STATS.collectionsSuccess,
        collectionsFailed: STATS.collectionsFailed,
        successRate: STATS.collectionsTotal > 0 
            ? (STATS.collectionsSuccess / STATS.collectionsTotal * 100).toFixed(1) + "%"
            : "N/A",
        
        // Monitoring
        modulesMonitored: STATS.modulesMonitored.size,
        modulesList: Array.from(STATS.modulesMonitored),
        lastCollection: STATS.lastCollection,
        
        // History
        historySamples: HISTORY.samples.length,
        historyMaxSamples: HISTORY.maxSamples,
        historyUtilization: (HISTORY.samples.length / HISTORY.maxSamples * 100).toFixed(1) + "%",
        
        // Uptime
        uptime: Date.now() - HISTORY.startTime,
        
        // Status
        status: STATS.collectionsFailed > STATS.collectionsSuccess ? "degraded" : "operational",
        healthy: STATS.collectionsFailed < 10
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate metrics-collector functionality
 * @param {NS} ns - Netscript object
 * @returns {Object} Test results
 */
export function runSelfTests(ns) {
    const results = {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        tests: [],
        passed: 0,
        failed: 0
    };
    
    // Save original state
    const originalHistory = [...HISTORY.samples];
    const originalStats = { ...STATS };
    clearHistory();
    
    // Test 1: Collect all metrics
    try {
        const snapshot = collectAllMetrics(ns);
        
        if (!snapshot) throw new Error("Snapshot is null");
        if (!snapshot.timestamp) throw new Error("Missing timestamp");
        if (!snapshot.system) throw new Error("Missing system metrics");
        if (!snapshot.modules) throw new Error("Missing modules");
        if (!snapshot.ports) throw new Error("Missing ports");
        if (!snapshot.derived) throw new Error("Missing derived metrics");
        
        results.tests.push({ name: "Collect all metrics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Collect all metrics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: System metrics collection
    try {
        const sysMetrics = collectSystemMetrics(ns);
        
        if (!sysMetrics) throw new Error("System metrics null");
        if (!sysMetrics.timestamp) throw new Error("Missing timestamp");
        
        results.tests.push({ name: "System metrics collection", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "System metrics collection", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Port statistics
    try {
        const portStats = collectPortStats(ns);
        
        if (!portStats) throw new Error("Port stats null");
        if (portStats.portsChecked !== 20) throw new Error("Should check 20 ports");
        if (typeof portStats.portsEmpty !== "number") throw new Error("portsEmpty not a number");
        
        results.tests.push({ name: "Port statistics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Port statistics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: History management
    try {
        clearHistory();
        
        if (HISTORY.samples.length !== 0) throw new Error("History not cleared");
        
        const snapshot1 = collectAllMetrics(ns);
        if (HISTORY.samples.length !== 1) throw new Error("History not updated");
        
        const snapshot2 = collectAllMetrics(ns);
        if (HISTORY.samples.length !== 2) throw new Error("History not growing");
        
        const history = getMetricsHistory();
        if (history.length !== 2) throw new Error("getMetricsHistory failed");
        
        results.tests.push({ name: "History management", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "History management", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: History size limit
    try {
        clearHistory();
        const originalMax = HISTORY.maxSamples;
        HISTORY.maxSamples = 5;
        
        for (let i = 0; i < 10; i++) {
            collectAllMetrics(ns);
        }
        
        if (HISTORY.samples.length !== 5) {
            throw new Error(`History size not limited: ${HISTORY.samples.length}`);
        }
        
        HISTORY.maxSamples = originalMax;
        
        results.tests.push({ name: "History size limit", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "History size limit", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Aggregation
    try {
        clearHistory();
        
        // Collect a few samples
        for (let i = 0; i < 3; i++) {
            collectAllMetrics(ns);
        }
        
        const agg = aggregateMetrics(60000);
        
        if (!agg) throw new Error("Aggregation null");
        if (agg.samples !== 3) throw new Error("Sample count wrong");
        if (!agg.aggregated) throw new Error("Missing aggregated data");
        
        results.tests.push({ name: "Aggregation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Aggregation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Export to port
    try {
        const snapshot = collectAllMetrics(ns);
        const success = exportToPort(ns, snapshot);
        
        if (!success) throw new Error("Export to port failed");
        
        results.tests.push({ name: "Export to port", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Export to port", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Format summary
    try {
        const snapshot = collectAllMetrics(ns);
        const summary = formatSummary(snapshot);
        
        if (!summary) throw new Error("Summary empty");
        if (typeof summary !== "string") throw new Error("Summary not a string");
        if (!summary.includes("Timestamp")) throw new Error("Missing timestamp in summary");
        
        results.tests.push({ name: "Format summary", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Format summary", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Restore original state
    HISTORY.samples = originalHistory;
    Object.assign(STATS, originalStats);
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.total > 0
        ? results.passed / (results.passed + results.failed || 1)
        : 0;
    
    return results;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 MAIN (for testing)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main function - runs self-tests and live monitoring
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Metrics Collector Module");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("");
    
    // Run self-tests
    if (CONFIG.SELF_TEST) {
        ns.print("🧪 Running self-tests...");
        ns.print("");
        
        const results = runSelfTests(ns);
        
        // Display results
        for (const test of results.tests) {
            const icon = test.status === "PASS" ? "✅" : "❌";
            const msg = `${icon} ${test.name}`;
            ns.print(msg);
            if (test.error) {
                ns.print(`   └─ Error: ${test.error}`);
            }
        }
        
        ns.print("");
        ns.print(`Results: ${results.passed} passed, ${results.failed} failed`);
        ns.print(`Success Rate: ${(results.successRate * 100).toFixed(1)}%`);
        
        // Toast notification
        if (results.success) {
            ns.tprint(`✅ ${CONFIG.MODULE} - All ${results.passed} tests passed`);
            ns.toast(`✅ ${CONFIG.MODULE} initialized`, "success", 2000);
        } else {
            ns.tprint(`❌ ${CONFIG.MODULE} - ${results.failed} tests failed`);
            ns.toast(`❌ ${CONFIG.MODULE} failed tests`, "error", 10000);
        }
    }
    
    // Display diagnostics
    ns.print("");
    ns.print("📊 Module Diagnostics:");
    const diag = getDiagnostics();
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Collections: ${diag.collectionsTotal} (${diag.successRate} success)`);
    ns.print(`   Modules Monitored: ${diag.modulesMonitored}`);
    ns.print(`   History: ${diag.historySamples}/${diag.historyMaxSamples} (${diag.historyUtilization})`);
    ns.print(`   Status: ${diag.status}`);
    
    // Live metrics demonstration
    ns.print("");
    ns.print("📊 Live Metrics Collection:");
    ns.print("");
    
    const snapshot = collectAllMetrics(ns);
    const summary = formatSummary(snapshot);
    
    ns.print(summary);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Metrics collector module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
