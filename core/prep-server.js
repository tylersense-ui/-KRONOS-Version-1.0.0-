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
// ║   📦 Module: Prep Server - Automated Server Preparation                     ║
// ║   🎯 Target: Bitburner 2.8.1 | Weaken to Min, Grow to Max                   ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file prep-server.js
 * @description Server preparation automation - prepares servers to optimal state
 *              (minimum security, maximum money) for HWGW batching.
 * 
 * @module core/prep-server
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 2.0 GB (preparation + monitoring)
 * Dependencies: constants.js, logger.js, math.js, stability-guard.js, ram-manager.js
 * Thread Safe: Yes (per-server prep tracking)
 * State: Prep progress tracking
 * Self-Tests: 10 tests (prep calculation, deployment, monitoring)
 * 
 * @exports prepServer, prepMultipleServers, isPrepComplete, getPrepProgress
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn, error } from "/lib/logger.js";
import { formatMoney, formatPercent, formatRAM } from "/lib/math.js";
import { 
    checkStability, 
    calculateRecovery, 
    isPrepared,
    markRecoveryStarted
} from "/core/stability-guard.js";
import { allocateRam } from "/core/ram-manager.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "PREP_SERVER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Prep settings
    CHECK_INTERVAL_MS: 5000,        // Check prep status every 5 seconds
    MAX_PREP_TIME_MS: 600000,       // Max 10 minutes per prep
    
    // Worker scripts
    WEAKEN_SCRIPT: "workers/weaken.js",
    GROW_SCRIPT: "workers/grow.js",
    
    // RAM costs
    WEAKEN_RAM: 1.75,
    GROW_RAM: 1.75
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 PREP TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const PREP_TRACKER = {
    // Active preps
    // Format: { hostname: { status, startTime, operations, ... } }
    activePreps: {},
    
    // Statistics
    totalPreps: 0,
    totalCompleted: 0,
    totalFailed: 0,
    totalTimeMs: 0
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 PREP STATUS CHECKING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check if a server needs preparation
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {boolean} True if prep needed
 */
export function needsPrep(ns, hostname) {
    try {
        return !isPrepared(ns, hostname);
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to check prep status for ${hostname}: ${e.message}`);
        return false;
    }
}

/**
 * Check if prep is complete
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {boolean} True if prep complete
 */
export function isPrepComplete(ns, hostname) {
    try {
        return isPrepared(ns, hostname);
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to check prep completion for ${hostname}: ${e.message}`);
        return false;
    }
}

/**
 * Get prep progress for a server
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {Object} Prep progress
 */
