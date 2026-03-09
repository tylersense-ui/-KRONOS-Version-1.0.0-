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
// ║   📦 Module: System Health Monitoring & Metrics                             ║
// ║   🎯 Target: Bitburner 2.8.1 | Performance Diagnostics                      ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file diagnostics.js
 * @description System health monitoring and performance metrics for KRONOS.
 *              Tracks RAM, money, scripts, and calculates system health scores.
 * 
 * @module lib/diagnostics
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0.5 GB (NS functions for system stats)
 * Dependencies: constants.js, ports.js, logger.js, math.js
 * Thread Safe: Yes (stateless queries)
 * State: History tracking (in-memory)
 * Self-Tests: 8 tests (metrics collection, health calculation, alerting)
 * 
 * @exports collectMetrics, calculateHealth, checkThresholds, getSystemReport
 */

import { PORTS, RAM, DEBUG, TIMING } from "/lib/constants.js";
import { writePort } from "/lib/ports.js";
import { warn, error } from "/lib/logger.js";
import { formatMoney, formatRAM, formatTime, round, clamp } from "/lib/math.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "DIAGNOSTICS",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 THRESHOLDS & LIMITS
// ═══════════════════════════════════════════════════════════════════════════════

const THRESHOLDS = {
    // RAM thresholds
    RAM_CRITICAL: 0.95,      // 95% RAM usage = critical
    RAM_WARNING: 0.85,       // 85% RAM usage = warning
    RAM_OPTIMAL: 0.75,       // 75% RAM usage = optimal
    
    // Script thresholds
    MAX_SCRIPTS_WARNING: 500,
    MAX_SCRIPTS_CRITICAL: 1000,
    
    // Health score thresholds
    HEALTH_CRITICAL: 30,     // Below 30 = critical
    HEALTH_WARNING: 60,      // Below 60 = warning
    HEALTH_GOOD: 80,         // Above 80 = good
    
    // Performance thresholds
    LOOP_TIME_WARNING_MS: TIMING.WARNING_LOOP_TIME_MS,
    LOOP_TIME_CRITICAL_MS: TIMING.CRITICAL_LOOP_TIME_MS,
    
    // Income thresholds (per second)
    INCOME_STALLED: 1000,    // Below $1k/sec = stalled
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 METRICS HISTORY
// ═══════════════════════════════════════════════════════════════════════════════

const HISTORY = {
    money: [],
    ram: [],
    scripts: [],
    maxSamples: 60  // Keep last 60 samples (1 minute at 1 sample/sec)
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 METRICS COLLECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Collect current system metrics
 * @param {NS} ns - Netscript object
 * @returns {Object} System metrics
 */
export function collectMetrics(ns) {
    try {
        // Player stats
        const player = ns.getPlayer();
        
        // RAM metrics
        const homeMaxRam = ns.getServerMaxRam("home");
        const homeUsedRam = ns.getServerUsedRam("home");
        const homeFreeRam = homeMaxRam - homeUsedRam;
        
        // Network RAM (all servers)
        let totalMaxRam = 0;
        let totalUsedRam = 0;
        
        try {
            const servers = getAllServers(ns);
            for (const server of servers) {
                totalMaxRam += ns.getServerMaxRam(server);
                totalUsedRam += ns.getServerUsedRam(server);
            }
        } catch (e) {
            // Fallback to home only if network scan fails
            totalMaxRam = homeMaxRam;
            totalUsedRam = homeUsedRam;
        }
        
        const totalFreeRam = totalMaxRam - totalUsedRam;
        const ramUsagePercent = totalMaxRam > 0 ? totalUsedRam / totalMaxRam : 0;
        
        // Script count
        const runningScripts = ns.ps("home").length;
        
        // Money
        const currentMoney = player.money;
        
        // Calculate income (if we have history)
        let incomePerSecond = 0;
        if (HISTORY.money.length > 0) {
            const lastMoney = HISTORY.money[HISTORY.money.length - 1];
            const timeDiff = (Date.now() - lastMoney.timestamp) / 1000;
            if (timeDiff > 0) {
                incomePerSecond = (currentMoney - lastMoney.value) / timeDiff;
            }
        }
        
        // Update history
        updateHistory(HISTORY.money, currentMoney);
        updateHistory(HISTORY.ram, ramUsagePercent);
        updateHistory(HISTORY.scripts, runningScripts);
        
        return {
            timestamp: Date.now(),
            
            // Player
            hackingLevel: player.skills.hacking,
            
            // RAM
            home: {
                maxRam: homeMaxRam,
                usedRam: homeUsedRam,
                freeRam: homeFreeRam,
                usagePercent: homeMaxRam > 0 ? homeUsedRam / homeMaxRam : 0
            },
            network: {
                maxRam: totalMaxRam,
                usedRam: totalUsedRam,
                freeRam: totalFreeRam,
                usagePercent: ramUsagePercent
            },
            
            // Scripts
            scripts: {
                running: runningScripts
            },
            
            // Money
            money: {
                current: currentMoney,
                incomePerSecond: incomePerSecond
            }
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, "Failed to collect metrics:", e.message);
        return null;
    }
}

/**
 * Get all servers in network (simple scan)
 * @param {NS} ns - Netscript object
 * @returns {string[]} Array of server hostnames
 */
function getAllServers(ns) {
    const servers = new Set(["home"]);
    const queue = ["home"];
    
    while (queue.length > 0) {
        const current = queue.shift();
        const neighbors = ns.scan(current);
        
        for (const neighbor of neighbors) {
            if (!servers.has(neighbor)) {
                servers.add(neighbor);
                queue.push(neighbor);
            }
        }
    }
    
    return Array.from(servers);
}

/**
 * Update history array with new sample
 * @param {Array} history - History array
 * @param {any} value - New value
 */
function updateHistory(history, value) {
    history.push({
        timestamp: Date.now(),
        value: value
    });
    
    // Keep only last N samples
    while (history.length > HISTORY.maxSamples) {
        history.shift();
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🏥 HEALTH CALCULATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate system health score (0-100)
 * @param {Object} metrics - System metrics from collectMetrics()
 * @returns {Object} Health report
 */
export function calculateHealth(metrics) {
    if (!metrics) {
        return {
            score: 0,
            status: "critical",
            issues: ["No metrics available"]
        };
    }
    
    let score = 100;
    const issues = [];
    const warnings = [];
    
    // RAM health (30 points)
    const ramUsage = metrics.network.usagePercent;
    if (ramUsage >= THRESHOLDS.RAM_CRITICAL) {
        score -= 30;
        issues.push(`Critical RAM usage: ${(ramUsage * 100).toFixed(1)}%`);
    } else if (ramUsage >= THRESHOLDS.RAM_WARNING) {
        score -= 15;
        warnings.push(`High RAM usage: ${(ramUsage * 100).toFixed(1)}%`);
    } else if (ramUsage < THRESHOLDS.RAM_OPTIMAL) {
        // RAM underutilization (minor penalty)
        score -= 5;
        warnings.push(`Low RAM utilization: ${(ramUsage * 100).toFixed(1)}%`);
    }
    
    // Script count health (20 points)
    const scriptCount = metrics.scripts.running;
    if (scriptCount >= THRESHOLDS.MAX_SCRIPTS_CRITICAL) {
        score -= 20;
        issues.push(`Critical script count: ${scriptCount}`);
    } else if (scriptCount >= THRESHOLDS.MAX_SCRIPTS_WARNING) {
        score -= 10;
        warnings.push(`High script count: ${scriptCount}`);
    }
    
    // Income health (30 points)
    const income = metrics.money.incomePerSecond;
    if (income < THRESHOLDS.INCOME_STALLED) {
        score -= 30;
        issues.push(`Income stalled: ${formatMoney(income)}/sec`);
    } else if (income < 100000) {
        score -= 15;
        warnings.push(`Low income: ${formatMoney(income)}/sec`);
    }
    
    // Money health (10 points)
    if (metrics.money.current < 1000) {
        score -= 10;
        issues.push("Very low money");
    }
    
    // System stability (10 points) - check if metrics are changing
    if (HISTORY.money.length > 10) {
        const recentMoney = HISTORY.money.slice(-10);
        const allSame = recentMoney.every(m => m.value === recentMoney[0].value);
        if (allSame && income === 0) {
            score -= 10;
            warnings.push("System appears stalled (no income change)");
        }
    }
    
    // Clamp score to 0-100
    score = clamp(score, 0, 100);
    
    // Determine status
    let status;
    if (score < THRESHOLDS.HEALTH_CRITICAL) {
        status = "critical";
    } else if (score < THRESHOLDS.HEALTH_WARNING) {
        status = "warning";
    } else if (score >= THRESHOLDS.HEALTH_GOOD) {
        status = "good";
    } else {
        status = "ok";
    }
    
    return {
        score: round(score, 1),
        status: status,
        issues: issues,
        warnings: warnings,
        breakdown: {
            ram: ramUsage < THRESHOLDS.RAM_CRITICAL ? "ok" : "critical",
            scripts: scriptCount < THRESHOLDS.MAX_SCRIPTS_CRITICAL ? "ok" : "critical",
            income: income >= THRESHOLDS.INCOME_STALLED ? "ok" : "critical",
            money: metrics.money.current >= 1000 ? "ok" : "warning"
        }
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🚨 THRESHOLD CHECKING & ALERTING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check thresholds and send alerts if needed
 * @param {NS} ns - Netscript object
 * @param {Object} metrics - System metrics
 * @param {Object} health - Health report
 * @returns {Object} Alert summary
 */
export function checkThresholds(ns, metrics, health) {
    const alerts = {
        critical: [],
        warning: [],
        info: []
    };
    
    // Critical alerts
    if (health.status === "critical") {
        alerts.critical.push(...health.issues);
        
        // Send to emergency port if health is very bad
        if (health.score < 20) {
            writePort(ns, PORTS.EMERGENCY_SHUTDOWN, {
                type: "HEALTH_CRITICAL",
                score: health.score,
                issues: health.issues,
                timestamp: Date.now()
            });
        }
    }
    
    // Warning alerts
    if (health.warnings.length > 0) {
        alerts.warning.push(...health.warnings);
    }
    
    // RAM alerts
    const ramUsage = metrics.network.usagePercent;
    if (ramUsage >= THRESHOLDS.RAM_CRITICAL) {
        alerts.critical.push(`RAM critically high: ${(ramUsage * 100).toFixed(1)}%`);
        error(ns, CONFIG.MODULE, `Critical RAM usage: ${(ramUsage * 100).toFixed(1)}%`);
    } else if (ramUsage >= THRESHOLDS.RAM_WARNING) {
        alerts.warning.push(`RAM high: ${(ramUsage * 100).toFixed(1)}%`);
        warn(ns, CONFIG.MODULE, `High RAM usage: ${(ramUsage * 100).toFixed(1)}%`);
    }
    
    // Send to debug bus
    if (alerts.critical.length > 0 || alerts.warning.length > 0) {
        writePort(ns, PORTS.DEBUG_BUS, {
            type: "DIAGNOSTICS_ALERT",
            level: alerts.critical.length > 0 ? "CRITICAL" : "WARNING",
            alerts: alerts,
            health: health.score,
            timestamp: Date.now()
        });
    }
    
    return alerts;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📋 SYSTEM REPORT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generate comprehensive system report
 * @param {NS} ns - Netscript object
 * @returns {Object} Full system report
 */
export function getSystemReport(ns) {
    const metrics = collectMetrics(ns);
    if (!metrics) {
        return null;
    }
    
    const health = calculateHealth(metrics);
    const alerts = checkThresholds(ns, metrics, health);
    
    return {
        timestamp: Date.now(),
        metrics: metrics,
        health: health,
        alerts: alerts,
        
        // Formatted summary
        summary: {
            healthScore: `${health.score}/100 (${health.status})`,
            ramUsage: `${formatRAM(metrics.network.usedRam)} / ${formatRAM(metrics.network.maxRam)} (${(metrics.network.usagePercent * 100).toFixed(1)}%)`,
            income: `${formatMoney(metrics.money.incomePerSecond)}/sec`,
            money: formatMoney(metrics.money.current),
            scripts: metrics.scripts.running
        }
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the diagnostics module (meta!)
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // History tracking
        moneySamples: HISTORY.money.length,
        ramSamples: HISTORY.ram.length,
        scriptSamples: HISTORY.scripts.length,
        maxSamples: HISTORY.maxSamples,
        
        // Thresholds
        thresholds: THRESHOLDS,
        
        // Status
        status: "operational",
        healthy: true
    };
}

/**
 * Clear history
 */
export function clearHistory() {
    HISTORY.money = [];
    HISTORY.ram = [];
    HISTORY.scripts = [];
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate diagnostics functionality
 * @param {NS} ns - Netscript object
 * @returns {Object} Test results with pass/fail status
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
    
    // Test 1: Metrics collection
    try {
        const metrics = collectMetrics(ns);
        
        if (!metrics) throw new Error("Metrics collection returned null");
        if (!metrics.home) throw new Error("Missing home metrics");
        if (!metrics.network) throw new Error("Missing network metrics");
        if (!metrics.money) throw new Error("Missing money metrics");
        if (!metrics.scripts) throw new Error("Missing scripts metrics");
        
        results.tests.push({ name: "Metrics collection", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Metrics collection", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Health calculation with good metrics
    try {
        const goodMetrics = {
            network: { usagePercent: 0.75 },
            scripts: { running: 100 },
            money: { current: 1000000, incomePerSecond: 500000 }
        };
        
        const health = calculateHealth(goodMetrics);
        
        if (!health) throw new Error("Health calculation returned null");
        if (health.score < 70) throw new Error(`Health score too low: ${health.score}`);
        if (health.status === "critical") throw new Error("Good metrics marked as critical");
        
        results.tests.push({ name: "Health calculation (good)", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Health calculation (good)", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Health calculation with bad metrics
    try {
        const badMetrics = {
            network: { usagePercent: 0.99 },
            scripts: { running: 1500 },
            money: { current: 100, incomePerSecond: 0 }
        };
        
        const health = calculateHealth(badMetrics);
        
        if (!health) throw new Error("Health calculation returned null");
        if (health.score > 50) throw new Error(`Health score too high for bad metrics: ${health.score}`);
        if (health.issues.length === 0) throw new Error("No issues detected for bad metrics");
        
        results.tests.push({ name: "Health calculation (bad)", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Health calculation (bad)", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Threshold checking
    try {
        const metrics = collectMetrics(ns);
        const health = calculateHealth(metrics);
        const alerts = checkThresholds(ns, metrics, health);
        
        if (!alerts) throw new Error("Threshold checking returned null");
        if (!Array.isArray(alerts.critical)) throw new Error("Missing critical alerts array");
        if (!Array.isArray(alerts.warning)) throw new Error("Missing warning alerts array");
        if (!Array.isArray(alerts.info)) throw new Error("Missing info alerts array");
        
        results.tests.push({ name: "Threshold checking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Threshold checking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: System report generation
    try {
        const report = getSystemReport(ns);
        
        if (!report) throw new Error("System report returned null");
        if (!report.metrics) throw new Error("Missing metrics in report");
        if (!report.health) throw new Error("Missing health in report");
        if (!report.alerts) throw new Error("Missing alerts in report");
        if (!report.summary) throw new Error("Missing summary in report");
        
        results.tests.push({ name: "System report generation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "System report generation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: History tracking
    try {
        clearHistory();
        
        if (HISTORY.money.length !== 0) throw new Error("History not cleared");
        
        updateHistory(HISTORY.money, 1000000);
        updateHistory(HISTORY.money, 2000000);
        
        if (HISTORY.money.length !== 2) throw new Error("History update failed");
        if (HISTORY.money[0].value !== 1000000) throw new Error("History value incorrect");
        if (HISTORY.money[1].value !== 2000000) throw new Error("History value incorrect");
        
        results.tests.push({ name: "History tracking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "History tracking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: History size limit
    try {
        clearHistory();
        
        // Add more than max samples
        for (let i = 0; i < HISTORY.maxSamples + 10; i++) {
            updateHistory(HISTORY.money, i);
        }
        
        if (HISTORY.money.length !== HISTORY.maxSamples) {
            throw new Error(`History size not limited: ${HISTORY.money.length}`);
        }
        
        results.tests.push({ name: "History size limit", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "History size limit", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Network server scanning
    try {
        const servers = getAllServers(ns);
        
        if (!Array.isArray(servers)) throw new Error("getAllServers didn't return array");
        if (servers.length === 0) throw new Error("No servers found");
        if (!servers.includes("home")) throw new Error("home not in server list");
        
        results.tests.push({ name: "Network server scanning", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Network server scanning", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Clean up
    clearHistory();
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.passed / (results.passed + results.failed);
    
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
    ns.print("🌌 KRONOS v1.0.0 - Diagnostics Module");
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
    ns.print(`   History Samples: ${diag.moneySamples}/${diag.maxSamples}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Live system report
    ns.print("");
    ns.print("📋 Current System Report:");
    ns.print("");
    
    const report = getSystemReport(ns);
    if (report) {
        ns.print(`   Health: ${report.summary.healthScore}`);
        ns.print(`   RAM: ${report.summary.ramUsage}`);
        ns.print(`   Money: ${report.summary.money}`);
        ns.print(`   Income: ${report.summary.income}`);
        ns.print(`   Scripts: ${report.summary.scripts}`);
        
        if (report.alerts.critical.length > 0) {
            ns.print("");
            ns.print("   🚨 Critical Alerts:");
            report.alerts.critical.forEach(alert => ns.print(`      • ${alert}`));
        }
        
        if (report.alerts.warning.length > 0) {
            ns.print("");
            ns.print("   ⚠️ Warnings:");
            report.alerts.warning.forEach(alert => ns.print(`      • ${alert}`));
        }
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Diagnostics module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
