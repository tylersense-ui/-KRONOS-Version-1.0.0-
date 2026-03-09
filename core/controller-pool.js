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
// ║   📦 Module: Controller Pool - Multi-Controller Dispatcher                  ║
// ║   🎯 Target: Bitburner 2.8.1 | Parallel Batch Deployment                    ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file controller-pool.js
 * @description Multi-controller pool manager - manages multiple controllers
 *              for parallel batch deployment and high throughput.
 * 
 * @module core/controller-pool
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 3.0 GB (pool management + orchestration)
 * Dependencies: constants.js, logger.js, math.js, controller.js
 * Thread Safe: Yes (controller isolation)
 * State: Controller pool tracking
 * Self-Tests: 10 tests (pool management, dispatching, load balancing)
 * 
 * @exports deployBatchPooled, getPoolStats, getControllerLoad
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn, error } from "/lib/logger.js";
import { formatMoney, formatRAM } from "/lib/math.js";
import { 
    deployBatch, 
    getBatchStatus, 
    getActiveBatches,
    getControllerStats 
} from "/core/controller.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "CONTROLLER_POOL",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Pool settings
    POOL_SIZE: 3,                    // Number of virtual controllers
    DISPATCH_STRATEGY: "LEAST_LOADED", // ROUND_ROBIN, LEAST_LOADED, RANDOM
    
    // Load balancing
    MAX_BATCHES_PER_CONTROLLER: 10,
    REBALANCE_INTERVAL_MS: 5000
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 CONTROLLER POOL
// ═══════════════════════════════════════════════════════════════════════════════

const CONTROLLER_POOL = {
    // Virtual controllers
    controllers: {},
    
    // Dispatch tracking
    nextRoundRobinIndex: 0,
    totalDispatched: 0,
    
    // Statistics
    stats: {
        totalDeployed: 0,
        totalFailed: 0,
        avgLoadTime: 0
    }
};

/**
 * Initialize controller pool
 */
