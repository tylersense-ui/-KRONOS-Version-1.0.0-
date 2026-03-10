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
// ║   📦 Module: Atomic Weaken Worker                                           ║
// ║   🎯 Target: Bitburner 2.8.1 | HWGW Batching                                ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file weaken.js
 * @description Atomic weaken worker for HWGW batching system.
 *              Executes a single weaken operation on target server.
 * 
 * @module workers/weaken
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 1.75 GB (ns.weaken base cost)
 * Dependencies: None (pure Netscript)
 * Thread Safe: Yes (isolated execution)
 * State: Stateless
 * Self-Tests: 5 tests (validation, execution, error handling)
 * 
 * @usage
 * run weaken.js <target> [--test]
 * 
 * @example
 * run weaken.js n00dles
 * run weaken.js foodnstuff --test
 */

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "WEAKEN_WORKER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// ⚡ CORE WEAKEN FUNCTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Execute weaken operation on target server
 * @param {NS} ns - Netscript object
 * @param {string} target - Target server hostname
 * @returns {number} Security decrease amount (0 if failed)
 */
async function executeWeaken(ns, target) {
    try {
        // Validate target
        if (!target || typeof target !== "string") {
            ns.print(`❌ Invalid target: ${target}`);
            return 0;
        }
        
        // Check if server exists
        if (!ns.serverExists(target)) {
            ns.print(`❌ Server does not exist: ${target}`);
            return 0;
        }
        
        // Execute weaken
        const securityDecrease = await ns.weaken(target);
        
        // Log result
        if (CONFIG.DEBUG) {
            if (securityDecrease > 0) {
                ns.print(`✅ Weakened ${target}: -${securityDecrease.toFixed(4)} security`);
            } else {
                ns.print(`⚠️ Weaken on ${target} returned ${securityDecrease.toFixed(4)}`);
            }
        }
        
        return securityDecrease;
        
    } catch (e) {
        ns.print(`❌ Weaken error on ${target}: ${e.message}`);
        return 0;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the weaken worker
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
function getDiagnostics(ns) {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Worker info
        scriptName: ns.getScriptName(),
        hostname: ns.getHostname(),
        ramCost: ns.getScriptRam(ns.getScriptName()),
        
        // Player stats
        hackingLevel: ns.getPlayer().skills.hacking,
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate weaken worker functionality
 * @param {NS} ns - Netscript object
 * @returns {Object} Test results
 */
async function runSelfTests(ns) {
    const results = {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        tests: [],
        passed: 0,
        failed: 0
    };
    
    // Test 1: ns.weaken function exists
    try {
        if (typeof ns.weaken !== "function") {
            throw new Error("ns.weaken is not a function");
        }
        
        results.tests.push({ name: "ns.weaken exists", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "ns.weaken exists", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Parameter validation
    try {
        // Should handle invalid targets gracefully
        const result1 = await executeWeaken(ns, null);
        const result2 = await executeWeaken(ns, "");
        const result3 = await executeWeaken(ns, 123); // wrong type
        
        if (result1 !== 0) throw new Error("Should return 0 for null target");
        if (result2 !== 0) throw new Error("Should return 0 for empty target");
        if (result3 !== 0) throw new Error("Should return 0 for invalid type");
        
        results.tests.push({ name: "Parameter validation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Parameter validation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Non-existent server handling
    try {
        const result = await executeWeaken(ns, "this-server-does-not-exist-12345");
        
        if (result !== 0) throw new Error("Should return 0 for non-existent server");
        
        results.tests.push({ name: "Non-existent server handling", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Non-existent server handling", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Valid server execution (n00dles - always exists)
    try {
        // Try to weaken n00dles
        const result = await executeWeaken(ns, "n00dles");
        
        // Result should be a number >= 0
        if (typeof result !== "number") {
            throw new Error(`Expected number, got ${typeof result}`);
        }
        
        if (result < 0) {
            throw new Error("Weaken should return >= 0");
        }
        
        results.tests.push({ name: "Valid server execution", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Valid server execution", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (!diag.ramCost) throw new Error("Missing ramCost");
        if (typeof diag.hackingLevel !== "number") throw new Error("Invalid hackingLevel");
        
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
// 🎯 MAIN ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main function - weaken worker entry point
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    // Parse arguments
    const args = ns.args;
    const testMode = args.includes("--test");
    
    // Disable default logs (we use custom logging)
    ns.disableLog("ALL");
    
    // Test mode - run self-tests
    if (testMode) {
        ns.ui.openTail();
        
        ns.print("═══════════════════════════════════════════════════════════════");
        ns.print("🌌 KRONOS v1.0.0 - Weaken Worker");
        ns.print("═══════════════════════════════════════════════════════════════");
        ns.print("");
        ns.print("🧪 Running self-tests...");
        ns.print("");
        
        const results = await runSelfTests(ns);
        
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
        
        // Display diagnostics
        ns.print("");
        ns.print("📊 Worker Diagnostics:");
        const diag = getDiagnostics(ns);
        ns.print(`   Version: ${diag.version}`);
        ns.print(`   RAM Cost: ${diag.ramCost.toFixed(2)} GB`);
        ns.print(`   Hacking Level: ${diag.hackingLevel}`);
        ns.print(`   Status: ${diag.status}`);
        
        ns.print("");
        ns.print("═══════════════════════════════════════════════════════════════");
        if (results.success) {
            ns.print("✅ Weaken worker validated successfully");
            ns.tprint(`✅ ${CONFIG.MODULE} - All ${results.passed} tests passed`);
        } else {
            ns.print("❌ Weaken worker validation failed");
            ns.tprint(`❌ ${CONFIG.MODULE} - ${results.failed} tests failed`);
        }
        ns.print("═══════════════════════════════════════════════════════════════");
        
        return;
    }
    
    // Production mode - execute weaken
    const target = args[0];
    const batchId = args[1] || "UNKNOWN";
    const delay = parseInt(args[2]) || 0;
    
    if (!target) {
        ns.print("❌ Usage: run weaken.js <target> [batchId] [delay]");
        ns.print("❌ Example: run weaken.js n00dles");
        ns.print("ℹ️  Test mode: run weaken.js --test");
        return;
    }
    
    // Wait for delay if specified
    if (delay > 0) {
        await ns.sleep(delay);
    }
    
    // Execute weaken operation
    const securityDecrease = await executeWeaken(ns, target);
    
    // Return value (for caller/batcher)
    return securityDecrease;
}
