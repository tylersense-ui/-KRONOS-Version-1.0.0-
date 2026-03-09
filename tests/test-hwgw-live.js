// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║   🚀 KRONOS v1.0.0 - Live HWGW Test on Phantasy                             ║
// ║   Deploy real HWGW batch and monitor revenue!                               ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

import { calculateBatch } from "/core/batcher.js";
import { deployBatchPooled } from "/core/controller-pool.js";
import { getBatchStatus } from "/core/controller.js";
import { checkStability } from "/core/stability-guard.js";
import { formatMoney, formatPercent } from "/lib/math.js";

/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    const target = "phantasy";
    const hackPercent = 0.5; // 50% hack
    
    ns.print("╔══════════════════════════════════════════════════════════════╗");
    ns.print("║                                                              ║");
    ns.print("║      🚀 KRONOS v1.0.0 - LIVE HWGW TEST 🚀                   ║");
    ns.print("║                                                              ║");
    ns.print("╚══════════════════════════════════════════════════════════════╝");
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 1: Pre-Flight Checks
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("📋 STEP 1: Pre-Flight Checks");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    // Check target exists
    if (!ns.serverExists(target)) {
        ns.print(`❌ ERROR: Target ${target} does not exist!`);
        return;
    }
    
    // Check root access
    if (!ns.hasRootAccess(target)) {
        ns.print(`❌ ERROR: No root access on ${target}!`);
        return;
    }
    
    ns.print(`✅ Target: ${target}`);
    ns.print(`✅ Root access: YES`);
    ns.print("");
    
    // Check stability
    const stability = checkStability(ns, target);
    ns.print(`Stability Status: ${stability.stable ? '✅ STABLE' : '⚠️ ' + stability.status}`);
    ns.print(`   Security: ${stability.security.current.toFixed(2)}/${stability.security.min.toFixed(2)}`);
    ns.print(`   Money: ${formatMoney(stability.money.current)} (${formatPercent(stability.money.percent)})`);
    ns.print("");
    
    if (!stability.stable) {
        ns.print(`⚠️ WARNING: Server not stable. Results may be suboptimal.`);
        ns.print(`   Consider running prep-server.js first.`);
        ns.print("");
    }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 2: Calculate Batch
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("🧮 STEP 2: Calculating HWGW Batch");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    const batch = calculateBatch(ns, target, hackPercent);
    
    if (!batch) {
        ns.print("❌ ERROR: Batch calculation failed!");
        return;
    }
    
    ns.print(`Target: ${batch.target}`);
    ns.print(`Hack Percent: ${(batch.hackPercent * 100).toFixed(1)}%`);
    ns.print("");
    
    ns.print("Operations:");
    ns.print(`   Hack:     ${batch.operations.hack.threads} threads (${batch.operations.hack.ram.toFixed(2)}GB)`);
    ns.print(`   Weaken1:  ${batch.operations.weaken1.threads} threads (${batch.operations.weaken1.ram.toFixed(2)}GB)`);
    ns.print(`   Grow:     ${batch.operations.grow.threads} threads (${batch.operations.grow.ram.toFixed(2)}GB)`);
    ns.print(`   Weaken2:  ${batch.operations.weaken2.threads} threads (${batch.operations.weaken2.ram.toFixed(2)}GB)`);
    ns.print("");
    
    ns.print(`Total Threads: ${batch.totalThreads}`);
    ns.print(`Total RAM: ${batch.totalRam.toFixed(2)}GB`);
    ns.print("");
    
    ns.print("Expected Results:");
    ns.print(`   Money Stolen: ${formatMoney(batch.moneyStolen)}`);
    ns.print(`   Hack Chance: ${formatPercent(batch.hackChance)}`);
    ns.print(`   Expected Profit: ${formatMoney(batch.expectedProfit)}`);
    ns.print(`   Profit/Second: ${formatMoney(batch.profitPerSecond)}/sec`);
    ns.print(`   Cycle Time: ${(batch.timing.cycleTime / 1000).toFixed(1)}s`);
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 3: Deploy Batch
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("🚀 STEP 3: Deploying Batch");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    const moneyBefore = ns.getServerMoneyAvailable("home");
    const deployTime = Date.now();
    
    ns.print("⏳ Deploying batch via controller pool...");
    const result = await deployBatchPooled(ns, batch);
    
    if (!result.success) {
        ns.print(`❌ ERROR: Batch deployment failed!`);
        ns.print(`   Error: ${result.error || 'Unknown error'}`);
        return;
    }
    
    ns.print("");
    ns.print(`✅ Batch deployed successfully!`);
    ns.print(`   Batch ID: ${result.batchId}`);
    ns.print(`   Controller: ${result.controllerId}`);
    ns.print(`   Deploy Time: ${result.deployTime}ms`);
    ns.print(`   Expected Completion: ${new Date(result.endTime).toLocaleTimeString()}`);
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 4: Monitor Execution
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("📊 STEP 4: Monitoring Batch Execution");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    let lastUpdate = 0;
    let monitorCount = 0;
    const maxMonitorTime = batch.timing.cycleTime + 10000; // Cycle time + 10s buffer
    
    while (true) {
        const elapsed = Date.now() - deployTime;
        
        // Check timeout
        if (elapsed > maxMonitorTime) {
            ns.print("");
            ns.print("⏱️  Monitoring timeout reached");
            break;
        }
        
        // Get batch status
        const status = getBatchStatus(ns, result.batchId);
        
        if (!status) {
            ns.print("⚠️ WARNING: Could not get batch status");
            break;
        }
        
        // Update display every 5 seconds
        if (elapsed - lastUpdate > 5000 || monitorCount === 0) {
            const progress = Math.min(100, (elapsed / batch.timing.cycleTime) * 100);
            const progressBar = createProgressBar(progress, 40);
            
            ns.clearLog();
            ns.print("╔══════════════════════════════════════════════════════════════╗");
            ns.print("║      🚀 KRONOS v1.0.0 - LIVE HWGW TEST 🚀                   ║");
            ns.print("╚══════════════════════════════════════════════════════════════╝");
            ns.print("");
            ns.print(`Batch ID: ${status.batchId}`);
            ns.print(`Target: ${status.target}`);
            ns.print(`Status: ${status.status}`);
            ns.print("");
            ns.print(`Progress: ${progressBar} ${progress.toFixed(1)}%`);
            ns.print("");
            ns.print(`Elapsed: ${(elapsed / 1000).toFixed(1)}s / ${(batch.timing.cycleTime / 1000).toFixed(1)}s`);
            ns.print(`Time Remaining: ${(status.timeRemaining / 1000).toFixed(1)}s`);
            ns.print(`Running Processes: ${status.runningProcesses}`);
            ns.print("");
            ns.print(`Expected Profit: ${formatMoney(status.expectedProfit)}`);
            ns.print(`Expected EV/s: ${formatMoney(batch.profitPerSecond)}/sec`);
            ns.print("");
            
            // Check server state
            const currentMoney = ns.getServerMoneyAvailable(target);
            const currentSecurity = ns.getServerSecurityLevel(target);
            ns.print(`Server State:`);
            ns.print(`   Money: ${formatMoney(currentMoney)}`);
            ns.print(`   Security: ${currentSecurity.toFixed(2)}`);
            
            ns.print("");
            ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            
            lastUpdate = elapsed;
        }
        
        // Check if completed
        if (status.status === "COMPLETED") {
            ns.print("");
            ns.print("✅ Batch execution completed!");
            break;
        }
        
        monitorCount++;
        await ns.sleep(1000);
    }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 5: Results Analysis
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("📊 STEP 5: Results Analysis");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    const moneyAfter = ns.getServerMoneyAvailable("home");
    const actualProfit = moneyAfter - moneyBefore;
    const totalTime = (Date.now() - deployTime) / 1000;
    const actualProfitPerSec = actualProfit / totalTime;
    
    ns.print("Profit:");
    ns.print(`   Expected: ${formatMoney(batch.expectedProfit)}`);
    ns.print(`   Actual:   ${formatMoney(actualProfit)}`);
    ns.print(`   Match:    ${actualProfit > 0 ? '✅' : '⚠️'} ${formatPercent(actualProfit / batch.expectedProfit)}`);
    ns.print("");
    
    ns.print("Revenue Rate:");
    ns.print(`   Expected: ${formatMoney(batch.profitPerSecond)}/sec`);
    ns.print(`   Actual:   ${formatMoney(actualProfitPerSec)}/sec`);
    ns.print("");
    
    ns.print(`Total Time: ${totalTime.toFixed(1)}s`);
    ns.print("");
    
    // Final stability check
    const finalStability = checkStability(ns, target);
    ns.print("Final Server State:");
    ns.print(`   Status: ${finalStability.stable ? '✅ STABLE' : '⚠️ ' + finalStability.status}`);
    ns.print(`   Security Drift: ${finalStability.security.drift > 0 ? '+' : ''}${finalStability.security.drift.toFixed(2)}`);
    ns.print(`   Money: ${formatPercent(finalStability.money.percent)}`);
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // FINAL SUMMARY
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("╔══════════════════════════════════════════════════════════════╗");
    ns.print("║                                                              ║");
    
    if (actualProfit > batch.expectedProfit * 0.8) {
        ns.print("║              ✅✅✅ TEST SUCCESS! ✅✅✅                  ║");
        ns.print("║                                                              ║");
        ns.print("║   HWGW batch executed successfully!                         ║");
        ns.print(`║   Profit: ${formatMoney(actualProfit).padEnd(51)}║`);
    } else if (actualProfit > 0) {
        ns.print("║              ✅ TEST PARTIAL SUCCESS ✅                     ║");
        ns.print("║                                                              ║");
        ns.print("║   Batch completed but profit lower than expected            ║");
    } else {
        ns.print("║              ⚠️ TEST COMPLETED ⚠️                          ║");
        ns.print("║                                                              ║");
        ns.print("║   Batch executed but hack may have failed                   ║");
        ns.print("║   (This is normal - hack chance is not 100%)                ║");
    }
    
    ns.print("║                                                              ║");
    ns.print("╚══════════════════════════════════════════════════════════════╝");
    
    // Toast notification
    if (actualProfit > 0) {
        ns.toast(`✅ HWGW Success: ${formatMoney(actualProfit)}`, "success", 5000);
    }
}

/**
 * Create a text progress bar
 * @param {number} percent - Percentage (0-100)
 * @param {number} width - Bar width in characters
 * @returns {string} Progress bar
 */
function createProgressBar(percent, width) {
    const filled = Math.floor((percent / 100) * width);
    const empty = width - filled;
    return '[' + '█'.repeat(filled) + '░'.repeat(empty) + ']';
}
