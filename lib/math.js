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
// ║   📦 Module: Mathematical Utilities & Game Formulas                         ║
// ║   🎯 Target: Bitburner 2.8.1 | HWGW Math Engine                             ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file math.js
 * @description Mathematical utilities and game-specific formulas for KRONOS.
 *              Includes HWGW calculations, statistical functions, and number formatting.
 * 
 * @module lib/math
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (pure JavaScript math, no NS functions)
 * Dependencies: constants.js
 * Thread Safe: Yes (pure functions, no state)
 * State: Stateless
 * Self-Tests: 10 tests (HWGW formulas, statistics, utilities, game formulas)
 * 
 * @exports HWGW functions, statistical functions, utility functions, formatters
 */

import { MATH, HACKING } from "/lib/constants.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "MATH",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 HWGW CALCULATIONS (Bitburner 2.8.1 Formulas)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate weaken threads needed to offset hack security increase
 * @param {number} hackThreads - Number of hack threads
 * @returns {number} Weaken threads needed (rounded up)
 * 
 * Formula: hackThreads * 0.002 / 0.050
 */
export function calculateWeakenThreadsForHack(hackThreads) {
    const securityIncrease = hackThreads * HACKING.HACK_SECURITY_INCREASE;
    const threadsNeeded = securityIncrease / HACKING.WEAKEN_SECURITY_DECREASE;
    return Math.ceil(threadsNeeded);
}

/**
 * Calculate weaken threads needed to offset grow security increase
 * @param {number} growThreads - Number of grow threads
 * @returns {number} Weaken threads needed (rounded up)
 * 
 * Formula: growThreads * 0.004 / 0.050
 */
export function calculateWeakenThreadsForGrow(growThreads) {
    const securityIncrease = growThreads * HACKING.GROW_SECURITY_INCREASE;
    const threadsNeeded = securityIncrease / HACKING.WEAKEN_SECURITY_DECREASE;
    return Math.ceil(threadsNeeded);
}

/**
 * Calculate total security increase from operations
 * @param {number} hackThreads - Hack threads
 * @param {number} growThreads - Grow threads
 * @returns {number} Total security increase
 */
export function calculateSecurityIncrease(hackThreads, growThreads) {
    return (hackThreads * HACKING.HACK_SECURITY_INCREASE) +
           (growThreads * HACKING.GROW_SECURITY_INCREASE);
}

/**
 * Calculate security decrease from weaken threads
 * @param {number} weakenThreads - Weaken threads
 * @returns {number} Total security decrease
 */
export function calculateSecurityDecrease(weakenThreads) {
    return weakenThreads * HACKING.WEAKEN_SECURITY_DECREASE;
}

/**
 * Validate HWGW batch security balance
 * @param {number} hackThreads - Hack threads
 * @param {number} growThreads - Grow threads
 * @param {number} weaken1Threads - First weaken threads
 * @param {number} weaken2Threads - Second weaken threads
 * @returns {boolean} True if balanced (net security change ≈ 0)
 */
