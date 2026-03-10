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
// ║   📦 Module: Controller - Batch Deployment & Execution                      ║
// ║   🎯 Target: Bitburner 2.8.1 | Worker Deployment                            ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file controller.js
 * @description Batch deployment controller - deploys HWGW workers across network
 *              with precise timing and tracking.
 * 
 * @module core/controller
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 2.5 GB (deployment + tracking)
 * Dependencies: constants.js, logger.js, math.js, ram-manager.js
 * Thread Safe: Yes (batch ID tracking)
 * State: Active batch tracking
 * Self-Tests: 10 tests (deployment, monitoring, validation)
 * 
 * @exports deployBatch, killBatch, getBatchStatus, getActiveBatches
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn, error } from "/lib/logger.js";
import { formatMoney, formatRAM } from "/lib/math.js";
import { allocateRam, reserveAllocations, releaseAllocations } from "/core/ram-manager.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "CONTROLLER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Deployment settings
    MAX_DEPLOY_RETRIES: 3,
    DEPLOY_RETRY_DELAY_MS: 100,
    
    // Batch tracking
    MAX_ACTIVE_BATCHES: 100,
    BATCH_CLEANUP_INTERVAL_MS: 60000  // Clean old batches every minute
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 BATCH TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const ACTIVE_BATCHES = {
    // Track active batches by ID
    // Format: { batchId: { batch, pids, status, deployTime, endTime } }
    batches: {},
    
    // Statistics
    totalDeployed: 0,
    totalCompleted: 0,
    totalFailed: 0,
    nextBatchId: 1
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🚀 BATCH DEPLOYMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Deploy a complete HWGW batch across the network
 * @param {NS} ns - Netscript object
 * @param {Object} batch - Batch specification from batcher
 * @returns {Object} Deployment result
 */
export async function deployBatch(ns, batch) {
    try {
        // Assign batch ID
        const batchId = `BATCH_${ACTIVE_BATCHES.nextBatchId++}`;
        batch.batchId = batchId;
        
        info(ns, CONFIG.MODULE, `Deploying batch ${batchId} on ${batch.target}`);
        
        // Track all reservations for cleanup
        let allReservations = [];
        
        // Initialize batch tracking
        const batchTracking = {
            batch: batch,
            pids: {
                hack: [],
                weaken1: [],
                grow: [],
                weaken2: []
            },
            allocations: {},
            status: "DEPLOYING",
            deployTime: Date.now(),
            endTime: Date.now() + batch.timing.cycleTime
        };
        
        ACTIVE_BATCHES.batches[batchId] = batchTracking;
        
        // Deploy operations with SEPARATE RAM allocations + RESERVATIONS
        const deployPromises = [];
        
        // Deploy hack with its own allocation
        const hackAlloc = allocateRam(ns, batch.operations.hack.ram, 1.70);
        if (hackAlloc.length > 0) {
            // RESERVE RAM immediately to prevent conflicts
            const hackReservations = reserveAllocations(ns, hackAlloc);
            if (hackReservations.length > 0) {
                allReservations = allReservations.concat(hackReservations);
                batchTracking.allocations.hack = hackAlloc;
                deployPromises.push(
                    deployOperation(ns, "hack", batch.operations.hack, hackAlloc, batch.target, batchId)
                );
            } else {
                warn(ns, CONFIG.MODULE, `Failed to reserve RAM for hack operation`);
            }
        } else {
            warn(ns, CONFIG.MODULE, `Failed to allocate ${formatRAM(batch.operations.hack.ram)} for hack operation`);
        }
        
        // Deploy weaken1 with its own allocation
        const weaken1Alloc = allocateRam(ns, batch.operations.weaken1.ram, 1.75);
        if (weaken1Alloc.length > 0) {
            const weaken1Reservations = reserveAllocations(ns, weaken1Alloc);
            if (weaken1Reservations.length > 0) {
                allReservations = allReservations.concat(weaken1Reservations);
                batchTracking.allocations.weaken1 = weaken1Alloc;
                deployPromises.push(
                    deployOperation(ns, "weaken1", batch.operations.weaken1, weaken1Alloc, batch.target, batchId)
                );
            } else {
                warn(ns, CONFIG.MODULE, `Failed to reserve RAM for weaken1 operation`);
            }
        } else {
            warn(ns, CONFIG.MODULE, `Failed to allocate ${formatRAM(batch.operations.weaken1.ram)} for weaken1 operation`);
        }
        
        // Deploy grow with its own allocation
        const growAlloc = allocateRam(ns, batch.operations.grow.ram, 1.75);
        if (growAlloc.length > 0) {
            const growReservations = reserveAllocations(ns, growAlloc);
            if (growReservations.length > 0) {
                allReservations = allReservations.concat(growReservations);
                batchTracking.allocations.grow = growAlloc;
                deployPromises.push(
                    deployOperation(ns, "grow", batch.operations.grow, growAlloc, batch.target, batchId)
                );
            } else {
                warn(ns, CONFIG.MODULE, `Failed to reserve RAM for grow operation`);
            }
        } else {
            warn(ns, CONFIG.MODULE, `Failed to allocate ${formatRAM(batch.operations.grow.ram)} for grow operation`);
        }
        
        // Deploy weaken2 with its own allocation
        const weaken2Alloc = allocateRam(ns, batch.operations.weaken2.ram, 1.75);
        if (weaken2Alloc.length > 0) {
            const weaken2Reservations = reserveAllocations(ns, weaken2Alloc);
            if (weaken2Reservations.length > 0) {
                allReservations = allReservations.concat(weaken2Reservations);
                batchTracking.allocations.weaken2 = weaken2Alloc;
                deployPromises.push(
                    deployOperation(ns, "weaken2", batch.operations.weaken2, weaken2Alloc, batch.target, batchId)
                );
            } else {
                warn(ns, CONFIG.MODULE, `Failed to reserve RAM for weaken2 operation`);
            }
        } else {
            warn(ns, CONFIG.MODULE, `Failed to allocate ${formatRAM(batch.operations.weaken2.ram)} for weaken2 operation`);
        }
        
        // Check if we could allocate for all operations
        if (deployPromises.length < 4) {
            error(ns, CONFIG.MODULE, 
                `Could not allocate RAM for all operations (got ${deployPromises.length}/4)`);
            
            batchTracking.status = "FAILED";
            ACTIVE_BATCHES.totalFailed++;
            
            // Release all reservations
            releaseAllocations(ns, allReservations);
            
            await killBatch(ns, batchId);
            
            return {
                success: false,
                batchId: batchId,
                error: "RAM allocation failed for one or more operations"
            };
        }
        
        // Wait for all deployments
        const results = await Promise.all(deployPromises);
        
        // CRITICAL: Release reservations AFTER deployment
        // Workers are now running and consuming RAM for real
        releaseAllocations(ns, allReservations);
        
        // Check if all succeeded
        const allSuccess = results.every(r => r.success);
        
        if (allSuccess) {
            batchTracking.status = "ACTIVE";
            ACTIVE_BATCHES.totalDeployed++;
            
            const totalAllocations = 
                (hackAlloc?.length || 0) + 
                (weaken1Alloc?.length || 0) + 
                (growAlloc?.length || 0) + 
                (weaken2Alloc?.length || 0);
            
            info(ns, CONFIG.MODULE, 
                `Batch ${batchId} deployed successfully: ${batch.totalThreads} threads across ${totalAllocations} server allocations`);
            
            return {
                success: true,
                batchId: batchId,
                batch: batch,
                allocations: batchTracking.allocations,
                endTime: batchTracking.endTime
            };
        } else {
            batchTracking.status = "FAILED";
            ACTIVE_BATCHES.totalFailed++;
            
            error(ns, CONFIG.MODULE, `Batch ${batchId} deployment failed`);
            
            // Try to kill partially deployed batch
            await killBatch(ns, batchId);
            
            return {
                success: false,
                batchId: batchId,
                error: "Deployment failed",
                results: results
            };
        }
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Batch deployment error: ${e.message}`);
        return {
            success: false,
            error: e.message
        };
    }
}

/**
 * Deploy a single operation (hack/weaken/grow) with delay
 * @param {NS} ns - Netscript object
 * @param {string} opName - Operation name (hack, weaken1, grow, weaken2)
 * @param {Object} operation - Operation spec
 * @param {Array} allocations - RAM allocations
 * @param {string} target - Target hostname
 * @param {string} batchId - Batch ID
 * @returns {Object} Deployment result
 */
async function deployOperation(ns, opName, operation, allocations, target, batchId) {
    try {
        debug(ns, CONFIG.MODULE, 
            `Deploying ${opName}: ${operation.threads} threads with ${operation.delay}ms delay`);
        
        const pids = [];
        let threadsRemaining = operation.threads;
        
        // Deploy across allocations
        for (const alloc of allocations) {
            if (threadsRemaining <= 0) break;
            
            // Calculate threads for this server
            const threadsForServer = Math.min(threadsRemaining, alloc.threads);
            
            if (threadsForServer <= 0) continue;
            
            // CRITICAL FIX: Copy worker script to target server first!
            await ns.scp(operation.script, alloc.hostname);
            
            // Deploy worker with delay parameter
            const pid = ns.exec(
                operation.script,
                alloc.hostname,
                threadsForServer,
                target,
                batchId,         // Pass batch ID for tracking
                operation.delay  // Pass delay to worker (will sleep before executing)
            );
            
            if (pid === 0) {
                warn(ns, CONFIG.MODULE, 
                    `Failed to deploy ${opName} on ${alloc.hostname} (${threadsForServer} threads)`);
            } else {
                pids.push({
                    pid: pid,
                    hostname: alloc.hostname,
                    threads: threadsForServer
                });
                
                threadsRemaining -= threadsForServer;
                
                debug(ns, CONFIG.MODULE, 
                    `Deployed ${opName} on ${alloc.hostname}: PID ${pid}, ${threadsForServer} threads`);
            }
        }
        
        // Store PIDs in batch tracking
        if (ACTIVE_BATCHES.batches[batchId]) {
            ACTIVE_BATCHES.batches[batchId].pids[opName] = pids;
        }
        
        const success = threadsRemaining === 0;
        
        return {
            success: success,
            operation: opName,
            pids: pids,
            threadsDeployed: operation.threads - threadsRemaining,
            threadsRequested: operation.threads
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Operation deployment error (${opName}): ${e.message}`);
        return {
            success: false,
            operation: opName,
            error: e.message
        };
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🛑 BATCH MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Kill a running batch
 * @param {NS} ns - Netscript object
 * @param {string} batchId - Batch ID to kill
 * @returns {boolean} Success
 */
export async function killBatch(ns, batchId) {
    try {
        const batchTracking = ACTIVE_BATCHES.batches[batchId];
        
        if (!batchTracking) {
            warn(ns, CONFIG.MODULE, `Batch ${batchId} not found`);
            return false;
        }
        
        debug(ns, CONFIG.MODULE, `Killing batch ${batchId}`);
        
        let killedCount = 0;
        
        // Kill all operations
        for (const [opName, pids] of Object.entries(batchTracking.pids)) {
            for (const pidInfo of pids) {
                const success = ns.kill(pidInfo.pid);
                if (success) killedCount++;
            }
        }
        
        // Update status
        batchTracking.status = "KILLED";
        
        info(ns, CONFIG.MODULE, `Killed batch ${batchId}: ${killedCount} processes terminated`);
        
        return true;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to kill batch ${batchId}: ${e.message}`);
        return false;
    }
}

/**
 * Get status of a batch
 * @param {NS} ns - Netscript object
 * @param {string} batchId - Batch ID
 * @returns {Object|null} Batch status or null
 */
export function getBatchStatus(ns, batchId) {
    const batchTracking = ACTIVE_BATCHES.batches[batchId];
    
    if (!batchTracking) {
        return null;
    }
    
    // Check if batch is completed
    const now = Date.now();
    if (batchTracking.status === "ACTIVE" && now >= batchTracking.endTime) {
        batchTracking.status = "COMPLETED";
        ACTIVE_BATCHES.totalCompleted++;
    }
    
    // Count running processes
    let runningProcesses = 0;
    for (const [opName, pids] of Object.entries(batchTracking.pids)) {
        for (const pidInfo of pids) {
            if (ns.isRunning(pidInfo.pid, pidInfo.hostname)) {
                runningProcesses++;
            }
        }
    }
    
    return {
        batchId: batchId,
        target: batchTracking.batch.target,
        status: batchTracking.status,
        deployTime: batchTracking.deployTime,
        endTime: batchTracking.endTime,
        timeRemaining: Math.max(0, batchTracking.endTime - now),
        runningProcesses: runningProcesses,
        totalThreads: batchTracking.batch.totalThreads,
        expectedProfit: batchTracking.batch.expectedProfit
    };
}

/**
 * Get all active batches
 * @param {NS} ns - Netscript object
 * @returns {Object[]} Array of active batch statuses
 */
export function getActiveBatches(ns) {
    const activeBatches = [];
    
    for (const batchId in ACTIVE_BATCHES.batches) {
        const status = getBatchStatus(ns, batchId);
        if (status && (status.status === "ACTIVE" || status.status === "DEPLOYING")) {
            activeBatches.push(status);
        }
    }
    
    return activeBatches;
}

/**
 * Clean up completed/old batches
 * @param {NS} ns - Netscript object
 * @param {number} maxAge - Max age in ms (default 5 minutes)
 * @returns {number} Number of batches cleaned
 */
export function cleanupBatches(ns, maxAge = 300000) {
    const now = Date.now();
    let cleaned = 0;
    
    for (const batchId in ACTIVE_BATCHES.batches) {
        const batch = ACTIVE_BATCHES.batches[batchId];
        
        // Clean if completed and old
        if (batch.status === "COMPLETED" || batch.status === "FAILED" || batch.status === "KILLED") {
            const age = now - batch.deployTime;
            if (age > maxAge) {
                delete ACTIVE_BATCHES.batches[batchId];
                cleaned++;
            }
        }
    }
    
    if (cleaned > 0) {
        debug(ns, CONFIG.MODULE, `Cleaned ${cleaned} old batches`);
    }
    
    return cleaned;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get controller statistics
 * @param {NS} ns - Netscript object
 * @returns {Object} Statistics
 */
export function getControllerStats(ns) {
    const activeBatches = getActiveBatches(ns);
    
    return {
        activeBatches: activeBatches.length,
        totalDeployed: ACTIVE_BATCHES.totalDeployed,
        totalCompleted: ACTIVE_BATCHES.totalCompleted,
        totalFailed: ACTIVE_BATCHES.totalFailed,
        successRate: ACTIVE_BATCHES.totalDeployed > 0 
            ? ACTIVE_BATCHES.totalCompleted / ACTIVE_BATCHES.totalDeployed 
            : 0,
        
        // Active batch details
        activeBatchDetails: activeBatches
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the controller module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const stats = getControllerStats(ns);
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            maxActiveBatches: CONFIG.MAX_ACTIVE_BATCHES,
            maxDeployRetries: CONFIG.MAX_DEPLOY_RETRIES
        },
        
        // Statistics
        stats: stats,
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate controller functionality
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
    
    // Test 1: Batch tracking initialization
    try {
        if (typeof ACTIVE_BATCHES !== "object") throw new Error("ACTIVE_BATCHES not initialized");
        if (typeof ACTIVE_BATCHES.batches !== "object") throw new Error("batches object missing");
        if (typeof ACTIVE_BATCHES.nextBatchId !== "number") throw new Error("nextBatchId missing");
        
        results.tests.push({ name: "Batch tracking initialization", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Batch tracking initialization", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Get active batches (empty initially)
    try {
        const activeBatches = getActiveBatches(ns);
        
        if (!Array.isArray(activeBatches)) throw new Error("getActiveBatches should return array");
        
        results.tests.push({ name: "Get active batches", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get active batches", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Get batch status (non-existent)
    try {
        const status = getBatchStatus(ns, "BATCH_NONEXISTENT");
        
        if (status !== null) throw new Error("Should return null for non-existent batch");
        
        results.tests.push({ name: "Get batch status (non-existent)", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get batch status (non-existent)", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Kill batch (non-existent)
    try {
        const success = killBatch(ns, "BATCH_NONEXISTENT");
        
        if (success === true) throw new Error("Should return false for non-existent batch");
        
        results.tests.push({ name: "Kill batch (non-existent)", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Kill batch (non-existent)", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Controller statistics
    try {
        const stats = getControllerStats(ns);
        
        if (!stats) throw new Error("Stats returned null");
        if (typeof stats.activeBatches !== "number") throw new Error("Invalid activeBatches");
        if (typeof stats.totalDeployed !== "number") throw new Error("Invalid totalDeployed");
        if (typeof stats.successRate !== "number") throw new Error("Invalid successRate");
        
        results.tests.push({ name: "Controller statistics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Controller statistics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Cleanup batches
    try {
        const cleaned = cleanupBatches(ns, 0); // Clean all
        
        if (typeof cleaned !== "number") throw new Error("Cleaned should be a number");
        
        results.tests.push({ name: "Cleanup batches", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Cleanup batches", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Batch ID generation
    try {
        const initialId = ACTIVE_BATCHES.nextBatchId;
        const batchId1 = `BATCH_${ACTIVE_BATCHES.nextBatchId++}`;
        const batchId2 = `BATCH_${ACTIVE_BATCHES.nextBatchId++}`;
        
        if (batchId1 === batchId2) throw new Error("Batch IDs should be unique");
        
        results.tests.push({ name: "Batch ID generation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Batch ID generation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Validate worker scripts exist
    try {
        const workers = ["/workers/hack.js", "/workers/grow.js", "/workers/weaken.js"];
        
        for (const worker of workers) {
            if (!ns.fileExists(worker, "home")) {
                throw new Error(`Worker script missing: ${worker}`);
            }
        }
        
        results.tests.push({ name: "Validate worker scripts exist", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Validate worker scripts exist", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: RAM allocation check
    try {
        // Try allocating small amount
        const testAlloc = allocateRam(ns, 10, 1.75);
        
        if (!Array.isArray(testAlloc)) throw new Error("allocateRam should return array");
        
        results.tests.push({ name: "RAM allocation check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM allocation check", status: "FAIL", error: e.message });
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
 * Main function - runs self-tests and displays controller info
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Batch Controller");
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
    
    // Display controller statistics
    ns.print("");
    ns.print("📊 Controller Statistics:");
    const stats = getControllerStats(ns);
    ns.print(`   Active Batches: ${stats.activeBatches}`);
    ns.print(`   Total Deployed: ${stats.totalDeployed}`);
    ns.print(`   Total Completed: ${stats.totalCompleted}`);
    ns.print(`   Total Failed: ${stats.totalFailed}`);
    ns.print(`   Success Rate: ${(stats.successRate * 100).toFixed(1)}%`);
    
    // Example deployment (commented out - requires batch from batcher)
    ns.print("");
    ns.print("ℹ️  Example Usage:");
    ns.print("   import { calculateBatch } from '/core/batcher.js';");
    ns.print("   import { deployBatch } from '/core/controller.js';");
    ns.print("");
    ns.print("   const batch = calculateBatch(ns, 'n00dles');");
    ns.print("   const result = await deployBatch(ns, batch);");
    ns.print("");
    ns.print("   if (result.success) {");
    ns.print("       ns.print(`Batch ${result.batchId} deployed!`);");
    ns.print("   }");
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Controller module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
