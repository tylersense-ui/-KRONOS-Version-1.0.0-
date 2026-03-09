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
// ║   📦 Module: Global Constants & Configuration                               ║
// ║   🎯 Target: Bitburner 2.8.1 | BitNodes 1-13                                ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file constants.js
 * @description Central configuration and constants for the KRONOS operating system.
 *              This is the foundation stone - all other modules import from here.
 * 
 * @module lib/constants
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (pure constants, no NS functions)
 * Dependencies: None (foundation module)
 * Thread Safe: Yes (read-only exports)
 * State: Stateless
 * Self-Tests: 9 tests (configuration validation + adaptive targeting)
 * 
 * @exports All system constants and configuration objects
 */

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "CONSTANTS",
    BUILD_DATE: "2026-03-07",
    DEBUG: false,           // No runtime - constants only
    SAFE_MODE: false,       // No runtime - constants only
    SELF_TEST: true         // Can validate constants structure
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 SYSTEM METADATA
// ═══════════════════════════════════════════════════════════════════════════════

export const SYSTEM = {
    NAME: "KRONOS",
    VERSION: "1.0.0",
    CODENAME: "Autonomous Bitburner OS",
    TARGET_BITBURNER: "2.8.1",
    ARCHITECTURE: "Distributed Daemon System",
    PARADIGM: "Event-Driven + Economic Optimizer",
    RUNTIME: "Netscript 2 (Async/Await)",
    AUTHOR: "KRONOS Development Team",
    BUILD_DATE: "2026-03-07",
    LICENSE: "MIT",
    
    // Emoji Icons for UI
    ICON: "🌌",
    STATUS_ICONS: {
        RUNNING: "🟢",
        WARNING: "🟡",
        ERROR: "🔴",
        STOPPED: "⚫",
        STARTING: "🔵"
    }
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🐛 DEBUG CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

export const DEBUG = {
    // Debug Levels
    LEVEL: 2,                   // 0=silent, 1=normal, 2=verbose, 3=trace
    
    // Visual Settings
    COLORS: true,               // Enable ANSI colors in logs
    TIMESTAMPS: true,           // Include timestamps in all logs
    MODULE_PREFIX: true,        // Show module name in logs
    
    // Trace Settings (Level 3 only)
    TRACE_PORTS: false,         // Log all port read/write operations
    TRACE_RAM: false,           // Log RAM allocations
    TRACE_BATCH: false,         // Log batch calculations
    TRACE_NETWORK: false,       // Log network operations
    TRACE_TIMING: false,        // Log timing calculations
    
    // Performance Monitoring
    PROFILE: true,              // Enable performance profiling
    BENCHMARK: false,           // Run benchmarks on critical paths
    MEASURE_LOOP_TIME: true,    // Measure main loop execution time
    
    // Output Channels
    USE_TAIL: true,             // ⚠️ CRITICAL: Always tail() logs for long output
    USE_TOAST: true,            // Use toast notifications
    TOAST_DURATION_MS: 3000,    // Default toast duration
    
    // Crash Handling
    CRASH_DUMP: true,           // Dump state on crash
    CRASH_LOG_DIR: "/logs/",    // Directory for crash dumps
    
    // Emergency
    EMERGENCY_PORT: 20,         // Port 20 for emergency shutdown signals
    
    // Log Levels Enum
    LEVELS: {
        SILENT: 0,
        NORMAL: 1,
        VERBOSE: 2,
        TRACE: 3
    }
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🚪 IPC PORT ALLOCATION (20 ports available in Bitburner)
// ═══════════════════════════════════════════════════════════════════════════════

export const PORTS = {
    // Core System Ports (1-10)
    SYSTEM_BUS: 1,              // Main system message bus
    HACK_REPORT: 2,             // Hack daemon status reports
    ECONOMY_REPORT: 3,          // Economic status updates
    CORP_REPORT: 4,             // Corporation daemon reports
    GANG_REPORT: 5,             // Gang daemon reports
    BLADEBURNER_REPORT: 6,      // Bladeburner daemon reports
    SLEEVE_REPORT: 7,           // Sleeve daemon reports
    STOCK_REPORT: 8,            // Stock market reports
    COMMAND_BUS: 9,             // Command dispatch and control
    DEBUG_BUS: 10,              // Debug messages and diagnostics
    
    // Specialized Ports (11-19)
    BATCH_QUEUE: 11,            // HWGW batch scheduling queue
    RAM_ALLOCATOR: 12,          // RAM allocation requests
    TARGET_SELECTION: 13,       // Target server selection queue
    STABILITY_MONITOR: 14,      // Server stability monitoring
    CONTROLLER_POOL: 15,        // Controller pool coordination
    METRICS_AGGREGATOR: 16,     // Performance metrics aggregation
    AUGMENTATION_PLANNER: 17,   // Augmentation purchase planning
    FACTION_TRACKER: 18,        // Faction reputation tracking
    BITNODE_DETECTOR: 19,       // BitNode detection and adaptation
    
    // Emergency Port (20)
    EMERGENCY_SHUTDOWN: 20,     // Emergency system shutdown
    
    // Port Metadata
    META: {
        TOTAL_AVAILABLE: 20,
        RESERVED: [1, 9, 10, 20],  // Critical system ports
        USER_CONFIGURABLE: [11, 12, 13, 14, 15, 16, 17, 18, 19]
    }
};

// ═══════════════════════════════════════════════════════════════════════════════
// ⏱️ TIMING & SCHEDULING CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const TIMING = {
    // HWGW Batch Timing
    BATCH_SPACING_MS: 50,              // Spacing between batch operations (Δ)
    BATCH_SPACING_MIN_MS: 20,          // Minimum spacing (dynamic mode)
    BATCH_SPACING_DYNAMIC_DIVISOR: 200, // weakenTime / 200 for dynamic spacing
    BATCH_OPERATION_DELAY_MULT: 3,     // Delay multiplier (3*Δ for hack)
    
    // System Loops
    ORCHESTRATOR_CYCLE_MS: 200,        // Main orchestrator loop interval
    DAEMON_HEARTBEAT_MS: 1000,         // Daemon status check interval
    NETWORK_SCAN_INTERVAL_MS: 5000,    // Network rescan interval
    RAM_REBALANCE_MS: 2000,            // RAM rebalancing interval
    METRICS_UPDATE_MS: 1000,           // Metrics collection interval
    
    // Recovery & Stability
    STABILITY_CHECK_MS: 500,           // Server stability verification interval
    RECOVERY_TIMEOUT_MS: 30000,        // Max time for recovery cycle (30s)
    BATCH_DRIFT_CHECK_MS: 10000,       // Check for batch drift every 10s
    PREP_SERVER_TIMEOUT_MS: 120000,    // Max time to prep a server (2min)
    
    // Safety Mechanisms
    MIN_SLEEP_MS: 10,                  // Minimum sleep to prevent game crashes
    MAX_LOOP_TIME_MS: 10,              // Max loop time before warning
    EMERGENCY_SHUTDOWN_DELAY_MS: 1000, // Delay before emergency shutdown
    WATCHDOG_TIMEOUT_MS: 60000,        // Watchdog timeout (1min)
    
    // Performance Thresholds
    ACCEPTABLE_LOOP_TIME_MS: 5,        // Acceptable loop execution time
    WARNING_LOOP_TIME_MS: 8,           // Warning threshold
    CRITICAL_LOOP_TIME_MS: 10          // Critical threshold
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 HACKING CONSTANTS (HWGW Formulas)
// ═══════════════════════════════════════════════════════════════════════════════

export const HACKING = {
    // Security Changes (Bitburner 2.8.1 formulas)
    HACK_SECURITY_INCREASE: 0.002,     // Security increase per hack thread
    GROW_SECURITY_INCREASE: 0.004,     // Security increase per grow thread
    WEAKEN_SECURITY_DECREASE: 0.050,   // Security decrease per weaken thread
    
    // Batch Configuration
    DEFAULT_HACK_PERCENT: 0.10,        // Default 10% of max money per batch
    MAX_HACK_PERCENT: 0.90,            // Maximum 90% to prevent $0 money
    MIN_HACK_PERCENT: 0.01,            // Minimum 1% for efficiency
    OPTIMAL_HACK_PERCENT: 0.25,        // Optimal for balanced operations
    
    // Target Thresholds
    SECURITY_BUFFER: 0.1,              // +0.1 security tolerance
    MONEY_THRESHOLD: 0.95,             // 95% of max money = "full"
    MIN_MONEY_THRESHOLD: 0.75,         // Below 75% triggers recovery
    PREP_MONEY_THRESHOLD: 0.99,        // 99% for server preparation
    
    // Adaptive Multi-Target System (CRITICAL: Never hardcode target count!)
    ADAPTIVE_TARGETING: {
        // Absolute Bounds
        MIN_TARGETS: 1,                 // Always target at least 1 server
        MAX_TARGETS_ABSOLUTE: 50,       // Safety cap (performance limit)
        
        // Scaling Parameters
        LEVELS_PER_TARGET: 50,          // +1 target per 50 hacking levels
        RAM_GB_PER_TARGET: 1000,        // +1 target per 1TB RAM (1000GB)
        SERVERS_PER_TARGET: 3,          // 1 target per 3 hackable servers
        
        // Stage Definitions (for UI/logging)
        STAGES: {
            EARLY: { minLevel: 1, maxLevel: 100, typicalTargets: "1-3" },
            MID: { minLevel: 100, maxLevel: 500, typicalTargets: "3-15" },
            LATE: { minLevel: 500, maxLevel: 2000, typicalTargets: "15-40" },
            ENDGAME: { minLevel: 2000, maxLevel: 99999, typicalTargets: "40+" }
        },
        
        // Rotation & Refresh
        TARGET_REEVALUATION_MS: 30000,  // Re-evaluate targets every 30s
        MIN_TARGET_STABILITY_MS: 10000, // Keep target for min 10s before switching
    },
    
    // Target Rotation (deprecated - use ADAPTIVE_TARGETING)
    
    // Worker Script RAM Costs (Bitburner 2.8.1 actual values)
    WORKER_RAM_COST: {
        HACK: 1.70,
        GROW: 1.75,
        WEAKEN: 1.75,
        SHARE: 4.00
    },
    
    // Hack Success
    MIN_HACK_CHANCE: 0.50,             // 50% minimum hack success chance
    OPTIMAL_HACK_CHANCE: 0.90,         // 90% optimal success chance
    
    // Thread Limits
    MAX_THREADS_PER_BATCH: 10000,      // Maximum threads in single batch
    MIN_THREADS_PER_OPERATION: 1,      // Minimum threads (obviously)
    
    // Performance Targets
    TARGET_MONEY_PER_SECOND: 1000000,  // $1M/sec initial target
    OPTIMAL_MONEY_PER_SECOND: 10000000, // $10M/sec optimal target
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🧮 MATHEMATICAL CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const MATH = {
    // Precision
    EPSILON: 1e-10,                    // Floating point comparison epsilon
    PERCENT_PRECISION: 4,              // Decimal places for percentages
    MONEY_PRECISION: 2,                // Decimal places for money display
    TIME_PRECISION: 0,                 // Decimal places for time (milliseconds)
    
    // Growth Calculations (Bitburner formulas)
    GROWTH_BASE: 1.03,                 // Base growth multiplier
    GROWTH_SERVER_CONSTANT: 1.0,       // Server growth constant
    
    // Economic Multipliers
    AUGMENTATION_PRICE_MULT: 1.9,      // Price multiplier per aug purchased
    FAVOR_DONATION_THRESHOLD: 150,     // Favor needed for donations
    FACTION_REP_FOR_FAVOR_BASE: 25000, // Base rep for favor calculation
    FACTION_REP_FOR_FAVOR_MULT: 25500, // Multiplier for favor calculation
    FAVOR_GROWTH_RATE: 1.02,           // Favor formula growth rate: ln(1.02)
    
    // Utility Constants
    SECONDS_PER_MINUTE: 60,
    MINUTES_PER_HOUR: 60,
    HOURS_PER_DAY: 24,
    MS_PER_SECOND: 1000,
    
    // Common Numbers
    ZERO: 0,
    ONE: 1,
    HUNDRED: 100,
    THOUSAND: 1000,
    MILLION: 1000000,
    BILLION: 1000000000,
    TRILLION: 1000000000000
};

// ═══════════════════════════════════════════════════════════════════════════════
// 💾 RAM MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

export const RAM = {
    // Allocation Strategy
    MIN_FREE_RAM_GB: 8,                // Keep 8GB free on home
    HOME_RESERVED_RAM_GB: 32,          // Reserved RAM on home computer
    
    // Valid Purchased Server RAM Sizes (powers of 2, Bitburner requirement)
    PURCHASED_SERVER_SIZES: [
        8, 16, 32, 64, 128, 256, 512, 1024,
        2048, 4096, 8192, 16384, 32768, 65536,
        131072, 262144, 524288, 1048576
    ],
    
    // Server Purchase
    MAX_PURCHASED_SERVERS: 25,         // Maximum number of purchasable servers
    INITIAL_SERVER_RAM: 8,             // Starting RAM for new servers (8GB)
    TARGET_SERVER_RAM: 1048576,        // Ultimate goal: 1PB per server
    UPGRADE_THRESHOLD_MULT: 2,         // Upgrade when 2x current RAM affordable
    
    // Memory Allocation
    BATCH_RAM_OVERHEAD: 1.1,           // 10% overhead for batch calculations
    CONTROLLER_RAM_RESERVATION: 4,     // GB reserved per controller instance
    DAEMON_RAM_ALLOCATION: 2,          // GB per daemon baseline
    
    // Efficiency Targets
    MIN_RAM_EFFICIENCY: 0.70,          // 70% minimum RAM utilization
    TARGET_RAM_EFFICIENCY: 0.90,       // 90% target RAM utilization
    MAX_RAM_EFFICIENCY: 0.95,          // 95% max (safety margin)
    
    // Script RAM Costs (estimated, actual may vary)
    SCRIPT_RAM_BASE: 1.6,              // Base RAM for any script
    SCRIPT_RAM_PER_FUNCTION: 0.1       // Approximate RAM per NS function
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🌐 NETWORK CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const NETWORK = {
    // Special Hostnames
    HOME_HOSTNAME: "home",
    WORLD_DAEMON: "w0r1d_d43m0n",      // Final target server
    DARKWEB: "darkweb",
    
    // Root Access Programs
    PORT_OPENERS: [
        "BruteSSH.exe",
        "FTPCrack.exe",
        "relaySMTP.exe",
        "HTTPWorm.exe",
        "SQLInject.exe"
    ],
    
    // Server Categories
    HACKABLE_MIN_LEVEL: 1,
    HACKABLE_MAX_SECURITY: 100,
    
    // Targeting Criteria
    MIN_SERVER_MONEY: 1000000,         // $1M minimum to be worth targeting
    MIN_HACK_CHANCE: 0.50,             // 50% minimum hack success chance
    
    // Ignore List
    IGNORE_SERVERS: [
        "home",
        "darkweb"
    ],
    
    // Purchased Server Naming
    PURCHASED_SERVER_PREFIX: "pserv-",
    PURCHASED_SERVER_SUFFIX: "",       // e.g., "pserv-0", "pserv-1", etc.
    
    // Network Limits
    MAX_NETWORK_DEPTH: 20,             // Maximum scan depth
    ESTIMATED_NETWORK_SIZE: 50,        // Estimated total servers (varies by BN)
    
    // Server Priority Tiers
    TIER_S: "S",  // Best targets (high money, low security)
    TIER_A: "A",  // Good targets
    TIER_B: "B",  // Decent targets
    TIER_C: "C",  // Marginal targets
    TIER_F: "F"   // Not worth targeting
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎮 BITNODE DETECTION & ADAPTATION
// ═══════════════════════════════════════════════════════════════════════════════

export const BITNODES = {
    // BitNode Strategies (BN1-14)
    STRATEGIES: {
        1: {
            name: "Source Genesis",
            priority: "hacking",
            daemons: ["hack", "sleeve", "aug-planner"],
            focus: "Pure hacking, standard progression"
        },
        2: {
            name: "Rise of the Underworld",
            priority: "gang",
            daemons: ["gang", "hack", "sleeve"],
            focus: "Gang warfare, territory control"
        },
        3: {
            name: "Corporatocracy",
            priority: "corporation",
            daemons: ["corp", "hack", "sleeve"],
            focus: "Corporation optimization, dividends"
        },
        4: {
            name: "The Singularity",
            priority: "singularity",
            daemons: ["hack", "sleeve", "aug-planner", "faction"],
            focus: "Automation unlocked, full control"
        },
        5: {
            name: "Artificial Intelligence",
            priority: "hacking",
            daemons: ["hack", "bladeburner", "sleeve"],
            focus: "Intelligence + Bladeburner"
        },
        6: {
            name: "Bladeburners",
            priority: "bladeburner",
            daemons: ["bladeburner", "hack"],
            focus: "Bladeburner operations priority"
        },
        7: {
            name: "Bladeburners 2079",
            priority: "bladeburner",
            daemons: ["bladeburner", "sleeve", "hack"],
            focus: "Bladeburner + Sleeves synergy"
        },
        8: {
            name: "Ghost of Wall Street",
            priority: "stock",
            daemons: ["stock", "hack", "sleeve"],
            focus: "Stock market 4S algorithm"
        },
        9: {
            name: "Hacktocracy",
            priority: "hacknet",
            daemons: ["hacknet", "hack"],
            focus: "Hacknet nodes for income"
        },
        10: {
            name: "Digital Carbon",
            priority: "sleeve",
            daemons: ["sleeve", "hack", "aug-planner"],
            focus: "Sleeve scaling and coordination"
        },
        11: {
            name: "The Big Crash",
            priority: "company",
            daemons: ["company-rep", "hack", "sleeve"],
            focus: "Company reputation farming"
        },
        12: {
            name: "The Recursion",
            priority: "scaling",
            daemons: ["hack", "sleeve", "aug-planner"],
            focus: "Rapid cycling for Source-Files"
        },
        13: {
            name: "They're lunatics",
            priority: "stanek",
            daemons: ["stanek", "hack", "sleeve"],
            focus: "Stanek's Gift optimization"
        },
        14: {
            name: "IPvGO Subnet Takeover",
            priority: "go",
            daemons: ["go-solver", "hack"],
            focus: "IPvGO mini-game AI"
        }
    },
    
    // Current BitNode (detected at runtime)
    CURRENT: null,  // Set by bitnode-detector.js
    
    // Source-File Levels (detected at runtime)
    SOURCE_FILES: {}  // Populated by bitnode-detector.js
};

// ═══════════════════════════════════════════════════════════════════════════════
// 💰 ECONOMIC CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const ECONOMY = {
    // Money Thresholds
    FORMULAS_EXE_COST: 5e9,            // $5 billion for Formulas.exe
    DARKWEB_TOR_COST: 2e5,             // $200k for TOR router
    
    // Program Costs (from darkweb)
    PROGRAMS: {
        "BruteSSH.exe": 500000,        // $500k
        "FTPCrack.exe": 1500000,       // $1.5M
        "relaySMTP.exe": 5000000,      // $5M
        "HTTPWorm.exe": 30000000,      // $30M
        "SQLInject.exe": 250000000,    // $250M
        "DeepscanV1.exe": 500000,
        "DeepscanV2.exe": 25000000,
        "AutoLink.exe": 1000000,
        "ServerProfiler.exe": 500000,
        "Formulas.exe": 5000000000     // $5B (most important)
    },
    
    // Augmentation Strategy
    AUGMENTATION_SORT_ORDER: "price_desc", // Buy expensive first
    MIN_AUGMENTATION_FAVOR: 150,       // Minimum favor before buying augs
    AUGMENTATION_BUDGET_PERCENT: 0.90, // Use 90% of money for aug purchases
    KEEP_MONEY_AFTER_AUG: 1000000,     // Keep $1M after buying augs
    
    // Faction Management
    FACTION_REP_BUFFER: 1.1,           // 10% rep buffer for purchases
    DONATION_EFFICIENCY_THRESHOLD: 0.1, // Donate if < 10% efficient otherwise
    
    // Income Tracking
    INCOME_TRACKING_INTERVAL_MS: 10000, // Track income every 10s
    INCOME_SAMPLES_FOR_AVERAGE: 6,     // Average over 6 samples (1 minute)
    
    // Budget Allocation
    BUDGET_HACK: 0.50,                 // 50% to hacking operations
    BUDGET_UPGRADES: 0.30,             // 30% to server upgrades
    BUDGET_PROGRAMS: 0.10,             // 10% to programs
    BUDGET_RESERVE: 0.10,              // 10% reserve
    
    // Reset Economics
    MIN_MONEY_FOR_RESET: 1000000000,   // $1B minimum before considering reset
    TARGET_AUGMENTATIONS_FOR_RESET: 10, // Target 10+ augs before reset
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 UI & DISPLAY CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const UI = {
    // Toast Notification Settings
    TOAST_VARIANT: {
        SUCCESS: "success",
        INFO: "info",
        WARNING: "warning",
        ERROR: "error"
    },
    
    TOAST_DURATION: {
        SUCCESS: 2000,      // 2 seconds
        INFO: 3000,         // 3 seconds
        WARNING: 5000,      // 5 seconds
        ERROR: 10000,       // 10 seconds
        CRITICAL: 30000     // 30 seconds for crashes
    },
    
    // Color Codes (ANSI)
    COLORS: {
        RESET: "\x1b[0m",
        BRIGHT: "\x1b[1m",
        DIM: "\x1b[2m",
        
        // Foreground Colors
        BLACK: "\x1b[30m",
        RED: "\x1b[31m",
        GREEN: "\x1b[32m",
        YELLOW: "\x1b[33m",
        BLUE: "\x1b[34m",
        MAGENTA: "\x1b[35m",
        CYAN: "\x1b[36m",
        WHITE: "\x1b[37m",
        
        // Background Colors
        BG_BLACK: "\x1b[40m",
        BG_RED: "\x1b[41m",
        BG_GREEN: "\x1b[42m",
        BG_YELLOW: "\x1b[43m",
        BG_BLUE: "\x1b[44m",
        BG_MAGENTA: "\x1b[45m",
        BG_CYAN: "\x1b[46m",
        BG_WHITE: "\x1b[47m"
    },
    
    // Dashboard Update Frequency
    DASHBOARD_UPDATE_MS: 1000,         // Update every 1 second
    DASHBOARD_HISTORY_SIZE: 60,        // Keep 60 data points (1 minute)
    
    // Terminal Display
    MAX_TERMINAL_LINES: 100,           // Keep last 100 lines
    TERMINAL_WIDTH: 80,                // Standard terminal width
};

// ═══════════════════════════════════════════════════════════════════════════════
// 📁 FILE PATHS
// ═══════════════════════════════════════════════════════════════════════════════

export const PATHS = {
    // Root Directories
    ROOT: "/",
    LIB: "/lib/",
    CORE: "/core/",
    KERNEL: "/kernel/",
    DAEMONS: "/daemons/",
    WORKERS: "/workers/",
    TOOLS: "/tools/",
    UI: "/ui/",
    DATA: "/data/",
    LOGS: "/logs/",
    DOCS: "/docs/",
    
    // Key Files
    BOOT: "/boot.js",
    ORCHESTRATOR: "/kernel/orchestrator.js",
    CONSTANTS: "/lib/constants.js",
    
    // Data Files
    AUGMENTATIONS_DB: "/data/augmentations.json",
    FACTIONS_DB: "/data/factions.json",
    SERVERS_DB: "/data/servers.json",
    
    // Log Files
    CRASH_LOGS: "/logs/crash/",
    DIAGNOSTIC_LOGS: "/logs/diagnostics/",
    PERFORMANCE_LOGS: "/logs/performance/"
};

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate constants structure and values
 * @returns {Object} Test results with pass/fail status
 */
export function runSelfTests() {
    const results = {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        tests: [],
        passed: 0,
        failed: 0
    };
    
    // Test 1: PORTS configuration
    try {
        if (Object.keys(PORTS).length < 20) throw new Error("Insufficient ports defined");
        if (PORTS.SYSTEM_BUS !== 1) throw new Error("SYSTEM_BUS not on port 1");
        if (PORTS.EMERGENCY_SHUTDOWN !== 20) throw new Error("EMERGENCY_SHUTDOWN not on port 20");
        results.tests.push({ name: "PORTS configuration", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "PORTS configuration", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: TIMING values are positive
    try {
        if (TIMING.BATCH_SPACING_MS <= 0) throw new Error("BATCH_SPACING_MS must be positive");
        if (TIMING.MIN_SLEEP_MS <= 0) throw new Error("MIN_SLEEP_MS must be positive");
        if (TIMING.ORCHESTRATOR_CYCLE_MS <= 0) throw new Error("ORCHESTRATOR_CYCLE_MS must be positive");
        results.tests.push({ name: "TIMING values positive", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "TIMING values positive", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: HACKING formulas are valid
    try {
        if (HACKING.HACK_SECURITY_INCREASE !== 0.002) throw new Error("HACK_SECURITY_INCREASE incorrect");
        if (HACKING.GROW_SECURITY_INCREASE !== 0.004) throw new Error("GROW_SECURITY_INCREASE incorrect");
        if (HACKING.WEAKEN_SECURITY_DECREASE !== 0.050) throw new Error("WEAKEN_SECURITY_DECREASE incorrect");
        results.tests.push({ name: "HACKING formulas valid", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "HACKING formulas valid", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: RAM sizes are powers of 2
    try {
        for (const size of RAM.PURCHASED_SERVER_SIZES) {
            if ((size & (size - 1)) !== 0) throw new Error(`${size} is not a power of 2`);
        }
        results.tests.push({ name: "RAM sizes powers of 2", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "RAM sizes powers of 2", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: DEBUG levels are valid
    try {
        if (DEBUG.LEVEL < 0 || DEBUG.LEVEL > 3) throw new Error("DEBUG.LEVEL out of range");
        if (typeof DEBUG.COLORS !== 'boolean') throw new Error("DEBUG.COLORS must be boolean");
        if (typeof DEBUG.USE_TAIL !== 'boolean') throw new Error("DEBUG.USE_TAIL must be boolean");
        results.tests.push({ name: "DEBUG configuration valid", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "DEBUG configuration valid", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: BITNODES strategies defined for 1-14
    try {
        for (let i = 1; i <= 14; i++) {
            if (!BITNODES.STRATEGIES[i]) throw new Error(`BitNode ${i} strategy missing`);
        }
        results.tests.push({ name: "BITNODES strategies complete", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "BITNODES strategies complete", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 7: ECONOMY budget allocations sum to 1.0
    try {
        const sum = ECONOMY.BUDGET_HACK + ECONOMY.BUDGET_UPGRADES + 
                    ECONOMY.BUDGET_PROGRAMS + ECONOMY.BUDGET_RESERVE;
        if (Math.abs(sum - 1.0) > MATH.EPSILON) throw new Error(`Budget sum is ${sum}, expected 1.0`);
        results.tests.push({ name: "ECONOMY budget allocation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "ECONOMY budget allocation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 8: PATHS are valid strings
    try {
        if (!PATHS.ROOT.startsWith("/")) throw new Error("ROOT path invalid");
        if (!PATHS.BOOT.endsWith(".js")) throw new Error("BOOT path invalid");
        if (!PATHS.LOGS.endsWith("/")) throw new Error("LOGS path invalid");
        results.tests.push({ name: "PATHS structure valid", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "PATHS structure valid", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 9: Adaptive targeting system is valid
    try {
        const at = HACKING.ADAPTIVE_TARGETING;
        if (at.MIN_TARGETS < 1) throw new Error("MIN_TARGETS must be >= 1");
        if (at.MAX_TARGETS_ABSOLUTE < at.MIN_TARGETS) throw new Error("MAX < MIN targets");
        if (at.LEVELS_PER_TARGET <= 0) throw new Error("LEVELS_PER_TARGET must be positive");
        if (at.RAM_GB_PER_TARGET <= 0) throw new Error("RAM_GB_PER_TARGET must be positive");
        if (Object.keys(at.STAGES).length !== 4) throw new Error("Should have 4 stages");
        results.tests.push({ name: "Adaptive targeting valid", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Adaptive targeting valid", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.passed / (results.passed + results.failed);
    
    return results;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the constants module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        buildDate: CONFIG.BUILD_DATE,
        timestamp: Date.now(),
        
        // Configuration Stats
        totalPorts: Object.keys(PORTS).length - 1, // Exclude META
        totalBitNodes: Object.keys(BITNODES.STRATEGIES).length,
        totalRAMSizes: RAM.PURCHASED_SERVER_SIZES.length,
        
        // Current Settings
        debugLevel: DEBUG.LEVEL,
        debugColors: DEBUG.COLORS,
        useTail: DEBUG.USE_TAIL,
        useToast: DEBUG.USE_TOAST,
        
        // Self-Test Status
        selfTestsAvailable: true,
        
        // Status
        status: "operational",
        healthy: true
    };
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
    ns.print("🌌 KRONOS v1.0.0 - Constants Module");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("");
    
    // Run self-tests
    if (CONFIG.SELF_TEST) {
        ns.print("🧪 Running self-tests...");
        ns.print("");
        
        const results = runSelfTests();
        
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
    ns.print(`   Ports Defined: ${diag.totalPorts}`);
    ns.print(`   BitNode Strategies: ${diag.totalBitNodes}`);
    ns.print(`   Debug Level: ${diag.debugLevel}`);
    ns.print(`   Status: ${diag.status}`);
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Constants module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
