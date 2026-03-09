# 🌌 KRONOS ⚡ Version 1.0.0 ⚡

## Autonomous Bitburner Operating System

### Technical Architecture Document --- v2

Author: Project ZENITH\
Target Platform: Bitburner (Netscript 2)\
Status: System Design Specification

------------------------------------------------------------------------

# 1. Vision

🌌 KRONOS ⚡ Version 1.0.0 ⚡ is designed as a **fully autonomous operating system for
Bitburner** capable of:

• automatically hacking the entire network\
• scaling from early game to late game\
• maximizing profit per second\
• coordinating all subsystems of the game\
• maintaining stability with thousands of active scripts

The system behaves like a **distributed hacking cluster orchestrator**.

------------------------------------------------------------------------

# 2. Design Principles

### 2.1 Autonomous Operation

Once started, the system should require **minimal player interaction**.

### 2.2 Resource Saturation

🌌 KRONOS ⚡ Version 1.0.0 ⚡attempts to **fully utilize network RAM** at all times.

### 2.3 Dynamic Adaptation

The system adapts automatically to:

-   new servers
-   increased hacking level
-   security fluctuations
-   network topology changes

### 2.4 Fault Tolerance

The system includes **self-healing mechanisms**.

------------------------------------------------------------------------

# 3. Global Architecture

🌌 KRONOS ⚡ Version 1.0.0 ⚡ follows a layered architecture.

                    +------------------+
                    |       UI         |
                    |   dashboard.js   |
                    +--------▲---------+
                             |
                    +--------+---------+
                    |      Kernel      |
                    | orchestrator.js  |
                    | scheduler.js     |
                    +--------▲---------+
                             |
                    +--------+---------+
                    |       Core       |
                    | controllers      |
                    | batch engine     |
                    +--------▲---------+
                             |
                    +--------+---------+
                    |      Workers     |
                    | hack / grow /    |
                    | weaken / share   |
                    +------------------+

------------------------------------------------------------------------

# 4. Directory Structure

    /
    ├── boot.js
    ├── global-kill.js
    ├── update.js
    │
    ├── kernel/
    │   ├── orchestrator.js
    │   ├── scheduler.js
    │   ├── daemon-manager.js
    │   ├── event-bus.js
    │   └── health-monitor.js
    │
    ├── core/
    │   ├── batcher.js
    │   ├── controller.js
    │   ├── controller-pool.js
    │   ├── ram-manager.js
    │   ├── network-manager.js
    │   └── prediction-engine.js
    │
    ├── workers/
    │   ├── hack.js
    │   ├── grow.js
    │   ├── weaken.js
    │   └── share.js
    │
    ├── daemons/
    │   ├── gang-daemon.js
    │   ├── corp-daemon.js
    │   ├── sleeve-daemon.js
    │   ├── stock-daemon.js
    │   ├── bladeburner-daemon.js
    │   └── economy-daemon.js
    │
    ├── lib/
    │   ├── constants.js
    │   ├── ports.js
    │   ├── logger.js
    │   ├── math.js
    │   ├── diagnostics.js
    │   └── self-test.js
    │
    ├── ui/
    │   └── dashboard.js
    │
    ├── tools/
    │   ├── scanner.js
    │   ├── pre-flight.js
    │   ├── rep-checker.js
    │   └── casino-helper.js

------------------------------------------------------------------------

# 5. Kernel Architecture

The kernel coordinates all system operations.

    boot.js
       │
       ▼
    orchestrator.js
       │
       ├── scheduler.js
       ├── daemon-manager.js
       └── event-bus.js

## orchestrator.js

Responsibilities:

• initialize modules\
• launch daemons\
• monitor system state\
• coordinate controllers

Main loop:

    while(true):
        updateNetwork()
        updateControllers()
        dispatchWorkers()

------------------------------------------------------------------------

# 6. Scheduler System

The scheduler ensures precise execution of workers.

    Controller → Spawn Queue → Scheduler → Worker Exec

### Spawn Queue

To prevent **spawn storms**, worker creation is regulated.

Example limit:

    maxExecPerTick = 20

Benefits:

• prevents lag\
• preserves timing precision\
• avoids UI freeze

------------------------------------------------------------------------

# 7. Hacking Engine

