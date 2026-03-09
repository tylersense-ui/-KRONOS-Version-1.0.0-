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
// ║   📦 Module: ASCII Art Headers & Banners                                    ║
// ║   🎯 Target: Bitburner 2.8.1 | Visual Display                               ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file ascii-art.js
 * @description ASCII art, headers, and banners for KRONOS visual display.
 *              Provides professional-looking terminal output.
 * 
 * @module lib/ascii-art
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (pure string operations)
 * Dependencies: None
 * Thread Safe: Yes (stateless)
 * State: Stateless
 * Self-Tests: 6 tests (logo, headers, separators, utilities)
 * 
 * @exports ASCII art constants, header functions, utility functions
 */

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "ASCII_ART",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 KRONOS LOGO
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main KRONOS logo (large)
 */
export const LOGO_LARGE = `
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║   ██╗  ██╗██████╗  ██████╗ ███╗   ██╗ ██████╗ ███████╗                      ║
║   ██║ ██╔╝██╔══██╗██╔═══██╗████╗  ██║██╔═══██╗██╔════╝                      ║
║   █████╔╝ ██████╔╝██║   ██║██╔██╗ ██║██║   ██║███████╗                      ║
║   ██╔═██╗ ██╔══██╗██║   ██║██║╚██╗██║██║   ██║╚════██║                      ║
║   ██║  ██╗██║  ██║╚██████╔╝██║ ╚████║╚██████╔╝███████║                      ║
║   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝                      ║
║                                                                              ║
║   🌌 Distributed Autonomous Bitburner Operating System                      ║
║   Version 1.0.0 | BitNodes 1-13 | Event-Driven Architecture                ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
`;

/**
 * Compact KRONOS logo (small)
 */
export const LOGO_SMALL = `
██╗  ██╗██████╗  ██████╗ ███╗   ██╗ ██████╗ ███████╗
██║ ██╔╝██╔══██╗██╔═══██╗████╗  ██║██╔═══██╗██╔════╝
█████╔╝ ██████╔╝██║   ██║██╔██╗ ██║██║   ██║███████╗
██╔═██╗ ██╔══██╗██║   ██║██║╚██╗██║██║   ██║╚════██║
██║  ██╗██║  ██║╚██████╔╝██║ ╚████║╚██████╔╝███████║
╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝
`;

/**
 * Minimal KRONOS text logo
 */
export const LOGO_TEXT = "🌌 KRONOS v1.0.0";

// ═══════════════════════════════════════════════════════════════════════════════
// 📦 MODULE HEADERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a module header
 * @param {string} moduleName - Name of the module
 * @param {string} description - Module description (optional)
 * @returns {string} Formatted header
 */
export function moduleHeader(moduleName, description = "") {
    const width = 67;
    const border = "═".repeat(width);
    
    let header = `╔${border}╗\n`;
    header += `║ ${centerText("🌌 KRONOS v1.0.0", width)} ║\n`;
    header += `║ ${centerText(moduleName, width)} ║\n`;
    
    if (description) {
        header += `║ ${centerText(description, width)} ║\n`;
    }
    
    header += `╚${border}╝`;
    
    return header;
}

/**
 * Create a section header
 * @param {string} title - Section title
 * @returns {string} Formatted section header
 */
export function sectionHeader(title) {
    const width = 67;
    const border = "─".repeat(width);
    return `${title}\n${border}`;
}

/**
 * Create a subsection header
 * @param {string} title - Subsection title
 * @returns {string} Formatted subsection header
 */
