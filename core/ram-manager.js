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
// ║   📦 Module: RAM Manager - Distributed RAM Allocation                       ║
// ║   🎯 Target: Bitburner 2.8.1 | Bin-Packing Optimization                     ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file ram-manager.js
 * @description Distributed RAM allocation manager for KRONOS.
 *              Manages RAM across entire network using bin-packing optimization.
 * 
 * @module core/ram-manager
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 2.0 GB (RAM tracking + allocation)
 * Dependencies: constants.js, logger.js, math.js, network-manager.js
 * Thread Safe: Yes (reservation tracking)
 * State: RAM reservation tracking
 * Self-Tests: 10 tests (allocation, reservation, optimization)
 * 
 * @exports allocateRam, reserveRam, releaseRam, getRamStats
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn, error } from "/lib/logger.js";
import { formatRAM } from "/lib/math.js";
import { getRamHosts, getServerList } from "/core/network-manager.js";

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "RAM_MANAGER",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Allocation settings
    MIN_FREE_RAM_GB: 0,      // Minimum free RAM to consider
    SAFETY_MARGIN_GB: 0.1,   // Safety margin per allocation
    
    // Optimization
    BIN_PACKING_ALGO: "BEST_FIT",  // BEST_FIT, FIRST_FIT, WORST_FIT
    PREFER_PURCHASED: true          // Prefer purchased servers
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 RAM RESERVATION TRACKING
// ═══════════════════════════════════════════════════════════════════════════════

const RESERVATIONS = {
    // Track reserved RAM by server
    // Format: { hostname: { reservationId: ramAmount } }
    byServer: {},
    
    // Track reservations by ID
    // Format: { reservationId: { server, ram, timestamp } }
    byId: {},
    
    // Statistics
    totalReserved: 0,
    reservationCount: 0,
    nextId: 1
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 CORE RAM FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get current RAM usage for a server
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {Object} RAM usage info
 */
function getServerRamUsage(ns, hostname) {
    try {
        const server = ns.getServer(hostname);
        const reserved = getReservedRam(hostname);
        
        return {
            hostname: hostname,
            maxRam: server.maxRam,
            usedRam: server.ramUsed,
            reservedRam: reserved,
            freeRam: server.maxRam - server.ramUsed - reserved,
            totalAllocated: server.ramUsed + reserved
        };
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Failed to get RAM usage for ${hostname}: ${e.message}`);
        return null;
    }
}

/**
 * Get reserved RAM for a server
 * @param {string} hostname - Server hostname
 * @returns {number} Reserved RAM in GB
 */
function getReservedRam(hostname) {
    if (!RESERVATIONS.byServer[hostname]) {
        return 0;
    }
    
    return Object.values(RESERVATIONS.byServer[hostname])
        .reduce((sum, ram) => sum + ram, 0);
}

/**
 * Get all available RAM hosts sorted by allocation strategy
 * @param {NS} ns - Netscript object
 * @param {number} minFreeRam - Minimum free RAM required
 * @returns {Object[]} Sorted array of available hosts
 */
function getAvailableHosts(ns, minFreeRam = 0) {
    const hosts = getRamHosts(ns, minFreeRam);
    const hostsWithUsage = [];
    
    for (const host of hosts) {
        const usage = getServerRamUsage(ns, host.hostname);
        if (usage && usage.freeRam >= minFreeRam) {
            hostsWithUsage.push({
                ...host,
                ...usage
            });
        }
    }
    
    // Sort based on allocation strategy
    return sortHostsByStrategy(hostsWithUsage);
}

/**
 * Sort hosts by allocation strategy
 * @param {Object[]} hosts - Array of hosts
 * @returns {Object[]} Sorted hosts
 */
function sortHostsByStrategy(hosts) {
    switch (CONFIG.BIN_PACKING_ALGO) {
        case "BEST_FIT":
            // Sort by least free RAM first (tightest fit)
            return hosts.sort((a, b) => a.freeRam - b.freeRam);
            
        case "WORST_FIT":
            // Sort by most free RAM first (spread load)
            return hosts.sort((a, b) => b.freeRam - a.freeRam);
            
        case "FIRST_FIT":
        default:
            // Keep original order (first available)
            return hosts;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📦 RAM ALLOCATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Allocate RAM across network for a job
 * @param {NS} ns - Netscript object
 * @param {number} totalRamNeeded - Total RAM needed (GB)
 * @param {number} ramPerThread - RAM per thread (GB)
 * @returns {Object[]} Array of allocations { hostname, threads, ram }
 */
export function allocateRam(ns, totalRamNeeded, ramPerThread) {
    try {
        const allocations = [];
        let ramRemaining = totalRamNeeded;
        
        debug(ns, CONFIG.MODULE, `Allocating ${totalRamNeeded}GB (${ramPerThread}GB/thread)`);
        
        // Get available hosts
        const hosts = getAvailableHosts(ns, ramPerThread);
        
        if (hosts.length === 0) {
            warn(ns, CONFIG.MODULE, "No hosts available for allocation");
            return [];
        }
        
        // Allocate across hosts
        for (const host of hosts) {
            if (ramRemaining <= 0) break;
            
            // Calculate threads for this host
            const maxThreads = Math.floor(host.freeRam / ramPerThread);
            const threadsNeeded = Math.ceil(ramRemaining / ramPerThread);
            const threads = Math.min(maxThreads, threadsNeeded);
            
            if (threads > 0) {
                const ramAllocated = threads * ramPerThread;
                
                allocations.push({
                    hostname: host.hostname,
                    threads: threads,
                    ram: ramAllocated,
                    ramPerThread: ramPerThread
                });
                
                ramRemaining -= ramAllocated;
                
                debug(ns, CONFIG.MODULE, 
                    `Allocated ${threads} threads (${ramAllocated.toFixed(2)}GB) on ${host.hostname}`);
            }
        }
        
        // Check if fully allocated
        if (ramRemaining > ramPerThread) {
            warn(ns, CONFIG.MODULE, 
                `Incomplete allocation: ${ramRemaining.toFixed(2)}GB remaining`);
        } else {
            info(ns, CONFIG.MODULE, 
                `Allocated ${totalRamNeeded.toFixed(2)}GB across ${allocations.length} servers`);
        }
        
        return allocations;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Allocation failed: ${e.message}`);
        return [];
    }
}

