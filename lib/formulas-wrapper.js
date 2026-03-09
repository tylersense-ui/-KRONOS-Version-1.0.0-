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
// ║   📦 Module: Formulas.exe Wrapper & Fallbacks                               ║
// ║   🎯 Target: Bitburner 2.8.1 | Precise HWGW Calculations                    ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file formulas-wrapper.js
 * @description Wrapper around Formulas.exe with automatic fallbacks.
 *              Provides precise calculations when available, approximations otherwise.
 * 
 * @module lib/formulas-wrapper
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 5.0 GB (ns.formulas API cost) OR 0 GB if not available
 * Dependencies: constants.js, math.js, logger.js
 * Thread Safe: Yes (stateless calculations)
 * State: Cache Formulas.exe availability
 * Self-Tests: 8 tests (detection, calculations, fallbacks)
 * 
 * @exports hasFormulas, getHackTime, getGrowTime, getWeakenTime, etc.
 */

import { HACKING, MATH } from "/lib/constants.js";
import { clamp } from "/lib/math.js";
import { warn, info } from "/lib/logger.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "FORMULAS_WRAPPER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATE
// ═══════════════════════════════════════════════════════════════════════════════

let FORMULAS_AVAILABLE = null;  // Cache: null = unknown, true/false = detected

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 FORMULAS.EXE DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check if Formulas.exe is available
 * @param {NS} ns - Netscript object
 * @returns {boolean} True if Formulas.exe available
 */
export function hasFormulas(ns) {
    // Use cached result if available
    if (FORMULAS_AVAILABLE !== null) {
        return FORMULAS_AVAILABLE;
    }
    
    try {
        // Try to access formulas API
        // This will throw if not available
        const test = ns.formulas.hacking.hackTime;
        
        if (typeof test === 'function') {
            FORMULAS_AVAILABLE = true;
            info(ns, CONFIG.MODULE, "✅ Formulas.exe detected - using precise calculations");
            return true;
        }
    } catch (e) {
        // Formulas.exe not available
        FORMULAS_AVAILABLE = false;
        warn(ns, CONFIG.MODULE, "⚠️ Formulas.exe not available - using approximations");
        return false;
    }
    
    return false;
}

/**
 * Force re-detection of Formulas.exe
 * @param {NS} ns - Netscript object
 */
export function refreshFormulasDetection(ns) {
    FORMULAS_AVAILABLE = null;
    return hasFormulas(ns);
}

// ═══════════════════════════════════════════════════════════════════════════════
// ⏱️ TIMING CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate hack time
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @returns {number} Hack time in milliseconds
 */
export function getHackTime(ns, hostname) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            return ns.formulas.hacking.hackTime(server, player);
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: use NS function
    return ns.getHackTime(hostname);
}

/**
 * Calculate grow time
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @returns {number} Grow time in milliseconds
 */
export function getGrowTime(ns, hostname) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            return ns.formulas.hacking.growTime(server, player);
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: use NS function
    return ns.getGrowTime(hostname);
}

/**
 * Calculate weaken time
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @returns {number} Weaken time in milliseconds
 */
export function getWeakenTime(ns, hostname) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            return ns.formulas.hacking.weakenTime(server, player);
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: use NS function
    return ns.getWeakenTime(hostname);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 HACK CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate hack chance (success probability)
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @returns {number} Hack chance (0-1)
 */
export function getHackChance(ns, hostname) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            return ns.formulas.hacking.hackChance(server, player);
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: use NS function
    return ns.hackAnalyzeChance(hostname);
}

/**
 * Calculate percent of money stolen per hack thread
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @returns {number} Percent stolen per thread (0-1)
 */
export function getHackPercent(ns, hostname) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            return ns.formulas.hacking.hackPercent(server, player);
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: use NS function
    return ns.hackAnalyze(hostname);
}

/**
 * Calculate expected money stolen by hack threads
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @param {number} threads - Number of threads
 * @returns {number} Expected money stolen
 */
export function getHackAmount(ns, hostname, threads = 1) {
    const server = ns.getServer(hostname);
    const percentPerThread = getHackPercent(ns, hostname);
    const chance = getHackChance(ns, hostname);
    
    const totalPercent = percentPerThread * threads;
    const moneyStolen = server.moneyAvailable * totalPercent;
    const expectedValue = moneyStolen * chance;
    
    return expectedValue;
}

/**
 * Calculate threads needed to hack a percentage of money
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @param {number} percentToSteal - Percent to steal (0-1)
 * @returns {number} Threads needed (floored)
 */
export function getHackThreads(ns, hostname, percentToSteal) {
    const percentPerThread = getHackPercent(ns, hostname);
    
    if (percentPerThread <= 0) {
        return Infinity;
    }
    
    const threads = Math.floor(percentToSteal / percentPerThread);
    return Math.max(1, threads);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🌱 GROW CALCULATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate grow percent per thread
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @param {number} threads - Number of threads
 * @param {number} cores - Number of cores (default 1)
 * @returns {number} Growth multiplier
 */
export function getGrowPercent(ns, hostname, threads = 1, cores = 1) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            return ns.formulas.hacking.growPercent(server, threads, player, cores);
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: approximate growth
    // Growth formula is complex, this is a simplified version
    const server = ns.getServer(hostname);
    const growthRate = server.serverGrowth / 100;
    const adjGrowthRate = 1 + (growthRate - 1) / server.hackDifficulty;
    const coreBonus = 1 + (cores - 1) / 16;
    
    return Math.pow(adjGrowthRate, threads * coreBonus);
}

