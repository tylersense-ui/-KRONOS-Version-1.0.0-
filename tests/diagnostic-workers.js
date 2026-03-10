/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🔍 Worker Scripts Diagnostic");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("");
    
    const workers = [
        "/workers/hack.js",
        "/workers/grow.js",
        "/workers/weaken.js",
        "/workers/share.js"
    ];
    
    for (const script of workers) {
        const exists = ns.fileExists(script, "home");
        const icon = exists ? "✅" : "❌";
        ns.print(`${icon} ${script}: ${exists ? "EXISTS" : "MISSING!"}`);
        
        if (exists) {
            // Try to get script RAM
            try {
                const ram = ns.getScriptRam(script, "home");
                ns.print(`   RAM: ${ram.toFixed(2)}GB`);
            } catch (e) {
                ns.print(`   ERROR: ${e.message}`);
            }
        }
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    
    // Test scp
    ns.print("");
    ns.print("Testing ns.scp()...");
    
    const testServer = "n00dles";
    if (ns.hasRootAccess(testServer)) {
        try {
            const copied = await ns.scp("/workers/hack.js", testServer);
            ns.print(`✅ scp to ${testServer}: ${copied ? "SUCCESS" : "FAILED"}`);
        } catch (e) {
            ns.print(`❌ scp error: ${e.message}`);
        }
    } else {
        ns.print(`⚠️ No root on ${testServer}, skipping scp test`);
    }
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
}
