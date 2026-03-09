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
// ║   📦 Module: Test Framework & Assertions                                    ║
// ║   🎯 Target: Bitburner 2.8.1 | Automated Testing                            ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file self-test.js
 * @description Reusable test framework and assertion library for KRONOS.
 *              Provides test runners, assertions, and reporting utilities.
 * 
 * @module lib/self-test
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0.5 GB (NS functions for output)
 * Dependencies: constants.js, logger.js
 * Thread Safe: Yes (test isolation)
 * State: Test results tracking
 * Self-Tests: 10 tests (assertion validation, runner tests)
 * 
 * @exports Assertion functions, test runner, test suite utilities
 */

import { DEBUG, UI } from "/lib/constants.js";
import { info, warn, error } from "/lib/logger.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "SELF_TEST",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 TEST OUTPUT STYLING
// ═══════════════════════════════════════════════════════════════════════════════

const ICONS = {
    PASS: "✅",
    FAIL: "❌",
    SKIP: "⏭️",
    INFO: "ℹ️",
    SUITE: "📦",
    SUMMARY: "📊"
};

const COLORS = {
    PASS: UI.COLORS.GREEN,
    FAIL: UI.COLORS.RED,
    SKIP: UI.COLORS.YELLOW,
    INFO: UI.COLORS.CYAN,
    RESET: UI.COLORS.RESET
};

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ ASSERTION FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Assert that a condition is true
 * @param {boolean} condition - Condition to test
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If condition is false
 */
export function assertTrue(condition, message = "Assertion failed: expected true") {
    if (!condition) {
        throw new Error(message);
    }
}

/**
 * Assert that a condition is false
 * @param {boolean} condition - Condition to test
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If condition is true
 */
export function assertFalse(condition, message = "Assertion failed: expected false") {
    if (condition) {
        throw new Error(message);
    }
}

/**
 * Assert that two values are equal
 * @param {any} actual - Actual value
 * @param {any} expected - Expected value
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If values are not equal
 */
export function assertEqual(actual, expected, message = null) {
    if (actual !== expected) {
        const msg = message || `Expected ${expected}, got ${actual}`;
        throw new Error(msg);
    }
}

/**
 * Assert that two values are not equal
 * @param {any} actual - Actual value
 * @param {any} notExpected - Value that should not match
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If values are equal
 */
export function assertNotEqual(actual, notExpected, message = null) {
    if (actual === notExpected) {
        const msg = message || `Expected not ${notExpected}, but got ${actual}`;
        throw new Error(msg);
    }
}

/**
 * Assert that actual is greater than expected
 * @param {number} actual - Actual value
 * @param {number} expected - Expected minimum
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If actual <= expected
 */
export function assertGreaterThan(actual, expected, message = null) {
    if (actual <= expected) {
        const msg = message || `Expected > ${expected}, got ${actual}`;
        throw new Error(msg);
    }
}

/**
 * Assert that actual is less than expected
 * @param {number} actual - Actual value
 * @param {number} expected - Expected maximum
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If actual >= expected
 */
export function assertLessThan(actual, expected, message = null) {
    if (actual >= expected) {
        const msg = message || `Expected < ${expected}, got ${actual}`;
        throw new Error(msg);
    }
}

/**
 * Assert that actual is greater than or equal to expected
 * @param {number} actual - Actual value
 * @param {number} expected - Expected minimum
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If actual < expected
 */
export function assertGreaterThanOrEqual(actual, expected, message = null) {
    if (actual < expected) {
        const msg = message || `Expected >= ${expected}, got ${actual}`;
        throw new Error(msg);
    }
}

/**
 * Assert that actual is less than or equal to expected
 * @param {number} actual - Actual value
 * @param {number} expected - Expected maximum
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If actual > expected
 */
export function assertLessThanOrEqual(actual, expected, message = null) {
    if (actual > expected) {
        const msg = message || `Expected <= ${expected}, got ${actual}`;
        throw new Error(msg);
    }
}

/**
 * Assert that a value is null
 * @param {any} value - Value to test
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If value is not null
 */
export function assertNull(value, message = "Assertion failed: expected null") {
    if (value !== null) {
        throw new Error(message);
    }
}

/**
 * Assert that a value is not null
 * @param {any} value - Value to test
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If value is null
 */
export function assertNotNull(value, message = "Assertion failed: expected not null") {
    if (value === null) {
        throw new Error(message);
    }
}

/**
 * Assert that a function throws an error
 * @param {Function} fn - Function to test
 * @param {string} expectedMessage - Optional expected error message
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If function does not throw
 */
export function assertThrows(fn, expectedMessage = null, message = "Expected function to throw") {
    let threw = false;
    let actualMessage = null;
    
    try {
        fn();
    } catch (e) {
        threw = true;
        actualMessage = e.message;
    }
    
    if (!threw) {
        throw new Error(message);
    }
    
    if (expectedMessage && actualMessage !== expectedMessage) {
        throw new Error(`Expected error message "${expectedMessage}", got "${actualMessage}"`);
    }
}