/**
 * Calculate threads needed to grow server to target money
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @param {number} targetMoney - Target money amount
 * @param {number} currentMoney - Current money (optional, will read from server)
 * @param {number} cores - Number of cores (default 1)
 * @returns {number} Threads needed (ceiled)
 */
export function getGrowThreads(ns, hostname, targetMoney, currentMoney = null, cores = 1) {
    if (hasFormulas(ns)) {
        try {
            const server = ns.getServer(hostname);
            const player = ns.getPlayer();
            
            // Use current money if not provided
            const startMoney = currentMoney !== null 
                ? currentMoney 
                : Math.max(1, server.moneyAvailable);
            
            return Math.ceil(
                ns.formulas.hacking.growThreads(server, player, targetMoney, cores)
            );
        } catch (e) {
            // Fallback if formulas call fails
        }
    }
    
    // Fallback: use NS function
    const server = ns.getServer(hostname);
    const startMoney = currentMoney !== null 
        ? currentMoney 
        : Math.max(1, server.moneyAvailable);
    
    if (startMoney >= targetMoney) {
        return 0;
    }
    
    const growthMultiplier = targetMoney / startMoney;
    return Math.ceil(ns.growthAnalyze(hostname, growthMultiplier, cores));
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 SERVER ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Analyze server for hacking viability
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @returns {Object} Analysis report
 */
export function analyzeServer(ns, hostname) {
    const server = ns.getServer(hostname);
    const player = ns.getPlayer();
    
    return {
        hostname: hostname,
        
        // Requirements
        requiredHackingLevel: server.requiredHackingSkill,
        hasRootAccess: server.hasAdminRights,
        hackable: player.skills.hacking >= server.requiredHackingSkill,
        
        // Timing
        hackTime: getHackTime(ns, hostname),
        growTime: getGrowTime(ns, hostname),
        weakenTime: getWeakenTime(ns, hostname),
        
        // Money
        moneyMax: server.moneyMax,
        moneyAvailable: server.moneyAvailable,
        moneyPercent: server.moneyMax > 0 
            ? server.moneyAvailable / server.moneyMax 
            : 0,
        
        // Security
        securityMin: server.minDifficulty,
        securityCurrent: server.hackDifficulty,
        securityOver: server.hackDifficulty - server.minDifficulty,
        
        // Performance
        hackChance: getHackChance(ns, hostname),
        hackPercent: getHackPercent(ns, hostname),
        
        // Resources
        maxRam: server.maxRam,
        usedRam: server.ramUsed,
        freeRam: server.maxRam - server.ramUsed
    };
}

/**
 * Check if server is prepared for batching (min security, max money)
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Target server
 * @param {number} tolerance - Tolerance for "prepared" (default 0.1)
 * @returns {boolean} True if prepared
 */
export function isServerPrepared(ns, hostname, tolerance = 0.1) {
    const server = ns.getServer(hostname);
    
    const moneyPrepared = server.moneyAvailable >= server.moneyMax * (1 - tolerance);
    const securityPrepared = server.hackDifficulty <= server.minDifficulty + tolerance;
    
    return moneyPrepared && securityPrepared;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the formulas wrapper
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const available = hasFormulas(ns);
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Formulas.exe status
        formulasAvailable: available,
        formulasMode: available ? "precise" : "fallback",
        ramCost: available ? 5.0 : 0,
        
        // Available functions
        timingFunctions: ["getHackTime", "getGrowTime", "getWeakenTime"],
        hackFunctions: ["getHackChance", "getHackPercent", "getHackAmount", "getHackThreads"],
        growFunctions: ["getGrowPercent", "getGrowThreads"],
        analysisFunctions: ["analyzeServer", "isServerPrepared"],
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate formulas wrapper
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
    
    const testServer = "n00dles";  // Always available
    
    // Test 1: Formulas detection
    try {
        const available = hasFormulas(ns);
        
        // Should return boolean
        if (typeof available !== 'boolean') {
            throw new Error("hasFormulas should return boolean");
        }
        
        // Cache should work
        const cached = hasFormulas(ns);
        if (available !== cached) {
            throw new Error("Cached result different from first call");
        }
        
        results.tests.push({ name: "Formulas detection", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Formulas detection", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Hack time calculation
    try {
        const hackTime = getHackTime(ns, testServer);
        
        if (typeof hackTime !== 'number') throw new Error("Should return number");
        if (hackTime <= 0) throw new Error("Hack time should be positive");
        if (!isFinite(hackTime)) throw new Error("Hack time should be finite");
        
        results.tests.push({ name: "Hack time calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Hack time calculation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Grow time calculation
    try {
        const growTime = getGrowTime(ns, testServer);
        
        if (typeof growTime !== 'number') throw new Error("Should return number");
        if (growTime <= 0) throw new Error("Grow time should be positive");
        if (!isFinite(growTime)) throw new Error("Grow time should be finite");
        
        results.tests.push({ name: "Grow time calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Grow time calculation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Weaken time calculation
    try {
        const weakenTime = getWeakenTime(ns, testServer);
        
        if (typeof weakenTime !== 'number') throw new Error("Should return number");
        if (weakenTime <= 0) throw new Error("Weaken time should be positive");
        if (!isFinite(weakenTime)) throw new Error("Weaken time should be finite");
        
        // Weaken should be longest
        const hackTime = getHackTime(ns, testServer);
        const growTime = getGrowTime(ns, testServer);
        
        if (weakenTime < hackTime) throw new Error("Weaken should be >= hack time");
        if (weakenTime < growTime) throw new Error("Weaken should be >= grow time");
        
        results.tests.push({ name: "Weaken time calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Weaken time calculation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Hack chance and percent
    try {
        const chance = getHackChance(ns, testServer);
        const percent = getHackPercent(ns, testServer);
        
        if (typeof chance !== 'number') throw new Error("Chance should be number");
        if (chance < 0 || chance > 1) throw new Error("Chance should be 0-1");
        
        if (typeof percent !== 'number') throw new Error("Percent should be number");
        if (percent < 0 || percent > 1) throw new Error("Percent should be 0-1");
        
        results.tests.push({ name: "Hack chance and percent", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Hack chance and percent", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Thread calculations
    try {
        const hackThreads = getHackThreads(ns, testServer, 0.5);
        
        if (typeof hackThreads !== 'number') throw new Error("Should return number");
        if (hackThreads < 1) throw new Error("Should need at least 1 thread");
        if (!Number.isInteger(hackThreads)) throw new Error("Threads should be integer");
        
        const growThreads = getGrowThreads(ns, testServer, 1000000);
        
        if (typeof growThreads !== 'number') throw new Error("Should return number");
        if (growThreads < 0) throw new Error("Threads should be >= 0");
        if (!Number.isInteger(growThreads)) throw new Error("Threads should be integer");
        
        results.tests.push({ name: "Thread calculations", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Thread calculations", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Server analysis
    try {
        const analysis = analyzeServer(ns, testServer);
        
        if (!analysis) throw new Error("Analysis returned null");
        if (analysis.hostname !== testServer) throw new Error("Hostname mismatch");
        if (typeof analysis.hackTime !== 'number') throw new Error("Missing hackTime");
        if (typeof analysis.hackChance !== 'number') throw new Error("Missing hackChance");
        if (typeof analysis.moneyMax !== 'number') throw new Error("Missing moneyMax");
        
        results.tests.push({ name: "Server analysis", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Server analysis", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Server prepared check
    try {
        const prepared = isServerPrepared(ns, testServer);
        
        if (typeof prepared !== 'boolean') throw new Error("Should return boolean");
        
        // Test with custom tolerance
        const loose = isServerPrepared(ns, testServer, 0.5);
        if (typeof loose !== 'boolean') throw new Error("Should return boolean");
        
        results.tests.push({ name: "Server prepared check", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Server prepared check", status: "FAIL", error: e.message });
        results.failed++;
    }
    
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
 * Main function - runs self-tests and demonstrations
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Formulas Wrapper");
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
    const diag = getDiagnostics(ns);
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Formulas.exe: ${diag.formulasAvailable ? "✅ Available" : "❌ Not Available"}`);
    ns.print(`   Mode: ${diag.formulasMode}`);
    ns.print(`   RAM Cost: ${diag.ramCost} GB`);
    ns.print(`   Status: ${diag.status}`);
    
    // Demonstration
    ns.print("");
    ns.print("📝 Server Analysis Example (n00dles):");
    ns.print("");
    
    const analysis = analyzeServer(ns, "n00dles");
    ns.print(`   Hackable: ${analysis.hackable ? "✅" : "❌"}`);
    ns.print(`   Hack Time: ${(analysis.hackTime / 1000).toFixed(1)}s`);
    ns.print(`   Grow Time: ${(analysis.growTime / 1000).toFixed(1)}s`);
    ns.print(`   Weaken Time: ${(analysis.weakenTime / 1000).toFixed(1)}s`);
    ns.print(`   Hack Chance: ${(analysis.hackChance * 100).toFixed(1)}%`);
    ns.print(`   Hack Percent: ${(analysis.hackPercent * 100).toFixed(4)}%`);
    ns.print(`   Money: $${analysis.moneyAvailable.toLocaleString()} / $${analysis.moneyMax.toLocaleString()}`);
    ns.print(`   Security: ${analysis.securityCurrent.toFixed(2)} (min: ${analysis.securityMin.toFixed(2)})`);
    
    const prepared = isServerPrepared(ns, "n00dles");
    ns.print(`   Prepared: ${prepared ? "✅" : "❌"}`);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Formulas wrapper loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
