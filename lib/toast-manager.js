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
// ║   📦 Module: Toast Notification Manager                                     ║
// ║   🎯 Target: Bitburner 2.8.1 | User Notifications                           ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file toast-manager.js
 * @description Toast notification management system for KRONOS.
 *              Provides categorized, prioritized toast notifications.
 * 
 * @module lib/toast-manager
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (NS toast function is free)
 * Dependencies: constants.js
 * Thread Safe: Yes (each call independent)
 * State: Statistics tracking only
 * Self-Tests: 6 tests (toast types, durations, priorities)
 * 
 * @exports Toast functions, duration constants, notification utilities
 */

import { UI } from "/lib/constants.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "TOAST_MANAGER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// ⏱️ TOAST DURATIONS (milliseconds)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Standard toast durations
 */
export const DURATION = {
    // Very short (quick confirmations)
    INSTANT: 1000,           // 1 second
    
    // Short (normal success/info)
    SHORT: 2000,             // 2 seconds
    BRIEF: 3000,             // 3 seconds
    
    // Medium (warnings, important info)
    MEDIUM: 5000,            // 5 seconds
    STANDARD: 7000,          // 7 seconds
    
    // Long (errors, critical info)
    LONG: 10000,             // 10 seconds
    EXTENDED: 15000,         // 15 seconds
    
    // Very long (critical errors, important alerts)
    CRITICAL: 30000,         // 30 seconds
    PERMANENT: 60000         // 1 minute
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 TOAST CATEGORIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Toast category configurations
 */
const CATEGORIES = {
    success: {
        type: "success",
        icon: "✅",
        defaultDuration: DURATION.SHORT
    },
    info: {
        type: "info",
        icon: "ℹ️",
        defaultDuration: DURATION.BRIEF
    },
    warning: {
        type: "warning",
        icon: "⚠️",
        defaultDuration: DURATION.MEDIUM
    },
    error: {
        type: "error",
        icon: "❌",
        defaultDuration: DURATION.LONG
    },
    critical: {
        type: "error",
        icon: "💀",
        defaultDuration: DURATION.CRITICAL
    }
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const STATS = {
    success: 0,
    info: 0,
    warning: 0,
    error: 0,
    critical: 0,
    total: 0,
    startTime: Date.now()
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔔 CORE TOAST FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Show a toast notification with auto-icon
 * @param {NS} ns - Netscript object
 * @param {string} category - Toast category (success/info/warning/error/critical)
 * @param {string} message - Message to display
 * @param {number} duration - Optional duration override (ms)
 * @returns {boolean} True if toast shown successfully
 */
function showToast(ns, category, message, duration = null) {
    try {
        const config = CATEGORIES[category];
        if (!config) {
            return false;
        }
        
        // Build message with icon
        const fullMessage = config.icon + " " + message;
        
        // Use override duration or default
        const toastDuration = duration !== null ? duration : config.defaultDuration;
        
        // Show toast
        ns.toast(fullMessage, config.type, toastDuration);
        
        // Update statistics
        STATS[category]++;
        STATS.total++;
        
        return true;
        
    } catch (e) {
        return false;
    }
}

/**
 * Show a success toast
 * @param {NS} ns - Netscript object
 * @param {string} message - Message to display
 * @param {number} duration - Optional duration (ms)
 * @returns {boolean} Success
 * 
 * @example
 * success(ns, "Batch completed");
 * success(ns, "Server hacked", DURATION.INSTANT);
 */
export function success(ns, message, duration = null) {
    return showToast(ns, "success", message, duration);
}

/**
 * Show an info toast
 * @param {NS} ns - Netscript object
 * @param {string} message - Message to display
 * @param {number} duration - Optional duration (ms)
 * @returns {boolean} Success
 * 
 * @example
 * info(ns, "Target selected: n00dles");
 */
export function info(ns, message, duration = null) {
    return showToast(ns, "info", message, duration);
}

/**
 * Show a warning toast
 * @param {NS} ns - Netscript object
 * @param {string} message - Message to display
 * @param {number} duration - Optional duration (ms)
 * @returns {boolean} Success
 * 
 * @example
 * warning(ns, "RAM usage at 90%");
 */
export function warning(ns, message, duration = null) {
    return showToast(ns, "warning", message, duration);
}

/**
 * Show an error toast
 * @param {NS} ns - Netscript object
 * @param {string} message - Message to display
 * @param {number} duration - Optional duration (ms)
 * @returns {boolean} Success
 * 
 * @example
 * error(ns, "Failed to execute batch");
 */
export function error(ns, message, duration = null) {
    return showToast(ns, "error", message, duration);
}

/**
 * Show a critical toast (long duration, error type)
 * @param {NS} ns - Netscript object
 * @param {string} message - Message to display
 * @param {number} duration - Optional duration (ms)
 * @returns {boolean} Success
 * 
 * @example
 * critical(ns, "System failure - emergency shutdown");
 */
export function critical(ns, message, duration = null) {
    return showToast(ns, "critical", message, duration);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 SPECIALIZED TOAST FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Show a module initialization toast
 * @param {NS} ns - Netscript object
 * @param {string} moduleName - Module name
 * @returns {boolean} Success
 */
export function moduleInit(ns, moduleName) {
    return success(ns, `${moduleName} initialized`, DURATION.SHORT);
}

/**
 * Show a module failure toast
 * @param {NS} ns - Netscript object
 * @param {string} moduleName - Module name
 * @param {number} failedTests - Number of failed tests
 * @returns {boolean} Success
 */
export function moduleFailure(ns, moduleName, failedTests) {
    return error(ns, `${moduleName}: ${failedTests} tests failed`, DURATION.LONG);
}

/**
 * Show a money milestone toast
 * @param {NS} ns - Netscript object
 * @param {string} amount - Formatted money amount
 * @returns {boolean} Success
 */
export function moneyMilestone(ns, amount) {
    return success(ns, `Milestone reached: ${amount}`, DURATION.MEDIUM);
}

/**
 * Show a hack success toast (brief)
 * @param {NS} ns - Netscript object
 * @param {string} server - Server name
 * @param {string} amount - Money stolen (formatted)
 * @returns {boolean} Success
 */
export function hackSuccess(ns, server, amount) {
    return success(ns, `${server}: +${amount}`, DURATION.INSTANT);
}

/**
 * Show a level up toast
 * @param {NS} ns - Netscript object
 * @param {string} skill - Skill name
 * @param {number} level - New level
 * @returns {boolean} Success
 */
export function levelUp(ns, skill, level) {
    return success(ns, `${skill} level ${level}!`, DURATION.BRIEF);
}

/**
 * Show a health alert toast
 * @param {NS} ns - Netscript object
 * @param {number} score - Health score (0-100)
 * @returns {boolean} Success
 */
export function healthAlert(ns, score) {
    if (score < 30) {
        return critical(ns, `System health critical: ${score}/100`);
    } else if (score < 60) {
        return warning(ns, `System health low: ${score}/100`);
    } else {
        return info(ns, `System health: ${score}/100`, DURATION.BRIEF);
    }
}

/**
 * Show an augmentation purchase toast
 * @param {NS} ns - Netscript object
 * @param {string} augName - Augmentation name
 * @returns {boolean} Success
 */
export function augmentationPurchased(ns, augName) {
    return success(ns, `Purchased: ${augName}`, DURATION.MEDIUM);
}

/**
 * Show a faction invitation toast
 * @param {NS} ns - Netscript object
 * @param {string} faction - Faction name
 * @returns {boolean} Success
 */
export function factionInvite(ns, faction) {
    return info(ns, `Invited to ${faction}`, DURATION.MEDIUM);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS & UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get toast statistics
 * @returns {Object} Toast statistics
 */
export function getStats() {
    const uptime = Date.now() - STATS.startTime;
    
    return {
        success: STATS.success,
        info: STATS.info,
        warning: STATS.warning,
        error: STATS.error,
        critical: STATS.critical,
        total: STATS.total,
        uptime: uptime,
        toastsPerMinute: uptime > 0 ? (STATS.total / (uptime / 60000)).toFixed(2) : 0
    };
}

/**
 * Reset statistics
 */
export function resetStats() {
    STATS.success = 0;
    STATS.info = 0;
    STATS.warning = 0;
    STATS.error = 0;
    STATS.critical = 0;
    STATS.total = 0;
    STATS.startTime = Date.now();
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the toast-manager module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    const stats = getStats();
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Available categories
        categories: Object.keys(CATEGORIES),
        categoryCount: Object.keys(CATEGORIES).length,
        
        // Available durations
        durations: Object.keys(DURATION),
        durationCount: Object.keys(DURATION).length,
        
        // Statistics
        stats: stats,
        
        // Functions
        coreFunctions: 5,        // success, info, warning, error, critical
        specializedFunctions: 9, // moduleInit, hackSuccess, etc.
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate toast-manager functionality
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
    
    // Save original stats
    const originalStats = { ...STATS };
    resetStats();
    
    // Test 1: All categories exist
    try {
        const required = ["success", "info", "warning", "error", "critical"];
        for (const cat of required) {
            if (!CATEGORIES[cat]) throw new Error(`Missing category: ${cat}`);
        }
        
        results.tests.push({ name: "All categories exist", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "All categories exist", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Duration constants are valid
    try {
        if (DURATION.INSTANT >= DURATION.SHORT) throw new Error("INSTANT >= SHORT");
        if (DURATION.SHORT >= DURATION.MEDIUM) throw new Error("SHORT >= MEDIUM");
        if (DURATION.MEDIUM >= DURATION.LONG) throw new Error("MEDIUM >= LONG");
        if (DURATION.LONG >= DURATION.CRITICAL) throw new Error("LONG >= CRITICAL");
        
        results.tests.push({ name: "Duration constants valid", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Duration constants valid", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Success toast works
    try {
        const result = success(ns, "Test success");
        if (!result) throw new Error("success() returned false");
        if (STATS.success !== 1) throw new Error("Stats not updated");
        if (STATS.total !== 1) throw new Error("Total not updated");
        
        results.tests.push({ name: "Success toast works", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Success toast works", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: All toast types work
    try {
        info(ns, "Test info");
        warning(ns, "Test warning");
        error(ns, "Test error");
        critical(ns, "Test critical");
        
        if (STATS.info !== 1) throw new Error("Info not tracked");
        if (STATS.warning !== 1) throw new Error("Warning not tracked");
        if (STATS.error !== 1) throw new Error("Error not tracked");
        if (STATS.critical !== 1) throw new Error("Critical not tracked");
        if (STATS.total !== 5) throw new Error("Total incorrect");
        
        results.tests.push({ name: "All toast types work", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "All toast types work", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Custom duration override
    try {
        const result = success(ns, "Test custom", 9999);
        if (!result) throw new Error("Custom duration failed");
        
        results.tests.push({ name: "Custom duration override", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Custom duration override", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Statistics tracking
    try {
        const stats = getStats();
        
        if (typeof stats.total !== "number") throw new Error("Stats.total not a number");
        if (typeof stats.uptime !== "number") throw new Error("Stats.uptime not a number");
        if (typeof stats.toastsPerMinute !== "string") throw new Error("toastsPerMinute not a string");
        
        results.tests.push({ name: "Statistics tracking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Statistics tracking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Restore original stats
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
 * Main function - runs self-tests and demonstrations
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Toast Manager Module");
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
            success(ns, `${CONFIG.MODULE} initialized`);
        } else {
            ns.tprint(`❌ ${CONFIG.MODULE} - ${results.failed} tests failed`);
            error(ns, `${CONFIG.MODULE} failed tests`);
        }
    }
    
    // Display diagnostics
    ns.print("");
    ns.print("📊 Module Diagnostics:");
    const diag = getDiagnostics();
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Categories: ${diag.categoryCount}`);
    ns.print(`   Durations: ${diag.durationCount}`);
    ns.print(`   Core Functions: ${diag.coreFunctions}`);
    ns.print(`   Specialized Functions: ${diag.specializedFunctions}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Display statistics
    ns.print("");
    ns.print("📈 Toast Statistics:");
    const stats = getStats();
    ns.print(`   Success: ${stats.success}`);
    ns.print(`   Info: ${stats.info}`);
    ns.print(`   Warning: ${stats.warning}`);
    ns.print(`   Error: ${stats.error}`);
    ns.print(`   Critical: ${stats.critical}`);
    ns.print(`   Total: ${stats.total}`);
    
    // Demonstration
    ns.print("");
    ns.print("📝 Toast Demonstrations:");
    ns.print("");
    ns.print("Watch for toast notifications appearing!");
    ns.print("(5 second delay between each demo)");
    
    await ns.sleep(2000);
    
    success(ns, "This is a success toast");
    ns.print("   ✅ Success toast shown");
    await ns.sleep(3000);
    
    info(ns, "This is an info toast");
    ns.print("   ℹ️ Info toast shown");
    await ns.sleep(3000);
    
    warning(ns, "This is a warning toast");
    ns.print("   ⚠️ Warning toast shown");
    await ns.sleep(3000);
    
    error(ns, "This is an error toast");
    ns.print("   ❌ Error toast shown");
    await ns.sleep(3000);
    
    moneyMilestone(ns, "$1,000,000");
    ns.print("   💰 Money milestone toast shown");
    await ns.sleep(3000);
    
    hackSuccess(ns, "n00dles", "$50K");
    ns.print("   🎯 Hack success toast shown");
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Toast manager module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
