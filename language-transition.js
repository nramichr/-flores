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
    } catch (error) {
        console.error("Could not prepare the incoming language transition.", error);
    }
})();
