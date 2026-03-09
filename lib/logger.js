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
// ║   📦 Module: Centralized Logging System                                     ║
// ║   🎯 Target: Bitburner 2.8.1 | Multi-Level Logging                          ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file logger.js
 * @description Centralized logging system for KRONOS with multiple log levels,
 *              ANSI colors, timestamps, and integration with the port system.
 * 
 * @module lib/logger
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (pure helper functions, NS passed as parameter)
 * Dependencies: constants.js, ports.js
 * Thread Safe: Yes (each NS instance isolated)
 * State: Statistics tracking only
 * Self-Tests: 8 tests (log levels, formatting, colors, integration)
 * 
 * @exports trace, debug, info, warn, error, fatal, log (unified interface)
 */

import { DEBUG, UI, PORTS } from "/lib/constants.js";
import { writePort } from "/lib/ports.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "LOGGER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 LOG LEVELS
// ═══════════════════════════════════════════════════════════════════════════════

const LOG_LEVELS = {
    TRACE: 0,
    DEBUG: 1,
    INFO: 2,
    WARN: 3,
    ERROR: 4,
    FATAL: 5
};

const LEVEL_NAMES = {
    0: "TRACE",
    1: "DEBUG",
    2: "INFO",
    3: "WARN",
    4: "ERROR",
    5: "FATAL"
};

const LEVEL_COLORS = {
    TRACE: UI.COLORS.DIM + UI.COLORS.CYAN,
    DEBUG: UI.COLORS.BLUE,
    INFO: UI.COLORS.GREEN,
    WARN: UI.COLORS.YELLOW,
    ERROR: UI.COLORS.RED,
    FATAL: UI.COLORS.BRIGHT + UI.COLORS.RED + UI.COLORS.BG_BLACK
};

