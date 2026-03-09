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
// ║   📦 Module: Target Selector - EV/s-based Target Analysis                   ║
// ║   🎯 Target: Bitburner 2.8.1 | Optimal Target Selection                     ║
// ║   ⚡ Runtime: Netscript 2.0 (Async / Await)                                 ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file target-selector.js
 * @description Target selection system using EV/s (Expected Value per second).
 *              Analyzes servers and selects optimal hacking targets.
 * 
 * @module core/target-selector
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 2.5 GB (formulas + analysis)
 * Dependencies: constants.js, logger.js, math.js, network-manager.js, formulas-wrapper.js
 * Thread Safe: Yes (stateless analysis)
 * State: Stateless (uses network cache)
 * Self-Tests: 8 tests (scoring, selection, multi-target)
 * 
 * @exports analyzeTarget, selectBestTarget, selectTopTargets, scoreTarget
 */

import { DEBUG } from "/lib/constants.js";
import { info, debug, warn } from "/lib/logger.js";
import { formatMoney, clamp } from "/lib/math.js";
import { getHackableServers } from "/core/network-manager.js";
// Note: Using native Bitburner functions instead of formulas-wrapper
// to avoid dependency issues. Formulas-wrapper is optional enhancement.

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "TARGET_SELECTOR",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true,
    
    // Selection criteria
    MIN_MONEY_THRESHOLD: 1000000,      // $1M minimum
    MIN_HACK_CHANCE: 0.5,              // 50% minimum success rate
    HACK_PERCENT_TARGET: 0.5,          // Steal 50% per batch
    
    // Multi-target settings
    MAX_TARGETS: 5,                    // Maximum concurrent targets
    MIN_SCORE_RATIO: 0.3,              // Min 30% of best score
    
    // Scoring weights
    WEIGHTS: {
        moneyAvailable: 1.0,
        hackChance: 1.5,
        hackTime: 1.0,
        preparedBonus: 2.0,
        securityPenalty: 0.5
    }
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 TARGET ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Analyze a target server and calculate comprehensive metrics
 * @param {NS} ns - Netscript object
 * @param {Object} server - Server object from network-manager
 * @returns {Object} Target analysis with scoring
 */
