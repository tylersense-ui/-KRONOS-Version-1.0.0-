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
// ║   📦 Module: Stability Guard - Batch Drift Detection & Recovery             ║
// ║   🎯 Target: Bitburner 2.8.1 | HWGW Stability Protection                    ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file stability-guard.js
 * @description Batch stability monitor - detects and corrects batch drift,
 *              prevents collisions, maintains server stability.
 * 
 * @module core/stability-guard
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 2.0 GB (monitoring + recovery)
 * Dependencies: constants.js, logger.js, math.js
 * Thread Safe: Yes (per-server tracking)
 * State: Server stability tracking
 * Self-Tests: 10 tests (drift detection, recovery, thresholds)
 * 
 * @exports checkStability, needsRecovery, getStabilityStatus, monitorTarget
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn, error } from "/lib/logger.js";
import { formatMoney, formatPercent } from "/lib/math.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "STABILITY_GUARD",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Stability thresholds
    SECURITY_DRIFT_WARNING: 0.5,      // Warn if security > min + 0.5
    SECURITY_DRIFT_CRITICAL: 2.0,     // Critical if security > min + 2.0
    
    MONEY_DRIFT_WARNING: 0.95,        // Warn if money < 95% of max
    MONEY_DRIFT_CRITICAL: 0.85,       // Critical if money < 85% of max
    
    // Recovery settings
    AUTO_RECOVERY: true,
    RECOVERY_SECURITY_MARGIN: 0.1,    // Recover to min + 0.1
    RECOVERY_MONEY_MARGIN: 1.0,       // Recover to 100% of max
    
    // Monitoring
    CHECK_INTERVAL_MS: 1000,          // Check stability every second
    HISTORY_SIZE: 60                  // Keep 60 seconds of history
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STABILITY TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const STABILITY_TRACKER = {
    // Per-server tracking
    // Format: { hostname: { status, history, ... } }
    servers: {},
    
    // Global stats
    totalChecks: 0,
    totalWarnings: 0,
    totalCriticals: 0,
    totalRecoveries: 0
};

/**
 * Initialize tracking for a server
 * @param {string} hostname - Server hostname
 */
