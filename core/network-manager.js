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
// ║   📦 Module: Network Manager - Server Discovery & Analysis                  ║
// ║   🎯 Target: Bitburner 2.8.1 | Network Scanning                             ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file network-manager.js
 * @description Network scanning and server discovery system for KRONOS.
 *              Discovers all servers, analyzes capabilities, provides network map.
 * 
 * @module core/network-manager
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 2.5 GB (network scanning + analysis)
 * Dependencies: constants.js, logger.js, math.js
 * Thread Safe: Yes (stateless scanning)
 * State: Cache with TTL
 * Self-Tests: 8 tests (scanning, analysis, filtering, caching)
 * 
 * @exports scanNetwork, getServerList, analyzeServer, refreshCache
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn } from "/lib/logger.js";
import { formatRAM } from "/lib/math.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "NETWORK_MANAGER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Cache settings
    CACHE_TTL_MS: 60000,  // 1 minute cache
    AUTO_REFRESH: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 NETWORK CACHE
// ═══════════════════════════════════════════════════════════════════════════════

const CACHE = {
    servers: [],
    lastScan: 0,
    scanCount: 0
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 CORE SCANNING FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Recursively scan network from a starting server
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Starting server (default: "home")
 * @param {Set} visited - Set of visited servers (internal)
 * @returns {string[]} Array of all discovered server hostnames
 */
export function scanNetwork(ns, hostname = "home", visited = new Set()) {
    // Add current server to visited
    visited.add(hostname);
    
    try {
        // Get neighbors
        const neighbors = ns.scan(hostname);
        
        // Recursively scan neighbors
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                scanNetwork(ns, neighbor, visited);
            }
        }
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Scan error on ${hostname}: ${e.message}`);
    }
    
    // Convert Set to Array
    return Array.from(visited);
}

/**
 * Analyze a server and return detailed information
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {Object|null} Server analysis or null if error
 */
export function analyzeServer(ns, hostname) {
    try {
        const server = ns.getServer(hostname);
        const player = ns.getPlayer();
        
        // Basic info
        const analysis = {
            hostname: hostname,
            
            // Access
            hasAdminRights: server.hasAdminRights,
            backdoorInstalled: server.backdoorInstalled,
            
            // Requirements
            requiredHackingLevel: server.requiredHackingSkill,
            numOpenPortsRequired: server.numOpenPortsRequired,
            openPortCount: server.openPortCount,
            
            // RAM
            maxRam: server.maxRam,
            ramUsed: server.ramUsed,
            ramFree: server.maxRam - server.ramUsed,
            ramUsagePercent: server.maxRam > 0 ? (server.ramUsed / server.maxRam) : 0,
            
            // Security
            hackDifficulty: server.hackDifficulty,
            minDifficulty: server.minDifficulty,
            securityLevel: server.hackDifficulty,
            
            // Money
            moneyAvailable: server.moneyAvailable,
            moneyMax: server.moneyMax,
            moneyPercent: server.moneyMax > 0 ? (server.moneyAvailable / server.moneyMax) : 0,
            
            // Server type
            purchasedByPlayer: server.purchasedByPlayer,
            hostname_isPurchased: hostname.startsWith("pserv-") || server.purchasedByPlayer,
            isHome: hostname === "home",
            
            // Hackability
            canHack: player.skills.hacking >= server.requiredHackingSkill,
            canRoot: server.openPortCount >= server.numOpenPortsRequired,
            
            // Derived flags
            isHackable: server.hasAdminRights && 
                        player.skills.hacking >= server.requiredHackingSkill &&
                        server.moneyMax > 0,
            
            isPrepared: server.hasAdminRights &&
                        server.hackDifficulty === server.minDifficulty &&
                        server.moneyAvailable === server.moneyMax,
            
            isRamHost: server.maxRam >= 8, // At least 8GB for hosting
            
            // Organization info
            organization: server.organizationName || ""
        };
        
        return analysis;
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Analysis error on ${hostname}: ${e.message}`);
        return null;
    }
}

/**
 * Get complete network server list with analysis
 * @param {NS} ns - Netscript object
 * @param {boolean} forceRefresh - Force cache refresh
 * @returns {Object[]} Array of analyzed servers
 */