/**
 * Assert that an array contains a value
 * @param {Array} array - Array to search
 * @param {any} value - Value to find
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If array doesn't contain value
 */
export function assertContains(array, value, message = null) {
    if (!Array.isArray(array)) {
        throw new Error("First argument must be an array");
    }
    
    if (!array.includes(value)) {
        const msg = message || `Array does not contain ${value}`;
        throw new Error(msg);
    }
}

/**
 * Assert that a string matches a regex pattern
 * @param {string} actual - String to test
 * @param {RegExp} pattern - Regex pattern
 * @param {string} message - Error message if assertion fails
 * @throws {Error} If string doesn't match pattern
 */
export function assertMatches(actual, pattern, message = null) {
    if (!pattern.test(actual)) {
        const msg = message || `String "${actual}" does not match pattern ${pattern}`;
        throw new Error(msg);
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🧪 TEST RUNNER
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run a test suite
 * @param {NS} ns - Netscript object
 * @param {string} suiteName - Name of the test suite
 * @param {Array} tests - Array of test objects { name, fn }
 * @returns {Object} Test results
 */
export function runTestSuite(ns, suiteName, tests) {
    const results = {
        suite: suiteName,
        timestamp: Date.now(),
        tests: [],
        passed: 0,
        failed: 0,
        skipped: 0,
        total: tests.length
    };
    
    // Print suite header
    printSuiteHeader(ns, suiteName);
    
    // Run each test
    for (const test of tests) {
        if (test.skip) {
            results.skipped++;
            results.tests.push({
                name: test.name,
                status: "SKIP",
                duration: 0
            });
            printTestResult(ns, test.name, "SKIP");
            continue;
        }
        
        const startTime = Date.now();
        
        try {
            // Run test function
            test.fn();
            
            const duration = Date.now() - startTime;
            results.passed++;
            results.tests.push({
                name: test.name,
                status: "PASS",
                duration: duration
            });
            printTestResult(ns, test.name, "PASS", duration);
            
        } catch (e) {
            const duration = Date.now() - startTime;
            results.failed++;
            results.tests.push({
                name: test.name,
                status: "FAIL",
                error: e.message,
                duration: duration
            });
            printTestResult(ns, test.name, "FAIL", duration, e.message);
        }
    }
    
    // Calculate success (BEFORE printing summary!)
    results.success = results.failed === 0;
    results.successRate = results.total > 0 
        ? results.passed / (results.passed + results.failed || 1)
        : 0;
    
    // Print summary
    printSummary(ns, results);
    
    return results;
}

/**
 * Print suite header
 * @param {NS} ns - Netscript object
 * @param {string} suiteName - Suite name
 */
function printSuiteHeader(ns, suiteName) {
    if (DEBUG.COLORS) {
        ns.print(`${COLORS.INFO}${ICONS.SUITE} Test Suite: ${suiteName}${COLORS.RESET}`);
    } else {
        ns.print(`${ICONS.SUITE} Test Suite: ${suiteName}`);
    }
}

/**
 * Print test result
 * @param {NS} ns - Netscript object
 * @param {string} testName - Test name
 * @param {string} status - Test status (PASS/FAIL/SKIP)
 * @param {number} duration - Test duration in ms
 * @param {string} error - Error message if failed
 */
function printTestResult(ns, testName, status, duration = 0, error = null) {
    const icon = ICONS[status];
    const color = DEBUG.COLORS ? COLORS[status] : "";
    const reset = DEBUG.COLORS ? COLORS.RESET : "";
    const durationStr = duration > 0 ? ` (${duration}ms)` : "";
    
    ns.print(`${color}${icon} ${testName}${durationStr}${reset}`);
    
    if (error && status === "FAIL") {
        ns.print(`   └─ Error: ${error}`);
    }
}

/**
 * Print test summary
 * @param {NS} ns - Netscript object
 * @param {Object} results - Test results
 */
function printSummary(ns, results) {
    ns.print("");
    ns.print(`${ICONS.SUMMARY} Summary:`);
    ns.print(`   Total: ${results.total}`);
    
    if (DEBUG.COLORS) {
        ns.print(`   ${COLORS.PASS}Passed: ${results.passed}${COLORS.RESET}`);
        ns.print(`   ${COLORS.FAIL}Failed: ${results.failed}${COLORS.RESET}`);
        if (results.skipped > 0) {
            ns.print(`   ${COLORS.SKIP}Skipped: ${results.skipped}${COLORS.RESET}`);
        }
    } else {
        ns.print(`   Passed: ${results.passed}`);
        ns.print(`   Failed: ${results.failed}`);
        if (results.skipped > 0) {
            ns.print(`   Skipped: ${results.skipped}`);
        }
    }
    
    const successRate = (results.successRate * 100).toFixed(1);
    ns.print(`   Success Rate: ${successRate}%`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the self-test module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Available assertions
        assertions: [
            "assertTrue", "assertFalse",
            "assertEqual", "assertNotEqual",
            "assertGreaterThan", "assertLessThan",
            "assertGreaterThanOrEqual", "assertLessThanOrEqual",
            "assertNull", "assertNotNull",
            "assertThrows", "assertContains", "assertMatches"
        ],
        assertionCount: 13,
        
        // Features
        features: {
            testRunner: true,
            coloredOutput: DEBUG.COLORS,
            testSkipping: true,
            durationTracking: true
        },
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS (meta!)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate the test framework itself
 * @param {NS} ns - Netscript object
 * @returns {Object} Test results
 */
export function runSelfTests(ns) {
    const tests = [
        {
            name: "assertTrue works",
            fn: () => {
                assertTrue(true);
                assertThrows(() => assertTrue(false));
            }
        },
        {
            name: "assertFalse works",
            fn: () => {
                assertFalse(false);
                assertThrows(() => assertFalse(true));
            }
        },
        {
            name: "assertEqual works",
            fn: () => {
                assertEqual(1, 1);
                assertEqual("test", "test");
                assertThrows(() => assertEqual(1, 2));
            }
        },
        {
            name: "assertNotEqual works",
            fn: () => {
                assertNotEqual(1, 2);
                assertNotEqual("a", "b");
                assertThrows(() => assertNotEqual(1, 1));
            }
        },
        {
            name: "assertGreaterThan works",
            fn: () => {
                assertGreaterThan(10, 5);
                assertThrows(() => assertGreaterThan(5, 10));
                assertThrows(() => assertGreaterThan(5, 5));
            }
        },
        {
            name: "assertLessThan works",
            fn: () => {
                assertLessThan(5, 10);
                assertThrows(() => assertLessThan(10, 5));
                assertThrows(() => assertLessThan(5, 5));
            }
        },
        {
            name: "assertNull works",
            fn: () => {
                assertNull(null);
                assertThrows(() => assertNull(0));
                assertThrows(() => assertNull(undefined));
            }
        },
        {
            name: "assertNotNull works",
            fn: () => {
                assertNotNull(0);
                assertNotNull("");
                assertNotNull(false);
                assertThrows(() => assertNotNull(null));
            }
        },
        {
            name: "assertThrows works",
            fn: () => {
                assertThrows(() => { throw new Error("test"); });
                assertThrows(() => { throw new Error("test"); }, "test");
                
                // Should fail if function doesn't throw
                let failed = false;
                try {
                    assertThrows(() => { /* does nothing */ });
                } catch (e) {
                    failed = true;
                }
                assertTrue(failed, "assertThrows should fail on non-throwing function");
            }
        },
        {
            name: "assertContains works",
            fn: () => {
                assertContains([1, 2, 3], 2);
                assertContains(["a", "b", "c"], "b");
                assertThrows(() => assertContains([1, 2, 3], 4));
            }
        },
        {
            name: "assertMatches works",
            fn: () => {
                assertMatches("test123", /test\d+/);
                assertMatches("hello world", /^hello/);
                assertThrows(() => assertMatches("test", /\d+/));
            }
        },
        {
            name: "Test runner basic functionality",
            fn: () => {
                // Create dummy test suite
                const dummyTests = [
                    { name: "dummy pass", fn: () => assertTrue(true) },
                    { name: "dummy fail", fn: () => assertTrue(false) }
                ];
                
                // This would normally print, but we're testing the runner itself
                // Just verify it returns a result object
                const result = runTestSuite(ns, "Dummy Suite", dummyTests);
                
                assertNotNull(result);
                assertEqual(result.passed, 1);
                assertEqual(result.failed, 1);
                assertEqual(result.total, 2);
            }
        }
    ];
    
    return runTestSuite(ns, "Self-Test Framework", tests);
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
    ns.print("🌌 KRONOS v1.0.0 - Self-Test Module");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("");
    
    // Run self-tests
    if (CONFIG.SELF_TEST) {
        ns.print("🧪 Running self-tests...");
        ns.print("");
        
        const results = runSelfTests(ns);
        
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
    ns.print(`   Assertions Available: ${diag.assertionCount}`);
    ns.print(`   Colored Output: ${diag.features.coloredOutput ? "Enabled" : "Disabled"}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Usage examples
    ns.print("");
    ns.print("📝 Usage Examples:");
    ns.print("");
    ns.print("// Basic assertions");
    ns.print("assertTrue(condition);");
    ns.print("assertEqual(actual, expected);");
    ns.print("assertGreaterThan(value, minimum);");
    ns.print("");
    ns.print("// Running test suites");
    ns.print("const tests = [");
    ns.print("  { name: 'Test 1', fn: () => assertEqual(1, 1) },");
    ns.print("  { name: 'Test 2', fn: () => assertTrue(true) }");
    ns.print("];");
    ns.print("const results = runTestSuite(ns, 'My Tests', tests);");
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Self-test module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