export function analyzeTarget(ns, server) {
    try {
        const player = ns.getPlayer();
        
        // Basic viability checks
        if (!server.isHackable) {
            return null;
        }
        
        if (server.moneyMax < CONFIG.MIN_MONEY_THRESHOLD) {
            return null;
        }
        
        // Calculate hack metrics
        const chance = ns.hackAnalyzeChance(server.hostname);
        
        if (chance < CONFIG.MIN_HACK_CHANCE) {
            return null;
        }
        
        // Calculate timing
        const tHack = ns.getHackTime(server.hostname);
        const tGrow = ns.getGrowTime(server.hostname);
        const tWeaken = ns.getWeakenTime(server.hostname);
        
        // Calculate hack percent per thread
        const percentPerThread = ns.hackAnalyze(server.hostname);
        
        // Calculate money metrics
        const moneyAvailable = server.moneyAvailable;
        const moneyMax = server.moneyMax;
        const moneyPercent = moneyMax > 0 ? moneyAvailable / moneyMax : 0;
        
        // Security metrics
        const securityCurrent = server.hackDifficulty;
        const securityMin = server.minDifficulty;
        const securityDelta = securityCurrent - securityMin;
        
        // Preparation state
        const isPrepared = server.isPrepared;
        const needsPrep = securityDelta > 5 || moneyPercent < 0.75;
        
        // Calculate expected value per second (EV/s)
        const hackAmount = moneyMax * CONFIG.HACK_PERCENT_TARGET;
        const expectedValue = hackAmount * chance;
        const cycleTime = tWeaken; // Batch cycle time (limited by longest operation)
        const evPerSecond = expectedValue / (cycleTime / 1000);
        
        // Calculate thread requirements (rough estimate)
        const threadsHack = Math.max(1, Math.ceil(CONFIG.HACK_PERCENT_TARGET / percentPerThread));
        const threadsWeaken1 = Math.max(1, Math.ceil((threadsHack * 0.002) / 0.05));
        const threadsGrow = Math.max(1, Math.ceil(Math.log(1 / (1 - CONFIG.HACK_PERCENT_TARGET)) / Math.log(1.03)));
        const threadsWeaken2 = Math.max(1, Math.ceil((threadsGrow * 0.004) / 0.05));
        const totalThreads = threadsHack + threadsWeaken1 + threadsGrow + threadsWeaken2;
        
        // Calculate efficiency (EV/s per thread)
        const efficiency = evPerSecond / totalThreads;
        
        // Build analysis object
        const analysis = {
            // Server identity
            hostname: server.hostname,
            
            // Money metrics
            moneyAvailable: moneyAvailable,
            moneyMax: moneyMax,
            moneyPercent: moneyPercent,
            
            // Hack metrics
            hackChance: chance,
            hackPercent: percentPerThread,
            hackAmount: hackAmount,
            
            // Timing
            hackTime: tHack,
            growTime: tGrow,
            weakenTime: tWeaken,
            cycleTime: cycleTime,
            
            // Security
            securityCurrent: securityCurrent,
            securityMin: securityMin,
            securityDelta: securityDelta,
            
            // State
            isPrepared: isPrepared,
            needsPrep: needsPrep,
            
            // Value calculations
            expectedValue: expectedValue,
            evPerSecond: evPerSecond,
            efficiency: efficiency,
            
            // Thread requirements
            threads: {
                hack: threadsHack,
                weaken1: threadsWeaken1,
                grow: threadsGrow,
                weaken2: threadsWeaken2,
                total: totalThreads
            },
            
            // Score (calculated by scoreTarget)
            score: 0,
            rank: 0
        };
        
        // Calculate score
        analysis.score = scoreTarget(ns, analysis);
        
        return analysis;
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Analysis failed for ${server.hostname}: ${e.message}`);
        return null;
    }
}

/**
 * Score a target based on multiple factors
 * @param {NS} ns - Netscript object
 * @param {Object} analysis - Target analysis object
 * @returns {number} Target score
 */
export function scoreTarget(ns, analysis) {
    try {
        let score = 0;
        
        // Base score: EV/s
        score += analysis.evPerSecond * CONFIG.WEIGHTS.moneyAvailable;
        
        // Bonus for high hack chance
        score *= (1 + analysis.hackChance * CONFIG.WEIGHTS.hackChance);
        
        // Penalty for long cycle time
        const timeMultiplier = 1 / (1 + (analysis.cycleTime / 1000 / 60)); // Normalize to minutes
        score *= (1 + timeMultiplier * CONFIG.WEIGHTS.hackTime);
        
        // Large bonus for prepared servers
        if (analysis.isPrepared) {
            score *= (1 + CONFIG.WEIGHTS.preparedBonus);
        }
        
        // Penalty for high security delta
        const securityPenalty = 1 / (1 + analysis.securityDelta * CONFIG.WEIGHTS.securityPenalty);
        score *= securityPenalty;
        
        // Bonus for high money percent
        score *= (1 + analysis.moneyPercent * 0.5);
        
        // Efficiency factor
        score *= (1 + Math.log10(analysis.efficiency + 1));
        
        return score;
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Scoring failed: ${e.message}`);
        return 0;
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 TARGET SELECTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Select the single best target server
 * @param {NS} ns - Netscript object
 * @returns {Object|null} Best target analysis or null
 */
export function selectBestTarget(ns) {
    try {
        const targets = analyzeAllTargets(ns);
        
        if (targets.length === 0) {
            warn(ns, CONFIG.MODULE, "No viable targets found");
            return null;
        }
        
        // Already sorted by score (descending)
        const best = targets[0];
        
        info(ns, CONFIG.MODULE, 
            `Selected best target: ${best.hostname} (score: ${best.score.toFixed(2)}, EV/s: ${formatMoney(best.evPerSecond)}/s)`);
        
        return best;
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Target selection failed: ${e.message}`);
        return null;
    }
}

/**
 * Select top N targets for multi-target batching
 * @param {NS} ns - Netscript object
 * @param {number} count - Number of targets to select
 * @returns {Object[]} Array of top targets
 */
export function selectTopTargets(ns, count = CONFIG.MAX_TARGETS) {
    try {
        const targets = analyzeAllTargets(ns);
        
        if (targets.length === 0) {
            warn(ns, CONFIG.MODULE, "No viable targets found");
            return [];
        }
        
        // Get best score
        const bestScore = targets[0].score;
        const minScore = bestScore * CONFIG.MIN_SCORE_RATIO;
        
        // Filter targets above minimum score threshold
        const topTargets = targets
            .filter(t => t.score >= minScore)
            .slice(0, count);
        
        info(ns, CONFIG.MODULE, 
            `Selected ${topTargets.length} targets (best: ${topTargets[0].hostname})`);
        
        return topTargets;
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Multi-target selection failed: ${e.message}`);
        return [];
    }
}