export function getServerList(ns, forceRefresh = false) {
    // Check cache
    const cacheAge = Date.now() - CACHE.lastScan;
    
    if (!forceRefresh && cacheAge < CONFIG.CACHE_TTL_MS && CACHE.servers.length > 0) {
        debug(ns, CONFIG.MODULE, `Using cached server list (age: ${(cacheAge / 1000).toFixed(1)}s)`);
        return CACHE.servers;
    }
    
    // Scan network
    debug(ns, CONFIG.MODULE, "Scanning network...");
    const hostnames = scanNetwork(ns);
    
    // Analyze all servers
    const servers = [];
    for (const hostname of hostnames) {
        const analysis = analyzeServer(ns, hostname);
        if (analysis) {
            servers.push(analysis);
        }
    }
    
    // Update cache
    CACHE.servers = servers;
    CACHE.lastScan = Date.now();
    CACHE.scanCount++;
    
    info(ns, CONFIG.MODULE, `Network scan complete: ${servers.length} servers discovered`);
    
    return servers;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 FILTERING & QUERIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get all hackable servers (have root, meet requirements, have money)
 * @param {NS} ns - Netscript object
 * @returns {Object[]} Array of hackable servers
 */
export function getHackableServers(ns) {
    const servers = getServerList(ns);
    return servers.filter(s => s.isHackable);
}

/**
 * Get all servers with available RAM for hosting workers
 * @param {NS} ns - Netscript object
 * @param {number} minRam - Minimum free RAM required (GB)
 * @returns {Object[]} Array of RAM hosts
 */
export function getRamHosts(ns, minRam = 0) {
    const servers = getServerList(ns);
    return servers
        .filter(s => s.isRamHost && s.ramFree >= minRam)
        .sort((a, b) => b.ramFree - a.ramFree); // Sort by most RAM first
}

/**
 * Get all purchased servers
 * @param {NS} ns - Netscript object
 * @returns {Object[]} Array of purchased servers
 */
export function getPurchasedServers(ns) {
    const servers = getServerList(ns);
    return servers.filter(s => s.hostname_isPurchased && !s.isHome);
}

/**
 * Get servers that need rooting
 * @param {NS} ns - Netscript object
 * @returns {Object[]} Array of servers without root
 */
export function getServersNeedingRoot(ns) {
    const servers = getServerList(ns);
    return servers.filter(s => !s.hasAdminRights && s.canRoot);
}

/**
 * Get servers by RAM capacity
 * @param {NS} ns - Netscript object
 * @param {number} minRam - Minimum RAM (GB)
 * @param {number} maxRam - Maximum RAM (GB, optional)
 * @returns {Object[]} Array of servers in RAM range
 */
export function getServersByRam(ns, minRam, maxRam = Infinity) {
    const servers = getServerList(ns);
    return servers.filter(s => s.maxRam >= minRam && s.maxRam <= maxRam);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 NETWORK STATISTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get network-wide statistics
 * @param {NS} ns - Netscript object
 * @returns {Object} Network statistics
 */
export function getNetworkStats(ns) {
    const servers = getServerList(ns);
    
    const stats = {
        totalServers: servers.length,
        hackableServers: servers.filter(s => s.isHackable).length,
        rootedServers: servers.filter(s => s.hasAdminRights).length,
        purchasedServers: servers.filter(s => s.hostname_isPurchased && !s.isHome).length,
        
        // RAM totals
        totalRam: servers.reduce((sum, s) => sum + s.maxRam, 0),
        usedRam: servers.reduce((sum, s) => sum + s.ramUsed, 0),
        freeRam: servers.reduce((sum, s) => sum + s.ramFree, 0),
        
        // Money totals
        totalMoneyAvailable: servers.reduce((sum, s) => sum + s.moneyAvailable, 0),
        totalMoneyMax: servers.reduce((sum, s) => sum + s.moneyMax, 0),
        
        // Prepared servers
        preparedServers: servers.filter(s => s.isPrepared).length
    };
    
    stats.ramUsagePercent = stats.totalRam > 0 ? (stats.usedRam / stats.totalRam) : 0;
    stats.moneyPercent = stats.totalMoneyMax > 0 ? (stats.totalMoneyAvailable / stats.totalMoneyMax) : 0;
    
    return stats;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔄 CACHE MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Force refresh network cache
 * @param {NS} ns - Netscript object
 * @returns {Object[]} Fresh server list
 */
export function refreshCache(ns) {
    return getServerList(ns, true);
}

/**
 * Clear network cache
 */
export function clearCache() {
    CACHE.servers = [];
    CACHE.lastScan = 0;
}

/**
 * Get cache info
 * @returns {Object} Cache information
 */
export function getCacheInfo() {
    return {
        servers: CACHE.servers.length,
        lastScan: CACHE.lastScan,
        age: Date.now() - CACHE.lastScan,
        scanCount: CACHE.scanCount,
        ttl: CONFIG.CACHE_TTL_MS
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the network-manager module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const cacheInfo = getCacheInfo();
    const stats = CACHE.servers.length > 0 ? getNetworkStats(ns) : null;
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Cache status
        cache: cacheInfo,
        
        // Network stats (if available)
        networkStats: stats,
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate network-manager functionality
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
    
    // Test 1: Basic network scan
    try {
        const servers = scanNetwork(ns);
        
        if (!Array.isArray(servers)) throw new Error("scanNetwork should return array");
        if (servers.length === 0) throw new Error("No servers found");
        if (!servers.includes("home")) throw new Error("'home' not in server list");
        
        results.tests.push({ name: "Basic network scan", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Basic network scan", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Server analysis
    try {
        const analysis = analyzeServer(ns, "home");
        
        if (!analysis) throw new Error("Analysis returned null");
        if (!analysis.hostname) throw new Error("Missing hostname");
        if (typeof analysis.maxRam !== "number") throw new Error("Invalid maxRam");
        if (typeof analysis.isHackable !== "boolean") throw new Error("Invalid isHackable");
        
        results.tests.push({ name: "Server analysis", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Server analysis", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Get server list
    try {
        const servers = getServerList(ns, true);
        
        if (!Array.isArray(servers)) throw new Error("getServerList should return array");
        if (servers.length === 0) throw new Error("No servers in list");
        
        // Check first server has required fields
        const first = servers[0];
        if (!first.hostname) throw new Error("Missing hostname");
        if (typeof first.maxRam !== "number") throw new Error("Invalid maxRam");
        
        results.tests.push({ name: "Get server list", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get server list", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Cache functionality
    try {
        clearCache();
        
        const cacheInfo1 = getCacheInfo();
        if (cacheInfo1.servers !== 0) throw new Error("Cache not cleared");
        
        getServerList(ns, true);
        
        const cacheInfo2 = getCacheInfo();
        if (cacheInfo2.servers === 0) throw new Error("Cache not populated");
        if (cacheInfo2.scanCount === 0) throw new Error("Scan count not incremented");
        
        results.tests.push({ name: "Cache functionality", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Cache functionality", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Filtering functions
    try {
        const hackable = getHackableServers(ns);
        const ramHosts = getRamHosts(ns);
        const purchased = getPurchasedServers(ns);
        
        if (!Array.isArray(hackable)) throw new Error("getHackableServers should return array");
        if (!Array.isArray(ramHosts)) throw new Error("getRamHosts should return array");
        if (!Array.isArray(purchased)) throw new Error("getPurchasedServers should return array");
        
        results.tests.push({ name: "Filtering functions", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Filtering functions", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Network statistics
    try {
        const stats = getNetworkStats(ns);
        
        if (!stats) throw new Error("getNetworkStats returned null");
        if (typeof stats.totalServers !== "number") throw new Error("Invalid totalServers");
        if (typeof stats.totalRam !== "number") throw new Error("Invalid totalRam");
        if (stats.totalServers === 0) throw new Error("No servers in stats");
        
        results.tests.push({ name: "Network statistics", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Network statistics", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: RAM filtering
    try {
        const servers8GB = getServersByRam(ns, 8);
        const servers32GB = getServersByRam(ns, 32);
        
        if (!Array.isArray(servers8GB)) throw new Error("getServersByRam should return array");
        if (!Array.isArray(servers32GB)) throw new Error("getServersByRam should return array");
        
        // 8GB filter should have >= servers than 32GB filter
        if (servers8GB.length < servers32GB.length) {
            throw new Error("8GB filter should have more servers than 32GB filter");
        }
        
        results.tests.push({ name: "RAM filtering", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM filtering", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (!diag.cache) throw new Error("Missing cache info");
        if (!diag.networkStats) throw new Error("Missing network stats");
        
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
 * Main function - runs self-tests and displays network info
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Network Manager");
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
    
    // Display network statistics
    ns.print("");
    ns.print("📊 Network Statistics:");
    const stats = getNetworkStats(ns);
    ns.print(`   Total Servers: ${stats.totalServers}`);
    ns.print(`   Hackable: ${stats.hackableServers}`);
    ns.print(`   Rooted: ${stats.rootedServers}`);
    ns.print(`   Purchased: ${stats.purchasedServers}`);
    ns.print(`   Total RAM: ${formatRAM(stats.totalRam)}`);
    ns.print(`   Free RAM: ${formatRAM(stats.freeRam)} (${(stats.ramUsagePercent * 100).toFixed(1)}% used)`);
    ns.print(`   Total Money: $${stats.totalMoneyAvailable.toFixed(2)} / $${stats.totalMoneyMax.toFixed(2)}`);
    
    // Display cache info
    ns.print("");
    ns.print("💾 Cache Info:");
    const cache = getCacheInfo();
    ns.print(`   Servers Cached: ${cache.servers}`);
    ns.print(`   Last Scan: ${(cache.age / 1000).toFixed(1)}s ago`);
    ns.print(`   Total Scans: ${cache.scanCount}`);
    ns.print(`   TTL: ${(cache.ttl / 1000).toFixed(0)}s`);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Network manager module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