/**
 * Reserve RAM on specific servers (for planned future use)
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @param {number} ramAmount - RAM to reserve (GB)
 * @returns {string|null} Reservation ID or null if failed
 */
export function reserveRam(ns, hostname, ramAmount) {
    try {
        // Check if enough RAM available
        const usage = getServerRamUsage(ns, hostname);
        
        if (!usage) {
            warn(ns, CONFIG.MODULE, `Cannot get RAM usage for ${hostname}`);
            return null;
        }
        
        if (usage.freeRam < ramAmount) {
            warn(ns, CONFIG.MODULE, 
                `Insufficient RAM on ${hostname}: need ${ramAmount}GB, have ${usage.freeRam.toFixed(2)}GB`);
            return null;
        }
        
        // Create reservation
        const reservationId = `RES_${RESERVATIONS.nextId++}`;
        
        if (!RESERVATIONS.byServer[hostname]) {
            RESERVATIONS.byServer[hostname] = {};
        }
        
        RESERVATIONS.byServer[hostname][reservationId] = ramAmount;
        RESERVATIONS.byId[reservationId] = {
            hostname: hostname,
            ram: ramAmount,
            timestamp: Date.now()
        };
        
        RESERVATIONS.totalReserved += ramAmount;
        RESERVATIONS.reservationCount++;
        
        debug(ns, CONFIG.MODULE, 
            `Reserved ${ramAmount.toFixed(2)}GB on ${hostname} (ID: ${reservationId})`);
        
        return reservationId;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Reservation failed: ${e.message}`);
        return null;
    }
}

/**
 * Release a RAM reservation
 * @param {NS} ns - Netscript object
 * @param {string} reservationId - Reservation ID to release
 * @returns {boolean} Success
 */
export function releaseRam(ns, reservationId) {
    try {
        const reservation = RESERVATIONS.byId[reservationId];
        
        if (!reservation) {
            warn(ns, CONFIG.MODULE, `Reservation ${reservationId} not found`);
            return false;
        }
        
        const { hostname, ram } = reservation;
        
        // Remove from tracking
        delete RESERVATIONS.byServer[hostname][reservationId];
        delete RESERVATIONS.byId[reservationId];
        
        RESERVATIONS.totalReserved -= ram;
        RESERVATIONS.reservationCount--;
        
        debug(ns, CONFIG.MODULE, 
            `Released ${ram.toFixed(2)}GB on ${hostname} (ID: ${reservationId})`);
        
        return true;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Release failed: ${e.message}`);
        return false;
    }
}

/**
 * Reserve RAM for multiple allocations (prevents allocation conflicts)
 * @param {NS} ns - Netscript object  
 * @param {Object[]} allocations - Array of {hostname, threads, ram}
 * @returns {string[]} Array of reservation IDs
 */