/**
 * Analyze all hackable servers and return sorted by score
 * @param {NS} ns - Netscript object
 * @returns {Object[]} Sorted array of target analyses
 */
function analyzeAllTargets(ns) {
    try {
        const servers = getHackableServers(ns);
        const analyses = [];
        
        for (const server of servers) {
            const analysis = analyzeTarget(ns, server);
            if (analysis) {
                analyses.push(analysis);
            }
        }
        
        // Sort by score (descending)
        analyses.sort((a, b) => b.score - a.score);
        
        // Assign ranks
        for (let i = 0; i < analyses.length; i++) {
            analyses[i].rank = i + 1;
        }
        
        debug(ns, CONFIG.MODULE, `Analyzed ${analyses.length} viable targets`);
        
        return analyses;
        
    } catch (e) {
        warn(ns, CONFIG.MODULE, `Target analysis failed: ${e.message}`);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📊 TARGET COMPARISON
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Compare two targets and return the better one
 * @param {NS} ns - Netscript object
 * @param {Object} target1 - First target analysis
 * @param {Object} target2 - Second target analysis
 * @returns {Object} Better target
 */
export function compareTargets(ns, target1, target2) {
    if (!target1) return target2;
    if (!target2) return target1;
    
    return target1.score > target2.score ? target1 : target2;
}

/**
 * Get target summary for display
 * @param {Object} analysis - Target analysis
 * @returns {string} Formatted summary
 */
export function getTargetSummary(analysis) {
    if (!analysis) return "No target";
    
    return `${analysis.hostname}: ${formatMoney(analysis.evPerSecond)}/s ` +
           `(${(analysis.hackChance * 100).toFixed(1)}% chance, ` +
           `${analysis.threads.total} threads, ` +
           `${analysis.isPrepared ? 'READY' : 'PREP NEEDED'})`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the target-selector module
 * @param {NS} ns - Netscript object
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics(ns) {
    const targets = analyzeAllTargets(ns);
    const best = targets.length > 0 ? targets[0] : null;
    
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Configuration
        config: {
            minMoneyThreshold: CONFIG.MIN_MONEY_THRESHOLD,
            minHackChance: CONFIG.MIN_HACK_CHANCE,
            hackPercentTarget: CONFIG.HACK_PERCENT_TARGET,
            maxTargets: CONFIG.MAX_TARGETS
        },
        
        // Target statistics
        viableTargets: targets.length,
        bestTarget: best ? best.hostname : null,
        bestScore: best ? best.score : 0,
        bestEvPerSecond: best ? best.evPerSecond : 0,
        
        // Top 5 targets
        topTargets: targets.slice(0, 5).map(t => ({
            hostname: t.hostname,
            score: t.score,
            evPerSecond: t.evPerSecond,
            isPrepared: t.isPrepared
        })),
        
        // Status
        status: "operational",
        healthy: targets.length > 0
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate target-selector functionality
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
    
    // Test 1: Analyze all targets
    try {
        const targets = analyzeAllTargets(ns);
        
        if (!Array.isArray(targets)) throw new Error("analyzeAllTargets should return array");
        
        // Should find at least one target (network has hackable servers)
        if (targets.length === 0) {
            warn(ns, CONFIG.MODULE, "No targets found - may be normal in early game");
        }
        
        results.tests.push({ name: "Analyze all targets", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Analyze all targets", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Single target analysis
    try {
        const servers = getHackableServers(ns);
        
        if (servers.length > 0) {
            const analysis = analyzeTarget(ns, servers[0]);
            
            // May be null if server doesn't meet criteria
            if (analysis) {
                if (!analysis.hostname) throw new Error("Missing hostname");
                if (typeof analysis.score !== "number") throw new Error("Invalid score");
                if (typeof analysis.evPerSecond !== "number") throw new Error("Invalid evPerSecond");
                if (!analysis.threads) throw new Error("Missing threads");
            }
        }
        
        results.tests.push({ name: "Single target analysis", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Single target analysis", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Target scoring
    try {
        const mockAnalysis = {
            evPerSecond: 1000000,
            hackChance: 0.9,
            cycleTime: 60000,
            isPrepared: true,
            securityDelta: 0,
            moneyPercent: 1.0,
            efficiency: 100
        };
        
        const score = scoreTarget(ns, mockAnalysis);
        
        if (typeof score !== "number") throw new Error("Score should be a number");
        if (score <= 0) throw new Error("Score should be positive");
        
        results.tests.push({ name: "Target scoring", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Target scoring", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Select best target
    try {
        const best = selectBestTarget(ns);
        
        // May be null if no targets available
        if (best) {
            if (!best.hostname) throw new Error("Missing hostname");
            if (typeof best.score !== "number") throw new Error("Invalid score");
            if (best.rank !== 1) throw new Error("Best target should have rank 1");
        }
        
        results.tests.push({ name: "Select best target", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Select best target", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Select top targets
    try {
        const topTargets = selectTopTargets(ns, 3);
        
        if (!Array.isArray(topTargets)) throw new Error("selectTopTargets should return array");
        
        // Should be sorted by score
        for (let i = 1; i < topTargets.length; i++) {
            if (topTargets[i].score > topTargets[i - 1].score) {
                throw new Error("Targets not sorted by score");
            }
        }
        
        results.tests.push({ name: "Select top targets", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Select top targets", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Compare targets
    try {
        const target1 = { score: 100 };
        const target2 = { score: 200 };
        
        const better = compareTargets(ns, target1, target2);
        
        if (better.score !== 200) throw new Error("Should select higher score");
        
        results.tests.push({ name: "Compare targets", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Compare targets", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: Target summary
    try {
        const mockAnalysis = {
            hostname: "test-server",
            evPerSecond: 1000000,
            hackChance: 0.9,
            threads: { total: 100 },
            isPrepared: true
        };
        
        const summary = getTargetSummary(mockAnalysis);
        
        if (typeof summary !== "string") throw new Error("Summary should be string");
        if (!summary.includes("test-server")) throw new Error("Summary should include hostname");
        
        results.tests.push({ name: "Target summary", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Target summary", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: Diagnostics
    try {
        const diag = getDiagnostics(ns);
        
        if (!diag) throw new Error("Diagnostics null");
        if (!diag.module) throw new Error("Missing module");
        if (typeof diag.viableTargets !== "number") throw new Error("Invalid viableTargets");
        if (!diag.config) throw new Error("Missing config");
        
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
 * Main function - runs self-tests and displays target analysis
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Target Selector");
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
    
    // Display best target
    ns.print("");
    ns.print("🎯 Best Target:");
    const best = selectBestTarget(ns);
    if (best) {
        ns.print(`   Hostname: ${best.hostname}`);
        ns.print(`   Score: ${best.score.toFixed(2)}`);
        ns.print(`   EV/s: ${formatMoney(best.evPerSecond)}/sec`);
        ns.print(`   Hack Chance: ${(best.hackChance * 100).toFixed(1)}%`);
        ns.print(`   Money: ${formatMoney(best.moneyAvailable)} / ${formatMoney(best.moneyMax)}`);
        ns.print(`   Threads: ${best.threads.total} (H:${best.threads.hack} W:${best.threads.weaken1} G:${best.threads.grow} W:${best.threads.weaken2})`);
        ns.print(`   Cycle Time: ${(best.cycleTime / 1000).toFixed(1)}s`);
        ns.print(`   Status: ${best.isPrepared ? '✅ READY' : '⚠️ NEEDS PREP'}`);
    } else {
        ns.print("   No viable targets found");
    }
    
    // Display top 5 targets
    ns.print("");
    ns.print("🏆 Top 5 Targets:");
    const topTargets = selectTopTargets(ns, 5);
    for (let i = 0; i < topTargets.length; i++) {
        const t = topTargets[i];
        ns.print(`   ${i + 1}. ${t.hostname}: ${formatMoney(t.evPerSecond)}/s ` +
                 `(${(t.hackChance * 100).toFixed(0)}%, ${t.threads.total}t, ${t.isPrepared ? 'READY' : 'PREP'})`);
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Target selector module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
