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
// ║   📦 Module: IPC Port Communication Handler                                 ║
// ║   🎯 Target: Bitburner 2.8.1 | 20-Port Message Bus                          ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file ports.js
 * @description IPC (Inter-Process Communication) port handler for KRONOS.
 *              Provides safe, typed communication between all system modules
 *              using Bitburner's 20-port system with JSON serialization.
 * 
 * @module lib/ports
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (pure helper functions, NS passed as parameter)
 * Dependencies: constants.js
 * Thread Safe: Yes (each NS instance isolated)
 * State: Stateless (all state in Bitburner ports)
 * Self-Tests: 7 tests (write, read, peek, clear, validation, JSON, error handling)
 * 
 * @exports writePort, readPort, peekPort, clearPort, tryWritePort, getPortStats
 */

import { PORTS, DEBUG } from "/lib/constants.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "PORTS",
    DEBUG: false,           // Set by DEBUG.TRACE_PORTS at runtime
    SAFE_MODE: true,        // Validate all port operations
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 STATISTICS TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const STATS = {
    messagesWritten: 0,
    messagesRead: 0,
    messagesPeeked: 0,
    portsCleared: 0,
    jsonErrors: 0,
    portErrors: 0,
    lastError: null,
    startTime: Date.now()
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Validate port number
 * @param {number} portNumber - Port number to validate
 * @returns {boolean} True if valid
 */
function isValidPort(portNumber) {
    return Number.isInteger(portNumber) && portNumber >= 1 && portNumber <= 20;
}

/**
 * Get port name from number
 * @param {number} portNumber - Port number
 * @returns {string} Port name or "UNKNOWN"
 */
function getPortName(portNumber) {
    for (const [name, num] of Object.entries(PORTS)) {
        if (num === portNumber && name !== "META") {
            return name;
        }
    }
    return "UNKNOWN";
}

/**
 * Log port operation (if trace enabled)
 * @param {NS} ns - Netscript object
 * @param {string} operation - Operation name
 * @param {number} portNumber - Port number
 * @param {any} data - Data being sent/received
 */
function tracePort(ns, operation, portNumber, data = null) {
    if (DEBUG.TRACE_PORTS && DEBUG.LEVEL >= DEBUG.LEVELS.TRACE) {
        const portName = getPortName(portNumber);
        const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
        
        if (data !== null) {
            const preview = typeof data === 'string' 
                ? data.substring(0, 50) + (data.length > 50 ? "..." : "")
                : JSON.stringify(data).substring(0, 50);
            ns.print(`[${timestamp}] [PORT] ${operation} → ${portName}(${portNumber}): ${preview}`);
        } else {
            ns.print(`[${timestamp}] [PORT] ${operation} → ${portName}(${portNumber})`);
        }
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 CORE PORT FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Write data to a port with automatic JSON serialization
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @param {any} data - Data to write (will be JSON serialized)
 * @returns {boolean} True if successful
 * 
 * @example
 * writePort(ns, PORTS.SYSTEM_BUS, { type: "STATUS", status: "OK" });
 */
export function writePort(ns, portNumber, data) {
    try {
        // Validation
        if (!isValidPort(portNumber)) {
            STATS.portErrors++;
            STATS.lastError = `Invalid port number: ${portNumber}`;
            return false;
        }
        
        // Serialize to JSON
        let serialized;
        try {
            serialized = JSON.stringify(data);
        } catch (e) {
            STATS.jsonErrors++;
            STATS.lastError = `JSON serialization failed: ${e.message}`;
            return false;
        }
        
        // Write to port
        const handle = ns.getPortHandle(portNumber);
        handle.write(serialized);
        
        // Track statistics
        STATS.messagesWritten++;
        
        // Trace if enabled
        tracePort(ns, "WRITE", portNumber, data);
        
        return true;
        
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port write error: ${e.message}`;
        return false;
    }
}

/**
 * Read data from a port with automatic JSON deserialization
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @returns {any|null} Deserialized data or null if empty/error
 * 
 * @example
 * const message = readPort(ns, PORTS.SYSTEM_BUS);
 * if (message && message.type === "STATUS") { ... }
 */
export function readPort(ns, portNumber) {
    try {
        // Validation
        if (!isValidPort(portNumber)) {
            STATS.portErrors++;
            STATS.lastError = `Invalid port number: ${portNumber}`;
            return null;
        }
        
        // Read from port
        const handle = ns.getPortHandle(portNumber);
        const raw = handle.read();
        
        // Check if empty
        if (raw === "NULL PORT DATA") {
            return null;
        }
        
        // Deserialize JSON
        let data;
        try {
            data = JSON.parse(raw);
        } catch (e) {
            STATS.jsonErrors++;
            STATS.lastError = `JSON deserialization failed: ${e.message}`;
            return null;
        }
        
        // Track statistics
        STATS.messagesRead++;
        
        // Trace if enabled
        tracePort(ns, "READ", portNumber, data);
        
        return data;
        
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port read error: ${e.message}`;
        return null;
    }
}

/**
 * Peek at port data without consuming it
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @returns {any|null} Deserialized data or null if empty/error
 * 
 * @example
 * const nextMessage = peekPort(ns, PORTS.BATCH_QUEUE);
 * if (nextMessage) { ... }
 */
export function peekPort(ns, portNumber) {
    try {
        // Validation
        if (!isValidPort(portNumber)) {
            STATS.portErrors++;
            STATS.lastError = `Invalid port number: ${portNumber}`;
            return null;
        }
        
        // Peek at port
        const handle = ns.getPortHandle(portNumber);
        const raw = handle.peek();
        
        // Check if empty
        if (raw === "NULL PORT DATA") {
            return null;
        }
        
        // Deserialize JSON
        let data;
        try {
            data = JSON.parse(raw);
        } catch (e) {
            STATS.jsonErrors++;
            STATS.lastError = `JSON deserialization failed: ${e.message}`;
            return null;
        }
        
        // Track statistics
        STATS.messagesPeeked++;
        
        // Trace if enabled
        tracePort(ns, "PEEK", portNumber, data);
        
        return data;
        
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port peek error: ${e.message}`;
        return null;
    }
}

/**
 * Clear all data from a port
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @returns {boolean} True if successful
 * 
 * @example
 * clearPort(ns, PORTS.DEBUG_BUS);
 */
export function clearPort(ns, portNumber) {
    try {
        // Validation
        if (!isValidPort(portNumber)) {
            STATS.portErrors++;
            STATS.lastError = `Invalid port number: ${portNumber}`;
            return false;
        }
        
        // Clear port
        const handle = ns.getPortHandle(portNumber);
        handle.clear();
        
        // Track statistics
        STATS.portsCleared++;
        
        // Trace if enabled
        tracePort(ns, "CLEAR", portNumber);
        
        return true;
        
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port clear error: ${e.message}`;
        return false;
    }
}

/**
 * Try to write to port (non-blocking, fails if port full)
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @param {any} data - Data to write
 * @returns {boolean} True if successful, false if port full or error
 * 
 * @example
 * if (!tryWritePort(ns, PORTS.BATCH_QUEUE, batch)) {
 *     ns.print("Queue full, waiting...");
 * }
 */
export function tryWritePort(ns, portNumber, data) {
    try {
        // Validation
        if (!isValidPort(portNumber)) {
            STATS.portErrors++;
            STATS.lastError = `Invalid port number: ${portNumber}`;
            return false;
        }
        
        // Check if port is full
        const handle = ns.getPortHandle(portNumber);
        if (handle.full()) {
            return false;
        }
        
        // Serialize to JSON
        let serialized;
        try {
            serialized = JSON.stringify(data);
        } catch (e) {
            STATS.jsonErrors++;
            STATS.lastError = `JSON serialization failed: ${e.message}`;
            return false;
        }
        
        // Try to write
        const success = handle.tryWrite(serialized);
        
        if (success) {
            STATS.messagesWritten++;
            tracePort(ns, "TRY_WRITE", portNumber, data);
        }
        
        return success;
        
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port tryWrite error: ${e.message}`;
        return false;
    }
}

/**
 * Check if port is empty
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @returns {boolean} True if empty
 */
export function isPortEmpty(ns, portNumber) {
    try {
        if (!isValidPort(portNumber)) {
            return true;
        }
        const handle = ns.getPortHandle(portNumber);
        return handle.empty();
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port empty check error: ${e.message}`;
        return true;
    }
}

/**
 * Check if port is full
 * @param {NS} ns - Netscript object
 * @param {number} portNumber - Port number (1-20)
 * @returns {boolean} True if full
 */
export function isPortFull(ns, portNumber) {
    try {
        if (!isValidPort(portNumber)) {
            return false;
        }
        const handle = ns.getPortHandle(portNumber);
        return handle.full();
    } catch (e) {
        STATS.portErrors++;
        STATS.lastError = `Port full check error: ${e.message}`;
        return false;
    }
}

/**
 * Get port statistics
 * @param {number} portNumber - Optional specific port number
 * @returns {Object} Port statistics
 */
export function getPortStats(portNumber = null) {
    if (portNumber !== null) {
        return {
            portNumber,
            portName: getPortName(portNumber),
            valid: isValidPort(portNumber)
        };
    }
    
    return {
        ...STATS,
        uptime: Date.now() - STATS.startTime,
        totalOperations: STATS.messagesWritten + STATS.messagesRead + 
                        STATS.messagesPeeked + STATS.portsCleared
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the ports module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    const uptime = Date.now() - STATS.startTime;
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        uptime: uptime,
        
        // Statistics
        messagesWritten: STATS.messagesWritten,
        messagesRead: STATS.messagesRead,
        messagesPeeked: STATS.messagesPeeked,
        portsCleared: STATS.portsCleared,
        totalOperations: STATS.messagesWritten + STATS.messagesRead + 
                        STATS.messagesPeeked + STATS.portsCleared,
        
        // Errors
        jsonErrors: STATS.jsonErrors,
        portErrors: STATS.portErrors,
        totalErrors: STATS.jsonErrors + STATS.portErrors,
        lastError: STATS.lastError,
        
        // Performance
        operationsPerSecond: uptime > 0 
            ? ((STATS.messagesWritten + STATS.messagesRead) / (uptime / 1000)).toFixed(2)
            : 0,
        
        // Status
        status: STATS.portErrors === 0 && STATS.jsonErrors === 0 
            ? "operational" 
            : "degraded",
        healthy: STATS.portErrors < 10 && STATS.jsonErrors < 10
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate port functionality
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
    
    const TEST_PORT = PORTS.DEBUG_BUS;  // Use debug bus for testing
    
    // Test 1: Port number validation
    try {
        if (!isValidPort(1)) throw new Error("Port 1 should be valid");
        if (!isValidPort(20)) throw new Error("Port 20 should be valid");
        if (isValidPort(0)) throw new Error("Port 0 should be invalid");
        if (isValidPort(21)) throw new Error("Port 21 should be invalid");
        if (isValidPort(-1)) throw new Error("Port -1 should be invalid");
        results.tests.push({ name: "Port validation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Port validation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Write and read
    try {
        const testData = { test: true, value: 42, timestamp: Date.now() };
        clearPort(ns, TEST_PORT);
        
        if (!writePort(ns, TEST_PORT, testData)) throw new Error("Write failed");
        
        const readData = readPort(ns, TEST_PORT);
        if (!readData) throw new Error("Read returned null");
        if (readData.test !== true) throw new Error("Data mismatch: test");
        if (readData.value !== 42) throw new Error("Data mismatch: value");
        
        results.tests.push({ name: "Write and read", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Write and read", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Peek (non-destructive read)
    try {
        const testData = { peek: "test" };
        clearPort(ns, TEST_PORT);
        writePort(ns, TEST_PORT, testData);
        
        const peeked1 = peekPort(ns, TEST_PORT);
        const peeked2 = peekPort(ns, TEST_PORT);
        
        if (!peeked1 || !peeked2) throw new Error("Peek returned null");
        if (peeked1.peek !== "test") throw new Error("Peek data mismatch");
        if (peeked2.peek !== "test") throw new Error("Peek is destructive");
        
        // Verify data still in port
        const readData = readPort(ns, TEST_PORT);
        if (!readData || readData.peek !== "test") throw new Error("Peek consumed data");
        
        results.tests.push({ name: "Peek non-destructive", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Peek non-destructive", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Clear port
    try {
        clearPort(ns, TEST_PORT);
        writePort(ns, TEST_PORT, { clear: "test" });
        
        if (isPortEmpty(ns, TEST_PORT)) throw new Error("Port should not be empty");
        
        clearPort(ns, TEST_PORT);
        
        if (!isPortEmpty(ns, TEST_PORT)) throw new Error("Port should be empty after clear");
        
        const readAfterClear = readPort(ns, TEST_PORT);
        if (readAfterClear !== null) throw new Error("Port should be empty");
        
        results.tests.push({ name: "Clear port", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Clear port", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: JSON serialization/deserialization
    try {
        const complexData = {
            string: "test",
            number: 123.456,
            boolean: true,
            null: null,
            array: [1, 2, 3],
            object: { nested: "value" }
        };
        
        clearPort(ns, TEST_PORT);
        writePort(ns, TEST_PORT, complexData);
        const readData = readPort(ns, TEST_PORT);
        
        if (!readData) throw new Error("Read failed");
        if (readData.string !== "test") throw new Error("String mismatch");
        if (readData.number !== 123.456) throw new Error("Number mismatch");
        if (readData.boolean !== true) throw new Error("Boolean mismatch");
        if (readData.null !== null) throw new Error("Null mismatch");
        if (readData.array.length !== 3) throw new Error("Array mismatch");
        if (readData.object.nested !== "value") throw new Error("Object mismatch");
        
        results.tests.push({ name: "JSON serialization", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "JSON serialization", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Error handling (invalid port)
    try {
        const invalidWrite = writePort(ns, 999, { invalid: true });
        if (invalidWrite) throw new Error("Should reject invalid port");
        
        const invalidRead = readPort(ns, -5);
        if (invalidRead !== null) throw new Error("Should return null for invalid port");
        
        results.tests.push({ name: "Error handling", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Error handling", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Port name resolution
    try {
        const name1 = getPortName(PORTS.SYSTEM_BUS);
        if (name1 !== "SYSTEM_BUS") throw new Error(`Expected SYSTEM_BUS, got ${name1}`);
        
        const name20 = getPortName(PORTS.EMERGENCY_SHUTDOWN);
        if (name20 !== "EMERGENCY_SHUTDOWN") throw new Error(`Expected EMERGENCY_SHUTDOWN, got ${name20}`);
        
        const nameUnknown = getPortName(999);
        if (nameUnknown !== "UNKNOWN") throw new Error("Should return UNKNOWN for invalid port");
        
        results.tests.push({ name: "Port name resolution", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Port name resolution", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Clean up
    clearPort(ns, TEST_PORT);
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.passed / (results.passed + results.failed);
    
    return results;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 MAIN (for testing)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main function - runs self-tests when executed directly
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Ports Module");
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
    ns.print(`   Total Operations: ${diag.totalOperations}`);
    ns.print(`   Errors: ${diag.totalErrors} (JSON: ${diag.jsonErrors}, Port: ${diag.portErrors})`);
    ns.print(`   Operations/sec: ${diag.operationsPerSecond}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Port usage example
    ns.print("");
    ns.print("📝 Usage Example:");
    ns.print("");
    ns.print("// Write message");
    ns.print(`writePort(ns, PORTS.SYSTEM_BUS, { type: "STATUS", msg: "OK" });`);
    ns.print("");
    ns.print("// Read message");
    ns.print(`const msg = readPort(ns, PORTS.SYSTEM_BUS);`);
    ns.print("");
    ns.print("// Peek without consuming");
    ns.print(`const next = peekPort(ns, PORTS.BATCH_QUEUE);`);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Ports module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