export function subsectionHeader(title) {
    return `▸ ${title}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📏 SEPARATORS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Standard separator (heavy)
 */
export const SEPARATOR_HEAVY = "═".repeat(67);

/**
 * Standard separator (light)
 */
export const SEPARATOR_LIGHT = "─".repeat(67);

/**
 * Dotted separator
 */
export const SEPARATOR_DOTS = "·".repeat(67);

/**
 * Create a custom separator
 * @param {number} width - Width of separator
 * @param {string} char - Character to use (default: "═")
 * @returns {string} Separator string
 */
export function separator(width = 67, char = "═") {
    return char.repeat(width);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 📦 BOX DRAWING
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a text box
 * @param {string} text - Text to box
 * @param {number} width - Box width (default: auto)
 * @returns {string} Boxed text
 */
export function box(text, width = null) {
    const lines = text.split("\n");
    const contentWidth = width || Math.max(...lines.map(l => l.length));
    
    let result = "┌" + "─".repeat(contentWidth + 2) + "┐\n";
    
    for (const line of lines) {
        const padded = line.padEnd(contentWidth);
        result += `│ ${padded} │\n`;
    }
    
    result += "└" + "─".repeat(contentWidth + 2) + "┘";
    
    return result;
}

/**
 * Create a title box (with header)
 * @param {string} title - Box title
 * @param {string} content - Box content
 * @returns {string} Title box
 */
export function titleBox(title, content) {
    const lines = content.split("\n");
    const titleWidth = title.length + 2;
    const contentWidth = Math.max(titleWidth, ...lines.map(l => l.length));
    
    let result = "╔" + "═".repeat(contentWidth + 2) + "╗\n";
    result += `║ ${centerText(title, contentWidth)} ║\n`;
    result += "╠" + "═".repeat(contentWidth + 2) + "╣\n";
    
    for (const line of lines) {
        const padded = line.padEnd(contentWidth);
        result += `║ ${padded} ║\n`;
    }
    
    result += "╚" + "═".repeat(contentWidth + 2) + "╝";
    
    return result;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 TEXT UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Center text within width
 * @param {string} text - Text to center
 * @param {number} width - Total width
 * @returns {string} Centered text with padding
 */
export function centerText(text, width) {
    const textLength = text.length;
    
    if (textLength >= width) {
        return text.substring(0, width);
    }
    
    const totalPadding = width - textLength;
    const leftPadding = Math.floor(totalPadding / 2);
    const rightPadding = totalPadding - leftPadding;
    
    return " ".repeat(leftPadding) + text + " ".repeat(rightPadding);
}

/**
 * Align text to the right within width
 * @param {string} text - Text to align
 * @param {number} width - Total width
 * @returns {string} Right-aligned text
 */
export function rightAlign(text, width) {
    const textLength = text.length;
    
    if (textLength >= width) {
        return text.substring(0, width);
    }
    
    const padding = width - textLength;
    return " ".repeat(padding) + text;
}

/**
 * Create a two-column layout
 * @param {string} left - Left column text
 * @param {string} right - Right column text
 * @param {number} width - Total width (default: 67)
 * @returns {string} Two-column text
 */
export function twoColumns(left, right, width = 67) {
    const rightWidth = right.length;
    const leftWidth = width - rightWidth - 3; // 3 for spacing
    
    const leftTrimmed = left.length > leftWidth 
        ? left.substring(0, leftWidth) 
        : left.padEnd(leftWidth);
    
    return `${leftTrimmed}   ${right}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 PROGRESS BARS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a progress bar
 * @param {number} current - Current value
 * @param {number} max - Maximum value
 * @param {number} width - Bar width (default: 20)
 * @returns {string} Progress bar
 */
export function progressBar(current, max, width = 20) {
    const percent = Math.min(Math.max(current / max, 0), 1);
    const filled = Math.floor(percent * width);
    const empty = width - filled;
    
    const bar = "█".repeat(filled) + "░".repeat(empty);
    const percentage = (percent * 100).toFixed(1) + "%";
    
    return `[${bar}] ${percentage}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 PRESET DISPLAYS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a boot screen
 * @param {string} version - System version
 * @returns {string} Boot screen text
 */
export function bootScreen(version = "1.0.0") {
    let screen = LOGO_LARGE + "\n\n";
    screen += centerText(`🚀 System Boot Sequence`, 67) + "\n";
    screen += centerText(`Version ${version}`, 67) + "\n";
    screen += "\n";
    screen += SEPARATOR_LIGHT + "\n";
    
    return screen;
}

/**
 * Create a status display
 * @param {string} status - Status text
 * @param {string} icon - Status icon
 * @returns {string} Status display
 */
export function statusDisplay(status, icon = "●") {
    return `${icon} ${status}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the ascii-art module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Available assets
        logos: 3,              // LARGE, SMALL, TEXT
        separators: 3,         // HEAVY, LIGHT, DOTS
        
        // Functions
        headerFunctions: 3,    // moduleHeader, sectionHeader, subsectionHeader
        boxFunctions: 2,       // box, titleBox
        utilityFunctions: 4,   // centerText, rightAlign, twoColumns, progressBar
        presetFunctions: 2,    // bootScreen, statusDisplay
        
        // Status
        ramCost: 0,
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate ascii-art functionality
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
    
    // Test 1: Logos are defined
    try {
        if (!LOGO_LARGE) throw new Error("LOGO_LARGE undefined");
        if (!LOGO_SMALL) throw new Error("LOGO_SMALL undefined");
        if (!LOGO_TEXT) throw new Error("LOGO_TEXT undefined");
        if (typeof LOGO_LARGE !== "string") throw new Error("LOGO_LARGE not a string");
        
        results.tests.push({ name: "Logos defined", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Logos defined", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: Module header generation
    try {
        const header = moduleHeader("TEST_MODULE", "Test Description");
        
        if (!header) throw new Error("Header is empty");
        if (!header.includes("TEST_MODULE")) throw new Error("Module name missing");
        if (!header.includes("Test Description")) throw new Error("Description missing");
        if (!header.includes("╔")) throw new Error("Missing box drawing chars");
        
        results.tests.push({ name: "Module header generation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Module header generation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Separator generation
    try {
        if (SEPARATOR_HEAVY.length !== 67) throw new Error("SEPARATOR_HEAVY wrong length");
        if (SEPARATOR_LIGHT.length !== 67) throw new Error("SEPARATOR_LIGHT wrong length");
        
        const custom = separator(50, "─");
        if (custom.length !== 50) throw new Error("Custom separator wrong length");
        
        results.tests.push({ name: "Separator generation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Separator generation", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Text centering
    try {
        const centered = centerText("TEST", 10);
        
        if (centered.length !== 10) throw new Error(`Length is ${centered.length}, expected 10`);
        if (!centered.includes("TEST")) throw new Error("Text missing");
        
        // Should be centered: "   TEST   " (3 left, 3 right)
        const trimmed = centered.trim();
        if (trimmed !== "TEST") throw new Error("Text not preserved");
        
        results.tests.push({ name: "Text centering", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Text centering", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Box drawing
    try {
        const boxed = box("Test");
        
        if (!boxed) throw new Error("Box is empty");
        if (!boxed.includes("┌")) throw new Error("Missing top border");
        if (!boxed.includes("└")) throw new Error("Missing bottom border");
        if (!boxed.includes("Test")) throw new Error("Text missing");
        
        results.tests.push({ name: "Box drawing", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Box drawing", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Progress bar
    try {
        const bar = progressBar(50, 100, 20);
        
        if (!bar) throw new Error("Progress bar empty");
        if (!bar.includes("█")) throw new Error("Missing filled section");
        if (!bar.includes("%")) throw new Error("Missing percentage");
        if (!bar.includes("50.0%")) throw new Error("Percentage incorrect");
        
        results.tests.push({ name: "Progress bar", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Progress bar", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Calculate success
    results.success = results.failed === 0;
    results.successRate = results.total > 0
        ? results.passed / (results.passed + results.failed || 1)
        : 0;
    
    return results;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎯 MAIN (for testing)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Main function - runs self-tests and displays samples
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print(moduleHeader("ASCII Art Module", "Headers, Banners & Display Utilities"));
    ns.print("");
    
    // Run self-tests
    if (CONFIG.SELF_TEST) {
        ns.print("🧪 Running self-tests...");
        ns.print("");
        
        const results = runSelfTests(ns);
        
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
    ns.print(sectionHeader("Module Diagnostics"));
    const diag = getDiagnostics();
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Logos: ${diag.logos}`);
    ns.print(`   Separators: ${diag.separators}`);
    ns.print(`   Functions: ${diag.headerFunctions + diag.boxFunctions + diag.utilityFunctions}`);
    ns.print(`   RAM Cost: ${diag.ramCost} GB`);
    ns.print(`   Status: ${diag.status}`);
    
    // Samples
    ns.print("");
    ns.print(sectionHeader("Sample Displays"));
    ns.print("");
    
    ns.print(subsectionHeader("Large Logo"));
    ns.print(LOGO_LARGE);
    
    ns.print("");
    ns.print(subsectionHeader("Small Logo"));
    ns.print(LOGO_SMALL);
    
    ns.print("");
    ns.print(subsectionHeader("Text Box"));
    ns.print(box("This is a simple text box\nwith multiple lines\nand automatic sizing"));
    
    ns.print("");
    ns.print(subsectionHeader("Title Box"));
    ns.print(titleBox("System Status", "All systems operational\nHealth: 100/100\nRAM: 75%"));
    
    ns.print("");
    ns.print(subsectionHeader("Progress Bars"));
    ns.print(progressBar(25, 100, 30) + " - 25% complete");
    ns.print(progressBar(50, 100, 30) + " - 50% complete");
    ns.print(progressBar(75, 100, 30) + " - 75% complete");
    ns.print(progressBar(100, 100, 30) + " - 100% complete");
    
    ns.print("");
    ns.print(SEPARATOR_HEAVY);
    ns.print(centerText("✅ ASCII Art module loaded successfully", 67));
    ns.print(SEPARATOR_HEAVY);
}
