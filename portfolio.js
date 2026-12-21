// Most of this is from Hugo Repository as it's open source and you're able to leverage it.
// ScrollCue was also used from the scrollcue repository as it's open source and you're able to leverage it.
// Although the Marquee and Heatmap aren't my own code or from the Hugo Repo, I did modify it to fit my needs.
// Leveraged online research for creating both functions.
// I'm more familiar with Python so understanding js was kinda easy but still a challenge.

let menuButton = document.getElementById("menuButton");
let siteNav = document.querySelector("nav");
if (menuButton && siteNav) {
    menuButton.onclick = function() {
        siteNav.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", siteNav.classList.contains("open"));
    };
}


let page = location.pathname.split("/").pop() || "index.html";
if (page === "tableau.html" || page === "python.html") { page = "projects.html"; }
if (page === "tableau-es.html" || page === "python-es.html") { page = "projects-es.html"; }
document.querySelectorAll("nav ul a").forEach(function(link) {
    if (link.getAttribute("href") === page) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    }
});


let year = document.getElementById("year");
if (year) { year.textContent = new Date().getFullYear(); }

let languageToggle = document.querySelector(".language-toggle");
if (languageToggle) {
    let currentPage = location.pathname.split("/").pop() || "index.html";
    let isSpanish = document.documentElement.lang === "es";
    let englishPage = isSpanish ? currentPage.replace("-es.html", ".html") : currentPage;
    let spanishPage = englishPage.replace(".html", "-es.html");
    languageToggle.addEventListener("click", function() {
        let targetPage = isSpanish ? englishPage : spanishPage;
        let targetUrl = targetPage + location.search + location.hash;
        let wrapper = document.getElementById("wrapper");
        let hasNavigated = false;
        function navigateToLanguagePage() {
            if (hasNavigated) { return; }
            hasNavigated = true;
            location.assign(targetUrl);
        }
        if (languageToggle.disabled) { return; }
        languageToggle.disabled = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !wrapper) {
            navigateToLanguagePage();
            return;
        }
        let fallbackTimer = window.setTimeout(navigateToLanguagePage, 1000);
        wrapper.addEventListener("animationend", function(event) {
            if (event.target === wrapper && event.animationName === "language-disintegrate") {
                window.clearTimeout(fallbackTimer);
                navigateToLanguagePage();
            }
        }, { once: true });
        document.body.classList.add("language-transition-out");
    });
}

let floatingTools = document.querySelector(".floating-tools");
let pageFooter = document.querySelector("footer");
if (floatingTools && pageFooter) {
    let contrastFrame = null;
    function updateFloatingToolsContrast() {
        contrastFrame = null;
        let toolsRect = floatingTools.getBoundingClientRect();
        let footerRect = pageFooter.getBoundingClientRect();
        let overlapsFooter = toolsRect.bottom > footerRect.top &&
            toolsRect.top < footerRect.bottom &&
            toolsRect.right > footerRect.left &&
            toolsRect.left < footerRect.right;
        floatingTools.classList.toggle("on-dark", overlapsFooter);
    }
    function scheduleFloatingToolsContrastUpdate() {
        if (contrastFrame === null) {
            contrastFrame = window.requestAnimationFrame(updateFloatingToolsContrast);
        }
    }
    window.addEventListener("scroll", scheduleFloatingToolsContrastUpdate, { passive: true });
    window.addEventListener("resize", scheduleFloatingToolsContrastUpdate);
    updateFloatingToolsContrast();
}

let heatmap = document.getElementById("heatmap");
if (heatmap) {
    let colors = ["#F2F2F2", "#C9EEF0", "#8FDCE2", "#44C0C9", "#00A6D6", "#1F3F8F"];
    let squares = [];
    for (let i = 0; i < 84; i++) {
        let sq = document.createElement("span");
        heatmap.appendChild(sq);
        squares.push(sq);
    }
    function paint() {
        squares.forEach(function(sq) {
            sq.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        });
    }
    paint();
    let calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) {
        setInterval(function() {
            // repaint a handful of squares at a time
            for (let i = 0; i < 10; i++) {
                let sq = squares[Math.floor(Math.random() * squares.length)];
                sq.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            }
        }, 700);
    }
}

let marquees = document.querySelectorAll(".marquee");
let pixelsPerSecond = 35;

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    marquees.forEach(function(marquee) {
        let track = marquee.querySelector(".track");

        track.querySelectorAll("img").forEach(function(img) {
            let copy = img.cloneNode();
            copy.alt = "";
            copy.setAttribute("aria-hidden", "true");
            track.appendChild(copy);
        });

        let duration = track.scrollWidth / 2 / pixelsPerSecond;
        track.style.animationDuration = duration + "s";
        marquee.classList.add("moving");
    });
}

let fadeItems = document.querySelectorAll(".fade");
if ("IntersectionObserver" in window) {
    let watcher = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                watcher.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    fadeItems.forEach(function(item) { watcher.observe(item); });
} else {
    fadeItems.forEach(function(item) { item.classList.add("show"); });
}


let skillFilter = document.getElementById("skillFilter");
if (skillFilter) {
    skillFilter.oninput = function() {
        let search = skillFilter.value.toLowerCase();
        document.querySelectorAll("#skillsTable tbody tr").forEach(function(row) {
            row.style.display = row.textContent.toLowerCase().includes(search) ? "" : "none";
        });
    };
}
