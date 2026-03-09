# 🌌 KRONOS v1.0.0 - Master Development Roadmap

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║   ██╗  ██╗██████╗  ██████╗ ███╗   ██╗ ██████╗ ███████╗                      ║
║   ██║ ██╔╝██╔══██╗██╔═══██╗████╗  ██║██╔═══██╗██╔════╝                      ║
║   █████╔╝ ██████╔╝██║   ██║██╔██╗ ██║██║   ██║███████╗                      ║
║   ██╔═██╗ ██╔══██╗██║   ██║██║╚██╗██║██║   ██║╚════██║                      ║
║   ██║  ██╗██║  ██║╚██████╔╝██║ ╚████║╚██████╔╝███████║                      ║
║   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝                      ║
║                                                                              ║
║   Distributed Autonomous Bitburner Operating System                         ║
║   Target: Bitburner 2.8.1 | BitNodes 1-13 Completion                        ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

**Document Version:** 1.0.0  
**Last Updated:** 2026-03-07  
**Project Status:** Planning Phase  
**Estimated Completion:** 45-60 development sessions

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Project Vision & Objectives](#project-vision--objectives)
3. [Architecture Overview](#architecture-overview)
4. [Integrated Testing & Diagnostics](#integrated-testing--diagnostics)
5. [Complete Deliverables List](#complete-deliverables-list)
6. [Development Phases](#development-phases)
7. [Module Dependencies](#module-dependencies)
8. [Validation Criteria](#validation-criteria)
9. [Risk Assessment](#risk-assessment)
10. [Success Metrics](#success-metrics)
11. [Timeline & Milestones](#timeline--milestones)

---

## 🎯 Executive Summary

**KRONOS** is a sophisticated, distributed operating system for Bitburner 2.8.1, designed to autonomously complete BitNodes 1-13 through mathematical optimization, event-driven architecture, and self-adaptive AI systems.

### Key Features

- **🔄 Event-Driven Architecture**: Asynchronous daemon coordination via 20-port IPC bus
- **⚡ HWGW Batch Engine**: Advanced hack/weaken/grow/weaken batching with anti-drift protection
- **🧠 Self-Adaptive AI**: BitNode-aware daemon activation and strategy optimization
- **📊 Distributed RAM Scheduling**: Network-wide bin-packing resource allocation
- **💰 Economic Optimizer**: Augmentation planning, faction management, reset optimization
- **🎨 Professional UI**: React-based real-time dashboard with metrics visualization

### Core Philosophy

```
Autonomous → Self-Adaptive → Mathematically Optimal → Distributed → Stable
```

---

## 🌟 Project Vision & Objectives

### Primary Objective

Complete all BitNodes 1-13 with **zero human intervention** after initial boot sequence.

### Secondary Objectives

1. **Performance**: Achieve 3-10x revenue improvement over standard HWGW implementations
2. **Stability**: 99.9% uptime with automatic recovery from batch drift and collisions
3. **Scalability**: Support 1000+ concurrent batch operations across network
4. **Maintainability**: Modular architecture enabling independent daemon development
5. **Extensibility**: Plugin architecture for community-contributed daemons

### Out of Scope (v1.0.0)

- BitNode 14+ (reserved for v2.0)
- Multiplayer/co-op features
- External API integrations
- Mobile companion app

---

## 🏗️ Architecture Overview

### System Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                        BOOT LAYER                               │
│  boot.js | global-kill.js | update.js                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        KERNEL LAYER                             │
│  orchestrator.js | scheduler.js | daemon-manager.js |           │
│  event-bus.js                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        CORE ENGINE LAYER                        │
│  batcher.js | controller.js | controller-pool.js |             │
│  ram-manager.js | network-manager.js | target-selector.js      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        DAEMON LAYER                             │
│  gang-daemon.js | corp-daemon.js | sleeve-daemon.js |          │
│  stock-daemon.js | bladeburner-daemon.js | hacknet-daemon.js | │
│  stanek-daemon.js | go-daemon.js                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        WORKER LAYER                             │
│  hack.js | grow.js | weaken.js | share.js                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        LIBRARY LAYER                            │
│  constants.js | ports.js | logger.js | math.js |               │
│  diagnostics.js | self-test.js | formulas-wrapper.js           │
└─────────────────────────────────────────────────────────────────┘
```

### IPC Communication Model

```
                    ┌──────────────────┐
                    │  ORCHESTRATOR    │
                    └────────┬─────────┘
                             │
              ┌──────────────┴──────────────┐
              │      20-PORT IPC BUS        │
              │  (JSON Message Protocol)    │
              └──────────────┬──────────────┘
                             │
      ┌──────────────────────┼──────────────────────┐
      │                      │                      │
┌─────▼─────┐          ┌─────▼─────┐          ┌─────▼─────┐
│   HACK    │          │   CORP    │          │   GANG    │
│  DAEMON   │          │  DAEMON   │          │  DAEMON   │
└───────────┘          └───────────┘          └───────────┘
      │                      │                      │
┌─────▼─────┐          ┌─────▼─────┐          ┌─────▼─────┐
│  SLEEVE   │          │   STOCK   │          │BLADEBURNER│
│  DAEMON   │          │  DAEMON   │          │  DAEMON   │
└───────────┘          └───────────┘          └───────────┘
```

---

### 🎯 Adaptive Multi-Target System

**CRITICAL DESIGN DECISION:** Never hardcode target count!

KRONOS uses an **adaptive targeting system** that scales dynamically:

#### Scaling Factors

1. **Hacking Level** - Higher level = more targets manageable
2. **Network RAM** - More RAM = more concurrent batches
3. **Server Count** - More hackable servers = more candidates
4. **Controller Capacity** - CPU/RAM overhead limits

#### Adaptive Formula

```javascript
activeTargets = min(
    floor(hackingLevel / 50),           // +1 target per 50 levels
    floor(totalNetworkRAM / 1000),      // +1 target per 1TB RAM
    floor(hackableServers / 3),         // 1 target per 3 servers
    MAX_TARGETS_ABSOLUTE                // Safety cap
)

activeTargets = max(activeTargets, MIN_TARGETS)  // Always >= 1
```

#### Scaling Stages

| Stage | Hacking Level | RAM | Typical Targets | Strategy |
|-------|---------------|-----|-----------------|----------|
| **Early** | 1-100 | <100 GB | 1-3 | Focus on best target |
| **Mid** | 100-500 | 100GB-10TB | 3-15 | Diversify across top servers |
| **Late** | 500-2000 | 10TB-100TB | 15-40 | Saturate entire network |
| **Endgame** | 2000+ | 100TB+ | 40+ | Maximum parallelization |

#### Benefits

- ✅ **Early game**: Focus on 1-2 best targets
- ✅ **Mid game**: Balanced growth (5-10 targets)
- ✅ **Late game**: Network saturation (20-40+ targets)
- ✅ **No hardcoded limits**: Adapts to player progression
- ✅ **RAM-aware**: Never overcommits resources

#### Affected Modules

- `core/target-selector.js` - Implements adaptive logic
- `core/controller-pool.js` - Spawns controllers per target
- `kernel/orchestrator.js` - Coordinates multi-target strategy
- `lib/constants.js` - Defines scaling parameters

---

## 🧪 Integrated Testing & Diagnostics

### ⚠️ Critical Requirement

**99% of Bitburner scripts fail due to lack of integrated testing and diagnostics.**

KRONOS v1.0.0 addresses this with **mandatory** testing infrastructure in **EVERY file**.

---

### 📐 Standardized File Structure

Every KRONOS file must follow this structure:

```javascript
// ═══════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "MODULE_NAME",
    DEBUG: true,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════
// 🐛 DEBUG & DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════

function getDiagnostics(ns) {
    return {
        timestamp: Date.now(),
        module: CONFIG.MODULE,
        uptime: Date.now() - startTime,
        freeRAM: ns.getServerMaxRam("home") - ns.getServerUsedRam("home"),
        activeThreads: getActiveThreads(ns),
        errors: errorCount,
        status: "operational"
    };
}

// ═══════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════

async function runSelfTests(ns) {
    ns.print("🧪 Running self-tests...");
    
    let passed = 0;
    let failed = 0;
    
    // Test 1: RAM availability
    try {
        const ram = ns.getServerMaxRam("home");
        if (ram <= 0) throw new Error("Invalid RAM");
        passed++;
        ns.print("✅ Test 1/N: RAM check passed");
    } catch (e) {
        failed++;
        ns.print("❌ Test 1/N: RAM check failed - " + e);
    }
    
    // Test 2: Port communication
    // Test 3: Dependencies loaded
    // ... more tests
    
    const result = {
        total: passed + failed,
        passed: passed,
        failed: failed,
        success: failed === 0
    };
    
    if (result.success) {
        ns.tprint(`✅ ${CONFIG.MODULE} - All ${passed} tests passed`);
        ns.toast(`✅ ${CONFIG.MODULE} initialized`, "success");
    } else {
        ns.tprint(`❌ ${CONFIG.MODULE} - ${failed}/${result.total} tests failed`);
        ns.toast(`❌ ${CONFIG.MODULE} failed`, "error");
    }
    
    return result;
}

// ═══════════════════════════════════════════════════════════════════════
// 🎯 CORE LOGIC
// ═══════════════════════════════════════════════════════════════════════

// Main functions here...

// ═══════════════════════════════════════════════════════════════════════
// 🔄 MAIN LOOP
// ═══════════════════════════════════════════════════════════════════════

export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();  // ⚠️ CRITICAL: Always tail for long logs
    
    // Run self-tests on boot
    if (CONFIG.SELF_TEST) {
        const testResult = await runSelfTests(ns);
        if (!testResult.success && CONFIG.SAFE_MODE) {
            ns.tprint("❌ SAFE MODE: Exiting due to failed tests");
            return;
        }
    }
    
    // Main loop
    while (true) {
        try {
            // Core logic
            
            // Send diagnostics
            if (ns.getTimeSinceLastAug() % 5000 < 200) {
                const diag = getDiagnostics(ns);
                await ns.writePort(PORTS.METRICS_AGGREGATOR, JSON.stringify(diag));
            }
            
        } catch (e) {
            ns.print(`❌ ERROR: ${e}`);
            ns.toast(`❌ ${CONFIG.MODULE}: ${e.message}`, "error", 5000);
        }
        
        await ns.sleep(CONFIG.LOOP_INTERVAL_MS);
    }
}
```

---

### 🎚️ Debug Level System

Global debug configuration in `lib/constants.js`:

```javascript
export const DEBUG = {
    // Debug Levels
    LEVEL: 2,              // 0=silent, 1=normal, 2=verbose, 3=trace
    
    // Visual Settings
    COLORS: true,          // Enable ANSI colors
    TIMESTAMPS: true,      // Include timestamps in logs
    
    // Trace Settings
    TRACE_PORTS: false,    // Log all port communications
    TRACE_RAM: false,      // Log RAM allocations
    TRACE_BATCH: false,    // Log batch calculations
    TRACE_NETWORK: false,  // Log network operations
    
    // Performance
    PROFILE: true,         // Enable performance profiling
    BENCHMARK: false,      // Run benchmarks on critical paths
    
    // Output Channels
    USE_TAIL: true,        // Always tail() logs (CRITICAL for long logs)
    USE_TOAST: true,       // Use toast notifications
    TOAST_DURATION_MS: 3000,
    
    // Emergency
    CRASH_DUMP: true,      // Dump state on crash
    EMERGENCY_PORT: 20     // Port for emergency signals
};
```

**Debug Level Behaviors:**

| Level | Name | Output |
|-------|------|--------|
| **0** | SILENT | Errors only, no logs |
| **1** | NORMAL | Info, warnings, errors |
| **2** | VERBOSE | All logs + diagnostics |
| **3** | TRACE | Everything + internal state |

---

### 📊 Diagnostics Interface

Every daemon must implement `getDiagnostics()`:

```javascript
function getDiagnostics(ns) {
    return {
        // Meta
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        uptime: Date.now() - moduleStartTime,
        
        // Resource Usage
        ramUsed: ns.getScriptRam(ns.getScriptName()),
        threadsActive: getActiveThreads(ns),
        cpuUsage: getCPUUsage(ns),
        
        // Performance
        loopsExecuted: loopCounter,
        avgLoopTime: avgLoopTimeMs,
        lastLoopTime: lastLoopTimeMs,
        
        // Business Logic
        jobsProcessed: jobCounter,
        jobsQueued: getQueuedJobs(ns),
        jobsFailed: failureCounter,
        
        // Health
        errorCount: errorCounter,
        warningCount: warningCounter,
        lastError: lastErrorMessage,
        status: getHealthStatus(),
        
        // Custom (per daemon)
        custom: getCustomDiagnostics(ns)
    };
}
```

---

### 🔍 Self-Test Categories

Each module must test:

#### 1. **Dependency Tests**
```javascript
// Verify all imports available
assert(typeof PORTS !== 'undefined', "PORTS not imported");
assert(typeof logger !== 'undefined', "logger not imported");
```

#### 2. **Configuration Tests**
```javascript
// Validate configuration
assert(CONFIG.LOOP_INTERVAL_MS > 0, "Invalid loop interval");
assert(CONFIG.MODULE.length > 0, "Module name empty");
```

#### 3. **Resource Tests**
```javascript
// Check RAM availability
const freeRAM = ns.getServerMaxRam("home") - ns.getServerUsedRam("home");
assert(freeRAM >= MIN_REQUIRED_RAM, `Insufficient RAM: ${freeRAM}GB`);
```

#### 4. **Port Communication Tests**
```javascript
// Verify port access
const testData = { test: true, timestamp: Date.now() };
await ns.writePort(PORTS.DEBUG_BUS, JSON.stringify(testData));
const readData = ns.peek(PORTS.DEBUG_BUS);
assert(readData !== "NULL PORT DATA", "Port communication failed");
```

#### 5. **Logic Tests**
```javascript
// Test core functions
const result = calculateThreads(1000000);
assert(result > 0, "Thread calculation failed");
assert(result < 10000, "Thread calculation unrealistic");
```

#### 6. **Integration Tests**
```javascript
// Test interactions with other modules
const networkData = await getNetworkData(ns);
assert(networkData.servers.length > 0, "No servers found");
```

---

### 📝 Logging System

#### Log Levels

```javascript
const LOG_LEVELS = {
    TRACE: 0,
    DEBUG: 1,
    INFO: 2,
    WARN: 3,
    ERROR: 4,
    FATAL: 5
};
```

#### Usage

```javascript
// Centralized logger from lib/logger.js
import { log } from "/lib/logger.js";

// In code
log.trace(ns, "Entering function calculateBatch()");
log.debug(ns, "Batch parameters:", batchParams);
log.info(ns, "Batch deployed successfully", batchId);
log.warn(ns, "Server security drifting", { current: sec, target: minSec });
log.error(ns, "Batch collision detected", errorDetails);
log.fatal(ns, "Critical failure - initiating shutdown");
```

#### Log Output

```
[2026-03-07 14:23:45] [INFO] [RAM_MANAGER] Available RAM: 512GB
[2026-03-07 14:23:46] [WARN] [BATCHER] Security drift: +2.5
[2026-03-07 14:23:47] [ERROR] [CONTROLLER] Batch #123 failed
```

---

### 🎯 Toast Notification System

```javascript
// Success
ns.toast("✅ Batch #123 completed - $1.2M", "success", 2000);

// Info
ns.toast("ℹ️ Server n00dles prepared", "info", 3000);

// Warning
ns.toast("⚠️ RAM usage at 85%", "warning", 5000);

// Error
ns.toast("❌ Batch collision detected", "error", 10000);
```

**Toast Categories:**

| Priority | Icon | Duration | Use Case |
|----------|------|----------|----------|
| Success | ✅ | 2s | Batch completion, milestones |
| Info | ℹ️ | 3s | Status updates |
| Warning | ⚠️ | 5s | Performance issues |
| Error | ❌ | 10s | Failures, critical events |

---

### 📺 Tail Log Strategy

**Problem:** Bitburner terminal has limited history (~100 lines)

**Solution:** Every script calls `ns.tail()` on startup

```javascript
export async function main(ns) {
    ns.disableLog("ALL");  // Disable spam
    ns.tail();             // ⚠️ CRITICAL: Open tail window
    
    // Now all ns.print() goes to tail window
    ns.print("═══════════════════════════════════════");
    ns.print(`🌌 ${CONFIG.MODULE} v${CONFIG.VERSION}`);
    ns.print("═══════════════════════════════════════");
    
    // Long logs visible in tail window
    while (true) {
        ns.print(`Batch #${i} deployed: ${threads} threads`);
        await ns.sleep(100);
    }
}
```

**Benefits:**
- ✅ Unlimited log history in tail window
- ✅ Survives terminal clears
- ✅ Multiple tail windows = multi-module monitoring
- ✅ Resizable, movable windows

---

### 🛡️ Safe Mode

Every module supports safe mode for development:

```javascript
const CONFIG = {
    SAFE_MODE: true  // Abort on any test failure
};

if (CONFIG.SELF_TEST) {
    const testResult = await runSelfTests(ns);
    if (!testResult.success && CONFIG.SAFE_MODE) {
        ns.tprint("❌ SAFE MODE: Aborting due to failed tests");
        ns.toast("❌ Safe mode triggered", "error");
        return;  // Exit immediately
    }
}
```

---

### 📈 Metrics Aggregation

All diagnostics flow to central metrics port:

```javascript
// Each daemon periodically sends
const diag = getDiagnostics(ns);
await ns.writePort(PORTS.METRICS_AGGREGATOR, JSON.stringify(diag));

// ui/dashboard.js reads and displays
const allMetrics = [];
while (ns.peek(PORTS.METRICS_AGGREGATOR) !== "NULL PORT DATA") {
    const data = JSON.parse(ns.readPort(PORTS.METRICS_AGGREGATOR));
    allMetrics.push(data);
}

// Display in React dashboard
return (
    <div>
        {allMetrics.map(m => (
            <MetricCard key={m.module} data={m} />
        ))}
    </div>
);
```

---

### 🚨 Crash Dump System

On fatal error, dump complete state:

```javascript
function emergencyCrashDump(ns, error) {
    const dump = {
        timestamp: Date.now(),
        module: CONFIG.MODULE,
        error: error.toString(),
        stack: error.stack,
        diagnostics: getDiagnostics(ns),
        state: getCurrentState(ns),
        ramSnapshot: getRamSnapshot(ns),
        portSnapshot: getPortSnapshot(ns)
    };
    
    // Write to crash log
    ns.write("/logs/crash_" + Date.now() + ".txt", JSON.stringify(dump, null, 2), "w");
    
    // Emergency broadcast
    await ns.writePort(PORTS.EMERGENCY_SHUTDOWN, JSON.stringify({
        type: "CRASH",
        module: CONFIG.MODULE,
        error: error.toString()
    }));
    
    ns.tprint("💀 CRASH DUMP written to /logs/");
    ns.toast("💀 FATAL: Check logs", "error", 30000);
}
```

---

### 🎯 Testing Summary

**Every KRONOS file MUST include:**

- ✅ `CONFIG` block with module metadata
- ✅ `getDiagnostics()` function returning standardized metrics
- ✅ `runSelfTests()` function with minimum 5 tests
- ✅ Debug level awareness (respects `DEBUG.LEVEL`)
- ✅ `ns.tail()` call in main()
- ✅ Toast notifications for key events
- ✅ Error handling with crash dump
- ✅ Safe mode support

**This ensures:**
- 🔍 **Visibility**: Always know what's happening
- 🛡️ **Safety**: Catch errors before they propagate  
- 📊 **Metrics**: Real-time performance monitoring
- 🐛 **Debuggability**: Easy troubleshooting
- 🚀 **Reliability**: 99.9% uptime achievable

---

## 📦 Complete Deliverables List

### Phase 1: Foundation Layer (12 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 1.1 | `lib/constants.js` | 0 GB | 450 | Global constants + DEBUG + Adaptive targeting |🟢Livré |
| 1.2 | `lib/ports.js` | 0 GB | 250 | IPC port handler with JSON + tests |🟢Livré |
| 1.3 | `lib/logger.js` | 0 GB | 350 | Logging system (TRACE→FATAL) + tail |🟢Livré |
| 1.4 | `lib/math.js` | 0 GB | 300 | Mathematical utilities + self-tests |🟢Livré |
| 1.5 | `lib/diagnostics.js` | 0.5 GB | 450 | System health monitoring + metrics |🟢Livré |
| 1.6 | `lib/self-test.js` | 0.5 GB | 350 | Test framework + assertions |🟢Livré |
| 1.7 | `lib/formulas-wrapper.js` | 5.0 GB | 500 | Formulas.exe wrapper + fallbacks |🟢 Livré |
| 1.8 | `lib/color-codes.js` | 0 GB | 120 | ANSI color codes |🟢 Livré |
| 1.9 | `lib/toast-manager.js` | 0 GB | 200 | Toast system with categories |🟢 Livré |
| 1.10 | `lib/ascii-art.js` | 0 GB | 150 | ASCII headers + banners |🟢 Livré |
| 1.11 | `lib/crash-handler.js` | 0.5 GB | 300 | Emergency crash dump system |🟢 Livré |
| 1.12 | `lib/metrics-collector.js` | 1.0 GB | 400 | Central metrics aggregation |🟢 Livré |

**Phase 1 Total:** 7.5 GB RAM, ~3,820 lines

---

### Phase 2: Worker Layer (4 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 2.1 | `workers/hack.js` | 1.70 GB | 80 | Atomic hack worker |🟢 Livré |
| 2.2 | `workers/grow.js` | 1.75 GB | 80 | Atomic grow worker |🟢 Livré |
| 2.3 | `workers/weaken.js` | 1.75 GB | 80 | Atomic weaken worker |🟢 Livré |
| 2.4 | `workers/share.js` | 4.00 GB | 80 | Share power worker |🟢 Livré |

**Phase 2 Total:** 9.20 GB RAM, ~320 lines

---

### Phase 3: Core Engine Layer (8 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 3.1 | `core/network-manager.js` | 2.5 GB | 600 | Network scanning and server discovery |🟢 Livré |
| 3.2 | `core/ram-manager.js` | 2.0 GB | 700 | Distributed RAM allocation (bin-packing) |🟢 Livré |
| 3.3 | `core/target-selector.js` | 2.5 GB | 600 | EV/s-based target analysis + adaptive multi-target scaling |🟢 Livré |
| 3.4 | `core/batcher.js` | 3.0 GB | 800 | HWGW batch calculation engine |🟢 Livré |
| 3.5 | `core/controller.js` | 2.5 GB | 600 | Single controller instance | 🔴 Critical |
| 3.6 | `core/controller-pool.js` | 3.0 GB | 500 | Multi-controller dispatcher | 🟡 High |
| 3.7 | `core/stability-guard.js` | 2.0 GB | 400 | Batch drift detection and recovery | 🔴 Critical |
| 3.8 | `core/prep-server.js` | 2.0 GB | 300 | Server preparation (grow to max, weaken to min) | 🔴 Critical |

**Phase 3 Total:** 19.5 GB RAM, ~4,500 lines

---

### Phase 4: Kernel Layer (5 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 4.1 | `kernel/event-bus.js` | 1.5 GB | 400 | Event-driven message bus | 🔴 Critical |
| 4.2 | `kernel/scheduler.js` | 2.5 GB | 600 | Priority-based task scheduler | 🔴 Critical |
| 4.3 | `kernel/daemon-manager.js` | 2.0 GB | 500 | Daemon lifecycle management | 🔴 Critical |
| 4.4 | `kernel/orchestrator.js` | 4.0 GB | 900 | Central brain and coordinator | 🔴 Critical |
| 4.5 | `kernel/bitnode-detector.js` | 1.5 GB | 300 | BitNode detection and adaptation | 🔴 Critical |

**Phase 4 Total:** 11.5 GB RAM, ~2,700 lines

---

### Phase 5: Daemon Layer (11 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 5.1 | `daemons/gang-daemon.js` | 3.5 GB | 900 | Gang management (BN2) | 🟡 High |
| 5.2 | `daemons/corp-daemon.js` | 4.0 GB | 1200 | Corporation automation (BN3) | 🟡 High |
| 5.3 | `daemons/sleeve-daemon.js` | 2.5 GB | 600 | Sleeve coordination | 🟡 High |
| 5.4 | `daemons/stock-daemon.js` | 3.5 GB | 800 | Stock market 4S algorithm (BN8) | 🟡 High |
| 5.5 | `daemons/bladeburner-daemon.js` | 3.0 GB | 800 | Bladeburner automation (BN6/7) | 🟡 High |
| 5.6 | `daemons/hacknet-daemon.js` | 2.5 GB | 500 | Hacknet node management (BN9) | 🟢 Medium |
| 5.7 | `daemons/stanek-daemon.js` | 2.5 GB | 600 | Stanek's gift optimizer (BN13) | 🟢 Medium |
| 5.8 | `daemons/go-daemon.js` | 2.5 GB | 700 | IPvGO solver (BN14) | 🟢 Low |
| 5.9 | `daemons/augmentation-planner.js` | 2.0 GB | 500 | Aug purchase optimization | 🟡 High |
| 5.10 | `daemons/faction-manager.js` | 2.0 GB | 400 | Faction reputation tracker | 🟡 High |

**Phase 5 Total:** 31.0 GB RAM, ~7,700 lines

---

### Phase 6: Tools & Utilities (8 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 6.1 | `tools/scanner.js` | 2.0 GB | 300 | Network visualization tool | 🟢 Medium |
| 6.2 | `tools/pre-flight.js` | 1.5 GB | 250 | Pre-launch system checks | 🟡 High |
| 6.3 | `tools/rep-checker.js` | 1.0 GB | 200 | Faction reputation calculator | 🟢 Medium |
| 6.4 | `tools/casino-helper.js` | 1.5 GB | 300 | Early game money maker | 🟢 Low |
| 6.5 | `tools/contract-solver.js` | 2.0 GB | 600 | Coding contract auto-solver | 🟢 Medium |
| 6.6 | `tools/server-buyer.js` | 1.5 GB | 250 | Automated server purchase | 🟡 High |
| 6.7 | `tools/hacknet-buyer.js` | 1.5 GB | 200 | Hacknet node purchase optimizer | 🟢 Medium |
| 6.8 | `tools/backdoor-installer.js` | 2.0 GB | 300 | Auto-backdoor all servers | 🟢 Medium |

**Phase 6 Total:** 13.0 GB RAM, ~2,400 lines

---

### Phase 7: UI Layer (3 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 7.1 | `ui/dashboard.js` | 0 GB | 1200 | React dashboard with real-time metrics | 🟡 High |
| 7.2 | `ui/terminal-hud.js` | 1.0 GB | 400 | Terminal-based HUD overlay | 🟢 Medium |
| 7.3 | `ui/notification-center.js` | 0.5 GB | 300 | Centralized notification system | 🟢 Medium |

**Phase 7 Total:** 1.5 GB RAM, ~1,900 lines

---

### Phase 8: Data Files (3 files)

| # | File | Format | Lines | Description | Priority |
|---|------|--------|-------|-------------|----------|
| 8.1 | `data/augmentations.json` | JSON | 800 | Complete augmentation database | 🟡 High |
| 8.2 | `data/factions.json` | JSON | 300 | Faction requirements and rewards | 🟡 High |
| 8.3 | `data/servers.json` | JSON | 150 | Known server metadata | 🟢 Medium |

**Phase 8 Total:** ~1,250 lines

---

### Phase 9: Boot & Management (5 files)

| # | File | RAM | Lines | Description | Priority |
|---|------|-----|-------|-------------|----------|
| 9.1 | `boot.js` | 4.0 GB | 500 | Main boot sequence | 🔴 Critical |
| 9.2 | `global-kill.js` | 1.5 GB | 150 | Emergency shutdown script | 🔴 Critical |
| 9.3 | `update.js` | 2.0 GB | 300 | Hot-reload and update manager | 🟡 High |
| 9.4 | `install.js` | 2.0 GB | 400 | First-time installation wizard | 🟡 High |
| 9.5 | `config.js` | 0 GB | 200 | User configuration file | 🟢 Medium |

**Phase 9 Total:** 9.5 GB RAM, ~1,550 lines

---

### Phase 10: Documentation (5 files)

| # | File | Format | Lines | Description | Priority |
|---|------|--------|-------|-------------|----------|
| 10.1 | `docs/README.md` | Markdown | 300 | Main documentation | 🟡 High |
| 10.2 | `docs/architecture.md` | Markdown | 600 | System architecture guide | 🟡 High |
| 10.3 | `docs/api-reference.md` | Markdown | 800 | Complete API documentation | 🟢 Medium |
| 10.4 | `docs/troubleshooting.md` | Markdown | 400 | Common issues and solutions | 🟢 Medium |
| 10.5 | `docs/contributing.md` | Markdown | 200 | Contribution guidelines | 🟢 Low |

**Phase 10 Total:** ~2,300 lines

---

## 📊 Project Summary Statistics

| Category | Files | Lines of Code | RAM Usage | Development Time |
|----------|-------|---------------|-----------|------------------|
| **Foundation** | 12 | 3,820 | 7.5 GB | 🟢 Livré |
| **Workers** | 4 | 400 | 9.2 GB | 🟢 Livré |
| **Core Engine** | 8 | 5,300 | 19.5 GB | 11 sessions |
| **Kernel** | 5 | 3,100 | 11.5 GB | 9 sessions |
| **Daemons** | 10 | 8,800 | 31.0 GB | 16 sessions |
| **Tools** | 8 | 2,800 | 13.0 GB | 7 sessions |
| **UI** | 3 | 2,200 | 1.5 GB | 5 sessions |
| **Data** | 3 | 1,250 | 0 GB | 2 sessions |
| **Boot/Mgmt** | 5 | 1,800 | 9.5 GB | 4 sessions |
| **Documentation** | 5 | 2,300 | 0 GB | 2 sessions |
| **TOTAL** | **63** | **~31,770** | **102.7 GB** | **64 sessions** |

**Key Updates:**
- ✅ +2 files for integrated testing (crash-handler, metrics-collector)
- ✅ +3,000 lines for comprehensive self-tests + adaptive targeting system
- ✅ +1.5 GB RAM for diagnostics infrastructure
- ✅ +7 sessions for robust testing implementation
- ✅ Adaptive multi-target system (no hardcoded limits)

---

## 🔄 Development Phases

### Phase 1: Foundation (Sessions 1-5)

**Objective:** Establish stable foundation layer

**Deliverables:**
- All `lib/` files operational
- IPC communication tested
- Logging system functional
- Math utilities validated

**Success Criteria:**
- All self-tests passing
- Zero runtime errors
- Port communication verified

---

### Phase 2: Worker Layer (Sessions 6-7)

**Objective:** Create atomic HWGW workers

**Deliverables:**
- hack.js, grow.js, weaken.js, share.js
- Minimal RAM footprint verified
- Threading tested

**Success Criteria:**
- Workers execute on remote servers
- Correct RAM consumption
- Proper timing adherence

---

### Phase 3: Core Engine (Sessions 8-17)

**Objective:** Build HWGW batching engine

**Deliverables:**
- Network scanner operational
- RAM manager distributing resources
- Target selector choosing optimal servers
- Batcher calculating thread counts
- Controller executing batches
- Stability guard preventing drift

**Success Criteria:**
- First successful HWGW batch
- RAM allocation optimal
- No batch collisions
- $1M+ per second revenue

---

### Phase 4: Kernel (Sessions 18-25)

**Objective:** Implement orchestration layer

**Deliverables:**
- Event bus routing messages
- Scheduler prioritizing tasks
- Daemon manager controlling lifecycle
- Orchestrator coordinating all systems
- BitNode detection functional

**Success Criteria:**
- All systems coordinated
- Event-driven architecture operational
- Dynamic BitNode adaptation

---

### Phase 5: Daemons (Sessions 26-40)

**Objective:** Implement specialized subsystems

**Deliverables:**
- Gang daemon (BN2)
- Corporation daemon (BN3)
- Sleeve daemon (all BNs)
- Stock daemon (BN8)
- Bladeburner daemon (BN6/7)
- Augmentation planner
- Faction manager

**Success Criteria:**
- Each daemon autonomous
- IPC communication clean
- Resource allocation balanced

---

### Phase 6: Tools & Utilities (Sessions 41-46)

**Objective:** Build support tools

**Deliverables:**
- Scanner, pre-flight checks
- Casino helper, contract solver
- Server buyer, hacknet buyer
- Backdoor installer

**Success Criteria:**
- All tools functional
- Early game acceleration
- Automation complete

---

### Phase 7: UI & Polish (Sessions 47-50)

**Objective:** Professional interface

**Deliverables:**
- React dashboard
- Terminal HUD
- Notification system

**Success Criteria:**
- Real-time metrics display
- Professional appearance
- Zero UI lag

---

### Phase 8: Integration & Testing (Sessions 51-54)

**Objective:** System integration

**Deliverables:**
- All systems integrated
- End-to-end testing
- Performance optimization

**Success Criteria:**
- BN1 completion < 4 hours
- Zero crashes in 24h run
- 99.9% uptime

---

### Phase 9: Documentation (Sessions 55-57)

**Objective:** Complete documentation

**Deliverables:**
- README, architecture docs
- API reference
- Troubleshooting guide

**Success Criteria:**
- New user can install in < 5 minutes
- All APIs documented
- Common issues covered

---

## 🔗 Module Dependencies

### Critical Path

```
constants.js → ports.js → logger.js
     ↓
  workers (hack, grow, weaken)
     ↓
  network-manager → ram-manager → target-selector
     ↓
  batcher → controller → stability-guard
     ↓
  event-bus → scheduler → orchestrator
     ↓
  hack-daemon (first daemon)
     ↓
  other daemons (parallel development)
     ↓
  boot.js (integration point)
```

### Dependency Matrix

| Module | Depends On |
|--------|------------|
| `ports.js` | `constants.js` |
| `logger.js` | `constants.js`, `ports.js` |
| `workers/*` | `constants.js` |
| `network-manager.js` | `logger.js`, `constants.js` |
| `ram-manager.js` | `network-manager.js`, `logger.js` |
| `target-selector.js` | `network-manager.js`, `formulas-wrapper.js` |
| `batcher.js` | `target-selector.js`, `ram-manager.js`, `math.js` |
| `controller.js` | `batcher.js`, `workers/*` |
| `stability-guard.js` | `target-selector.js` |
| `event-bus.js` | `ports.js`, `logger.js` |
| `scheduler.js` | `event-bus.js`, `ram-manager.js` |
| `orchestrator.js` | `scheduler.js`, `daemon-manager.js`, `bitnode-detector.js` |
| All daemons | `event-bus.js`, `logger.js`, `ports.js` |
| `boot.js` | `orchestrator.js`, all daemons |

---

## ✅ Validation Criteria

### Per-File Validation

Each file must pass **ALL** of the following:

1. ✅ **Syntax Check**: No parse errors
2. ✅ **RAM Verification**: Actual RAM ≤ documented RAM
3. ✅ **Linting**: Zero warnings
4. ✅ **Structure**: Contains CONFIG, DEBUG, TESTS, CORE LOGIC, MAIN sections
5. ✅ **Self-Tests**: Minimum 5 self-tests implemented and passing
6. ✅ **Diagnostics**: getDiagnostics() function implemented
7. ✅ **Logging**: Uses centralized logger with appropriate levels
8. ✅ **Toast Integration**: Key events trigger toasts
9. ✅ **Tail Support**: Calls ns.tail() in main()
10. ✅ **Safe Mode**: Respects SAFE_MODE configuration
11. ✅ **Error Handling**: Try-catch blocks on critical paths
12. ✅ **Crash Dump**: Fatal errors trigger crash dump
13. ✅ **Integration Test**: Works with dependent modules
14. ✅ **Performance**: Meets timing requirements
15. ✅ **Documentation**: Complete JSDoc comments

### Mandatory Test Categories

Every file must test:

- ✅ **Dependency Tests**: All imports available
- ✅ **Configuration Tests**: Config values valid
- ✅ **Resource Tests**: RAM/CPU availability
- ✅ **Port Tests**: IPC communication functional
- ✅ **Logic Tests**: Core functions return expected results
- ✅ **Integration Tests**: Interactions with other modules work

### System-Level Validation

1. ✅ **Boot Sequence**: System boots in < 30 seconds with all tests passing
2. ✅ **Self-Test Suite**: All 64 modules pass self-tests
3. ✅ **Revenue Test**: Generates $1M/sec within 1 hour of boot
4. ✅ **Stability Test**: Runs 24 hours without crash
5. ✅ **Memory Test**: No memory leaks over 24 hours
6. ✅ **Debug Test**: All debug levels (0-3) functional
7. ✅ **Diagnostic Test**: All modules reporting metrics
8. ✅ **Toast Test**: Notifications appearing correctly
9. ✅ **Tail Test**: Logs visible in tail windows
10. ✅ **Crash Recovery**: System recovers from simulated crashes
11. ✅ **BitNode Test**: Successfully adapts to BN1-13
12. ✅ **Recovery Test**: Recovers from batch drift automatically

### Debug Level Validation

| Level | Expected Behavior | Validation |
|-------|------------------|------------|
| 0 | Errors only | No info/debug logs appear |
| 1 | Normal operation | Info + warnings + errors appear |
| 2 | Verbose | All logs + diagnostics appear |
| 3 | Trace | Internal state + all operations logged |

### Toast Validation

| Event Type | Expected Toast | Duration |
|------------|----------------|----------|
| Module boot | "✅ [MODULE] initialized" | 2s |
| Test pass | "✅ [MODULE] - N tests passed" | 2s |
| Test fail | "❌ [MODULE] - N tests failed" | 10s |
| Error | "❌ [MODULE]: [error]" | 10s |
| Warning | "⚠️ [description]" | 5s |

### Crash Dump Validation

On fatal error, must create:
- ✅ Crash log file in `/logs/crash_[timestamp].txt`
- ✅ Emergency port message
- ✅ Terminal notification
- ✅ Toast notification lasting 30s

---

## ⚠️ Risk Assessment

### High-Risk Items

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Batch drift causing instability | High | High | Stability guard with aggressive monitoring |
| RAM allocation deadlock | Medium | High | Timeout-based resource release |
| Port corruption race conditions | Medium | High | Mutex-like locking mechanism |
| Controller pool bottleneck | Low | Medium | Dynamic pool scaling |
| BitNode detection failure | Low | High | Manual override configuration |

### Technical Challenges

1. **HWGW Timing Precision**: Achieving 50ms spacing across network latency
2. **RAM Optimization**: Fitting 1000+ batches in available RAM
3. **Multi-Target Coordination**: Preventing resource conflicts
4. **Economic AI**: Optimal augmentation purchase ordering
5. **Corporation Automation**: Complex product lifecycle management

---

## 📈 Success Metrics

### Performance KPIs

| Metric | Target | Measurement |
|--------|--------|-------------|
| **$/second** | $10M+ | After 2 hours runtime |
| **Uptime** | 99.9% | Over 24-hour period |
| **RAM Efficiency** | >90% | Utilized vs available |
| **Batch Success Rate** | >95% | Successful vs attempted |
| **BN1 Completion** | <4 hours | From fresh start |
| **BN12 Loop Time** | <30 minutes | Full loop iteration |

### Quality Metrics

| Metric | Target |
|--------|--------|
| **Code Coverage** | >80% |
| **Documentation Coverage** | 100% |
| **Cyclomatic Complexity** | <15 per function |
| **Technical Debt Ratio** | <5% |

---

## 📅 Timeline & Milestones

### Development Schedule

```
Week 1-2:   Foundation + Workers
            ├─ Milestone 1: First successful hack/grow/weaken
            
Week 3-4:   Core Engine
            ├─ Milestone 2: First HWGW batch execution
            
Week 5-7:   Kernel Layer
            ├─ Milestone 3: Orchestrator coordinating all systems
            
Week 8-12:  Daemon Layer
            ├─ Milestone 4: All daemons operational
            
Week 13:    Tools & UI
            ├─ Milestone 5: Dashboard displaying metrics
            
Week 14:    Integration Testing
            ├─ Milestone 6: BN1 completion
            
Week 15:    Documentation & Release
            └─ Milestone 7: v1.0.0 Release
```

### Critical Milestones

1. **M1 - First Worker Execution** (Day 7)
   - Confirmation that workers can run on remote servers
   
2. **M2 - First HWGW Batch** (Day 21)
   - Complete H→W→G→W cycle executed successfully
   
3. **M3 - Orchestrator Online** (Day 35)
   - Central coordination operational
   
4. **M4 - All Daemons Active** (Day 63)
   - Full system capability achieved
   
5. **M5 - Dashboard Live** (Day 77)
   - UI showing real-time metrics
   
6. **M6 - BitNode Completion** (Day 91)
   - First full BitNode 1-13 completion
   
7. **M7 - Public Release** (Day 105)
   - v1.0.0 released to community

---

## 🎯 Definition of Done

A module is "done" when:

- [ ] Code written and commented (JSDoc on all functions)
- [ ] **CONFIG block** with module metadata present
- [ ] **Self-tests** implemented (minimum 5 tests)
- [ ] **Diagnostics** function returning standardized metrics
- [ ] **Debug levels** respected (0-3)
- [ ] **ns.tail()** called in main()
- [ ] **Toast notifications** on key events
- [ ] **Error handling** with try-catch blocks
- [ ] **Crash dump** on fatal errors
- [ ] **Safe mode** support implemented
- [ ] All self-tests passing (100% pass rate)
- [ ] Integration tests passing
- [ ] Performance benchmarks met
- [ ] Documentation complete
- [ ] Code reviewed
- [ ] Merged to main branch
- [ ] Deployed and verified in-game

The **entire project** is done when:

- [ ] All 64 files implemented
- [ ] All 64 modules pass self-tests
- [ ] All validation criteria met
- [ ] Debug system operational (levels 0-3)
- [ ] Diagnostics flowing to metrics port
- [ ] Toast notifications working
- [ ] Tail logs functional
- [ ] Crash recovery tested
- [ ] BN1-13 completable autonomously
- [ ] 24-hour stability test passed
- [ ] Documentation complete
- [ ] Community feedback incorporated
- [ ] v1.0.0 tagged and released

### Test Coverage Requirements

- [ ] **Unit Test Coverage**: >80% of functions
- [ ] **Integration Test Coverage**: All module interactions
- [ ] **Self-Test Coverage**: 100% of modules
- [ ] **Crash Test Coverage**: All critical paths
- [ ] **Debug Test Coverage**: All debug levels functional

---

## 📝 Next Steps

### Immediate Actions

1. **Review & Approve** this roadmap
2. **Begin Phase 1** with `lib/constants.js`
3. **Establish** validation workflow
4. **Create** project repository structure

### First Development Session

**File:** `lib/constants.js`  
**Lines:** ~350  
**Time:** 1 session  
**Dependencies:** None  
**Validation:** Self-test + import verification

---

## 🤝 Collaboration Protocol

### File-by-File Development

1. Developer announces: "Starting file X"
2. File created with complete code
3. Validation performed
4. User approval required
5. Move to next file

### Validation Handshake

```
Developer: ✅ [filename] complete - [LOC] lines, [RAM] GB
User: Validation passed / Failed - [feedback]
Developer: Acknowledged - [next action]
```

---

## 📞 Support & Questions

For questions about this roadmap or the KRONOS project:

- **Architecture Questions**: Refer to `docs/architecture.md` (coming in Phase 10)
- **Implementation Details**: Check relevant phase documentation
- **Bug Reports**: Use issue tracking system (post-release)

---

**End of Roadmap Document**

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║  🌌 KRONOS v1.0.0 - Ready for Development                                   ║
║  📊 64 files | ~31,770 lines | 102.7 GB RAM | 16 weeks                      ║
║  🎯 Objective: Autonomous BitNode 1-13 completion                           ║
║  🧪 INTEGRATED TESTING & DIAGNOSTICS IN EVERY FILE                          ║
║  ⚡ ADAPTIVE MULTI-TARGET SYSTEM (NO HARDCODED LIMITS)                      ║
║                                                                              ║
║  Status: ✅ ROADMAP APPROVED - AWAITING GO SIGNAL                           ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

---

**Document History**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-03-07 | KRONOS Dev Team | Initial roadmap creation |