export function validateBatchSecurityBalance(hackThreads, growThreads, weaken1Threads, weaken2Threads) {
    const increase = calculateSecurityIncrease(hackThreads, growThreads);
    const decrease = calculateSecurityDecrease(weaken1Threads + weaken2Threads);
    const delta = Math.abs(increase - decrease);
    return delta < MATH.EPSILON;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 💰 ECONOMIC FORMULAS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate augmentation price after N purchases
 * @param {number} basePrice - Base price of augmentation
 * @param {number} count - Number already purchased
 * @returns {number} Price for next purchase
 * 
 * Formula: basePrice * (1.9 ^ count)
 */
export function calculateAugmentationPrice(basePrice, count) {
    return basePrice * Math.pow(MATH.AUGMENTATION_PRICE_MULT, count);
}

/**
 * Calculate faction favor from reputation
 * @param {number} reputation - Current reputation
 * @returns {number} Favor (integer)
 * 
 * Formula: 1 + floor(ln((rep + 25000) / 25500) / ln(1.02))
 */
export function calculateFactionFavor(reputation) {
    if (reputation <= 0) return 0;
    
    const numerator = Math.log((reputation + MATH.FACTION_REP_FOR_FAVOR_BASE) / MATH.FACTION_REP_FOR_FAVOR_MULT);
    const denominator = Math.log(MATH.FAVOR_GROWTH_RATE);
    
    return 1 + Math.floor(numerator / denominator);
}

/**
 * Calculate reputation needed for target favor
 * @param {number} targetFavor - Desired favor
 * @returns {number} Reputation needed
 * 
 * Inverse of calculateFactionFavor
 */
export function calculateReputationForFavor(targetFavor) {
    if (targetFavor <= 0) return 0;
    
    const exponent = (targetFavor - 1) * Math.log(MATH.FAVOR_GROWTH_RATE);
    const reputation = MATH.FACTION_REP_FOR_FAVOR_MULT * Math.exp(exponent) - MATH.FACTION_REP_FOR_FAVOR_BASE;
    
    return Math.max(0, reputation);
}

/**
 * Calculate expected value per second (EV/s) for a target
 * @param {number} maxMoney - Server max money
 * @param {number} hackPercent - Percent stolen per hack (0-1)
 * @param {number} hackChance - Hack success chance (0-1)
 * @param {number} batchTime - Total batch time (ms)
 * @returns {number} Expected value per second
 */
export function calculateEVPerSecond(maxMoney, hackPercent, hackChance, batchTime) {
    if (batchTime <= 0) return 0;
    
    const moneyPerBatch = maxMoney * hackPercent * hackChance;
    const batchesPerSecond = MATH.MS_PER_SECOND / batchTime;
    
    return moneyPerBatch * batchesPerSecond;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICAL FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Calculate mean (average) of array
 * @param {number[]} values - Array of numbers
 * @returns {number} Mean value
 */
export function mean(values) {
    if (!values || values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Calculate median of array
 * @param {number[]} values - Array of numbers
 * @returns {number} Median value
 */
export function median(values) {
    if (!values || values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    
    if (sorted.length % 2 === 0) {
        return (sorted[mid - 1] + sorted[mid]) / 2;
    } else {
        return sorted[mid];
    }
}

/**
 * Calculate standard deviation
 * @param {number[]} values - Array of numbers
 * @returns {number} Standard deviation
 */
export function standardDeviation(values) {
    if (!values || values.length === 0) return 0;
    
    const avg = mean(values);
    const squareDiffs = values.map(val => Math.pow(val - avg, 2));
    const avgSquareDiff = mean(squareDiffs);
    
    return Math.sqrt(avgSquareDiff);
}

/**
 * Find minimum value in array
 * @param {number[]} values - Array of numbers
 * @returns {number} Minimum value
 */
export function min(values) {
    if (!values || values.length === 0) return 0;
    return Math.min(...values);
}

/**
 * Find maximum value in array
 * @param {number[]} values - Array of numbers
 * @returns {number} Maximum value
 */
export function max(values) {
    if (!values || values.length === 0) return 0;
    return Math.max(...values);
}

/**
 * Calculate sum of array
 * @param {number[]} values - Array of numbers
 * @returns {number} Sum
 */
export function sum(values) {
    if (!values || values.length === 0) return 0;
    return values.reduce((total, val) => total + val, 0);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Clamp value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * Linear interpolation between two values
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} Interpolated value
 */
export function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
}

/**
 * Map value from one range to another
 * @param {number} value - Input value
 * @param {number} inMin - Input range minimum
 * @param {number} inMax - Input range maximum
 * @param {number} outMin - Output range minimum
 * @param {number} outMax - Output range maximum
 * @returns {number} Mapped value
 */
export function map(value, inMin, inMax, outMin, outMax) {
    const t = (value - inMin) / (inMax - inMin);
    return lerp(outMin, outMax, t);
}

/**
 * Round to specified decimal places
 * @param {number} value - Value to round
 * @param {number} decimals - Number of decimal places
 * @returns {number} Rounded value
 */
export function round(value, decimals = 0) {
    const multiplier = Math.pow(10, decimals);
    return Math.round(value * multiplier) / multiplier;
}

/**
 * Check if two numbers are approximately equal
 * @param {number} a - First number
 * @param {number} b - Second number
 * @param {number} epsilon - Maximum difference (default: MATH.EPSILON)
 * @returns {boolean} True if approximately equal
 */
export function approximately(a, b, epsilon = MATH.EPSILON) {
    return Math.abs(a - b) < epsilon;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 NUMBER FORMATTING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Format number with suffixes (K, M, B, T, Q)
 * @param {number} num - Number to format
 * @param {number} decimals - Decimal places (default: 2)
 * @returns {string} Formatted string
 * 
 * Examples: 1234 → "1.23K", 1234567 → "1.23M"
 */
export function formatNumber(num, decimals = 2) {
    if (num === 0) return "0";
    if (!isFinite(num)) return "∞";
    
    const negative = num < 0;
    num = Math.abs(num);
    
    const suffixes = [
        { value: 1e15, suffix: "Q" },  // Quadrillion
        { value: 1e12, suffix: "T" },  // Trillion
        { value: 1e9, suffix: "B" },   // Billion
        { value: 1e6, suffix: "M" },   // Million
        { value: 1e3, suffix: "K" }    // Thousand
    ];
    
    for (const { value, suffix } of suffixes) {
        if (num >= value) {
            const formatted = (num / value).toFixed(decimals);
            return (negative ? "-" : "") + formatted + suffix;
        }
    }
    
    return (negative ? "-" : "") + num.toFixed(decimals);
}

/**
 * Format money with $ sign
 * @param {number} amount - Money amount
 * @param {number} decimals - Decimal places (default: 2)
 * @returns {string} Formatted money string
 * 
 * Example: 1234567 → "$1.23M"
 */
export function formatMoney(amount, decimals = 2) {
    return "$" + formatNumber(amount, decimals);
}

/**
 * Format RAM with GB suffix
 * @param {number} gb - RAM in GB
 * @param {number} decimals - Decimal places (default: 2)
 * @returns {string} Formatted RAM string
 * 
 * Example: 1024 → "1.02TB"
 */
export function formatRAM(gb, decimals = 2) {
    if (gb >= 1024) {
        return (gb / 1024).toFixed(decimals) + "TB";
    } else if (gb >= 1) {
        return gb.toFixed(decimals) + "GB";
    } else {
        return (gb * 1024).toFixed(decimals) + "MB";
    }
}

/**
 * Format time in milliseconds to human-readable
 * @param {number} ms - Time in milliseconds
 * @returns {string} Formatted time string
 * 
 * Example: 65000 → "1m 5s"
 */
export function formatTime(ms) {
    if (ms < 1000) {
        return ms.toFixed(0) + "ms";
    }
    
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days}d ${hours % 24}h`;
    } else if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds % 60}s`;
    } else {
        return `${seconds}s`;
    }
}

/**
 * Format percentage
 * @param {number} value - Value (0-1 or 0-100)
 * @param {number} decimals - Decimal places (default: 2)
 * @param {boolean} isDecimal - True if value is 0-1, false if 0-100
 * @returns {string} Formatted percentage
 * 
 * Example: 0.1234 → "12.34%"
 */
export function formatPercent(value, decimals = 2, isDecimal = true) {
    const percent = isDecimal ? value * 100 : value;
    return percent.toFixed(decimals) + "%";
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the math module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Available function categories
        hwgwFunctions: 5,
        economicFunctions: 4,
        statisticalFunctions: 6,
        utilityFunctions: 6,
        formattingFunctions: 5,
        totalFunctions: 26,
        
        // Configuration
        epsilon: MATH.EPSILON,
        safeMode: CONFIG.SAFE_MODE,
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate math functions
 * @returns {Object} Test results with pass/fail status
 */
export function runSelfTests() {
    const results = {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        tests: [],
        passed: 0,
        failed: 0
    };
    
    // Test 1: HWGW weaken calculations
    try {
        const hackThreads = 100;
        const weakenThreads = calculateWeakenThreadsForHack(hackThreads);
        
        // 100 * 0.002 / 0.050 = 4
        if (weakenThreads !== 4) throw new Error(`Expected 4, got ${weakenThreads}`);
        
        const growThreads = 50;
        const weakenThreads2 = calculateWeakenThreadsForGrow(growThreads);
        
        // 50 * 0.004 / 0.050 = 4
        if (weakenThreads2 !== 4) throw new Error(`Expected 4, got ${weakenThreads2}`);
        
        results.tests.push({ name: "HWGW weaken calculations", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "HWGW weaken calculations", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Security balance validation
    try {
        const h = 100, g = 50, w1 = 4, w2 = 4;
        const balanced = validateBatchSecurityBalance(h, g, w1, w2);
        
        if (!balanced) throw new Error("Security should be balanced");
        
        results.tests.push({ name: "Security balance validation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Security balance validation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Augmentation price formula
    try {
        const basePrice = 1000000;
        const price0 = calculateAugmentationPrice(basePrice, 0);
        const price1 = calculateAugmentationPrice(basePrice, 1);
        const price2 = calculateAugmentationPrice(basePrice, 2);
        
        if (price0 !== 1000000) throw new Error("Price0 incorrect");
        if (price1 !== 1900000) throw new Error("Price1 incorrect");
        if (price2 !== 3610000) throw new Error("Price2 incorrect");
        
        results.tests.push({ name: "Augmentation price formula", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Augmentation price formula", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Faction favor calculation
    try {
        const rep = 100000;
        const favor = calculateFactionFavor(rep);
        
        // Should return a positive integer
        if (favor <= 0) throw new Error("Favor should be positive");
        if (!Number.isInteger(favor)) throw new Error("Favor should be integer");
        
        // Test inverse function
        const repNeeded = calculateReputationForFavor(favor);
        if (repNeeded > rep + 1000) throw new Error("Inverse calculation off");
        
        results.tests.push({ name: "Faction favor calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Faction favor calculation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Statistical functions
    try {
        const data = [1, 2, 3, 4, 5];
        
        const avg = mean(data);
        if (avg !== 3) throw new Error("Mean should be 3");
        
        const med = median(data);
        if (med !== 3) throw new Error("Median should be 3");
        
        const total = sum(data);
        if (total !== 15) throw new Error("Sum should be 15");
        
        const minimum = min(data);
        if (minimum !== 1) throw new Error("Min should be 1");
        
        const maximum = max(data);
        if (maximum !== 5) throw new Error("Max should be 5");
        
        results.tests.push({ name: "Statistical functions", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Statistical functions", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Utility functions
    try {
        const clamped = clamp(150, 0, 100);
        if (clamped !== 100) throw new Error("Clamp failed");
        
        const interpolated = lerp(0, 100, 0.5);
        if (interpolated !== 50) throw new Error("Lerp failed");
        
        const rounded = round(3.14159, 2);
        if (rounded !== 3.14) throw new Error("Round failed");
        
        // Test with value within EPSILON tolerance
        const approx = approximately(1.0 + MATH.EPSILON / 2, 1.0);
        if (!approx) throw new Error("Approximately failed");
        
        // Test with value outside tolerance
        const notApprox = approximately(1.0 + MATH.EPSILON * 10, 1.0);
        if (notApprox) throw new Error("Approximately should reject large differences");
        
        results.tests.push({ name: "Utility functions", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Utility functions", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Number formatting
    try {
        const k = formatNumber(1234);
        if (!k.includes("K")) throw new Error("K suffix missing");
        
        const m = formatNumber(1234567);
        if (!m.includes("M")) throw new Error("M suffix missing");
        
        const b = formatNumber(1234567890);
        if (!b.includes("B")) throw new Error("B suffix missing");
        
        results.tests.push({ name: "Number formatting", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Number formatting", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Money formatting
    try {
        const money = formatMoney(1234567);
        if (!money.startsWith("$")) throw new Error("$ sign missing");
        if (!money.includes("M")) throw new Error("M suffix missing");
        
        results.tests.push({ name: "Money formatting", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Money formatting", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Time formatting
    try {
        const ms = formatTime(500);
        if (!ms.includes("ms")) throw new Error("ms suffix missing");
        
        const sec = formatTime(5000);
        if (!sec.includes("s")) throw new Error("s suffix missing");
        
        const min = formatTime(65000);
        if (!min.includes("m")) throw new Error("m suffix missing");
        
        results.tests.push({ name: "Time formatting", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Time formatting", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 10: EV/s calculation
    try {
        const evs = calculateEVPerSecond(1000000, 0.5, 1.0, 10000);
        
        // 1M * 0.5 * 1.0 / 10s = 50k/s
        if (evs < 49000 || evs > 51000) throw new Error(`EV/s incorrect: ${evs}`);
        
        results.tests.push({ name: "EV/s calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "EV/s calculation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.passed / (results.passed + results.failed);
    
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
    ns.print("🌌 KRONOS v1.0.0 - Math Module");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("");
    
    // Run self-tests
    if (CONFIG.SELF_TEST) {
        ns.print("🧪 Running self-tests...");
        ns.print("");
        
        const results = runSelfTests();
        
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
    ns.print("📊 Diagnostics:");
    const diag = getDiagnostics();
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Total Functions: ${diag.totalFunctions}`);
    ns.print(`   HWGW: ${diag.hwgwFunctions}, Economic: ${diag.economicFunctions}`);
    ns.print(`   Statistical: ${diag.statisticalFunctions}, Utility: ${diag.utilityFunctions}`);
    ns.print(`   Formatting: ${diag.formattingFunctions}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Demonstrations
    ns.print("");
    ns.print("📝 Function Demonstrations:");
    ns.print("");
    
    ns.print("🎯 HWGW Calculations:");
    ns.print(`   100 hack threads need ${calculateWeakenThreadsForHack(100)} weaken threads`);
    ns.print(`   50 grow threads need ${calculateWeakenThreadsForGrow(50)} weaken threads`);
    
    ns.print("");
    ns.print("💰 Economic Formulas:");
    ns.print(`   Aug price (0): ${formatMoney(calculateAugmentationPrice(1000000, 0))}`);
    ns.print(`   Aug price (1): ${formatMoney(calculateAugmentationPrice(1000000, 1))}`);
    ns.print(`   Favor for 100k rep: ${calculateFactionFavor(100000)}`);
    
    ns.print("");
    ns.print("📊 Statistical Functions:");
    const data = [10, 20, 30, 40, 50];
    ns.print(`   Mean of [10,20,30,40,50]: ${mean(data)}`);
    ns.print(`   Median: ${median(data)}`);
    ns.print(`   Std Dev: ${standardDeviation(data).toFixed(2)}`);
    
    ns.print("");
    ns.print("🎨 Number Formatting:");
    ns.print(`   1,234: ${formatNumber(1234)}`);
    ns.print(`   1,234,567: ${formatMoney(1234567)}`);
    ns.print(`   1024 GB: ${formatRAM(1024)}`);
    ns.print(`   65,000 ms: ${formatTime(65000)}`);
    ns.print(`   0.1234: ${formatPercent(0.1234)}`);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Math module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
