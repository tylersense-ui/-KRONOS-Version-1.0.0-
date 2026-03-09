// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║   🧪 Test Script - Stability Guard sur phantasy                             ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

import { checkStability, calculateRecovery, isPrepared } from "/core/stability-guard.js";
import { formatMoney, formatPercent } from "/lib/math.js";

/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    
    const target = "phantasy";
    
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🧪 Testing Stability Guard on phantasy");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("");
    
    // 1. Check current stability
    ns.print("📊 STEP 1: Checking Current Stability");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    const status = checkStability(ns, target);
    
    ns.print(`Target: ${status.hostname}`);
    ns.print(`Status: ${status.stable ? '✅ STABLE' : '⚠️ ' + status.status}`);
    ns.print("");
    
    ns.print("Security:");
    ns.print(`   Current:  ${status.security.current.toFixed(2)}`);
    ns.print(`   Minimum:  ${status.security.min.toFixed(2)}`);
    ns.print(`   Drift:    +${status.security.drift.toFixed(2)} ${status.security.drift > 0.5 ? '⚠️' : '✅'}`);
    ns.print(`   Percent:  ${(status.security.driftPercent * 100).toFixed(1)}% above min`);
    ns.print("");
    
    ns.print("Money:");
    ns.print(`   Current:  ${formatMoney(status.money.current)}`);
    ns.print(`   Maximum:  ${formatMoney(status.money.max)}`);
    ns.print(`   Percent:  ${formatPercent(status.money.percent)} ${status.money.percent < 0.95 ? '⚠️' : '✅'}`);
    ns.print("");
    
    // 2. Check if prepared
    ns.print("📊 STEP 2: Preparation Status");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    const prepared = isPrepared(ns, target);
    ns.print(`Is Prepared: ${prepared ? '✅ YES' : '⚠️ NO'}`);
    ns.print(`Needs Recovery: ${status.needsRecovery ? '🚨 YES' : '✅ NO'}`);
    ns.print("");
    
    // 3. Calculate recovery if needed
    if (status.needsRecovery) {
        ns.print("📊 STEP 3: Recovery Plan");
        ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        
        const recovery = calculateRecovery(ns, target);
        
        if (recovery.needed) {
            ns.print(`Recovery Needed: 🚨 YES`);
            ns.print("");
            
            ns.print("Operations Required:");
            for (let i = 0; i < recovery.operations.length; i++) {
                const op = recovery.operations[i];
                ns.print(`   ${i + 1}. ${op.type.toUpperCase()}`);
                ns.print(`      Threads: ${op.threads}`);
                ns.print(`      Reason:  ${op.reason}`);
                ns.print("");
            }
            
            ns.print("Summary:");
            ns.print(`   Total Threads: ${recovery.totalThreads}`);
            ns.print(`   Total RAM:     ${recovery.totalRam.toFixed(2)}GB`);
            ns.print("");
            
            // Check if we have enough RAM
            const homeRam = ns.getServerMaxRam("home") - ns.getServerUsedRam("home");
            ns.print(`Available RAM (home): ${homeRam.toFixed(2)}GB`);
            
            if (homeRam >= recovery.totalRam) {
                ns.print(`✅ Sufficient RAM available`);
            } else {
                ns.print(`⚠️ Insufficient RAM (need ${recovery.totalRam.toFixed(2)}GB, have ${homeRam.toFixed(2)}GB)`);
            }
        } else {
            ns.print(`Recovery Needed: ✅ NO`);
        }
        ns.print("");
    } else {
        ns.print("📊 STEP 3: Recovery Plan");
        ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        ns.print("✅ No recovery needed - server is stable!");
        ns.print("");
    }
    
    // 4. Summary
    ns.print("📊 SUMMARY");
    ns.print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    if (prepared) {
        ns.print("✅ phantasy is READY for HWGW batching!");
        ns.print("   You can immediately deploy batches to this target.");
    } else if (status.needsRecovery) {
        ns.print("⚠️ phantasy NEEDS PREP before HWGW batching!");
        ns.print("   Run prep-server.js to prepare this target.");
    } else {
        ns.print("⚠️ phantasy needs minor adjustments.");
        ns.print("   Wait for natural drift correction or run light prep.");
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Stability check complete");
    ns.print("═══════════════════════════════════════════════════════════════");
}