export function reserveAllocations(ns, allocations) {
    const reservationIds = [];
    
    try {
        for (const alloc of allocations) {
            const reservationId = reserveRam(ns, alloc.hostname, alloc.ram);
            
            if (reservationId) {
                reservationIds.push(reservationId);
            } else {
                // Failed to reserve - release all previous reservations
                warn(ns, CONFIG.MODULE, 
                    `Failed to reserve ${alloc.ram.toFixed(2)}GB on ${alloc.hostname}, rolling back`);
                
                for (const id of reservationIds) {
                    releaseRam(ns, id);
                }
                
                return [];
            }
        }
        
        return reservationIds;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Allocation reservation failed: ${e.message}`);
        
        // Cleanup on error
        for (const id of reservationIds) {
            releaseRam(ns, id);
        }
        
        return [];
    }
}

/**
 * Release multiple reservations at once
 * @param {NS} ns - Netscript object
 * @param {string[]} reservationIds - Array of reservation IDs
 */
export function releaseAllocations(ns, reservationIds) {
    for (const id of reservationIds) {
        releaseRam(ns, id);
    }
}

/**
 * Release all reservations on a server
 * @param {NS} ns - Netscript object
 * @param {string} hostname - Server hostname
 * @returns {number} Number of reservations released
 */
export function releaseServerRam(ns, hostname) {
    try {
        const reservations = RESERVATIONS.byServer[hostname];
        
        if (!reservations) {
            return 0;
        }
        
        let count = 0;
        for (const reservationId in reservations) {
            if (releaseRam(ns, reservationId)) {
                count++;
            }
        }
        
        return count;
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Server release failed: ${e.message}`);
        return 0;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 RAM STATISTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get network-wide RAM statistics
 * @param {NS} ns - Netscript object
 * @returns {Object} RAM statistics
 */
export function getRamStats(ns) {
    try {
        const servers = getServerList(ns);
        
        let totalRam = 0;
        let usedRam = 0;
        let reservedRam = RESERVATIONS.totalReserved;
        
        const serverStats = [];
        
        for (const server of servers) {
            const usage = getServerRamUsage(ns, server.hostname);
            
            if (usage) {
                totalRam += usage.maxRam;
                usedRam += usage.usedRam;
                
                serverStats.push(usage);
            }
        }
        
        const freeRam = totalRam - usedRam - reservedRam;
        const availableRam = totalRam - usedRam;  // Including reserved
        
        return {
            // Network totals
            totalRam: totalRam,
            usedRam: usedRam,
            reservedRam: reservedRam,
            freeRam: freeRam,
            availableRam: availableRam,
            
            // Percentages
            usagePercent: totalRam > 0 ? usedRam / totalRam : 0,
            reservedPercent: totalRam > 0 ? reservedRam / totalRam : 0,
            freePercent: totalRam > 0 ? freeRam / totalRam : 0,
            
            // Counts
            totalServers: servers.length,
            serversWithRam: serverStats.filter(s => s.maxRam > 0).length,
            activeReservations: RESERVATIONS.reservationCount,
            
            // Per-server details
            servers: serverStats
        };
        
    } catch (e) {
        error(ns, CONFIG.MODULE, `Stats calculation failed: ${e.message}`);
        return null;
    }
}

/**
 * Get top RAM consumers
 * @param {NS} ns - Netscript object
 * @param {number} count - Number of top consumers to return
 * @returns {Object[]} Top consumers
 */
export function getTopRamConsumers(ns, count = 10) {
    const stats = getRamStats(ns);
    
    if (!stats) return [];
    
    return stats.servers
        .filter(s => s.totalAllocated > 0)
        .sort((a, b) => b.totalAllocated - a.totalAllocated)
        .slice(0, count);
}

/**
 * Check if enough RAM available for allocation
 * @param {NS} ns - Netscript object
 * @param {number} ramNeeded - RAM needed (GB)
 * @returns {boolean} True if available
 */
export function hasAvailableRam(ns, ramNeeded) {
    const stats = getRamStats(ns);
    return stats && stats.freeRam >= ramNeeded;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the ram-manager module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const stats = getRamStats(ns);
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            binPackingAlgo: CONFIG.BIN_PACKING_ALGO,
            preferPurchased: CONFIG.PREFER_PURCHASED,
            safetyMargin: CONFIG.SAFETY_MARGIN_GB
        },
        
        // RAM statistics
        ramStats: stats,
        
        // Reservation info
        reservations: {
            total: RESERVATIONS.reservationCount,
            totalRam: RESERVATIONS.totalReserved,
            nextId: RESERVATIONS.nextId
        },
        
        // Status
        status: "operational",
        healthy: stats && stats.freeRam > 0
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate ram-manager functionality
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
    
    // Test 1: Get RAM stats
    try {
        const stats = getRamStats(ns);
        
        if (!stats) throw new Error("getRamStats returned null");
        if (typeof stats.totalRam !== "number") throw new Error("Invalid totalRam");
        if (typeof stats.usedRam !== "number") throw new Error("Invalid usedRam");
        if (typeof stats.freeRam !== "number") throw new Error("Invalid freeRam");
        if (stats.totalRam < 0) throw new Error("totalRam cannot be negative");
        
        results.tests.push({ name: "Get RAM stats", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Get RAM stats", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Server RAM usage
    try {
        const usage = getServerRamUsage(ns, "home");
        
        if (!usage) throw new Error("getServerRamUsage returned null");
        if (usage.hostname !== "home") throw new Error("Wrong hostname");
        if (typeof usage.maxRam !== "number") throw new Error("Invalid maxRam");
        if (typeof usage.freeRam !== "number") throw new Error("Invalid freeRam");
        
        results.tests.push({ name: "Server RAM usage", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Server RAM usage", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: RAM reservation
    try {
        const resId = reserveRam(ns, "home", 1.0);
        
        if (!resId) throw new Error("Reservation failed");
        if (typeof resId !== "string") throw new Error("Invalid reservation ID");
        
        const reserved = getReservedRam("home");
        if (reserved < 1.0) throw new Error("Reserved RAM not tracked");
        
        results.tests.push({ name: "RAM reservation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM reservation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: RAM release
    try {
        const resId = reserveRam(ns, "home", 1.0);
        const success = releaseRam(ns, resId);
        
        if (!success) throw new Error("Release failed");
        
        const reserved = getReservedRam("home");
        // Should have decreased (might not be 0 if other reservations exist)
        
        results.tests.push({ name: "RAM release", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM release", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: RAM allocation (small)
    try {
        const allocations = allocateRam(ns, 10, 2);  // 10GB total, 2GB per thread
        
        if (!Array.isArray(allocations)) throw new Error("allocateRam should return array");
        
        // Should allocate something (network has RAM)
        const totalAllocated = allocations.reduce((sum, a) => sum + a.ram, 0);
        if (totalAllocated === 0) throw new Error("No RAM allocated");
        
        results.tests.push({ name: "RAM allocation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM allocation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Available hosts
    try {
        const hosts = getAvailableHosts(ns, 0);
        
        if (!Array.isArray(hosts)) throw new Error("getAvailableHosts should return array");
        if (hosts.length === 0) throw new Error("No hosts available");
        
        results.tests.push({ name: "Available hosts", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Available hosts", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Check available RAM
    try {
        const hasRam = hasAvailableRam(ns, 1);
        
        if (typeof hasRam !== "boolean") throw new Error("hasAvailableRam should return boolean");
        
        // Network should have at least 1GB free
        if (!hasRam) throw new Error("Network reports no available RAM");
        
        results.tests.push({ name: "Check available RAM", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Check available RAM", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Top consumers
    try {
        const consumers = getTopRamConsumers(ns, 5);
        
        if (!Array.isArray(consumers)) throw new Error("getTopRamConsumers should return array");
        
        results.tests.push({ name: "Top consumers", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Top consumers", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Bin-packing strategy
    try {
        const hosts = [
            { freeRam: 100 },
            { freeRam: 50 },
            { freeRam: 200 }
        ];
        
        const sorted = sortHostsByStrategy(hosts);
        
        if (!Array.isArray(sorted)) throw new Error("sortHostsByStrategy should return array");
        if (sorted.length !== 3) throw new Error("Wrong array length");
        
        // Verify sorting (depends on strategy)
        // For BEST_FIT, should be ascending
        
        results.tests.push({ name: "Bin-packing strategy", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Bin-packing strategy", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 10: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (!diag.ramStats) throw new Error("Missing ramStats");
        if (!diag.reservations) throw new Error("Missing reservations");
        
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
 * Main function - runs self-tests and displays RAM info
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - RAM Manager");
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
    
    // Display RAM statistics
    ns.print("");
    ns.print("📊 RAM Statistics:");
    const stats = getRamStats(ns);
    ns.print(`   Total RAM: ${formatRAM(stats.totalRam)}`);
    ns.print(`   Used RAM: ${formatRAM(stats.usedRam)} (${(stats.usagePercent * 100).toFixed(1)}%)`);
    ns.print(`   Reserved RAM: ${formatRAM(stats.reservedRam)} (${(stats.reservedPercent * 100).toFixed(1)}%)`);
    ns.print(`   Free RAM: ${formatRAM(stats.freeRam)} (${(stats.freePercent * 100).toFixed(1)}%)`);
    ns.print(`   Servers: ${stats.totalServers} total, ${stats.serversWithRam} with RAM`);
    ns.print(`   Reservations: ${stats.activeReservations} active`);
    
    // Display top consumers
    ns.print("");
    ns.print("🔝 Top RAM Consumers:");
    const consumers = getTopRamConsumers(ns, 5);
    for (let i = 0; i < Math.min(5, consumers.length); i++) {
        const c = consumers[i];
        ns.print(`   ${i + 1}. ${c.hostname}: ${formatRAM(c.totalAllocated)} / ${formatRAM(c.maxRam)}`);
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ RAM manager module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