export function getPrepProgress(ns, hostname) {
    try {
        const tracking = PREP_TRACKER.activePreps[hostname];
        const status = checkStability(ns, hostname);
        
        // Calculate progress percentages
        const securityProgress = status.security.drift <= 0.1 ? 100 : 
            Math.max(0, 100 - (status.security.drift / 2.0) * 100);
        
        const moneyProgress = status.money.percent * 100;
        
        const overallProgress = (securityProgress + moneyProgress) / 2;
        
        return {
            hostname: hostname,
            
            security: {
                current: status.security.current,
                target: status.security.min,
                drift: status.security.drift,
                progress: securityProgress
            },
            
            money: {
                current: status.money.current,
                target: status.money.max,
                percent: status.money.percent,
                progress: moneyProgress
            },
            
            overallProgress: overallProgress,
            isComplete: isPrepComplete(ns, hostname),
            
            // Tracking info
            isActive: tracking !== undefined,
            startTime: tracking ? tracking.startTime : null,
            elapsedTime: tracking ? Date.now() - tracking.startTime : null
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to get prep progress: ${e.message}`);
        return null;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🚀 PREP EXECUTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Prepare a server to optimal state (min security, max money)
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server to prepare
 * @param {Object} options - Prep options
 * @returns {Object} Prep result
 */
export async function prepServer(ns, hostname, options = {}) {
    try {
        const {
            waitForCompletion = true,
            maxWaitTime = CONFIG.MAX_PREP_TIME_MS,
            verbose = true
        } = options;
        
        info(ns, CONFIG.MODULE, `Starting prep for ${hostname}`);
        
        // Check if already prepared
        if (isPrepComplete(ns, hostname)) {
            info(ns, CONFIG.MODULE, `${hostname} already prepared`);
            return {
                success: true,
                hostname: hostname,
                alreadyPrepared: true,
                message: "Server already at optimal state"
            };
        }
        
        // Check if already being prepped
        if (PREP_TRACKER.activePreps[hostname]) {
            warn(ns, CONFIG.MODULE, `${hostname} already being prepared`);
            return {
                success: false,
                hostname: hostname,
                error: "Prep already in progress"
            };
        }
        
        // Calculate recovery operations
        const recovery = calculateRecovery(ns, hostname);
        
        if (!recovery.needed) {
            // Light prep needed (just grow)
            const server = ns.getServer(hostname);
            const growthMultiplier = server.moneyMax / Math.max(1, server.moneyAvailable);
            const growThreads = Math.ceil(ns.growthAnalyze(hostname, growthMultiplier, 1));
            const weakenThreads = Math.ceil((growThreads * 0.004) / 0.05);
            
            recovery.needed = true;
            recovery.operations = [
                {
                    type: "grow",
                    threads: growThreads,
                    target: hostname,
                    reason: "Grow to max money"
                },
                {
                    type: "weaken",
                    threads: weakenThreads,
                    target: hostname,
                    reason: "Counter grow security"
                }
            ];
            recovery.totalThreads = growThreads + weakenThreads;
            recovery.totalRam = (growThreads * CONFIG.GROW_RAM) + (weakenThreads * CONFIG.WEAKEN_RAM);
        }
        
        if (verbose) {
            info(ns, CONFIG.MODULE, 
                `Prep plan: ${recovery.totalThreads} threads, ${formatRAM(recovery.totalRam)}`);
        }
        
        // Allocate RAM
        const allocations = allocateRam(ns, recovery.totalRam, 1.75);
        
        if (allocations.length === 0) {
            error(ns, CONFIG.MODULE, 
                `Failed to allocate ${formatRAM(recovery.totalRam)} for ${hostname} prep`);
            return {
                success: false,
                hostname: hostname,
                error: "RAM allocation failed"
            };
        }
        
        // Initialize tracking
        const prepTracking = {
            hostname: hostname,
            startTime: Date.now(),
            operations: recovery.operations,
            allocations: allocations,
            status: "RUNNING",
            pids: []
        };
        
        PREP_TRACKER.activePreps[hostname] = prepTracking;
        PREP_TRACKER.totalPreps++;
        
        // Deploy operations
        const deployedPids = [];
        
        for (const operation of recovery.operations) {
            const script = operation.type === "weaken" ? CONFIG.WEAKEN_SCRIPT : CONFIG.GROW_SCRIPT;
            let threadsRemaining = operation.threads;
            
            for (const alloc of allocations) {
                if (threadsRemaining <= 0) break;
                
                const threadsForServer = Math.min(threadsRemaining, alloc.threads);
                
                if (threadsForServer <= 0) continue;
                
                // CRITICAL FIX: Copy worker script to server first!
                await ns.scp(script, alloc.hostname);
                
                const pid = ns.exec(script, alloc.hostname, threadsForServer, hostname);
                
                if (pid > 0) {
                    deployedPids.push({
                        pid: pid,
                        hostname: alloc.hostname,
                        script: script,
                        threads: threadsForServer
                    });
                    
                    threadsRemaining -= threadsForServer;
                    
                    debug(ns, CONFIG.MODULE, 
                        `Deployed ${operation.type} on ${alloc.hostname}: ${threadsForServer} threads (PID: ${pid})`);
                } else {
                    warn(ns, CONFIG.MODULE, 
                        `Failed to deploy ${operation.type} on ${alloc.hostname}`);
                }
            }
        }
        
        prepTracking.pids = deployedPids;
        
        if (deployedPids.length === 0) {
            prepTracking.status = "FAILED";
            PREP_TRACKER.totalFailed++;
            
            error(ns, CONFIG.MODULE, `Failed to deploy any prep operations for ${hostname}`);
            return {
                success: false,
                hostname: hostname,
                error: "Deployment failed"
            };
        }
        
        info(ns, CONFIG.MODULE, 
            `Prep operations deployed for ${hostname}: ${deployedPids.length} processes`);
        
        // Mark recovery started
        markRecoveryStarted(hostname);
        
        // Wait for completion if requested
        if (waitForCompletion) {
            const startWaitTime = Date.now();
            
            if (verbose) {
                info(ns, CONFIG.MODULE, `Waiting for ${hostname} prep to complete...`);
            }
            
            while (true) {
                // Check timeout
                const elapsed = Date.now() - startWaitTime;
                if (elapsed > maxWaitTime) {
                    prepTracking.status = "TIMEOUT";
                    
                    error(ns, CONFIG.MODULE, 
                        `Prep timeout for ${hostname} after ${(elapsed / 1000).toFixed(1)}s`);
                    
                    return {
                        success: false,
                        hostname: hostname,
                        error: "Prep timeout",
                        elapsedTime: elapsed
                    };
                }
                
                // Check if prep complete
                if (isPrepComplete(ns, hostname)) {
                    const totalTime = Date.now() - prepTracking.startTime;
                    
                    prepTracking.status = "COMPLETED";
                    PREP_TRACKER.totalCompleted++;
                    PREP_TRACKER.totalTimeMs += totalTime;
                    
                    info(ns, CONFIG.MODULE, 
                        `Prep completed for ${hostname} in ${(totalTime / 1000).toFixed(1)}s`);
                    
                    // Clean up tracking after delay
                    setTimeout(() => {
                        delete PREP_TRACKER.activePreps[hostname];
                    }, 60000); // Clean after 1 minute
                    
                    return {
                        success: true,
                        hostname: hostname,
                        prepTime: totalTime,
                        message: `Prep completed in ${(totalTime / 1000).toFixed(1)}s`
                    };
                }
                
                // Display progress if verbose
                if (verbose && elapsed % 10000 < CONFIG.CHECK_INTERVAL_MS) {
                    const progress = getPrepProgress(ns, hostname);
                    debug(ns, CONFIG.MODULE, 
                        `${hostname} prep progress: ${progress.overallProgress.toFixed(1)}%`);
                }
                
                await ns.sleep(CONFIG.CHECK_INTERVAL_MS);
            }
        } else {
            // Return immediately
            return {
                success: true,
                hostname: hostname,
                async: true,
                message: "Prep started (async mode)"
            };
        }
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Prep failed for ${hostname}: ${e.message}`);
        
        if (PREP_TRACKER.activePreps[hostname]) {
            PREP_TRACKER.activePreps[hostname].status = "ERROR";
            PREP_TRACKER.totalFailed++;
        }
        
        return {
            success: false,
            hostname: hostname,
            error: e.message
        };
    }
}

