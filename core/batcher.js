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
// ║   📦 Module: Batcher - HWGW Batch Calculation Engine                        ║
// ║   🎯 Target: Bitburner 2.8.1 | Optimal HWGW Batching                        ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file batcher.js
 * @description HWGW batch calculation engine - calculates optimal thread counts
 *              and timing for hack/weaken/grow/weaken batches.
 * 
 * @module core/batcher
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 3.0 GB (complex calculations + analysis)
 * Dependencies: constants.js, logger.js, math.js
 * Thread Safe: Yes (stateless calculations)
 * State: Stateless (pure calculations)
 * Self-Tests: 10 tests (thread calc, timing, validation)
 * 
 * @exports calculateBatch, calculatePrepBatch, calculateBatchTiming, validateBatch
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn, error } from "/lib/logger.js";
import { formatMoney, formatRAM, clamp } from "/lib/math.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "BATCHER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Batch settings
    HACK_PERCENT_DEFAULT: 0.5,     // Steal 50% of server money
    MIN_HACK_PERCENT: 0.01,        // Minimum 1%
    MAX_HACK_PERCENT: 0.99,        // Maximum 99%
    
    // Timing
    SPACING_MS: 50,                 // Base spacing between operations (ms)
    SPACING_DYNAMIC: true,          // Use dynamic spacing based on weaken time
    SPACING_MIN_MS: 20,             // Minimum spacing (ms)
    SPACING_DIVISOR: 200,           // Divisor for dynamic spacing
    
    // Security constants (from Bitburner mechanics)
    HACK_SECURITY_INCREASE: 0.002,  // Per thread
    GROW_SECURITY_INCREASE: 0.004,  // Per thread
    WEAKEN_SECURITY_DECREASE: 0.05, // Per thread
    
    // RAM costs (worker scripts)
    RAM_HACK: 1.70,
    RAM_GROW: 1.75,
    RAM_WEAKEN: 1.75,
    
    // Safety margins
    GROW_SAFETY_MARGIN: 1.05,       // 5% extra grow threads
    MIN_THREADS: 1                  // Minimum threads per operation
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔢 THREAD CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate hack threads needed to steal target percentage
 * @param {NS} ns - Netscript object
 * @param {string} target - Target hostname
 * @param {number} hackPercent - Percentage to steal (0-1)
 * @returns {number} Threads needed
 */