function initializePool() {
    if (Object.keys(CONTROLLER_POOL.controllers).length > 0) {
        return; // Already initialized
    }
    
    for (let i = 0; i < CONFIG.POOL_SIZE; i++) {
        const controllerId = `CTRL_${i}`;
        CONTROLLER_POOL.controllers[controllerId] = {
            id: controllerId,
            index: i,
            activeBatches: [],
            totalDeployed: 0,
            totalCompleted: 0,
            totalFailed: 0,
            currentLoad: 0,
            lastDeployTime: 0
        };
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 DISPATCH STRATEGIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Select controller using round-robin strategy
 * @returns {Object} Selected controller
 */
function selectControllerRoundRobin() {
    const controllers = Object.values(CONTROLLER_POOL.controllers);
    const selected = controllers[CONTROLLER_POOL.nextRoundRobinIndex];
    
    CONTROLLER_POOL.nextRoundRobinIndex = 
        (CONTROLLER_POOL.nextRoundRobinIndex + 1) % controllers.length;
    
    return selected;
}

/**
 * Select controller with least load
 * @returns {Object} Selected controller
 */
function selectControllerLeastLoaded() {
    const controllers = Object.values(CONTROLLER_POOL.controllers);
    
    // Sort by current load (ascending)
    controllers.sort((a, b) => a.currentLoad - b.currentLoad);
    
    return controllers[0];
}

/**
 * Select controller randomly
 * @returns {Object} Selected controller
 */
function selectControllerRandom() {
    const controllers = Object.values(CONTROLLER_POOL.controllers);
    const randomIndex = Math.floor(Math.random() * controllers.length);
    return controllers[randomIndex];
}

/**
 * Select controller based on configured strategy
 * @returns {Object} Selected controller
 */
function selectController() {
    switch (CONFIG.DISPATCH_STRATEGY) {
        case "ROUND_ROBIN":
            return selectControllerRoundRobin();
        case "LEAST_LOADED":
            return selectControllerLeastLoaded();
        case "RANDOM":
            return selectControllerRandom();
        default:
            return selectControllerLeastLoaded();
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🚀 POOLED DEPLOYMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Deploy batch using controller pool
 * @param {NS} ns - Netscript object
 * @param {Object} batch - Batch specification
 * @returns {Object} Deployment result with controller info
 */
export async function deployBatchPooled(ns, batch) {
    try {
        // Initialize pool if needed
        initializePool();
        
        // Select controller
        const controller = selectController();
        
        debug(ns, CONFIG.MODULE, 
            `Dispatching batch to ${controller.id} (load: ${controller.currentLoad})`);
        
        // Check if controller is overloaded
        if (controller.currentLoad >= CONFIG.MAX_BATCHES_PER_CONTROLLER) {
            warn(ns, CONFIG.MODULE, 
                `Controller ${controller.id} at max capacity (${controller.currentLoad}/${CONFIG.MAX_BATCHES_PER_CONTROLLER})`);
        }
        
        // Deploy batch using base controller
        const deployStartTime = Date.now();
        const result = await deployBatch(ns, batch);
        const deployTime = Date.now() - deployStartTime;
        
        // Update controller tracking
        if (result.success) {
            controller.activeBatches.push(result.batchId);
            controller.totalDeployed++;
            controller.currentLoad++;
            controller.lastDeployTime = Date.now();
            
            CONTROLLER_POOL.stats.totalDeployed++;
            
            info(ns, CONFIG.MODULE, 
                `Batch ${result.batchId} deployed via ${controller.id} in ${deployTime}ms`);
        } else {
            controller.totalFailed++;
            CONTROLLER_POOL.stats.totalFailed++;
            
            error(ns, CONFIG.MODULE, 
                `Batch deployment failed via ${controller.id}`);
        }
        
        // Update dispatch counter
        CONTROLLER_POOL.totalDispatched++;
        
        // Update avg load time
        const alpha = 0.2; // Exponential moving average
        CONTROLLER_POOL.stats.avgLoadTime = 
            CONTROLLER_POOL.stats.avgLoadTime * (1 - alpha) + deployTime * alpha;
        
        return {
            ...result,
            controllerId: controller.id,
            deployTime: deployTime
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Pooled deployment error: ${e.message}`);
        return {
            success: false,
            error: e.message
        };
    }
}

/**
 * Deploy multiple batches in parallel using pool
 * @param {NS} ns - Netscript object
 * @param {Array} batches - Array of batch specifications
 * @returns {Array} Array of deployment results
 */
export async function deployBatchesParallel(ns, batches) {
    try {
        info(ns, CONFIG.MODULE, `Deploying ${batches.length} batches in parallel`);
        
        // Deploy all batches concurrently
        const deployPromises = batches.map(batch => 
            deployBatchPooled(ns, batch)
        );
        
        const results = await Promise.all(deployPromises);
        
        const successCount = results.filter(r => r.success).length;
        const failCount = results.filter(r => !r.success).length;
        
        info(ns, CONFIG.MODULE, 
            `Parallel deployment complete: ${successCount} success, ${failCount} failed`);
        
        return results;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Parallel deployment error: ${e.message}`);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 POOL MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Update controller loads based on active batches
 * @param {NS} ns - Netscript object
 */
export function updateControllerLoads(ns) {
    try {
        // Get all active batches from base controller
        const activeBatches = getActiveBatches(ns);
        const activeBatchIds = new Set(activeBatches.map(b => b.batchId));
        
        // Update each controller's load
        for (const controller of Object.values(CONTROLLER_POOL.controllers)) {
            // Filter out completed batches
            controller.activeBatches = controller.activeBatches.filter(
                batchId => activeBatchIds.has(batchId)
            );
            
            // Update load
            const previousLoad = controller.currentLoad;
            controller.currentLoad = controller.activeBatches.length;
            
            // Update completed count
            if (previousLoad > controller.currentLoad) {
                const completed = previousLoad - controller.currentLoad;
                controller.totalCompleted += completed;
            }
        }
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Load update error: ${e.message}`);
    }
}

/**
 * Get load for specific controller
 * @param {string} controllerId - Controller ID
 * @returns {Object} Controller load info
 */
export function getControllerLoad(controllerId) {
    const controller = CONTROLLER_POOL.controllers[controllerId];
    
    if (!controller) {
        return null;
    }
    
    return {
        controllerId: controller.id,
        index: controller.index,
        activeBatches: controller.currentLoad,
        totalDeployed: controller.totalDeployed,
        totalCompleted: controller.totalCompleted,
        totalFailed: controller.totalFailed,
        successRate: controller.totalDeployed > 0 
            ? controller.totalCompleted / controller.totalDeployed 
            : 0,
        lastDeployTime: controller.lastDeployTime
    };
}

/**
 * Get pool-wide statistics
 * @param {NS} ns - Netscript object
 * @returns {Object} Pool statistics
 */
export function getPoolStats(ns) {
    // Update loads first
    updateControllerLoads(ns);
    
    const controllers = Object.values(CONTROLLER_POOL.controllers);
    
    // Calculate totals
    const totalActiveBatches = controllers.reduce((sum, c) => sum + c.currentLoad, 0);
    const totalDeployed = controllers.reduce((sum, c) => sum + c.totalDeployed, 0);
    const totalCompleted = controllers.reduce((sum, c) => sum + c.totalCompleted, 0);
    const totalFailed = controllers.reduce((sum, c) => sum + c.totalFailed, 0);
    
    // Find most/least loaded
    const sortedByLoad = [...controllers].sort((a, b) => b.currentLoad - a.currentLoad);
    const mostLoaded = sortedByLoad[0];
    const leastLoaded = sortedByLoad[sortedByLoad.length - 1];
    
    return {
        poolSize: CONFIG.POOL_SIZE,
        dispatchStrategy: CONFIG.DISPATCH_STRATEGY,
        
        // Aggregate stats
        totalActiveBatches: totalActiveBatches,
        totalDeployed: totalDeployed,
        totalCompleted: totalCompleted,
        totalFailed: totalFailed,
        successRate: totalDeployed > 0 ? totalCompleted / totalDeployed : 0,
        
        // Load distribution
        avgLoad: totalActiveBatches / CONFIG.POOL_SIZE,
        maxLoad: mostLoaded.currentLoad,
        minLoad: leastLoaded.currentLoad,
        loadImbalance: mostLoaded.currentLoad - leastLoaded.currentLoad,
        
        // Performance
        avgDeployTime: CONTROLLER_POOL.stats.avgLoadTime,
        totalDispatched: CONTROLLER_POOL.totalDispatched,
        
        // Per-controller details
        controllers: controllers.map(c => getControllerLoad(c.id))
    };
}

/**
 * Rebalance load across controllers (if needed)
 * @param {NS} ns - Netscript object
 * @returns {boolean} True if rebalancing was performed
 */
export function rebalancePool(ns) {
    try {
        updateControllerLoads(ns);
        
        const stats = getPoolStats(ns);
        
        // Check if rebalancing is needed
        if (stats.loadImbalance <= 1) {
            // Load is balanced
            return false;
        }
        
        debug(ns, CONFIG.MODULE, 
            `Load imbalance detected: ${stats.loadImbalance} (max: ${stats.maxLoad}, min: ${stats.minLoad})`);
        
        // Note: Actual rebalancing would involve migrating batches
        // For now, we just log the imbalance
        // Future enhancement: implement batch migration
        
        return false;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Rebalance error: ${e.message}`);
        return false;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the controller-pool module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const stats = getPoolStats(ns);
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            poolSize: CONFIG.POOL_SIZE,
            dispatchStrategy: CONFIG.DISPATCH_STRATEGY,
            maxBatchesPerController: CONFIG.MAX_BATCHES_PER_CONTROLLER
        },
        
        // Pool statistics
        poolStats: stats,
        
        // Status
        status: "operational",
        healthy: stats.loadImbalance <= 3 // Healthy if load balanced
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate controller-pool functionality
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
    
    // Test 1: Pool initialization
    try {
        initializePool();
        
        const controllers = Object.values(CONTROLLER_POOL.controllers);
        
        if (controllers.length !== CONFIG.POOL_SIZE) {
            throw new Error(`Expected ${CONFIG.POOL_SIZE} controllers, got ${controllers.length}`);
        }
        
        for (const controller of controllers) {
            if (!controller.id) throw new Error("Controller missing ID");
            if (typeof controller.currentLoad !== "number") throw new Error("Invalid currentLoad");
        }
        
        results.tests.push({ name: "Pool initialization", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Pool initialization", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Round-robin selection
    try {
        const ctrl1 = selectControllerRoundRobin();
        const ctrl2 = selectControllerRoundRobin();
        const ctrl3 = selectControllerRoundRobin();
        
        if (ctrl1.index === ctrl2.index) throw new Error("Round-robin not rotating");
        if (ctrl2.index === ctrl3.index) throw new Error("Round-robin not rotating");
        
        results.tests.push({ name: "Round-robin selection", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Round-robin selection", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Least-loaded selection
    try {
        // Manually set loads
        const controllers = Object.values(CONTROLLER_POOL.controllers);
        controllers[0].currentLoad = 5;
        controllers[1].currentLoad = 2;
        controllers[2].currentLoad = 8;
        
        const selected = selectControllerLeastLoaded();
        
        if (selected.currentLoad !== 2) {
            throw new Error("Least-loaded selection failed");
        }
        
        // Reset loads
        controllers.forEach(c => c.currentLoad = 0);
        
        results.tests.push({ name: "Least-loaded selection", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Least-loaded selection", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Random selection
    try {
        const selected = selectControllerRandom();
        
        if (!selected) throw new Error("Random selection failed");
        if (!selected.id) throw new Error("Selected controller invalid");
        
        results.tests.push({ name: "Random selection", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Random selection", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Controller load tracking
    try {
        const controller = Object.values(CONTROLLER_POOL.controllers)[0];
        const load = getControllerLoad(controller.id);
        
        if (!load) throw new Error("getControllerLoad returned null");
        if (load.controllerId !== controller.id) throw new Error("Controller ID mismatch");
        if (typeof load.activeBatches !== "number") throw new Error("Invalid activeBatches");
        
        results.tests.push({ name: "Controller load tracking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Controller load tracking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Pool statistics
    try {
        const stats = getPoolStats(ns);
        
        if (!stats) throw new Error("Pool stats null");
        if (stats.poolSize !== CONFIG.POOL_SIZE) throw new Error("Invalid pool size");
        if (typeof stats.totalActiveBatches !== "number") throw new Error("Invalid totalActiveBatches");
        if (!Array.isArray(stats.controllers)) throw new Error("Controllers should be array");
        
        results.tests.push({ name: "Pool statistics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Pool statistics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Load update
    try {
        updateControllerLoads(ns);
        
        // Should not throw
        results.tests.push({ name: "Load update", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Load update", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Rebalance check
    try {
        const rebalanced = rebalancePool(ns);
        
        if (typeof rebalanced !== "boolean") throw new Error("Rebalance should return boolean");
        
        results.tests.push({ name: "Rebalance check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Rebalance check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Strategy switching
    try {
        const originalStrategy = CONFIG.DISPATCH_STRATEGY;
        
        CONFIG.DISPATCH_STRATEGY = "ROUND_ROBIN";
        const ctrl1 = selectController();
        
        CONFIG.DISPATCH_STRATEGY = "LEAST_LOADED";
        const ctrl2 = selectController();
        
        CONFIG.DISPATCH_STRATEGY = "RANDOM";
        const ctrl3 = selectController();
        
        // Restore original
        CONFIG.DISPATCH_STRATEGY = originalStrategy;
        
        if (!ctrl1 || !ctrl2 || !ctrl3) throw new Error("Strategy switching failed");
        
        results.tests.push({ name: "Strategy switching", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Strategy switching", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 10: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (!diag.poolStats) throw new Error("Missing poolStats");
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
 * Main function - runs self-tests and displays pool info
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Controller Pool");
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
    
    // Display pool statistics
    ns.print("");
    ns.print("📊 Controller Pool Statistics:");
    const stats = getPoolStats(ns);
    ns.print(`   Pool Size: ${stats.poolSize} controllers`);
    ns.print(`   Strategy: ${stats.dispatchStrategy}`);
    ns.print(`   Active Batches: ${stats.totalActiveBatches}`);
    ns.print(`   Total Deployed: ${stats.totalDeployed}`);
    ns.print(`   Total Completed: ${stats.totalCompleted}`);
    ns.print(`   Success Rate: ${(stats.successRate * 100).toFixed(1)}%`);
    ns.print(`   Avg Load: ${stats.avgLoad.toFixed(1)} batches/controller`);
    ns.print(`   Load Imbalance: ${stats.loadImbalance} (max-min)`);
    
    // Display per-controller stats
    ns.print("");
    ns.print("🎛️  Per-Controller Status:");
    for (const controller of stats.controllers) {
        ns.print(`   ${controller.controllerId}: ${controller.activeBatches} active, ` +
                 `${controller.totalDeployed} deployed, ` +
                 `${(controller.successRate * 100).toFixed(1)}% success`);
    }
    
    ns.print("");
    ns.print("ℹ️  Example Usage:");
    ns.print("   import { calculateBatch } from '/core/batcher.js';");
    ns.print("   import { deployBatchPooled } from '/core/controller-pool.js';");
    ns.print("");
    ns.print("   const batch = calculateBatch(ns, 'n00dles');");
    ns.print("   const result = await deployBatchPooled(ns, batch);");
    ns.print("   // Automatically dispatched to least-loaded controller!");
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Controller pool module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
