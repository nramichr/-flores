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

const languageTransitionStorageKey = "portfolio-language-transition";
let languageTransitionLibrariesPromise = null;

function loadLanguageTransitionLibrary(url, globalName) {
    if (window[globalName]) { return Promise.resolve(); }
    return new Promise(function(resolve, reject) {
        let script = document.createElement("script");
        let settled = false;
        let timeout = window.setTimeout(function() {
            finish(new Error("Timed out loading " + globalName + "."));
        }, 10000);

        function finish(error) {
            if (settled) { return; }
            settled = true;
            window.clearTimeout(timeout);
            if (error) {
                script.remove();
                reject(error);
                return;
            }
            if (!window[globalName]) {
                reject(new Error(globalName + " did not expose its expected global."));
                return;
            }
            resolve();
        }

        script.async = true;
        script.onload = function() { finish(); };
        script.onerror = function() {
            finish(new Error("Failed to load " + globalName + "."));
        };
        script.src = url;
        document.head.appendChild(script);
    });
}

function ensureLanguageTransitionLibraries() {
    if (!languageTransitionLibrariesPromise) {
        languageTransitionLibrariesPromise = Promise.all([
            loadLanguageTransitionLibrary(
                "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js",
                "gsap"
            ),
            loadLanguageTransitionLibrary(
                "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
                "html2canvas"
            )
        ]);
    }
    return languageTransitionLibrariesPromise;
}

async function createLanguageTransitionLayers(element) {
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;
    let scale = Math.min(
        window.devicePixelRatio || 1,
        768 / viewportWidth,
        768 / viewportHeight,
        Math.sqrt(250000 / (viewportWidth * viewportHeight))
    );
    let source = await window.html2canvas(element, {
        backgroundColor: null,
        scale: scale,
        width: viewportWidth,
        height: viewportHeight,
        x: window.scrollX,
        y: window.scrollY,
        scrollX: window.scrollX,
        scrollY: window.scrollY,
        windowWidth: viewportWidth,
        windowHeight: viewportHeight,
        useCORS: true,
        onclone: function(_document, clone) {
            clone.style.visibility = "visible";
            clone.style.opacity = "1";
            clone.querySelectorAll(".fade").forEach(function(item) {
                item.classList.add("show");
            });
        }
    });
    let width = source.width;
    let height = source.height;
    let sourceContext = source.getContext("2d");
    if (!sourceContext) {
        throw new Error("Could not read the captured page.");
    }
    let pixels = sourceContext.getImageData(0, 0, width, height).data;
    let layerData = Array.from({ length: 60 }, function() {
        return sourceContext.createImageData(width, height);
    });

    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            let pixelIndex = (x + y * width) * 4;
            for (let copy = 0; copy < 3; copy++) {
                let layerIndex = Math.floor(
                    (layerData.length * (Math.random() + (2 * x) / width)) / 3
                );
                layerIndex = Math.min(layerData.length - 1, layerIndex);
                for (let channel = 0; channel < 4; channel++) {
                    layerData[layerIndex].data[pixelIndex + channel] =
                        pixels[pixelIndex + channel];
                }
            }
        }
    }

    return layerData.map(function(data) {
        let canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        let context = canvas.getContext("2d");
        if (!context) {
            throw new Error("Could not create a dissolve layer.");
        }
        context.putImageData(data, 0, 0);
        canvas.className = "language-transition-layer";
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.width = viewportWidth + "px";
        canvas.style.height = viewportHeight + "px";
        return canvas;
    });
}

function animateLanguageTransitionLayers(layers, direction) {
    return new Promise(function(resolve, reject) {
        try {
            let timeline = window.gsap.timeline({ onComplete: resolve });
            layers.forEach(function(layer, index) {
                let angle = Math.random() * Math.PI * 2;
                let scatter = {
                    x: 40 * Math.sin(angle),
                    y: 40 * Math.cos(angle),
                    rotation: 30 * (Math.random() - 0.5),
                    opacity: 0,
                    duration: 0.6,
                    ease: direction === "out" ? "power1.in" : "power1.out"
                };
                let position = (index / layers.length) * 0.8;
                if (direction === "out") {
                    timeline.to(layer, scatter, position);
                } else {
                    timeline.from(layer, scatter, position);
                }
            });
        } catch (error) {
            reject(error);
        }
    });
}

let languageToggle = document.querySelector(".language-toggle");
if (languageToggle) {
    let currentPage = location.pathname.split("/").pop() || "index.html";
    let isSpanish = document.documentElement.lang === "es";
    let englishPage = isSpanish ? currentPage.replace("-es.html", ".html") : currentPage;
    let spanishPage = englishPage.replace(".html", "-es.html");
    languageToggle.addEventListener("click", function() {
        if (languageToggle.disabled) { return; }
        let targetPage = isSpanish ? englishPage : spanishPage;
        let targetUrl = targetPage + location.search + location.hash;
        let wrapper = document.getElementById("wrapper");
        languageToggle.disabled = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !wrapper) {
            location.assign(targetUrl);
            return;
        }

        (async function() {
            let layers = [];
            try {
                await ensureLanguageTransitionLibraries();
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
                layers = await createLanguageTransitionLayers(wrapper);
                document.body.append.apply(document.body, layers);
                sessionStorage.setItem(languageTransitionStorageKey, targetUrl);
                wrapper.style.visibility = "hidden";
                await animateLanguageTransitionLayers(layers, "out");
                location.assign(targetUrl);
            } catch (error) {
                layers.forEach(function(layer) { layer.remove(); });
                wrapper.style.visibility = "";
                try {
                    sessionStorage.removeItem(languageTransitionStorageKey);
                } catch (storageError) {
                    console.error("Could not clear the language transition state.", storageError);
                }
                console.error("The dissolve transition failed; switching languages without animation.", error);
                location.assign(targetUrl);
            }
        })();
    });
}

function startIncomingLanguageTransition() {
    let root = document.documentElement;
    if (!root.classList.contains("language-transition-pending")) { return; }
    let wrapper = document.getElementById("wrapper");
    try {
        sessionStorage.removeItem(languageTransitionStorageKey);
    } catch (error) {
        console.error("Could not clear the language transition state.", error);
    }
    if (!wrapper || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        root.classList.remove("language-transition-pending");
        return;
    }

    window.requestAnimationFrame(function() {
        window.requestAnimationFrame(async function() {
            let layers = [];
            try {
                await ensureLanguageTransitionLibraries();
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
                layers = await createLanguageTransitionLayers(wrapper);
                document.body.append.apply(document.body, layers);
                root.classList.remove("language-transition-pending");
                await animateLanguageTransitionLayers(layers, "in");
            } catch (error) {
                root.classList.remove("language-transition-pending");
                console.error("The incoming dissolve transition failed.", error);
            } finally {
                layers.forEach(function(layer) { layer.remove(); });
            }
        });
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

startIncomingLanguageTransition();
