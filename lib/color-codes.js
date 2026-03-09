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
// ║   📦 Module: ANSI Color Codes & Styling                                     ║
// ║   🎯 Target: Bitburner 2.8.1 | Terminal Colors                              ║
// ║   ⚡ Runtime: Netscript 2.0 (ES2020)                                        ║
// ║                                                                              ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

/**
 * @file color-codes.js
 * @description ANSI color codes and text styling utilities for KRONOS.
 *              Provides comprehensive terminal coloring and formatting.
 * 
 * @module lib/color-codes
 * @version 1.0.0
 * @author KRONOS Development Team
 * @license MIT
 * 
 * @metadata
 * RAM Cost: 0 GB (pure constants and string operations)
 * Dependencies: None
 * Thread Safe: Yes (stateless)
 * State: Stateless
 * Self-Tests: 6 tests (color validation, styling, combinations)
 * 
 * @exports Color constants, styling functions, color utilities
 */

// ═══════════════════════════════════════════════════════════════════════════════
// 🔧 MODULE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
    VERSION: "1.0.0",
    MODULE: "COLOR_CODES",
    DEBUG: false,
    SAFE_MODE: true,
    SELF_TEST: true
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 ANSI COLOR CODES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * ANSI escape code prefix
 */
const ESC = "\u001b[";

/**
 * Reset code (clears all formatting)
 */
export const RESET = ESC + "0m";

/**
 * Foreground colors (text colors)
 */
export const FG = {
    BLACK: ESC + "30m",
    RED: ESC + "31m",
    GREEN: ESC + "32m",
    YELLOW: ESC + "33m",
    BLUE: ESC + "34m",
    MAGENTA: ESC + "35m",
    CYAN: ESC + "36m",
    WHITE: ESC + "37m",
    GRAY: ESC + "90m",           // Bright black
    BRIGHT_RED: ESC + "91m",
    BRIGHT_GREEN: ESC + "92m",
    BRIGHT_YELLOW: ESC + "93m",
    BRIGHT_BLUE: ESC + "94m",
    BRIGHT_MAGENTA: ESC + "95m",
    BRIGHT_CYAN: ESC + "96m",
    BRIGHT_WHITE: ESC + "97m"
};

/**
 * Background colors
 */
export const BG = {
    BLACK: ESC + "40m",
    RED: ESC + "41m",
    GREEN: ESC + "42m",
    YELLOW: ESC + "43m",
    BLUE: ESC + "44m",
    MAGENTA: ESC + "45m",
    CYAN: ESC + "46m",
    WHITE: ESC + "47m",
    GRAY: ESC + "100m",          // Bright black
    BRIGHT_RED: ESC + "101m",
    BRIGHT_GREEN: ESC + "102m",
    BRIGHT_YELLOW: ESC + "103m",
    BRIGHT_BLUE: ESC + "104m",
    BRIGHT_MAGENTA: ESC + "105m",
    BRIGHT_CYAN: ESC + "106m",
    BRIGHT_WHITE: ESC + "107m"
};

/**
 * Text styles
 */
export const STYLE = {
    BOLD: ESC + "1m",
    DIM: ESC + "2m",
    ITALIC: ESC + "3m",
    UNDERLINE: ESC + "4m",
    BLINK: ESC + "5m",
    REVERSE: ESC + "7m",          // Swap fg/bg colors
    HIDDEN: ESC + "8m",
    STRIKETHROUGH: ESC + "9m"
};

/**
 * Combined object with all color codes (for convenience)
 */
