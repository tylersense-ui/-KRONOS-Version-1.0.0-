// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║   🧪 KRONOS v1.0.0 - Test: Prep Phantasy                                    ║
// ║   Test live de la préparation automatique sur phantasy                      ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

import { prepServer, getPrepProgress } from "/core/prep-server.js";
import { checkStability } from "/core/stability-guard.js";
import { formatMoney, formatPercent } from "/lib/math.js";

/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    const target = "phantasy";
    
    ns.print("╔══════════════════════════════════════════════════════════════╗");
    ns.print("║                                                              ║");
    ns.print("║      🧪 KRONOS v1.0.0 - PHANTASY PREP TEST 🧪               ║");
    ns.print("║                                                              ║");
    ns.print("╚══════════════════════════════════════════════════════════════╝");
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 1: Check Current State
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("📊 STEP 1: Current State Analysis");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    const beforeStatus = checkStability(ns, target);
    
    ns.print(`Target: ${target}`);
    ns.print(`Status: ${beforeStatus.stable ? '✅ STABLE' : '⚠️ ' + beforeStatus.status}`);
    ns.print("");
    
    ns.print("Security:");
    ns.print(`   Current:  ${beforeStatus.security.current.toFixed(2)}`);
    ns.print(`   Target:   ${beforeStatus.security.min.toFixed(2)}`);
    ns.print(`   Drift:    ${beforeStatus.security.drift > 0 ? '+' : ''}${beforeStatus.security.drift.toFixed(2)} ${beforeStatus.security.drift > 0.5 ? '⚠️' : '✅'}`);
    ns.print("");
    
    ns.print("Money:");
    ns.print(`   Current:  ${formatMoney(beforeStatus.money.current)}`);
    ns.print(`   Target:   ${formatMoney(beforeStatus.money.max)}`);
    ns.print(`   Percent:  ${formatPercent(beforeStatus.money.percent)} ${beforeStatus.money.percent < 0.95 ? '⚠️' : '✅'}`);
    ns.print("");
    
    const initialProgress = getPrepProgress(ns, target);
    ns.print(`Overall State: ${initialProgress.overallProgress.toFixed(1)}% optimal`);
    ns.print("");
    
    if (initialProgress.isComplete) {
        ns.print("✅ Server already prepared! No prep needed.");
        ns.print("");
        ns.print("╔══════════════════════════════════════════════════════════════╗");
        ns.print("║                   ✅ TEST COMPLETE ✅                        ║");
        ns.print("╚══════════════════════════════════════════════════════════════╝");
        return;
    }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 2: Calculate Required RAM
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("💾 STEP 2: RAM Availability Check");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    // Calculate total available RAM
    let totalAvailableRam = 0;
    const servers = ["home"];
    
    // Add purchased servers
    for (let i = 0; i < ns.getPurchasedServerLimit(); i++) {
        const hostname = `pserv-${i}`;
        if (ns.serverExists(hostname)) {
            servers.push(hostname);
        }
    }
    
    for (const server of servers) {
        const maxRam = ns.getServerMaxRam(server);
        const usedRam = ns.getServerUsedRam(server);
        const freeRam = maxRam - usedRam;
        totalAvailableRam += freeRam;
        
        if (freeRam > 10) {
            ns.print(`   ${server.padEnd(15)} ${freeRam.toFixed(2)}GB free`);
        }
    }
    
    ns.print("");
    ns.print(`Total Available RAM: ${totalAvailableRam.toFixed(2)}GB`);
    
    // Estimate RAM needed (rough calculation)
    const estimatedRamNeeded = 200; // Rough estimate
    
    if (totalAvailableRam < estimatedRamNeeded) {
        ns.print("");
        ns.print(`⚠️ WARNING: May not have enough RAM`);
        ns.print(`   Need: ~${estimatedRamNeeded}GB`);
        ns.print(`   Have: ${totalAvailableRam.toFixed(2)}GB`);
    } else {
        ns.print(`✅ Sufficient RAM available`);
    }
    
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 3: Start Prep
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("🚀 STEP 3: Starting Preparation");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    ns.print("⏳ Launching prep operations...");
    ns.print("");
    
    const startTime = Date.now();
    
    // Start prep (async mode)
    const prepPromise = prepServer(ns, target, {
        waitForCompletion: false,  // We'll monitor manually
        verbose: false
    });
    
    // Wait a bit for deployment
    await ns.sleep(2000);
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 4: Monitor Progress
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("📊 STEP 4: Monitoring Progress");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    let lastProgress = 0;
    let checkCount = 0;
    const maxChecks = 120; // 10 minutes max (5s intervals)
    
    while (checkCount < maxChecks) {
        const progress = getPrepProgress(ns, target);
        const elapsed = (Date.now() - startTime) / 1000;
        
        // Only print if progress changed significantly or every 10 checks
        if (Math.abs(progress.overallProgress - lastProgress) > 1 || checkCount % 10 === 0) {
            const securityBar = createProgressBar(progress.security.progress, 20);
            const moneyBar = createProgressBar(progress.money.progress, 20);
            const overallBar = createProgressBar(progress.overallProgress, 40);
            
            ns.clearLog();
            ns.print("╔══════════════════════════════════════════════════════════════╗");
            ns.print("║      🧪 KRONOS v1.0.0 - PHANTASY PREP TEST 🧪               ║");
            ns.print("╚══════════════════════════════════════════════════════════════╝");
            ns.print("");
            ns.print(`Target: ${target}`);
            ns.print(`Elapsed: ${elapsed.toFixed(1)}s`);
            ns.print("");
            ns.print(`Security: ${securityBar} ${progress.security.progress.toFixed(1)}%`);
            ns.print(`   ${progress.security.current.toFixed(2)} → ${progress.security.target.toFixed(2)}`);
            ns.print("");
            ns.print(`Money:    ${moneyBar} ${progress.money.progress.toFixed(1)}%`);
            ns.print(`   ${formatMoney(progress.money.current)} → ${formatMoney(progress.money.target)}`);
            ns.print("");
            ns.print(`Overall:  ${overallBar} ${progress.overallProgress.toFixed(1)}%`);
            ns.print("");
            
            if (progress.isComplete) {
                ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
                ns.print("");
                break;
            }
            
            lastProgress = progress.overallProgress;
        }
        
        checkCount++;
        await ns.sleep(5000); // Check every 5 seconds
    }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 5: Final Verification
    // ═══════════════════════════════════════════════════════════════
    
    const afterStatus = checkStability(ns, target);
    const finalProgress = getPrepProgress(ns, target);
    const totalTime = (Date.now() - startTime) / 1000;
    
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("📊 STEP 5: Final Verification");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    ns.print("");
    
    ns.print("Before vs After:");
    ns.print("");
    ns.print("Security:");
    ns.print(`   Before: ${beforeStatus.security.current.toFixed(2)} (drift: +${beforeStatus.security.drift.toFixed(2)})`);
    ns.print(`   After:  ${afterStatus.security.current.toFixed(2)} (drift: +${afterStatus.security.drift.toFixed(2)})`);
    ns.print(`   Change: ${(afterStatus.security.current - beforeStatus.security.current).toFixed(2)} ${afterStatus.security.drift < beforeStatus.security.drift ? '✅ IMPROVED' : '⚠️'}`);
    ns.print("");
    
    ns.print("Money:");
    ns.print(`   Before: ${formatMoney(beforeStatus.money.current)} (${formatPercent(beforeStatus.money.percent)})`);
    ns.print(`   After:  ${formatMoney(afterStatus.money.current)} (${formatPercent(afterStatus.money.percent)})`);
    ns.print(`   Change: ${formatMoney(afterStatus.money.current - beforeStatus.money.current)} ${afterStatus.money.percent > beforeStatus.money.percent ? '✅ IMPROVED' : '⚠️'}`);
    ns.print("");
    
    ns.print(`Total Time: ${totalTime.toFixed(1)} seconds`);
    ns.print(`Final State: ${finalProgress.overallProgress.toFixed(1)}% optimal`);
    ns.print("");
    
    // ═══════════════════════════════════════════════════════════════
    // FINAL SUMMARY
    // ═══════════════════════════════════════════════════════════════
    
    ns.print("╔══════════════════════════════════════════════════════════════╗");
    ns.print("║                                                              ║");
    
    if (finalProgress.isComplete) {
        ns.print("║              ✅✅✅ PREP COMPLETE! ✅✅✅                  ║");
        ns.print("║                                                              ║");
        ns.print("║   phantasy is now READY for HWGW batching!                  ║");
        ns.print("║   Expected revenue: ~$791K/second                            ║");
    } else if (finalProgress.overallProgress > 95) {
        ns.print("║              ✅ PREP NEARLY COMPLETE ✅                     ║");
        ns.print("║                                                              ║");
        ns.print("║   phantasy is 95%+ optimal - good enough for HWGW!          ║");
    } else {
        ns.print("║              ⚠️ PREP IN PROGRESS ⚠️                        ║");
        ns.print("║                                                              ║");
        ns.print("║   Prep still running, wait a bit longer...                  ║");
    }
    
    ns.print("║                                                              ║");
    ns.print("╚══════════════════════════════════════════════════════════════╝");
    
    // Create toast notification
    if (finalProgress.isComplete) {
        ns.toast("✅ phantasy prep complete!", "success", 5000);
    } else if (finalProgress.overallProgress > 95) {
        ns.toast("✅ phantasy ready (95%+)", "success", 5000);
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
