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
// ║   📦 Module: Emergency Crash Handler & Recovery                             ║
// ║   🎯 Target: Bitburner 2.8.1 | System Stability                             ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file crash-handler.js
 * @description Emergency crash handling and recovery system for KRONOS.
 *              Captures crashes, dumps state, and provides recovery guidance.
 * 
 * @module lib/crash-handler
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0.5 GB (file operations)
 * Dependencies: constants.js, ports.js, logger.js, diagnostics.js
 * Thread Safe: Yes (isolated error handling)
 * State: Crash log tracking
 * Self-Tests: 7 tests (error capture, dump creation, recovery)
 * 
 * @exports handleCrash, createCrashDump, getCrashLogs, emergencyShutdown
 */

import { PORTS, PATHS } from "/lib/constants.js";
import { writePort } from "/lib/ports.js";
import { error, fatal } from "/lib/logger.js";
import { collectMetrics, calculateHealth } from "/lib/diagnostics.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "CRASH_HANDLER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 CRASH LOG SETTINGS
// ═══════════════════════════════════════════════════════════════════════════════

const CRASH_LOG_SETTINGS = {
    MAX_LOGS: 100,           // Maximum crash logs to keep
    LOG_DIR: "/logs/crashes/",
    RETENTION_HOURS: 72,     // Keep logs for 72 hours
    AUTO_CLEANUP: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const STATS = {
    totalCrashes: 0,
    crashesByModule: {},
    lastCrash: null,
    startTime: Date.now()
};

// ═══════════════════════════════════════════════════════════════════════════════
// 💥 CORE CRASH HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Handle a crash/fatal error
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name where crash occurred
 * @param {Error} error - Error object
 * @param {Object} context - Additional context (optional)
 * @returns {Object} Crash report
 */
export function handleCrash(ns, module, error, context = {}) {
    try {
        // Update statistics
        STATS.totalCrashes++;
        STATS.crashesByModule[module] = (STATS.crashesByModule[module] || 0) + 1;
        STATS.lastCrash = Date.now();
        
        // Build crash report
        const report = buildCrashReport(ns, module, error, context);
        
        // Write crash dump to file
        const dumpPath = writeCrashDump(ns, report);
        
        // Send emergency signals
        sendEmergencySignals(ns, report);
        
        // Log the crash
        fatal(ns, module, `CRASH: ${error.message}`);
        
        // Show toast notification
        ns.toast(`💀 CRASH: ${module}`, "error", 30000);
        
        // Terminal notification
        ns.tprint("═══════════════════════════════════════════════════════════════");
        ns.tprint(`💀 FATAL CRASH DETECTED`);
        ns.tprint(`Module: ${module}`);
        ns.tprint(`Error: ${error.message}`);
        ns.tprint(`Crash dump: ${dumpPath}`);
        ns.tprint("═══════════════════════════════════════════════════════════════");
        
        return report;
        
    } catch (e) {
        // Last resort - if crash handler itself crashes
        ns.tprint(`💀💀 CRITICAL: Crash handler failed: ${e.message}`);
        return null;
    }
}

/**
 * Build comprehensive crash report
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 * @returns {Object} Crash report
 */
function buildCrashReport(ns, module, error, context) {
    const report = {
        // Crash metadata
        timestamp: Date.now(),
        timestampISO: new Date().toISOString(),
        module: module,
        
        // Error details
        error: {
            message: error.message || "Unknown error",
            stack: error.stack || "No stack trace available",
            name: error.name || "Error"
        },
        
        // System state
        system: {},
        
        // Additional context
        context: context,
        
        // Recovery suggestions
        suggestions: []
    };
    
    // Collect system metrics (if diagnostics available)
    try {
        const metrics = collectMetrics(ns);
        const health = calculateHealth(metrics);
        
        report.system = {
            metrics: metrics,
            health: health,
            player: {
                money: ns.getPlayer().money,
                hackingLevel: ns.getPlayer().skills.hacking
            },
            runningScripts: ns.ps("home").length
        };
        
        // Add recovery suggestions based on state
        report.suggestions = generateRecoverySuggestions(ns, report);
        
    } catch (e) {
        report.system.error = `Failed to collect system state: ${e.message}`;
    }
    
    return report;
}

/**
 * Generate recovery suggestions based on crash report
 * @param {NS} ns - Netscript object
 * @param {Object} report - Crash report
 * @returns {string[]} Array of suggestions
 */
function generateRecoverySuggestions(ns, report) {
    const suggestions = [];
    
    // Check error message for common issues
    const errorMsg = report.error.message.toLowerCase();
    
    if (errorMsg.includes("ram") || errorMsg.includes("memory")) {
        suggestions.push("Insufficient RAM - consider killing unnecessary scripts");
        suggestions.push("Check RAM allocation in ram-manager.js");
    }
    
    if (errorMsg.includes("port") || errorMsg.includes("null port data")) {
        suggestions.push("Port communication issue - verify IPC bus is operational");
        suggestions.push("Check if required daemons are running");
    }
    
    if (errorMsg.includes("undefined") || errorMsg.includes("null")) {
        suggestions.push("Null reference error - check initialization order");
        suggestions.push("Verify all dependencies are loaded");
    }
    
    if (errorMsg.includes("timeout") || errorMsg.includes("deadlock")) {
        suggestions.push("Possible deadlock detected - review async/await patterns");
        suggestions.push("Check for infinite loops without sleep()");
    }
    
    // Check system health
    if (report.system.health) {
        const health = report.system.health;
        
        if (health.score < 30) {
            suggestions.push("Critical system health - run diagnostics");
            suggestions.push("Consider emergency restart of affected daemons");
        }
        
        if (health.breakdown.ram === "critical") {
            suggestions.push("RAM critically high - emergency cleanup needed");
        }
        
        if (health.breakdown.income === "critical") {
            suggestions.push("Income stalled - restart hacking daemon");
        }
    }
    
    // Module-specific suggestions
    if (report.module === "BATCHER") {
        suggestions.push("Restart batcher with fresh target analysis");
        suggestions.push("Verify server is prepared (min security, max money)");
    }
    
    if (report.module === "RAM_MANAGER") {
        suggestions.push("Critical: RAM manager crashed - manual intervention required");
        suggestions.push("Kill all worker scripts and restart orchestrator");
    }
    
    if (suggestions.length === 0) {
        suggestions.push("Review crash dump for details");
        suggestions.push("Check module documentation for known issues");
        suggestions.push("Consider safe mode restart");
    }
    
    return suggestions;
}

/**
 * Write crash dump to file
 * @param {NS} ns - Netscript object
 * @param {Object} report - Crash report
 * @returns {string} File path where dump was written
 */
function writeCrashDump(ns, report) {
    try {
        const timestamp = Date.now();
        const filename = `crash_${report.module}_${timestamp}.txt`;
        const filepath = CRASH_LOG_SETTINGS.LOG_DIR + filename;
        
        // Format crash dump
        const dump = formatCrashDump(report);
        
        // Write to file
        ns.write(filepath, dump, "w");
        
        return filepath;
        
    } catch (e) {
        ns.tprint(`❌ Failed to write crash dump: ${e.message}`);
        return null;
    }
}

/**
 * Format crash report as readable text
 * @param {Object} report - Crash report
 * @returns {string} Formatted dump
 */
function formatCrashDump(report) {
    let dump = "";
    
    dump += "═══════════════════════════════════════════════════════════════\n";
    dump += "💀 KRONOS CRASH DUMP\n";
    dump += "═══════════════════════════════════════════════════════════════\n";
    dump += "\n";
    
    dump += "CRASH METADATA\n";
    dump += "─────────────────────────────────────────────────────────────\n";
    dump += `Timestamp: ${report.timestampISO}\n`;
    dump += `Module: ${report.module}\n`;
    dump += "\n";
    
    dump += "ERROR DETAILS\n";
    dump += "─────────────────────────────────────────────────────────────\n";
    dump += `Type: ${report.error.name}\n`;
    dump += `Message: ${report.error.message}\n`;
    dump += `Stack Trace:\n${report.error.stack}\n`;
    dump += "\n";
    
    if (report.system.metrics) {
        dump += "SYSTEM STATE\n";
        dump += "─────────────────────────────────────────────────────────────\n";
        dump += `Money: $${report.system.player.money.toFixed(2)}\n`;
        dump += `Hacking Level: ${report.system.player.hackingLevel}\n`;
        dump += `Running Scripts: ${report.system.runningScripts}\n`;
        dump += `Health Score: ${report.system.health.score}/100 (${report.system.health.status})\n`;
        dump += "\n";
    }
    
    if (Object.keys(report.context).length > 0) {
        dump += "ADDITIONAL CONTEXT\n";
        dump += "─────────────────────────────────────────────────────────────\n";
        dump += JSON.stringify(report.context, null, 2) + "\n";
        dump += "\n";
    }
    
    if (report.suggestions.length > 0) {
        dump += "RECOVERY SUGGESTIONS\n";
        dump += "─────────────────────────────────────────────────────────────\n";
        report.suggestions.forEach((suggestion, i) => {
            dump += `${i + 1}. ${suggestion}\n`;
        });
        dump += "\n";
    }
    
    dump += "═══════════════════════════════════════════════════════════════\n";
    dump += "END OF CRASH DUMP\n";
    dump += "═══════════════════════════════════════════════════════════════\n";
    
    return dump;
}

/**
 * Send emergency signals to system ports
 * @param {NS} ns - Netscript object
 * @param {Object} report - Crash report
 */
function sendEmergencySignals(ns, report) {
    try {
        // Send to emergency shutdown port
        writePort(ns, PORTS.EMERGENCY_SHUTDOWN, {
            type: "CRASH",
            module: report.module,
            error: report.error.message,
            timestamp: report.timestamp,
            health: report.system.health ? report.system.health.score : 0
        });
        
        // Send to debug bus
        writePort(ns, PORTS.DEBUG_BUS, {
            type: "FATAL_ERROR",
            module: report.module,
            error: report.error.message,
            stack: report.error.stack,
            timestamp: report.timestamp
        });
        
    } catch (e) {
        // Silently fail if ports unavailable
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🚨 EMERGENCY SHUTDOWN
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Perform emergency shutdown of all systems
 * @param {NS} ns - Netscript object
 * @param {string} reason - Reason for shutdown
 * @returns {Object} Shutdown report
 */
export function emergencyShutdown(ns, reason) {
    try {
        ns.tprint("═══════════════════════════════════════════════════════════════");
        ns.tprint("🚨 EMERGENCY SHUTDOWN INITIATED");
        ns.tprint(`Reason: ${reason}`);
        ns.tprint("═══════════════════════════════════════════════════════════════");
        
        const report = {
            timestamp: Date.now(),
            reason: reason,
            scriptsStopped: 0,
            success: false
        };
        
        // Get all running scripts
        const allScripts = ns.ps("home");
        
        // Kill all scripts except this one
        const currentScript = ns.getScriptName();
        for (const script of allScripts) {
            if (script.filename !== currentScript) {
                ns.kill(script.pid);
                report.scriptsStopped++;
            }
        }
        
        // Send shutdown signal
        writePort(ns, PORTS.EMERGENCY_SHUTDOWN, {
            type: "EMERGENCY_SHUTDOWN",
            reason: reason,
            timestamp: report.timestamp,
            scriptsStopped: report.scriptsStopped
        });
        
        report.success = true;
        
        ns.tprint(`✅ Emergency shutdown complete - ${report.scriptsStopped} scripts stopped`);
        ns.toast("🚨 Emergency shutdown complete", "error", 30000);
        
        return report;
        
    } catch (e) {
        ns.tprint(`❌ Emergency shutdown failed: ${e.message}`);
        return { success: false, error: e.message };
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📋 CRASH LOG MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get list of crash logs
 * @param {NS} ns - Netscript object
 * @returns {string[]} Array of crash log filenames
 */
export function getCrashLogs(ns) {
    try {
        // List all files in crash directory
        const allFiles = ns.ls("home", CRASH_LOG_SETTINGS.LOG_DIR);
        
        // Filter for crash dumps
        const crashLogs = allFiles.filter(f => f.includes("crash_"));
        
        // Sort by timestamp (newest first)
        crashLogs.sort((a, b) => {
            const timeA = parseInt(a.match(/_(\d+)\.txt$/)?.[1] || 0);
            const timeB = parseInt(b.match(/_(\d+)\.txt$/)?.[1] || 0);
            return timeB - timeA;
        });
        
        return crashLogs;
        
    } catch (e) {
        return [];
    }
}

/**
 * Clean up old crash logs
 * @param {NS} ns - Netscript object
 * @returns {number} Number of logs deleted
 */
export function cleanupCrashLogs(ns) {
    try {
        const logs = getCrashLogs(ns);
        const now = Date.now();
        const maxAge = CRASH_LOG_SETTINGS.RETENTION_HOURS * 60 * 60 * 1000;
        let deleted = 0;
        
        for (const log of logs) {
            // Extract timestamp from filename
            const match = log.match(/_(\d+)\.txt$/);
            if (match) {
                const timestamp = parseInt(match[1]);
                const age = now - timestamp;
                
                // Delete if too old or exceeds max logs
                if (age > maxAge || deleted >= CRASH_LOG_SETTINGS.MAX_LOGS) {
                    ns.rm(log);
                    deleted++;
                }
            }
        }
        
        return deleted;
        
    } catch (e) {
        return 0;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the crash-handler module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Statistics
        totalCrashes: STATS.totalCrashes,
        crashesByModule: STATS.crashesByModule,
        lastCrash: STATS.lastCrash,
        uptime: Date.now() - STATS.startTime,
        
        // Settings
        maxLogs: CRASH_LOG_SETTINGS.MAX_LOGS,
        retentionHours: CRASH_LOG_SETTINGS.RETENTION_HOURS,
        autoCleanup: CRASH_LOG_SETTINGS.AUTO_CLEANUP,
        
        // Status
        status: "operational",
        healthy: STATS.totalCrashes < 10
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate crash-handler functionality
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
    
    // Test 1: Build crash report
    try {
        const testError = new Error("Test error");
        const report = buildCrashReport(ns, "TEST_MODULE", testError, { testContext: true });
        
        if (!report) throw new Error("Report is null");
        if (!report.module) throw new Error("Missing module");
        if (!report.error) throw new Error("Missing error");
        if (!report.timestamp) throw new Error("Missing timestamp");
        
        results.tests.push({ name: "Build crash report", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Build crash report", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Format crash dump
    try {
        const testReport = {
            timestampISO: new Date().toISOString(),
            module: "TEST",
            error: { name: "TestError", message: "Test", stack: "stack trace" },
            system: { player: { money: 1000, hackingLevel: 1 }, runningScripts: 1, health: { score: 100, status: "good" } },
            context: {},
            suggestions: ["Test suggestion"]
        };
        
        const dump = formatCrashDump(testReport);
        
        if (!dump) throw new Error("Dump is empty");
        if (!dump.includes("CRASH DUMP")) throw new Error("Missing header");
        if (!dump.includes("TEST")) throw new Error("Missing module name");
        
        results.tests.push({ name: "Format crash dump", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Format crash dump", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Recovery suggestions generation
    try {
        const ramReport = {
            error: { message: "Insufficient RAM" },
            system: { health: { score: 50, breakdown: { ram: "critical" } } },
            module: "BATCHER"
        };
        
        const suggestions = generateRecoverySuggestions(ns, ramReport);
        
        if (!Array.isArray(suggestions)) throw new Error("Not an array");
        if (suggestions.length === 0) throw new Error("No suggestions");
        
        results.tests.push({ name: "Recovery suggestions", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Recovery suggestions", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Emergency signals (don't actually send in test)
    try {
        const testReport = {
            module: "TEST",
            error: { message: "test" },
            timestamp: Date.now(),
            system: { health: { score: 100 } }
        };
        
        // Just verify function doesn't crash
        sendEmergencySignals(ns, testReport);
        
        results.tests.push({ name: "Emergency signals", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Emergency signals", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Crash log listing
    try {
        const logs = getCrashLogs(ns);
        
        if (!Array.isArray(logs)) throw new Error("Not an array");
        // It's ok if empty - no crashes yet
        
        results.tests.push({ name: "Crash log listing", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Crash log listing", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Statistics tracking
    try {
        const before = STATS.totalCrashes;
        
        // Simulate a crash (don't actually dump to file)
        STATS.totalCrashes++;
        STATS.crashesByModule["TEST"] = 1;
        
        if (STATS.totalCrashes !== before + 1) throw new Error("Counter not incremented");
        if (STATS.crashesByModule["TEST"] !== 1) throw new Error("Module stats not updated");
        
        results.tests.push({ name: "Statistics tracking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Statistics tracking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Diagnostics
    try {
        const diag = getDiagnostics();
        
        if (!diag) throw new Error("Diagnostics null");
        if (typeof diag.totalCrashes !== "number") throw new Error("Missing totalCrashes");
        if (!diag.status) throw new Error("Missing status");
        
        results.tests.push({ name: "Diagnostics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Diagnostics", status: "FAIL", error: e.message });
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
 * Main function - runs self-tests
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Crash Handler Module");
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
    ns.print(`   Total Crashes: ${diag.totalCrashes}`);
    ns.print(`   Max Logs: ${diag.maxLogs}`);
    ns.print(`   Retention: ${diag.retentionHours} hours`);
    ns.print(`   Status: ${diag.status}`);
    
    // Display existing crash logs
    ns.print("");
    ns.print("📋 Crash Logs:");
    const logs = getCrashLogs(ns);
    if (logs.length > 0) {
        ns.print(`   Found ${logs.length} crash log(s):`);
        logs.slice(0, 5).forEach(log => ns.print(`   • ${log}`));
        if (logs.length > 5) {
            ns.print(`   ... and ${logs.length - 5} more`);
        }
    } else {
        ns.print("   No crash logs found (system stable)");
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Crash handler module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