🌌 KRONOS ⚡ Version 1.0.0 ⚡uses the **HWGW batch pattern**.

    Hack
    Weaken
    Grow
    Weaken

However batches are scheduled using **arrival-time scheduling**.

Instead of fixed offsets:

    hack → t
    grow → t + 400ms

🌌 KRONOS ⚡ Version 1.0.0 ⚡calculates **arrival targets**:

    Hack arrival: T
    Weaken1: T + Δ
    Grow: T + 2Δ
    Weaken2: T + 3Δ

Launch times are computed backwards from arrival times.

This eliminates batch collisions.

------------------------------------------------------------------------

# 8. Adaptive Target System

Targets are dynamically selected based on profitability.

Profit metric example:

    profit = (maxMoney × hackPercent) / batchTime

Targets are sorted by profit.

The controller pool spawns controllers until RAM saturation.

Controller limit example:

    maxControllers = sqrt(totalNetworkRAM)

------------------------------------------------------------------------

# 9. Distributed Batch Mesh

Workers are distributed across the network.

Example:

    Hack   → pserv-01
    Grow   → pserv-02
    Weaken → pserv-03

Advantages:

• better RAM packing\
• higher throughput\
• improved network utilization

Expected profit increase:

\~15--25%

------------------------------------------------------------------------

# 10. RAM Management

RAM fragmentation is a major efficiency loss.

Example fragmentation:

    serverA : 1.9 GB free
    serverB : 1.8 GB free
    serverC : 2.0 GB free

Without packing these fragments are wasted.

🌌 KRONOS ⚡ Version 1.0.0 ⚡uses **RAM packing algorithms** to distribute threads across
servers.

------------------------------------------------------------------------

# 11. Prediction Engine

The prediction engine anticipates timing changes caused by:

• security variation\
• hacking level growth

It predicts:

    hackTime(t+1)
    growTime(t+1)
    weakenTime(t+1)

This allows scheduling **multiple future batches safely**.

------------------------------------------------------------------------

# 12. Self-Healing System

Health monitoring detects:

• dead controllers\
• stalled workers\
• RAM waste\
• daemon failures

Recovery actions:

    controller crash → restart
    lost RAM → reallocate
    daemon failure → respawn

------------------------------------------------------------------------

# 13. Economic Intelligence Layer

🌌 KRONOS ⚡ Version 1.0.0 ⚡includes a global economic brain.

Managed subsystems:

• stocks\
• corporation\
• gangs\
• sleeves\
• bladeburner

The economy daemon evaluates **ROI** to decide investments.

Example decision tree:

    if ROI(stock) > ROI(servers):
        invest stocks
    else:
        buy servers

------------------------------------------------------------------------

# 14. Logging System

Logs are designed to avoid terminal overflow.

Output channels:

    Terminal → short logs
    Tail → detailed logs
    Toast → alerts

Log levels:

    INFO
    WARN
    ERROR
    DEBUG

------------------------------------------------------------------------

# 15. Testing System

Each module supports integrated tests.

Example flags:

    --test
    --debug

Diagnostics include:

• RAM checks\
• network validation\
• dependency verification

------------------------------------------------------------------------

# 16. Execution Flow

System startup sequence:

    boot.js
     ↓
    pre-flight checks
     ↓
    kernel startup
     ↓
    network scan
     ↓
    controller creation
     ↓
    batch deployment

------------------------------------------------------------------------

# 17. Performance Scaling

Expected behaviour:

### Early Game

1--2 targets\
limited RAM

### Mid Game

5--10 targets\
distributed workers

### Late Game

20--40+ targets\
network saturation

------------------------------------------------------------------------

# 18. Future Extensions

Possible future enhancements:

• machine learning target selection\
• adaptive security forecasting\
• cluster-wide optimization algorithms

------------------------------------------------------------------------

# 19. Conclusion

🌌 KRONOS ⚡ Version 1.0.0 ⚡ represents a **high-performance distributed automation
framework** for Bitburner.

By combining:

• adaptive targeting\
• distributed execution\
• predictive scheduling\
• spawn regulation\
• self-healing systems\
• economic intelligence

the project approaches the concept of a **fully autonomous hacking
operating system** capable of managing the entire Bitburner environment.
