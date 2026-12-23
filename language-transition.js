(function() {
    const storageKey = "portfolio-language-transition";
    try {
        const target = sessionStorage.getItem(storageKey);
        if (!target) { return; }
        if (
            new URL(target, location.href).href !== location.href ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            sessionStorage.removeItem(storageKey);
            return;
        }
        document.documentElement.classList.add("language-transition-pending");
        // Safety net: if portfolio.js fails to run for any reason, never leave the page hidden.
        window.setTimeout(function() {
            document.documentElement.classList.remove("language-transition-pending");
        }, 5000);
    } catch (error) {
        console.error("Could not prepare the incoming language transition.", error);
    }
})();