const LEVEL_ICONS = {
    TRACE: "🔍",
    DEBUG: "🐛",
    INFO: "ℹ️",
    WARN: "⚠️",
    ERROR: "❌",
    FATAL: "💀"
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const STATS = {
    trace: 0,
    debug: 0,
    info: 0,
    warn: 0,
    error: 0,
    fatal: 0,
    total: 0,
    suppressed: 0,  // Messages suppressed due to log level
    startTime: Date.now()
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Format timestamp based on DEBUG settings
 * @returns {string} Formatted timestamp or empty string
 */
function formatTimestamp() {
    if (!DEBUG.TIMESTAMPS) {
        return "";
    }
    
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(3, '0');
    
    return `[${hours}:${minutes}:${seconds}.${ms}]`;
}

/**
 * Format module prefix based on DEBUG settings
 * @param {string} module - Module name
 * @returns {string} Formatted module prefix or empty string
 */
function formatModule(module) {
    if (!DEBUG.MODULE_PREFIX || !module) {
        return "";
    }
    
    return `[${module}]`;
}

/**
 * Colorize text with ANSI codes
 * @param {string} text - Text to colorize
 * @param {string} color - ANSI color code
 * @returns {string} Colorized text
 */
function colorize(text, color) {
    if (!DEBUG.COLORS) {
        return text;
    }
    
    return color + text + UI.COLORS.RESET;
}

/**
 * Format log message with all components
 * @param {number} level - Log level
 * @param {string} module - Module name
 * @param {string} message - Log message
 * @returns {string} Formatted log message
 */
function formatMessage(level, module, message) {
    const parts = [];
    
    // Timestamp
    const timestamp = formatTimestamp();
    if (timestamp) {
        parts.push(colorize(timestamp, UI.COLORS.DIM));
    }
    
    // Level
    const levelName = LEVEL_NAMES[level];
    const levelColor = LEVEL_COLORS[levelName];
    const levelIcon = DEBUG.LEVEL >= DEBUG.LEVELS.VERBOSE ? LEVEL_ICONS[levelName] + " " : "";
    parts.push(colorize(`[${levelIcon}${levelName}]`, levelColor));
    
    // Module
    const modulePrefix = formatModule(module);
    if (modulePrefix) {
        parts.push(colorize(modulePrefix, UI.COLORS.MAGENTA));
    }
    
    // Message
    parts.push(message);
    
    return parts.join(" ");
}

/**
 * Convert arguments to string
 * @param {Array} args - Arguments to convert
 * @returns {string} Concatenated string
 */
function argsToString(args) {
    return args.map(arg => {
        if (typeof arg === 'object') {
            try {
                return JSON.stringify(arg, null, 2);
            } catch (e) {
                return String(arg);
            }
        }
        return String(arg);
    }).join(' ');
}

/**
 * Check if log level should be displayed
 * @param {number} level - Log level to check
 * @returns {boolean} True if should display
 */
function shouldLog(level) {
    // Map DEBUG.LEVEL to minimum log level
    switch (DEBUG.LEVEL) {
        case DEBUG.LEVELS.SILENT:
            return level >= LOG_LEVELS.ERROR;  // Only errors in silent mode
        case DEBUG.LEVELS.NORMAL:
            return level >= LOG_LEVELS.INFO;   // INFO and above
        case DEBUG.LEVELS.VERBOSE:
            return level >= LOG_LEVELS.DEBUG;  // DEBUG and above
        case DEBUG.LEVELS.TRACE:
            return true;                       // All logs
        default:
            return level >= LOG_LEVELS.INFO;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 CORE LOGGING FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Log a trace message (most detailed)
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function trace(ns, module, ...args) {
    const level = LOG_LEVELS.TRACE;
    
    if (!shouldLog(level)) {
        STATS.suppressed++;
        return;
    }
    
    const message = argsToString(args);
    const formatted = formatMessage(level, module, message);
    
    ns.print(formatted);
    STATS.trace++;
    STATS.total++;
}

/**
 * Log a debug message
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function debug(ns, module, ...args) {
    const level = LOG_LEVELS.DEBUG;
    
    if (!shouldLog(level)) {
        STATS.suppressed++;
        return;
    }
    
    const message = argsToString(args);
    const formatted = formatMessage(level, module, message);
    
    ns.print(formatted);
    STATS.debug++;
    STATS.total++;
}

/**
 * Log an info message
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function info(ns, module, ...args) {
    const level = LOG_LEVELS.INFO;
    
    if (!shouldLog(level)) {
        STATS.suppressed++;
        return;
    }
    
    const message = argsToString(args);
    const formatted = formatMessage(level, module, message);
    
    ns.print(formatted);
    STATS.info++;
    STATS.total++;
}

/**
 * Log a warning message
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function warn(ns, module, ...args) {
    const level = LOG_LEVELS.WARN;
    
    if (!shouldLog(level)) {
        STATS.suppressed++;
        return;
    }
    
    const message = argsToString(args);
    const formatted = formatMessage(level, module, message);
    
    ns.print(formatted);
    
    // Also send to debug bus if enabled
    if (DEBUG.LEVEL >= DEBUG.LEVELS.VERBOSE) {
        writePort(ns, PORTS.DEBUG_BUS, {
            type: "LOG",
            level: "WARN",
            module: module,
            message: message,
            timestamp: Date.now()
        });
    }
    
    STATS.warn++;
    STATS.total++;
}

/**
 * Log an error message
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function error(ns, module, ...args) {
    const level = LOG_LEVELS.ERROR;
    
    // Errors are always logged (even in SILENT mode)
    const message = argsToString(args);
    const formatted = formatMessage(level, module, message);
    
    ns.print(formatted);
    ns.tprint(`❌ [${module}] ${message}`);  // Also print to terminal
    
    // Send to debug bus
    writePort(ns, PORTS.DEBUG_BUS, {
        type: "LOG",
        level: "ERROR",
        module: module,
        message: message,
        timestamp: Date.now()
    });
    
    STATS.error++;
    STATS.total++;
}

/**
 * Log a fatal error message
 * @param {NS} ns - Netscript object
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function fatal(ns, module, ...args) {
    const level = LOG_LEVELS.FATAL;
    
    // Fatal errors are ALWAYS logged
    const message = argsToString(args);
    const formatted = formatMessage(level, module, message);
    
    ns.print(formatted);
    ns.tprint(`💀 FATAL [${module}] ${message}`);  // Terminal
    ns.toast(`💀 FATAL: ${module}`, "error", UI.TOAST_DURATION.CRITICAL);  // Toast
    
    // Send to debug bus AND emergency port
    writePort(ns, PORTS.DEBUG_BUS, {
        type: "LOG",
        level: "FATAL",
        module: module,
        message: message,
        timestamp: Date.now()
    });
    
    writePort(ns, PORTS.EMERGENCY_SHUTDOWN, {
        type: "FATAL_ERROR",
        module: module,
        message: message,
        timestamp: Date.now()
    });
    
    STATS.fatal++;
    STATS.total++;
}

/**
 * Unified logging interface
 * @param {NS} ns - Netscript object
 * @param {string} level - Log level name (trace, debug, info, warn, error, fatal)
 * @param {string} module - Module name
 * @param {...any} args - Message and additional data
 */
export function log(ns, level, module, ...args) {
    switch (level.toLowerCase()) {
        case 'trace':
            trace(ns, module, ...args);
            break;
        case 'debug':
            debug(ns, module, ...args);
            break;
        case 'info':
            info(ns, module, ...args);
            break;
        case 'warn':
        case 'warning':
            warn(ns, module, ...args);
            break;
        case 'error':
            error(ns, module, ...args);
            break;
        case 'fatal':
            fatal(ns, module, ...args);
            break;
        default:
            info(ns, module, ...args);  // Default to info
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the logger module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    const uptime = Date.now() - STATS.startTime;
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        uptime: uptime,
        
        // Statistics by level
        trace: STATS.trace,
        debug: STATS.debug,
        info: STATS.info,
        warn: STATS.warn,
        error: STATS.error,
        fatal: STATS.fatal,
        
        // Totals
        total: STATS.total,
        suppressed: STATS.suppressed,
        
        // Configuration
        currentLevel: DEBUG.LEVEL,
        levelName: LEVEL_NAMES[DEBUG.LEVEL] || "UNKNOWN",
        colorsEnabled: DEBUG.COLORS,
        timestampsEnabled: DEBUG.TIMESTAMPS,
        modulePrefixEnabled: DEBUG.MODULE_PREFIX,
        
        // Performance
        logsPerSecond: uptime > 0 
            ? (STATS.total / (uptime / 1000)).toFixed(2)
            : 0,
        
        // Status
        status: STATS.fatal > 0 ? "fatal" : 
                STATS.error > 10 ? "degraded" : 
                "operational",
        healthy: STATS.fatal === 0 && STATS.error < 10
    };
}

/**
 * Reset statistics
 */
export function resetStats() {
    STATS.trace = 0;
    STATS.debug = 0;
    STATS.info = 0;
    STATS.warn = 0;
    STATS.error = 0;
    STATS.fatal = 0;
    STATS.total = 0;
    STATS.suppressed = 0;
    STATS.startTime = Date.now();
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate logger functionality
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
    
    // Save original stats
    const originalStats = { ...STATS };
    resetStats();
    
    // Test 1: Log level hierarchy
    try {
        if (LOG_LEVELS.TRACE !== 0) throw new Error("TRACE should be 0");
        if (LOG_LEVELS.DEBUG !== 1) throw new Error("DEBUG should be 1");
        if (LOG_LEVELS.INFO !== 2) throw new Error("INFO should be 2");
        if (LOG_LEVELS.WARN !== 3) throw new Error("WARN should be 3");
        if (LOG_LEVELS.ERROR !== 4) throw new Error("ERROR should be 4");
        if (LOG_LEVELS.FATAL !== 5) throw new Error("FATAL should be 5");
        results.tests.push({ name: "Log level hierarchy", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Log level hierarchy", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Timestamp formatting
    try {
        const ts = formatTimestamp();
        if (DEBUG.TIMESTAMPS && !ts.match(/\[\d{2}:\d{2}:\d{2}\.\d{3}\]/)) {
            throw new Error("Invalid timestamp format");
        }
        results.tests.push({ name: "Timestamp formatting", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Timestamp formatting", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Module prefix formatting
    try {
        const prefix = formatModule("TEST");
        if (DEBUG.MODULE_PREFIX && prefix !== "[TEST]") {
            throw new Error("Invalid module prefix");
        }
        results.tests.push({ name: "Module prefix formatting", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Module prefix formatting", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Color formatting
    try {
        const colored = colorize("TEST", UI.COLORS.RED);
        if (DEBUG.COLORS) {
            if (!colored.includes(UI.COLORS.RED)) throw new Error("Missing color code");
            if (!colored.includes(UI.COLORS.RESET)) throw new Error("Missing reset code");
        }
        results.tests.push({ name: "Color formatting", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Color formatting", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: All log levels functional
    try {
        const initialTotal = STATS.total;
        
        trace(ns, "TEST", "Trace message");
        debug(ns, "TEST", "Debug message");
        info(ns, "TEST", "Info message");
        warn(ns, "TEST", "Warning message");
        
        // At least some should be logged (depending on DEBUG.LEVEL)
        if (STATS.total <= initialTotal && DEBUG.LEVEL > DEBUG.LEVELS.SILENT) {
            throw new Error("No logs were recorded");
        }
        
        results.tests.push({ name: "All log levels functional", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "All log levels functional", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Statistics tracking
    try {
        resetStats();
        const before = STATS.total;
        
        info(ns, "TEST", "Stats test");
        
        if (shouldLog(LOG_LEVELS.INFO)) {
            if (STATS.info !== 1) throw new Error("Info counter not incremented");
            if (STATS.total !== before + 1) throw new Error("Total counter not incremented");
        }
        
        results.tests.push({ name: "Statistics tracking", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Statistics tracking", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Args to string conversion
    try {
        const str1 = argsToString(["Hello", "World"]);
        if (str1 !== "Hello World") throw new Error("String concat failed");
        
        const obj = { test: true };
        const str2 = argsToString([obj]);
        if (!str2.includes("test")) throw new Error("Object serialization failed");
        
        results.tests.push({ name: "Args to string conversion", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Args to string conversion", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Log level filtering
    try {
        const originalLevel = DEBUG.LEVEL;
        
        // Silent mode should suppress most logs
        const silentLogs = shouldLog(LOG_LEVELS.INFO);
        const silentErrors = shouldLog(LOG_LEVELS.ERROR);
        
        // Errors should always pass, info depends on level
        if (!silentErrors) throw new Error("Errors should always log");
        
        results.tests.push({ name: "Log level filtering", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Log level filtering", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Restore original stats
    Object.assign(STATS, originalStats);
    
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
    ns.print("🌌 KRONOS v1.0.0 - Logger Module");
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
    ns.print("📊 Diagnostics:");
    const diag = getDiagnostics();
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Current Level: ${diag.levelName} (${diag.currentLevel})`);
    ns.print(`   Colors: ${diag.colorsEnabled ? "Enabled" : "Disabled"}`);
    ns.print(`   Timestamps: ${diag.timestampsEnabled ? "Enabled" : "Disabled"}`);
    ns.print(`   Total Logs: ${diag.total}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Demonstration
    ns.print("");
    ns.print("📝 Demonstration of all log levels:");
    ns.print("");
    
    resetStats();
    
    trace(ns, "DEMO", "This is a trace message (most detailed)");
    debug(ns, "DEMO", "This is a debug message");
    info(ns, "DEMO", "This is an info message");
    warn(ns, "DEMO", "This is a warning message");
    error(ns, "DEMO", "This is an error message");
    
    ns.print("");
    ns.print("📊 After demo:");
    const afterDemo = getDiagnostics();
    ns.print(`   Trace: ${afterDemo.trace}, Debug: ${afterDemo.debug}, Info: ${afterDemo.info}`);
    ns.print(`   Warn: ${afterDemo.warn}, Error: ${afterDemo.error}, Fatal: ${afterDemo.fatal}`);
    ns.print(`   Suppressed: ${afterDemo.suppressed}`);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Logger module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