function initializeTracking(hostname) {
    if (STABILITY_TRACKER.servers[hostname]) {
        return; // Already initialized
    }
    
    STABILITY_TRACKER.servers[hostname] = {
        hostname: hostname,
        status: "UNKNOWN",
        lastCheck: 0,
        
        // Current state
        currentSecurity: 0,
        currentMoney: 0,
        minSecurity: 0,
        maxMoney: 0,
        
        // Drift metrics
        securityDrift: 0,
        moneyPercent: 0,
        
        // History (circular buffer)
        history: [],
        historyIndex: 0,
        
        // Recovery tracking
        recoveryCount: 0,
        lastRecoveryTime: 0,
        
        // Warnings
        warningCount: 0,
        criticalCount: 0
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 STABILITY CHECKING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check stability of a server
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server to check
 * @returns {Object} Stability status
 */
export function checkStability(ns, hostname) {
    try {
        // Initialize if needed
        initializeTracking(hostname);
        
        const tracking = STABILITY_TRACKER.servers[hostname];
        const server = ns.getServer(hostname);
        
        // Update current state
        tracking.currentSecurity = server.hackDifficulty;
        tracking.currentMoney = server.moneyAvailable;
        tracking.minSecurity = server.minDifficulty;
        tracking.maxMoney = server.moneyMax;
        tracking.lastCheck = Date.now();
        
        // Calculate drift
        tracking.securityDrift = tracking.currentSecurity - tracking.minSecurity;
        tracking.moneyPercent = tracking.maxMoney > 0 
            ? tracking.currentMoney / tracking.maxMoney 
            : 0;
        
        // Determine status
        let status = "STABLE";
        let level = "OK";
        
        // Check security drift
        if (tracking.securityDrift >= CONFIG.SECURITY_DRIFT_CRITICAL) {
            status = "CRITICAL";
            level = "CRITICAL";
            tracking.criticalCount++;
            STABILITY_TRACKER.totalCriticals++;
        } else if (tracking.securityDrift >= CONFIG.SECURITY_DRIFT_WARNING) {
            status = "WARNING";
            level = "WARNING";
            tracking.warningCount++;
            STABILITY_TRACKER.totalWarnings++;
        }
        
        // Check money drift
        if (tracking.moneyPercent < CONFIG.MONEY_DRIFT_CRITICAL) {
            status = status === "CRITICAL" ? "CRITICAL" : "CRITICAL";
            level = "CRITICAL";
            tracking.criticalCount++;
            STABILITY_TRACKER.totalCriticals++;
        } else if (tracking.moneyPercent < CONFIG.MONEY_DRIFT_WARNING) {
            status = status === "CRITICAL" ? "CRITICAL" : "WARNING";
            level = level === "CRITICAL" ? "CRITICAL" : "WARNING";
            tracking.warningCount++;
            STABILITY_TRACKER.totalWarnings++;
        }
        
        tracking.status = status;
        
        // Add to history
        const historyEntry = {
            timestamp: Date.now(),
            security: tracking.currentSecurity,
            money: tracking.currentMoney,
            securityDrift: tracking.securityDrift,
            moneyPercent: tracking.moneyPercent,
            status: status
        };
        
        // Circular buffer
        if (tracking.history.length < CONFIG.HISTORY_SIZE) {
            tracking.history.push(historyEntry);
        } else {
            tracking.history[tracking.historyIndex] = historyEntry;
            tracking.historyIndex = (tracking.historyIndex + 1) % CONFIG.HISTORY_SIZE;
        }
        
        STABILITY_TRACKER.totalChecks++;
        
        // Log if not stable
        if (status !== "STABLE") {
            const msg = `${hostname}: ${status} - Security drift: +${tracking.securityDrift.toFixed(2)}, ` +
                       `Money: ${formatPercent(tracking.moneyPercent)}`;
            
            if (level === "CRITICAL") {
                error(ns, CONFIG.MODULE, msg);
            } else {
                warn(ns, CONFIG.MODULE, msg);
            }
        } else {
            debug(ns, CONFIG.MODULE, 
                `${hostname}: STABLE - Security: ${tracking.currentSecurity.toFixed(2)}/${tracking.minSecurity.toFixed(2)}, ` +
                `Money: ${formatPercent(tracking.moneyPercent)}`);
        }
        
        return {
            hostname: hostname,
            status: status,
            stable: status === "STABLE",
            
            security: {
                current: tracking.currentSecurity,
                min: tracking.minSecurity,
                drift: tracking.securityDrift,
                driftPercent: tracking.minSecurity > 0 
                    ? tracking.securityDrift / tracking.minSecurity 
                    : 0
            },
            
            money: {
                current: tracking.currentMoney,
                max: tracking.maxMoney,
                percent: tracking.moneyPercent
            },
            
            needsRecovery: needsRecovery(hostname),
            timestamp: Date.now()
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Stability check failed for ${hostname}: ${e.message}`);
        return {
            hostname: hostname,
            status: "ERROR",
            stable: false,
            error: e.message
        };
    }
}

/**
 * Check if server needs recovery
 * @param {string} hostname - Server hostname
 * @returns {boolean} True if recovery needed
 */
export function needsRecovery(hostname) {
    const tracking = STABILITY_TRACKER.servers[hostname];
    
    if (!tracking) {
        return false;
    }
    
    // Recovery needed if critical drift
    const securityNeedsRecovery = tracking.securityDrift >= CONFIG.SECURITY_DRIFT_CRITICAL;
    const moneyNeedsRecovery = tracking.moneyPercent < CONFIG.MONEY_DRIFT_CRITICAL;
    
    return securityNeedsRecovery || moneyNeedsRecovery;
}

/**
 * Check if server is prepared (ready for HWGW)
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {boolean} True if prepared
 */
export function isPrepared(ns, hostname) {
    const status = checkStability(ns, hostname);
    
    // Prepared if at minimum security and maximum money
    const atMinSecurity = status.security.drift < 0.1;
    const atMaxMoney = status.money.percent >= 0.99;
    
    return atMinSecurity && atMaxMoney;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🛡️ RECOVERY ACTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate recovery requirements for a server
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {Object} Recovery specification
 */
export function calculateRecovery(ns, hostname) {
    try {
        const status = checkStability(ns, hostname);
        
        if (!status || status.stable) {
            return {
                needed: false,
                hostname: hostname,
                operations: []
            };
        }
        
        const operations = [];
        
        // Calculate weaken threads needed
        if (status.security.drift > 0) {
            const securityToReduce = status.security.drift + CONFIG.RECOVERY_SECURITY_MARGIN;
            const weakenThreads = Math.ceil(securityToReduce / 0.05);
            
            operations.push({
                type: "weaken",
                threads: weakenThreads,
                target: hostname,
                reason: `Reduce security by ${securityToReduce.toFixed(2)}`
            });
        }
        
        // Calculate grow threads needed
        if (status.money.percent < 1.0) {
            const growthMultiplier = status.money.max / Math.max(1, status.money.current);
            const growThreads = Math.ceil(ns.growthAnalyze(hostname, growthMultiplier, 1));
            
            // Additional weaken for grow security increase
            const growWeakenThreads = Math.ceil((growThreads * 0.004) / 0.05);
            
            operations.push({
                type: "grow",
                threads: growThreads,
                target: hostname,
                reason: `Grow to ${formatMoney(status.money.max)}`
            });
            
            operations.push({
                type: "weaken",
                threads: growWeakenThreads,
                target: hostname,
                reason: "Counter grow security increase"
            });
        }
        
        // Calculate total threads and RAM
        const totalThreads = operations.reduce((sum, op) => sum + op.threads, 0);
        const totalRam = operations.reduce((sum, op) => {
            const ramPerThread = op.type === "weaken" ? 1.75 : 1.75;
            return sum + (op.threads * ramPerThread);
        }, 0);
        
        return {
            needed: operations.length > 0,
            hostname: hostname,
            operations: operations,
            totalThreads: totalThreads,
            totalRam: totalRam,
            currentState: status
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Recovery calculation failed: ${e.message}`);
        return {
            needed: false,
            error: e.message
        };
    }
}

/**
 * Mark recovery as started
 * @param {string} hostname - Server hostname
 */
export function markRecoveryStarted(hostname) {
    const tracking = STABILITY_TRACKER.servers[hostname];
    
    if (tracking) {
        tracking.recoveryCount++;
        tracking.lastRecoveryTime = Date.now();
        STABILITY_TRACKER.totalRecoveries++;
        
        // Note: No logging here since ns not available in utility function
        // Caller should log recovery start if needed
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATUS & REPORTING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get stability status for a server
 * @param {string} hostname - Server hostname
 * @returns {Object|null} Stability status or null
 */
export function getStabilityStatus(hostname) {
    const tracking = STABILITY_TRACKER.servers[hostname];
    
    if (!tracking) {
        return null;
    }
    
    return {
        hostname: hostname,
        status: tracking.status,
        
        current: {
            security: tracking.currentSecurity,
            money: tracking.currentMoney,
            securityDrift: tracking.securityDrift,
            moneyPercent: tracking.moneyPercent
        },
        
        target: {
            security: tracking.minSecurity,
            money: tracking.maxMoney
        },
        
        stats: {
            warningCount: tracking.warningCount,
            criticalCount: tracking.criticalCount,
            recoveryCount: tracking.recoveryCount,
            lastRecoveryTime: tracking.lastRecoveryTime
        },
        
        history: tracking.history,
        lastCheck: tracking.lastCheck
    };
}

/**
 * Get all monitored servers
 * @returns {string[]} Array of monitored hostnames
 */
export function getMonitoredServers() {
    return Object.keys(STABILITY_TRACKER.servers);
}

/**
 * Get global stability statistics
 * @returns {Object} Global stats
 */
export function getGlobalStats() {
    const servers = Object.values(STABILITY_TRACKER.servers);
    
    const stableCount = servers.filter(s => s.status === "STABLE").length;
    const warningCount = servers.filter(s => s.status === "WARNING").length;
    const criticalCount = servers.filter(s => s.status === "CRITICAL").length;
    
    return {
        totalServers: servers.length,
        stableCount: stableCount,
        warningCount: warningCount,
        criticalCount: criticalCount,
        
        totalChecks: STABILITY_TRACKER.totalChecks,
        totalWarnings: STABILITY_TRACKER.totalWarnings,
        totalCriticals: STABILITY_TRACKER.totalCriticals,
        totalRecoveries: STABILITY_TRACKER.totalRecoveries,
        
        healthRate: servers.length > 0 ? stableCount / servers.length : 0
    };
}

/**
 * Monitor a target server continuously
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server to monitor
 * @param {Function} onUnstable - Callback when unstable (optional)
 */
export async function monitorTarget(ns, hostname, onUnstable = null) {
    info(ns, CONFIG.MODULE, `Started monitoring ${hostname}`);
    
    while (true) {
        const status = checkStability(ns, hostname);
        
        if (!status.stable && onUnstable) {
            onUnstable(status);
        }
        
        await ns.sleep(CONFIG.CHECK_INTERVAL_MS);
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the stability-guard module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const globalStats = getGlobalStats();
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            securityDriftWarning: CONFIG.SECURITY_DRIFT_WARNING,
            securityDriftCritical: CONFIG.SECURITY_DRIFT_CRITICAL,
            moneyDriftWarning: CONFIG.MONEY_DRIFT_WARNING,
            moneyDriftCritical: CONFIG.MONEY_DRIFT_CRITICAL,
            autoRecovery: CONFIG.AUTO_RECOVERY
        },
        
        // Global statistics
        stats: globalStats,
        
        // Status
        status: "operational",
        healthy: globalStats.healthRate >= 0.8
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate stability-guard functionality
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
    
    // Test 1: Initialize tracking
    try {
        initializeTracking("test-server");
        
        const tracking = STABILITY_TRACKER.servers["test-server"];
        if (!tracking) throw new Error("Tracking not initialized");
        if (tracking.hostname !== "test-server") throw new Error("Hostname mismatch");
        if (!Array.isArray(tracking.history)) throw new Error("History not initialized");
        
        results.tests.push({ name: "Initialize tracking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Initialize tracking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Check stability (stable server)
    try {
        const status = checkStability(ns, "n00dles");
        
        if (!status) throw new Error("Status returned null");
        if (typeof status.stable !== "boolean") throw new Error("Invalid stable field");
        if (!status.security) throw new Error("Missing security data");
        if (!status.money) throw new Error("Missing money data");
        
        results.tests.push({ name: "Check stability (stable)", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Check stability (stable)", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Needs recovery check
    try {
        const needs = needsRecovery("n00dles");
        
        if (typeof needs !== "boolean") throw new Error("needsRecovery should return boolean");
        
        results.tests.push({ name: "Needs recovery check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Needs recovery check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Is prepared check
    try {
        const prepared = isPrepared(ns, "n00dles");
        
        if (typeof prepared !== "boolean") throw new Error("isPrepared should return boolean");
        
        results.tests.push({ name: "Is prepared check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Is prepared check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Calculate recovery
    try {
        const recovery = calculateRecovery(ns, "n00dles");
        
        if (!recovery) throw new Error("Recovery returned null");
        if (typeof recovery.needed !== "boolean") throw new Error("Invalid needed field");
        if (!Array.isArray(recovery.operations)) throw new Error("Operations should be array");
        
        results.tests.push({ name: "Calculate recovery", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate recovery", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Get stability status
    try {
        const status = getStabilityStatus("n00dles");
        
        if (!status) throw new Error("Status returned null");
        if (!status.current) throw new Error("Missing current state");
        if (!status.target) throw new Error("Missing target state");
        if (!status.stats) throw new Error("Missing stats");
        
        results.tests.push({ name: "Get stability status", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get stability status", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Get monitored servers
    try {
        const monitored = getMonitoredServers();
        
        if (!Array.isArray(monitored)) throw new Error("Should return array");
        if (monitored.length === 0) throw new Error("Should have at least test-server");
        
        results.tests.push({ name: "Get monitored servers", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get monitored servers", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Global statistics
    try {
        const stats = getGlobalStats();
        
        if (!stats) throw new Error("Stats returned null");
        if (typeof stats.totalServers !== "number") throw new Error("Invalid totalServers");
        if (typeof stats.healthRate !== "number") throw new Error("Invalid healthRate");
        
        results.tests.push({ name: "Global statistics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Global statistics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Mark recovery
    try {
        markRecoveryStarted("test-server");
        
        const tracking = STABILITY_TRACKER.servers["test-server"];
        if (tracking.recoveryCount === 0) throw new Error("Recovery count not incremented");
        
        results.tests.push({ name: "Mark recovery", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Mark recovery", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 10: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (!diag.stats) throw new Error("Missing stats");
        if (!diag.config) throw new Error("Missing config");
        
        results.tests.push({ name: "Diagnostics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Diagnostics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.passed / (results.passed + results.failed || 1);
    
    return results;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 MAIN (for testing)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main function - runs self-tests and displays stability info
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Stability Guard");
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
            ns.print(`${icon} ${test.name}`);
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
    
    // Check stability of n00dles
    ns.print("");
    ns.print("🛡️  Stability Check: n00dles");
    const status = checkStability(ns, "n00dles");
    
    ns.print(`   Status: ${status.stable ? '✅ STABLE' : '⚠️ ' + status.status}`);
    ns.print(`   Security: ${status.security.current.toFixed(2)} / ${status.security.min.toFixed(2)} (drift: +${status.security.drift.toFixed(2)})`);
    ns.print(`   Money: ${formatPercent(status.money.percent)} (${formatMoney(status.money.current)} / ${formatMoney(status.money.max)})`);
    ns.print(`   Needs Recovery: ${status.needsRecovery ? '⚠️ YES' : '✅ NO'}`);
    
    // If needs recovery, calculate it
    if (status.needsRecovery) {
        ns.print("");
        ns.print("🔧 Recovery Plan:");
        const recovery = calculateRecovery(ns, "n00dles");
        
        for (const op of recovery.operations) {
            ns.print(`   ${op.type.toUpperCase()}: ${op.threads} threads - ${op.reason}`);
        }
        ns.print(`   Total: ${recovery.totalThreads} threads, ${recovery.totalRam.toFixed(2)}GB`);
    }
    
    // Global stats
    ns.print("");
    ns.print("📊 Global Statistics:");
    const stats = getGlobalStats();
    ns.print(`   Monitored Servers: ${stats.totalServers}`);
    ns.print(`   Stable: ${stats.stableCount}, Warning: ${stats.warningCount}, Critical: ${stats.criticalCount}`);
    ns.print(`   Health Rate: ${formatPercent(stats.healthRate)}`);
    ns.print(`   Total Checks: ${stats.totalChecks}`);
    ns.print(`   Total Recoveries: ${stats.totalRecoveries}`);
    
    ns.print("");
    ns.print("ℹ️  Example Usage:");
    ns.print("   import { checkStability, calculateRecovery } from '/core/stability-guard.js';");
    ns.print("");
    ns.print("   const status = checkStability(ns, 'phantasy');");
    ns.print("   if (status.needsRecovery) {");
    ns.print("       const recovery = calculateRecovery(ns, 'phantasy');");
    ns.print("       // Deploy recovery operations...");
    ns.print("   }");
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Stability guard module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
