// Dark mode.
// This file is loaded in the <head> on purpose: it runs before the page is painted, so the right
// theme is already on <html> when the first frame is drawn and there is no flash of the wrong colors.
// The theme lives in data-theme="dark" | "light" on <html>; dark-mode.css does the rest.
(function() {
    "use strict";

    var storageKey = "portfolio-theme";
    var root = document.documentElement;
    var colorSchemeQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    var reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var themeColors = { light: "#FFFFFF", dark: "#0E1218" };
    // How long the colors take to cross-fade when the theme flips, in milliseconds. This is the one
    // place the duration lives: it is handed to dark-mode.css as --theme-fade, to portfolio.js (which
    // fades the animated background itself) in the themechange event, and it decides when the
    // temporary "theme-transition" class comes off again.
    var fadeDuration = 1000;
    var fadeBuffer = 120;
    var isSpanish = (root.lang || "").toLowerCase().indexOf("es") === 0;
    var words = isSpanish
        ? { label: "Modo oscuro", toDark: "Cambiar a modo oscuro", toLight: "Cambiar a modo claro" }
        : { label: "Dark mode", toDark: "Switch to dark mode", toLight: "Switch to light mode" };

    // Storage can throw (private windows, blocked cookies), so every access is wrapped.
    function readSavedTheme() {
        try {
            var saved = window.localStorage.getItem(storageKey);
            return saved === "dark" || saved === "light" ? saved : null;
        } catch (error) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            window.localStorage.setItem(storageKey, theme);
        } catch (error) {
            // The choice still works for this visit; it just will not be remembered.
        }
    }

    function systemTheme() {
        return colorSchemeQuery && colorSchemeQuery.matches ? "dark" : "light";
    }

    var hasSavedChoice = readSavedTheme() !== null;
    var currentTheme = readSavedTheme() || systemTheme();
    var toggleButton = null;
    var transitionTimer = null;

    function updateThemeColorMeta(theme) {
        if (!document.head) { return; }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
            meta = document.createElement("meta");
            meta.setAttribute("name", "theme-color");
            document.head.appendChild(meta);
        }
        meta.setAttribute("content", themeColors[theme]);
    }

    function updateToggleButton() {
        if (!toggleButton) { return; }
        var dark = currentTheme === "dark";
        toggleButton.setAttribute("aria-checked", dark ? "true" : "false");
        toggleButton.title = dark ? words.toLight : words.toDark;
    }

    // 0 when the reader asked for less motion, so every theme change is instant for them.
    function currentFadeDuration() {
        return reducedMotionQuery && reducedMotionQuery.matches ? 0 : fadeDuration;
    }

    function applyTheme(theme, announce) {
        currentTheme = theme;
        root.setAttribute("data-theme", theme);
        updateThemeColorMeta(theme);
        updateToggleButton();
        if (announce) {
            // The animated background listens for this so it can fade its own colors over the same time.
            try {
                document.dispatchEvent(new CustomEvent("themechange", {
                    bubbles: true,
                    detail: { theme: theme, duration: currentFadeDuration() }
                }));
            } catch (error) {
                console.error("Could not announce the theme change.", error);
            }
        }
    }

    // Colors cross-fade while the theme flips. The transitions are only switched on for that long (see
    // dark-mode.css), because the page has heavy 3D and canvas pieces. Flipping again in the middle of
    // a fade just restarts the timer: the class stays on and the browser reverses from where it is.
    function fadeColors() {
        window.clearTimeout(transitionTimer);
        if (currentFadeDuration() === 0) {
            root.classList.remove("theme-transition");
            return;
        }
        root.classList.add("theme-transition");
        transitionTimer = window.setTimeout(function() {
            root.classList.remove("theme-transition");
        }, fadeDuration + fadeBuffer);
    }

    function chooseTheme(theme) {
        if (theme === currentTheme) { return; }
        fadeColors();
        applyTheme(theme, true);
    }

    root.style.setProperty("--theme-fade", fadeDuration + "ms");
    applyTheme(currentTheme, false);

    // With no saved choice the page follows the operating system, live. Once the reader clicks the
    // toggle their choice is saved and the system setting is ignored.
    function followSystem() {
        if (!hasSavedChoice) { chooseTheme(systemTheme()); }
    }
    if (colorSchemeQuery) {
        if (colorSchemeQuery.addEventListener) {
            colorSchemeQuery.addEventListener("change", followSystem);
        } else if (colorSchemeQuery.addListener) {
            colorSchemeQuery.addListener(followSystem);
        }
    }

    // Another tab changed the choice, or this page came back from the back/forward cache.
    function syncWithStorage() {
        var saved = readSavedTheme();
        hasSavedChoice = saved !== null;
        chooseTheme(saved || systemTheme());
    }
    window.addEventListener("storage", function(event) {
        if (event.key === storageKey || event.key === null) { syncWithStorage(); }
    });
    window.addEventListener("pageshow", function(event) {
        if (event.persisted) { syncWithStorage(); }
    });

    // ---- The floating button ----
    var svgNamespace = "http://www.w3.org/2000/svg";

    function buildIcon() {
        // One sun-and-moon drawing: the moon is the sun's disc with a bite taken out of it by a mask,
        // and the rays shrink away. dark-mode.css moves the pieces; nothing here is animated by script.
        var icon = document.createElementNS(svgNamespace, "svg");
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("width", "22");
        icon.setAttribute("height", "22");
        icon.setAttribute("aria-hidden", "true");
        icon.setAttribute("focusable", "false");
        icon.setAttribute("class", "theme-toggle-icon");
        icon.innerHTML =
            '<mask id="theme-toggle-bite" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
                '<rect width="24" height="24" fill="#fff"></rect>' +
                '<circle class="theme-toggle-bite" cx="17.6" cy="6.8" r="6.2" fill="#000"></circle>' +
            '</mask>' +
            '<g mask="url(#theme-toggle-bite)"><circle class="theme-toggle-disc" cx="12" cy="12" r="8" fill="currentColor"></circle></g>' +
            '<g class="theme-toggle-rays" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">' +
                '<path d="M12 1.6v2.5M12 19.9v2.5M1.6 12h2.5M19.9 12h2.5M4.65 4.65l1.8 1.8M17.55 17.55l1.8 1.8M4.65 19.35l1.8-1.8M17.55 6.45l1.8-1.8"></path>' +
            '</g>';
        return icon;
    }

    function buildToggle() {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "theme-toggle";
        button.setAttribute("role", "switch");
        button.setAttribute("aria-label", words.label);
        button.appendChild(buildIcon());
        button.addEventListener("click", function() {
            var next = currentTheme === "dark" ? "light" : "dark";
            hasSavedChoice = true;
            saveTheme(next);
            chooseTheme(next);
        });
        return button;
    }

    // Order on screen: language selector, then this button, then the back-to-top arrow.
    function placeToggle(force) {
        if (toggleButton) { return true; }
        var tools = document.querySelector(".floating-tools");
        if (!tools) { return false; }
        var backToTop = tools.querySelector(".back-to-top");
        // The page is still being parsed: wait until the arrow exists so this button lands before it.
        if (!backToTop && !force) { return false; }
        toggleButton = buildToggle();
        updateToggleButton();
        if (backToTop) {
            tools.insertBefore(toggleButton, backToTop);
        } else {
            tools.appendChild(toggleButton);
        }
        return true;
    }

    var watcher = null;
    function stopWatching() {
        if (watcher) { watcher.disconnect(); watcher = null; }
    }
    function startPlacing() {
        if (placeToggle(false)) { return; }
        if (window.MutationObserver) {
            // Put the button in as soon as the markup for it arrives, so it is there before portfolio.js runs.
            watcher = new MutationObserver(function() {
                if (placeToggle(false)) { stopWatching(); }
            });
            watcher.observe(root, { childList: true, subtree: true });
        }
        document.addEventListener("DOMContentLoaded", function() {
            placeToggle(true);
            stopWatching();
        });
    }
    startPlacing();
})();