function calculateHackThreads(ns, target, hackPercent) {
    try {
        // Get hack percent per thread
        const percentPerThread = ns.hackAnalyze(target);
        
        if (percentPerThread === 0) {
            warn(ns, CONFIG.MODULE, `hackAnalyze returned 0 for ${target}`);
            return 1;
        }
        
        // Calculate threads
        const threads = Math.floor(hackPercent / percentPerThread);
        
        return Math.max(CONFIG.MIN_THREADS, threads);
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to calculate hack threads: ${e.message}`);
        return 1;
    }
}

/**
 * Calculate weaken threads needed to counter security increase
 * @param {number} securityIncrease - Security increase to counter
 * @returns {number} Threads needed
 */
function calculateWeakenThreads(securityIncrease) {
    const threads = Math.ceil(securityIncrease / CONFIG.WEAKEN_SECURITY_DECREASE);
    return Math.max(CONFIG.MIN_THREADS, threads);
}

/**
 * Calculate grow threads needed to restore money after hack
 * @param {NS} ns - Netscript object
 * @param {string} target - Target hostname
 * @param {number} hackPercent - Percentage that was stolen (0-1)
 * @returns {number} Threads needed
 */
function calculateGrowThreads(ns, target, hackPercent) {
    try {
        // Calculate growth multiplier needed
        // If we stole X%, we need to grow by 1/(1-X) to restore
        const growthMultiplier = 1 / (1 - hackPercent);
        
        // Get grow threads needed
        let threads = ns.growthAnalyze(target, growthMultiplier, 1); // 1 core
        
        // Apply safety margin
        threads = Math.ceil(threads * CONFIG.GROW_SAFETY_MARGIN);
        
        return Math.max(CONFIG.MIN_THREADS, threads);
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to calculate grow threads: ${e.message}`);
        return 1;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ⏱️ TIMING CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate dynamic spacing based on weaken time
 * @param {number} weakenTime - Weaken time in ms
 * @returns {number} Spacing in ms
 */
function calculateSpacing(weakenTime) {
    if (!CONFIG.SPACING_DYNAMIC) {
        return CONFIG.SPACING_MS;
    }
    
    // Dynamic spacing: weakenTime / divisor, but at least minimum
    const dynamicSpacing = weakenTime / CONFIG.SPACING_DIVISOR;
    return Math.max(CONFIG.SPACING_MIN_MS, Math.floor(dynamicSpacing));
}

/**
 * Calculate batch timing (delays for each operation)
 * @param {NS} ns - Netscript object
 * @param {string} target - Target hostname
 * @returns {Object} Timing information
 */
export function calculateBatchTiming(ns, target) {
    try {
        // Get operation times
        const tHack = ns.getHackTime(target);
        const tGrow = ns.getGrowTime(target);
        const tWeaken = ns.getWeakenTime(target);
        
        // Calculate spacing
        const spacing = calculateSpacing(tWeaken);
        
        // Calculate delays for HWGW order
        // Goal: All operations land in sequence with 'spacing' ms between them
        // Order: Hack → Weaken1 → Grow → Weaken2
        
        const delays = {
            // Weaken1 lands first (delay = 0)
            weaken1: 0,
            
            // Hack lands 3*spacing before weaken1 completes
            hack: tWeaken - tHack - (3 * spacing),
            
            // Grow lands 1*spacing before weaken1 completes
            grow: tWeaken - tGrow - spacing,
            
            // Weaken2 lands 2*spacing after weaken1
            weaken2: 2 * spacing
        };
        
        // Validate delays (all should be >= 0)
        for (const [op, delay] of Object.entries(delays)) {
            if (delay < 0) {
                warn(ns, CONFIG.MODULE, 
                    `Negative delay for ${op} on ${target}: ${delay}ms`);
                delays[op] = 0;
            }
        }
        
        return {
            hackTime: tHack,
            growTime: tGrow,
            weakenTime: tWeaken,
            spacing: spacing,
            delays: delays,
            cycleTime: tWeaken + (2 * spacing) // Total time for batch cycle
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Failed to calculate timing: ${e.message}`);
        return null;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 BATCH CALCULATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate complete HWGW batch for a target
 * @param {NS} ns - Netscript object
 * @param {string} target - Target hostname
 * @param {number} hackPercent - Percentage to steal (0-1, default 0.5)
 * @returns {Object} Complete batch specification
 */
export function calculateBatch(ns, target, hackPercent = CONFIG.HACK_PERCENT_DEFAULT) {
    try {
        // Validate hack percent
        hackPercent = clamp(hackPercent, CONFIG.MIN_HACK_PERCENT, CONFIG.MAX_HACK_PERCENT);
        
        debug(ns, CONFIG.MODULE, `Calculating batch for ${target} (${(hackPercent * 100).toFixed(1)}% hack)`);
        
        // Calculate timing
        const timing = calculateBatchTiming(ns, target);
        
        if (!timing) {
            error(ns, CONFIG.MODULE, `Failed to calculate timing for ${target}`);
            return null;
        }
        
        // Calculate threads
        const hackThreads = calculateHackThreads(ns, target, hackPercent);
        const weaken1Threads = calculateWeakenThreads(hackThreads * CONFIG.HACK_SECURITY_INCREASE);
        const growThreads = calculateGrowThreads(ns, target, hackPercent);
        const weaken2Threads = calculateWeakenThreads(growThreads * CONFIG.GROW_SECURITY_INCREASE);
        
        // Calculate RAM requirements
        const ramHack = hackThreads * CONFIG.RAM_HACK;
        const ramWeaken1 = weaken1Threads * CONFIG.RAM_WEAKEN;
        const ramGrow = growThreads * CONFIG.RAM_GROW;
        const ramWeaken2 = weaken2Threads * CONFIG.RAM_WEAKEN;
        const ramTotal = ramHack + ramWeaken1 + ramGrow + ramWeaken2;
        
        // Calculate expected profit
        const server = ns.getServer(target);
        const moneyStolen = server.moneyMax * hackPercent;
        const hackChance = ns.hackAnalyzeChance(target);
        const expectedProfit = moneyStolen * hackChance;
        const profitPerSecond = expectedProfit / (timing.cycleTime / 1000);
        
        // Build batch object
        const batch = {
            // Target info
            target: target,
            hackPercent: hackPercent,
            
            // Timing
            timing: timing,
            
            // Operations
            operations: {
                hack: {
                    threads: hackThreads,
                    ram: ramHack,
                    delay: timing.delays.hack,
                    script: "/workers/hack.js"
                },
                weaken1: {
                    threads: weaken1Threads,
                    ram: ramWeaken1,
                    delay: timing.delays.weaken1,
                    script: "/workers/weaken.js"
                },
                grow: {
                    threads: growThreads,
                    ram: ramGrow,
                    delay: timing.delays.grow,
                    script: "/workers/grow.js"
                },
                weaken2: {
                    threads: weaken2Threads,
                    ram: ramWeaken2,
                    delay: timing.delays.weaken2,
                    script: "/workers/weaken.js"
                }
            },
            
            // Totals
            totalThreads: hackThreads + weaken1Threads + growThreads + weaken2Threads,
            totalRam: ramTotal,
            
            // Expected results
            moneyStolen: moneyStolen,
            hackChance: hackChance,
            expectedProfit: expectedProfit,
            profitPerSecond: profitPerSecond,
            
            // Metadata
            timestamp: Date.now(),
            batchId: null // Will be assigned by controller
        };
        
        info(ns, CONFIG.MODULE, 
            `Batch calculated: ${batch.totalThreads} threads, ` +
            `${formatRAM(batch.totalRam)}, ` +
            `${formatMoney(batch.profitPerSecond)}/sec expected`);
        
        return batch;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Batch calculation failed: ${e.message}`);
        return null;
    }
}

/**
 * Calculate prep batch to prepare a server (max money, min security)
 * @param {NS} ns - Netscript object
 * @param {string} target - Target hostname
 * @returns {Object} Prep batch specification
 */
export function calculatePrepBatch(ns, target) {
    try {
        const server = ns.getServer(target);
        
        debug(ns, CONFIG.MODULE, `Calculating prep batch for ${target}`);
        
        // Calculate security weaken threads
        const securityDelta = server.hackDifficulty - server.minDifficulty;
        const weakenThreads = Math.ceil(securityDelta / CONFIG.WEAKEN_SECURITY_DECREASE);
        
        // Calculate money grow threads
        const moneyPercent = server.moneyAvailable / server.moneyMax;
        let growThreads = 0;
        
        if (moneyPercent < 1.0) {
            const growthMultiplier = server.moneyMax / Math.max(1, server.moneyAvailable);
            growThreads = Math.ceil(ns.growthAnalyze(target, growthMultiplier, 1));
        }
        
        // Calculate additional weaken threads for grow security
        const growWeakenThreads = Math.ceil((growThreads * CONFIG.GROW_SECURITY_INCREASE) / CONFIG.WEAKEN_SECURITY_DECREASE);
        
        // Total threads
        const totalWeakenThreads = weakenThreads + growWeakenThreads;
        
        // Calculate RAM
        const ramWeaken = totalWeakenThreads * CONFIG.RAM_WEAKEN;
        const ramGrow = growThreads * CONFIG.RAM_GROW;
        const ramTotal = ramWeaken + ramGrow;
        
        // Get timing
        const timing = calculateBatchTiming(ns, target);
        
        const prepBatch = {
            target: target,
            type: "PREP",
            
            // Current state
            currentSecurity: server.hackDifficulty,
            targetSecurity: server.minDifficulty,
            securityDelta: securityDelta,
            
            currentMoney: server.moneyAvailable,
            targetMoney: server.moneyMax,
            moneyPercent: moneyPercent,
            
            // Operations
            operations: {
                weaken: {
                    threads: totalWeakenThreads,
                    ram: ramWeaken,
                    script: "/workers/weaken.js"
                },
                grow: {
                    threads: growThreads,
                    ram: ramGrow,
                    script: "/workers/grow.js"
                }
            },
            
            // Totals
            totalThreads: totalWeakenThreads + growThreads,
            totalRam: ramTotal,
            
            // Timing
            timing: timing,
            
            // Metadata
            timestamp: Date.now(),
            isPrepared: securityDelta === 0 && moneyPercent === 1.0
        };
        
        info(ns, CONFIG.MODULE, 
            `Prep batch: ${prepBatch.totalThreads} threads, ` +
            `${formatRAM(prepBatch.totalRam)} ` +
            `(Security: ${securityDelta.toFixed(2)} → 0, Money: ${(moneyPercent * 100).toFixed(1)}% → 100%)`);
        
        return prepBatch;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Prep batch calculation failed: ${e.message}`);
        return null;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ BATCH VALIDATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Validate a batch for correctness
 * @param {NS} ns - Netscript object
 * @param {Object} batch - Batch object
 * @returns {Object} Validation result
 */
export function validateBatch(ns, batch) {
    const errors = [];
    const warnings = [];
    
    try {
        // Validate target
        if (!batch.target) {
            errors.push("Missing target");
        } else if (!ns.serverExists(batch.target)) {
            errors.push(`Target ${batch.target} does not exist`);
        }
        
        // Validate operations
        if (!batch.operations) {
            errors.push("Missing operations");
        } else {
            const ops = batch.operations;
            
            // Check all operations exist
            if (!ops.hack || !ops.weaken1 || !ops.grow || !ops.weaken2) {
                errors.push("Missing operation(s)");
            }
            
            // Check threads > 0
            for (const [name, op] of Object.entries(ops)) {
                if (op.threads <= 0) {
                    errors.push(`${name} has ${op.threads} threads`);
                }
            }
            
            // Check delays >= 0
            for (const [name, op] of Object.entries(ops)) {
                if (op.delay < 0) {
                    errors.push(`${name} has negative delay: ${op.delay}ms`);
                }
            }
        }
        
        // Validate totals
        if (batch.totalThreads <= 0) {
            errors.push("Total threads <= 0");
        }
        
        if (batch.totalRam <= 0) {
            errors.push("Total RAM <= 0");
        }
        
        // Warnings
        if (batch.totalThreads > 10000) {
            warnings.push(`Very high thread count: ${batch.totalThreads}`);
        }
        
        if (batch.totalRam > 1000) {
            warnings.push(`Very high RAM usage: ${formatRAM(batch.totalRam)}`);
        }
        
        if (batch.hackChance && batch.hackChance < 0.5) {
            warnings.push(`Low hack chance: ${(batch.hackChance * 100).toFixed(1)}%`);
        }
        
    } catch (e) {
        errors.push(`Validation error: ${e.message}`);
    }
    
    return {
        valid: errors.length === 0,
        errors: errors,
        warnings: warnings
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 BATCH UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get batch summary for display
 * @param {Object} batch - Batch object
 * @returns {string} Formatted summary
 */
export function getBatchSummary(batch) {
    if (!batch) return "No batch";
    
    return `${batch.target}: ${batch.totalThreads}t, ${formatRAM(batch.totalRam)}, ` +
           `${formatMoney(batch.profitPerSecond || 0)}/s, ` +
           `${(batch.timing.cycleTime / 1000).toFixed(1)}s cycle`;
}

/**
 * Compare two batches and return the better one
 * @param {Object} batch1 - First batch
 * @param {Object} batch2 - Second batch
 * @returns {Object} Better batch
 */
export function compareBatches(batch1, batch2) {
    if (!batch1) return batch2;
    if (!batch2) return batch1;
    
    // Compare by profit per second
    return batch1.profitPerSecond > batch2.profitPerSecond ? batch1 : batch2;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the batcher module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            hackPercentDefault: CONFIG.HACK_PERCENT_DEFAULT,
            spacingMs: CONFIG.SPACING_MS,
            spacingDynamic: CONFIG.SPACING_DYNAMIC,
            growSafetyMargin: CONFIG.GROW_SAFETY_MARGIN
        },
        
        // Constants
        constants: {
            hackSecurityIncrease: CONFIG.HACK_SECURITY_INCREASE,
            growSecurityIncrease: CONFIG.GROW_SECURITY_INCREASE,
            weakenSecurityDecrease: CONFIG.WEAKEN_SECURITY_DECREASE
        },
        
        // RAM costs
        ramCosts: {
            hack: CONFIG.RAM_HACK,
            grow: CONFIG.RAM_GROW,
            weaken: CONFIG.RAM_WEAKEN
        },
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate batcher functionality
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
    
    // Test 1: Calculate batch timing
    try {
        const timing = calculateBatchTiming(ns, "n00dles");
        
        if (!timing) throw new Error("Timing calculation returned null");
        if (!timing.delays) throw new Error("Missing delays");
        if (typeof timing.hackTime !== "number") throw new Error("Invalid hackTime");
        if (typeof timing.cycleTime !== "number") throw new Error("Invalid cycleTime");
        
        results.tests.push({ name: "Calculate batch timing", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate batch timing", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Calculate hack threads
    try {
        const threads = calculateHackThreads(ns, "n00dles", 0.5);
        
        if (typeof threads !== "number") throw new Error("Threads should be a number");
        if (threads <= 0) throw new Error("Threads should be > 0");
        
        results.tests.push({ name: "Calculate hack threads", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate hack threads", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Calculate weaken threads
    try {
        const threads = calculateWeakenThreads(0.1);
        
        if (typeof threads !== "number") throw new Error("Threads should be a number");
        if (threads <= 0) throw new Error("Threads should be > 0");
        if (threads !== Math.ceil(0.1 / 0.05)) throw new Error("Incorrect calculation");
        
        results.tests.push({ name: "Calculate weaken threads", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate weaken threads", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Calculate grow threads
    try {
        const threads = calculateGrowThreads(ns, "n00dles", 0.5);
        
        if (typeof threads !== "number") throw new Error("Threads should be a number");
        if (threads <= 0) throw new Error("Threads should be > 0");
        
        results.tests.push({ name: "Calculate grow threads", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate grow threads", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Calculate complete batch
    try {
        const batch = calculateBatch(ns, "n00dles", 0.5);
        
        if (!batch) throw new Error("Batch calculation returned null");
        if (!batch.operations) throw new Error("Missing operations");
        if (!batch.operations.hack) throw new Error("Missing hack operation");
        if (!batch.operations.grow) throw new Error("Missing grow operation");
        if (!batch.operations.weaken1) throw new Error("Missing weaken1 operation");
        if (!batch.operations.weaken2) throw new Error("Missing weaken2 operation");
        if (batch.totalThreads <= 0) throw new Error("Total threads <= 0");
        if (batch.totalRam <= 0) throw new Error("Total RAM <= 0");
        
        results.tests.push({ name: "Calculate complete batch", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate complete batch", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Calculate prep batch
    try {
        const prepBatch = calculatePrepBatch(ns, "n00dles");
        
        if (!prepBatch) throw new Error("Prep batch returned null");
        if (!prepBatch.operations) throw new Error("Missing operations");
        if (typeof prepBatch.securityDelta !== "number") throw new Error("Invalid securityDelta");
        if (typeof prepBatch.moneyPercent !== "number") throw new Error("Invalid moneyPercent");
        
        results.tests.push({ name: "Calculate prep batch", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Calculate prep batch", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Validate batch
    try {
        const batch = calculateBatch(ns, "n00dles", 0.5);
        const validation = validateBatch(ns, batch);
        
        if (!validation) throw new Error("Validation returned null");
        if (typeof validation.valid !== "boolean") throw new Error("Invalid validation.valid");
        if (!Array.isArray(validation.errors)) throw new Error("Errors should be array");
        if (!Array.isArray(validation.warnings)) throw new Error("Warnings should be array");
        
        results.tests.push({ name: "Validate batch", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Validate batch", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Dynamic spacing
    try {
        const spacing1 = calculateSpacing(10000); // 10s weaken
        const spacing2 = calculateSpacing(100000); // 100s weaken
        
        if (typeof spacing1 !== "number") throw new Error("Spacing should be number");
        if (spacing1 < CONFIG.SPACING_MIN_MS) throw new Error("Spacing below minimum");
        
        // Longer weaken should have larger spacing
        if (CONFIG.SPACING_DYNAMIC && spacing2 <= spacing1) {
            throw new Error("Dynamic spacing not working");
        }
        
        results.tests.push({ name: "Dynamic spacing", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Dynamic spacing", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Batch summary
    try {
        const batch = calculateBatch(ns, "n00dles", 0.5);
        const summary = getBatchSummary(batch);
        
        if (typeof summary !== "string") throw new Error("Summary should be string");
        if (!summary.includes("n00dles")) throw new Error("Summary missing target");
        
        results.tests.push({ name: "Batch summary", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Batch summary", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 10: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (!diag.config) throw new Error("Missing config");
        if (!diag.constants) throw new Error("Missing constants");
        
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
 * Main function - runs self-tests and displays batch calculations
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - HWGW Batcher");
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
    
    // Calculate example batch
    const target = "n00dles";
    ns.print("");
    ns.print(`💰 Example HWGW Batch: ${target}`);
    const batch = calculateBatch(ns, target, 0.5);
    
    if (batch) {
        ns.print(`   Hack:     ${batch.operations.hack.threads} threads (delay: ${batch.operations.hack.delay}ms)`);
        ns.print(`   Weaken1:  ${batch.operations.weaken1.threads} threads (delay: ${batch.operations.weaken1.delay}ms)`);
        ns.print(`   Grow:     ${batch.operations.grow.threads} threads (delay: ${batch.operations.grow.delay}ms)`);
        ns.print(`   Weaken2:  ${batch.operations.weaken2.threads} threads (delay: ${batch.operations.weaken2.delay}ms)`);
        ns.print(`   Total:    ${batch.totalThreads} threads, ${formatRAM(batch.totalRam)}`);
        ns.print(`   Expected: ${formatMoney(batch.expectedProfit)} (${(batch.hackChance * 100).toFixed(1)}% chance)`);
        ns.print(`   EV/s:     ${formatMoney(batch.profitPerSecond)}/sec`);
        ns.print(`   Cycle:    ${(batch.timing.cycleTime / 1000).toFixed(1)}s`);
        
        // Validate
        const validation = validateBatch(ns, batch);
        if (validation.valid) {
            ns.print(`   ✅ Batch valid`);
        } else {
            ns.print(`   ❌ Batch invalid: ${validation.errors.join(", ")}`);
        }
    }
    
    // Calculate prep batch
    ns.print("");
    ns.print(`🔧 Prep Batch: ${target}`);
    const prepBatch = calculatePrepBatch(ns, target);
    
    if (prepBatch) {
        ns.print(`   Security: ${prepBatch.currentSecurity.toFixed(2)} → ${prepBatch.targetSecurity.toFixed(2)} (Δ${prepBatch.securityDelta.toFixed(2)})`);
        ns.print(`   Money:    ${(prepBatch.moneyPercent * 100).toFixed(1)}% → 100%`);
        ns.print(`   Weaken:   ${prepBatch.operations.weaken.threads} threads`);
        ns.print(`   Grow:     ${prepBatch.operations.grow.threads} threads`);
        ns.print(`   Total:    ${prepBatch.totalThreads} threads, ${formatRAM(prepBatch.totalRam)}`);
        ns.print(`   Status:   ${prepBatch.isPrepared ? '✅ PREPARED' : '⚠️ NEEDS PREP'}`);
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Batcher module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