/**
 * Prepare multiple servers in parallel
 * @param {NS} ns - Netscript object
 * @param {string[]} hostnames - Servers to prepare
 * @param {Object} options - Prep options
 * @returns {Array} Array of prep results
 */
export async function prepMultipleServers(ns, hostnames, options = {}) {
    try {
        info(ns, CONFIG.MODULE, `Starting prep for ${hostnames.length} servers`);
        
        // Start all preps in parallel (async mode)
        const prepPromises = hostnames.map(hostname => 
            prepServer(ns, hostname, { ...options, waitForCompletion: false })
        );
        
        const startResults = await Promise.all(prepPromises);
        
        // If waitForCompletion, monitor all
        if (options.waitForCompletion !== false) {
            info(ns, CONFIG.MODULE, "Waiting for all preps to complete...");
            
            const maxWaitTime = options.maxWaitTime || CONFIG.MAX_PREP_TIME_MS;
            const startTime = Date.now();
            
            while (true) {
                // Check timeout
                if (Date.now() - startTime > maxWaitTime) {
                    warn(ns, CONFIG.MODULE, "Multi-prep timeout");
                    break;
                }
                
                // Check if all complete
                const allComplete = hostnames.every(h => isPrepComplete(ns, h));
                
                if (allComplete) {
                    const totalTime = Date.now() - startTime;
                    info(ns, CONFIG.MODULE, 
                        `All preps completed in ${(totalTime / 1000).toFixed(1)}s`);
                    break;
                }
                
                await ns.sleep(CONFIG.CHECK_INTERVAL_MS);
            }
        }
        
        // Get final status for all
        const results = hostnames.map(hostname => ({
            hostname: hostname,
            success: isPrepComplete(ns, hostname),
            progress: getPrepProgress(ns, hostname)
        }));
        
        return results;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Multi-prep failed: ${e.message}`);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get prep statistics
 * @returns {Object} Prep statistics
 */
export function getPrepStats() {
    const activePreps = Object.values(PREP_TRACKER.activePreps);
    const activeCount = activePreps.filter(p => p.status === "RUNNING").length;
    
    return {
        activePreps: activeCount,
        totalPreps: PREP_TRACKER.totalPreps,
        totalCompleted: PREP_TRACKER.totalCompleted,
        totalFailed: PREP_TRACKER.totalFailed,
        successRate: PREP_TRACKER.totalPreps > 0 
            ? PREP_TRACKER.totalCompleted / PREP_TRACKER.totalPreps 
            : 0,
        avgPrepTime: PREP_TRACKER.totalCompleted > 0 
            ? PREP_TRACKER.totalTimeMs / PREP_TRACKER.totalCompleted 
            : 0,
        
        activeDetails: activePreps.map(p => ({
            hostname: p.hostname,
            status: p.status,
            elapsedTime: Date.now() - p.startTime
        }))
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the prep-server module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const stats = getPrepStats();
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            checkInterval: CONFIG.CHECK_INTERVAL_MS,
            maxPrepTime: CONFIG.MAX_PREP_TIME_MS,
            weakenScript: CONFIG.WEAKEN_SCRIPT,
            growScript: CONFIG.GROW_SCRIPT
        },
        
        // Statistics
        stats: stats,
        
        // Status
        status: "operational",
        healthy: stats.successRate >= 0.8 || stats.totalPreps === 0
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate prep-server functionality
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
    
    // Test 1: Needs prep check
    try {
        const needs = needsPrep(ns, "n00dles");
        
        if (typeof needs !== "boolean") throw new Error("needsPrep should return boolean");
        
        results.tests.push({ name: "Needs prep check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Needs prep check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Is prep complete check
    try {
        const complete = isPrepComplete(ns, "n00dles");
        
        if (typeof complete !== "boolean") throw new Error("isPrepComplete should return boolean");
        
        results.tests.push({ name: "Is prep complete check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Is prep complete check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Get prep progress
    try {
        const progress = getPrepProgress(ns, "n00dles");
        
        if (!progress) throw new Error("Progress returned null");
        if (typeof progress.overallProgress !== "number") throw new Error("Invalid overallProgress");
        if (typeof progress.isComplete !== "boolean") throw new Error("Invalid isComplete");
        
        results.tests.push({ name: "Get prep progress", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get prep progress", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Prep stats
    try {
        const stats = getPrepStats();
        
        if (!stats) throw new Error("Stats returned null");
        if (typeof stats.activePreps !== "number") throw new Error("Invalid activePreps");
        if (typeof stats.successRate !== "number") throw new Error("Invalid successRate");
        
        results.tests.push({ name: "Prep stats", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Prep stats", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Worker scripts exist
    try {
        if (!ns.fileExists(CONFIG.WEAKEN_SCRIPT, "home")) {
            throw new Error(`Weaken script missing: ${CONFIG.WEAKEN_SCRIPT}`);
        }
        
        if (!ns.fileExists(CONFIG.GROW_SCRIPT, "home")) {
            throw new Error(`Grow script missing: ${CONFIG.GROW_SCRIPT}`);
        }
        
        results.tests.push({ name: "Worker scripts exist", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Worker scripts exist", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: RAM allocation check
    try {
        const testAlloc = allocateRam(ns, 10, 1.75);
        
        if (!Array.isArray(testAlloc)) throw new Error("allocateRam should return array");
        
        results.tests.push({ name: "RAM allocation check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM allocation check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Stability integration
    try {
        const status = checkStability(ns, "n00dles");
        
        if (!status) throw new Error("checkStability failed");
        
        results.tests.push({ name: "Stability integration", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Stability integration", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Recovery calculation
    try {
        const recovery = calculateRecovery(ns, "n00dles");
        
        if (!recovery) throw new Error("calculateRecovery failed");
        if (typeof recovery.needed !== "boolean") throw new Error("Invalid recovery.needed");
        
        results.tests.push({ name: "Recovery calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Recovery calculation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Tracking initialization
    try {
        if (typeof PREP_TRACKER !== "object") throw new Error("PREP_TRACKER not initialized");
        if (typeof PREP_TRACKER.activePreps !== "object") throw new Error("activePreps not initialized");
        
        results.tests.push({ name: "Tracking initialization", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Tracking initialization", status: "FAIL", error: e.message });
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
 * Main function - runs self-tests and displays prep info
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Server Prep");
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
    
    // Check if n00dles needs prep
    ns.print("");
    ns.print("🔧 Checking n00dles prep status:");
    const needs = needsPrep(ns, "n00dles");
    ns.print(`   Needs Prep: ${needs ? '⚠️ YES' : '✅ NO'}`);
    
    if (needs) {
        const progress = getPrepProgress(ns, "n00dles");
        ns.print(`   Progress: ${progress.overallProgress.toFixed(1)}%`);
        ns.print(`   Security: ${progress.security.current.toFixed(2)} / ${progress.security.target.toFixed(2)}`);
        ns.print(`   Money: ${formatPercent(progress.money.percent)}`);
    }
    
    // Display stats
    ns.print("");
    ns.print("📊 Prep Statistics:");
    const stats = getPrepStats();
    ns.print(`   Active Preps: ${stats.activePreps}`);
    ns.print(`   Total Preps: ${stats.totalPreps}`);
    ns.print(`   Completed: ${stats.totalCompleted}`);
    ns.print(`   Failed: ${stats.totalFailed}`);
    ns.print(`   Success Rate: ${(stats.successRate * 100).toFixed(1)}%`);
    if (stats.avgPrepTime > 0) {
        ns.print(`   Avg Prep Time: ${(stats.avgPrepTime / 1000).toFixed(1)}s`);
    }
    
    ns.print("");
    ns.print("ℹ️  Example Usage:");
    ns.print("   import { prepServer } from '/core/prep-server.js';");
    ns.print("");
    ns.print("   // Prep a single server");
    ns.print("   const result = await prepServer(ns, 'phantasy');");
    ns.print("   if (result.success) {");
    ns.print("       ns.print('Server prepared!');");
    ns.print("   }");
    ns.print("");
    ns.print("   // Prep multiple servers");
    ns.print("   const results = await prepMultipleServers(ns, ['phantasy', 'joesguns']);");
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Server prep module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