export const COLORS = {
    RESET: RESET,
    
    // Foreground
    BLACK: FG.BLACK,
    RED: FG.RED,
    GREEN: FG.GREEN,
    YELLOW: FG.YELLOW,
    BLUE: FG.BLUE,
    MAGENTA: FG.MAGENTA,
    CYAN: FG.CYAN,
    WHITE: FG.WHITE,
    GRAY: FG.GRAY,
    BRIGHT_RED: FG.BRIGHT_RED,
    BRIGHT_GREEN: FG.BRIGHT_GREEN,
    BRIGHT_YELLOW: FG.BRIGHT_YELLOW,
    BRIGHT_BLUE: FG.BRIGHT_BLUE,
    BRIGHT_MAGENTA: FG.BRIGHT_MAGENTA,
    BRIGHT_CYAN: FG.BRIGHT_CYAN,
    BRIGHT_WHITE: FG.BRIGHT_WHITE,
    
    // Backgrounds (with BG_ prefix)
    BG_BLACK: BG.BLACK,
    BG_RED: BG.RED,
    BG_GREEN: BG.GREEN,
    BG_YELLOW: BG.YELLOW,
    BG_BLUE: BG.BLUE,
    BG_MAGENTA: BG.MAGENTA,
    BG_CYAN: BG.CYAN,
    BG_WHITE: BG.WHITE,
    
    // Styles
    BOLD: STYLE.BOLD,
    DIM: STYLE.DIM,
    ITALIC: STYLE.ITALIC,
    UNDERLINE: STYLE.UNDERLINE,
    BLINK: STYLE.BLINK,
    REVERSE: STYLE.REVERSE,
    STRIKETHROUGH: STYLE.STRIKETHROUGH
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 STYLING FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Colorize text with a single color
 * @param {string} text - Text to colorize
 * @param {string} color - ANSI color code
 * @returns {string} Colored text with reset
 */
export function colorize(text, color) {
    if (!text) return "";
    if (!color) return text;
    return color + text + RESET;
}

/**
 * Apply multiple styles/colors to text
 * @param {string} text - Text to style
 * @param {...string} codes - ANSI codes to apply
 * @returns {string} Styled text with reset
 */
export function style(text, ...codes) {
    if (!text) return "";
    if (codes.length === 0) return text;
    
    const combined = codes.join("");
    return combined + text + RESET;
}

/**
 * Color text red
 * @param {string} text - Text to color
 * @returns {string} Red text
 */
export function red(text) {
    return colorize(text, FG.RED);
}

/**
 * Color text green
 * @param {string} text - Text to color
 * @returns {string} Green text
 */
export function green(text) {
    return colorize(text, FG.GREEN);
}

/**
 * Color text yellow
 * @param {string} text - Text to color
 * @returns {string} Yellow text
 */
export function yellow(text) {
    return colorize(text, FG.YELLOW);
}

/**
 * Color text blue
 * @param {string} text - Text to color
 * @returns {string} Blue text
 */
export function blue(text) {
    return colorize(text, FG.BLUE);
}

/**
 * Color text magenta
 * @param {string} text - Text to color
 * @returns {string} Magenta text
 */
export function magenta(text) {
    return colorize(text, FG.MAGENTA);
}

/**
 * Color text cyan
 * @param {string} text - Text to color
 * @returns {string} Cyan text
 */
export function cyan(text) {
    return colorize(text, FG.CYAN);
}

/**
 * Make text bold
 * @param {string} text - Text to style
 * @returns {string} Bold text
 */
export function bold(text) {
    return colorize(text, STYLE.BOLD);
}

/**
 * Make text dim
 * @param {string} text - Text to style
 * @returns {string} Dim text
 */
export function dim(text) {
    return colorize(text, STYLE.DIM);
}

/**
 * Underline text
 * @param {string} text - Text to style
 * @returns {string} Underlined text
 */
export function underline(text) {
    return colorize(text, STYLE.UNDERLINE);
}

/**
 * Strip all ANSI codes from text
 * @param {string} text - Text with ANSI codes
 * @returns {string} Plain text
 */
export function stripColors(text) {
    if (!text) return "";
    // Remove all ANSI escape sequences
    return text.replace(/\u001b\[\d+m/g, "");
}

/**
 * Get length of text without ANSI codes
 * @param {string} text - Text with potential ANSI codes
 * @returns {number} Length without color codes
 */
export function visualLength(text) {
    return stripColors(text).length;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 SEMANTIC COLORS (for consistent theming)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Semantic color functions for consistent UI theming
 */
export const SEMANTIC = {
    /**
     * Color for success messages
     * @param {string} text - Text to color
     * @returns {string} Success-colored text
     */
    success: (text) => colorize(text, FG.GREEN),
    
    /**
     * Color for error messages
     * @param {string} text - Text to color
     * @returns {string} Error-colored text
     */
    error: (text) => colorize(text, FG.RED),
    
    /**
     * Color for warning messages
     * @param {string} text - Text to color
     * @returns {string} Warning-colored text
     */
    warning: (text) => colorize(text, FG.YELLOW),
    
    /**
     * Color for info messages
     * @param {string} text - Text to color
     * @returns {string} Info-colored text
     */
    info: (text) => colorize(text, FG.CYAN),
    
    /**
     * Color for debug messages
     * @param {string} text - Text to color
     * @returns {string} Debug-colored text
     */
    debug: (text) => colorize(text, FG.GRAY),
    
    /**
     * Color for critical/fatal messages
     * @param {string} text - Text to color
     * @returns {string} Critical-colored text
     */
    critical: (text) => style(text, FG.BRIGHT_RED, STYLE.BOLD),
    
    /**
     * Color for module/section headers
     * @param {string} text - Text to color
     * @returns {string} Header-colored text
     */
    header: (text) => style(text, FG.BRIGHT_CYAN, STYLE.BOLD),
    
    /**
     * Color for values/numbers
     * @param {string} text - Text to color
     * @returns {string} Value-colored text
     */
    value: (text) => colorize(text, FG.BRIGHT_YELLOW)
};

// ═══════════════════════════════════════════════════════════════════════════════
// 🔍 DIAGNOSTICS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get diagnostics information about the color-codes module
 * @returns {Object} Diagnostic data
 */
export function getDiagnostics() {
    return {
        module: CONFIG.MODULE,
        version: CONFIG.VERSION,
        timestamp: Date.now(),
        
        // Available colors
        foregroundColors: Object.keys(FG).length,
        backgroundColors: Object.keys(BG).length,
        styles: Object.keys(STYLE).length,
        totalCodes: Object.keys(COLORS).length,
        
        // Functions
        colorFunctions: 6,  // red, green, yellow, blue, magenta, cyan
        styleFunctions: 3,  // bold, dim, underline
        semanticFunctions: Object.keys(SEMANTIC).length,
        utilityFunctions: 3, // stripColors, visualLength, colorize
        
        // Status
        status: "operational",
        healthy: true
    };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ✅ SELF-TESTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run self-tests to validate color codes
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
    
    // Test 1: Color codes are strings
    try {
        if (typeof FG.RED !== "string") throw new Error("FG.RED not a string");
        if (typeof BG.BLUE !== "string") throw new Error("BG.BLUE not a string");
        if (typeof STYLE.BOLD !== "string") throw new Error("STYLE.BOLD not a string");
        if (typeof RESET !== "string") throw new Error("RESET not a string");
        
        results.tests.push({ name: "Color codes are strings", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Color codes are strings", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 2: All codes start with ESC
    try {
        if (!FG.RED.startsWith(ESC)) throw new Error("FG.RED missing ESC");
        if (!BG.GREEN.startsWith(ESC)) throw new Error("BG.GREEN missing ESC");
        if (!STYLE.BOLD.startsWith(ESC)) throw new Error("STYLE.BOLD missing ESC");
        if (!RESET.startsWith(ESC)) throw new Error("RESET missing ESC");
        
        results.tests.push({ name: "All codes start with ESC", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "All codes start with ESC", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 3: Colorize function works
    try {
        const colored = colorize("test", FG.RED);
        
        if (!colored.includes("test")) throw new Error("Text missing");
        if (!colored.startsWith(FG.RED)) throw new Error("Color not applied");
        if (!colored.endsWith(RESET)) throw new Error("Reset not applied");
        
        results.tests.push({ name: "Colorize function works", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Colorize function works", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 4: Style function combines codes
    try {
        const styled = style("test", FG.RED, STYLE.BOLD);
        
        if (!styled.includes("test")) throw new Error("Text missing");
        if (!styled.includes(FG.RED.slice(0, -1))) throw new Error("Color not applied");
        if (!styled.includes(STYLE.BOLD.slice(0, -1))) throw new Error("Style not applied");
        if (!styled.endsWith(RESET)) throw new Error("Reset not applied");
        
        results.tests.push({ name: "Style function combines codes", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Style function combines codes", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 5: Strip colors removes ANSI codes
    try {
        const colored = colorize("hello", FG.RED);
        const plain = stripColors(colored);
        
        if (plain !== "hello") throw new Error(`Expected 'hello', got '${plain}'`);
        if (plain.includes(ESC)) throw new Error("ANSI codes not removed");
        
        results.tests.push({ name: "Strip colors works", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Strip colors works", status: "FAIL", error: e.message });
        results.failed++;
    }
    
    // Test 6: Visual length calculation
    try {
        const colored = colorize("test", FG.RED);
        const length = visualLength(colored);
        
        if (length !== 4) throw new Error(`Expected 4, got ${length}`);
        
        // Multi-styled text
        const complex = style("hello", FG.RED, STYLE.BOLD, BG.BLUE);
        const complexLength = visualLength(complex);
        
        if (complexLength !== 5) throw new Error(`Expected 5, got ${complexLength}`);
        
        results.tests.push({ name: "Visual length calculation", status: "PASS" });
        results.passed++;
    } catch (e) {
        results.tests.push({ name: "Visual length calculation", status: "FAIL", error: e.message });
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
 * Main function - runs self-tests and displays color samples
 * @param {NS} ns - Netscript object
 */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.tail();
    
    // Print header
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("🌌 KRONOS v1.0.0 - Color Codes Module");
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
    ns.print("📊 Module Diagnostics:");
    const diag = getDiagnostics();
    ns.print(`   Version: ${diag.version}`);
    ns.print(`   Foreground Colors: ${diag.foregroundColors}`);
    ns.print(`   Background Colors: ${diag.backgroundColors}`);
    ns.print(`   Styles: ${diag.styles}`);
    ns.print(`   Total Codes: ${diag.totalCodes}`);
    ns.print(`   Status: ${diag.status}`);
    
    // Color samples
    ns.print("");
    ns.print("🎨 Color Samples:");
    ns.print("");
    
    ns.print(red("   ● Red text"));
    ns.print(green("   ● Green text"));
    ns.print(yellow("   ● Yellow text"));
    ns.print(blue("   ● Blue text"));
    ns.print(magenta("   ● Magenta text"));
    ns.print(cyan("   ● Cyan text"));
    
    ns.print("");
    ns.print("✨ Style Samples:");
    ns.print("");
    
    ns.print(bold("   Bold text"));
    ns.print(dim("   Dim text"));
    ns.print(underline("   Underlined text"));
    ns.print(style("   Red + Bold", FG.RED, STYLE.BOLD));
    ns.print(style("   Cyan + Underline", FG.CYAN, STYLE.UNDERLINE));
    
    ns.print("");
    ns.print("🏷️ Semantic Colors:");
    ns.print("");
    
    ns.print(SEMANTIC.success("   ✅ Success message"));
    ns.print(SEMANTIC.error("   ❌ Error message"));
    ns.print(SEMANTIC.warning("   ⚠️ Warning message"));
    ns.print(SEMANTIC.info("   ℹ️ Info message"));
    ns.print(SEMANTIC.debug("   🐛 Debug message"));
    ns.print(SEMANTIC.critical("   💀 Critical message"));
    ns.print(SEMANTIC.header("   📦 Header text"));
    ns.print(SEMANTIC.value("   $1,234,567 (value)"));
    
    ns.print("");
    ns.print("═══════════════════════════════════════════════════════════════");
    ns.print("✅ Color codes module loaded successfully");
    ns.print("═══════════════════════════════════════════════════════════════");
}
