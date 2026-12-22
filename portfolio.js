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

function ensureLanguageTransitionLibrary() {
    if (!languageTransitionLibrariesPromise) {
        languageTransitionLibrariesPromise = loadLanguageTransitionLibrary(
            "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js",
            "gsap"
        );
    }
    return languageTransitionLibrariesPromise;
}

const languageTransitionVisualSelector =
    ".tile, .button, .job, #heatmap, img, input, textarea, select, .language-toggle, .back-to-top, #menuButton";

function languageTransitionRectIsVisible(rect) {
    return rect.width > 0 && rect.height > 0 &&
        rect.bottom > 0 && rect.top < window.innerHeight &&
        rect.right > 0 && rect.left < window.innerWidth;
}

function showVisibleFadeItems(wrapper) {
    wrapper.querySelectorAll(".fade:not(.show)").forEach(function(item) {
        if (languageTransitionRectIsVisible(item.getBoundingClientRect())) {
            item.classList.add("show");
        }
    });
}

function createLanguageTransitionPieces(wrapper, wrappedWords) {
    showVisibleFadeItems(wrapper);
    let pieces = Array.from(wrapper.querySelectorAll(languageTransitionVisualSelector))
        .filter(function(element) {
            let parentPiece = element.parentElement &&
                element.parentElement.closest(languageTransitionVisualSelector);
            return (!parentPiece || !wrapper.contains(parentPiece)) &&
                languageTransitionRectIsVisible(element.getBoundingClientRect());
        });
    let walker = document.createTreeWalker(wrapper, NodeFilter.SHOW_TEXT);
    let textNodes = [];
    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach(function(node) {
        let parent = node.parentElement;
        if (!parent || parent.closest(
            "script, style, noscript, textarea, select, option, svg, .sr-only, [aria-hidden='true']"
        ) || parent.closest(languageTransitionVisualSelector)) {
            return;
        }
        let range = document.createRange();
        range.selectNodeContents(node);
        if (!Array.from(range.getClientRects()).some(languageTransitionRectIsVisible)) {
            return;
        }
        let segments = node.nodeValue.match(/\s+|[^\s]+/g) || [];
        if (!segments.some(function(segment) { return !/^\s+$/.test(segment); })) {
            return;
        }

        let fragment = document.createDocumentFragment();
        segments.forEach(function(segment) {
            if (/^\s+$/.test(segment)) {
                fragment.appendChild(document.createTextNode(segment));
                return;
            }
            let word = document.createElement("span");
            word.className = "language-transition-word";
            word.textContent = segment;
            fragment.appendChild(word);
            wrappedWords.push(word);
            pieces.push(word);
        });
        node.parentNode.replaceChild(fragment, node);
    });

    for (let index = pieces.length - 1; index > 0; index--) {
        let otherIndex = Math.floor(Math.random() * (index + 1));
        [pieces[index], pieces[otherIndex]] = [pieces[otherIndex], pieces[index]];
    }
    return pieces;
}

function restoreLanguageTransitionWords(words, wrapper) {
    words.forEach(function(word) {
        if (word.parentNode) {
            word.parentNode.replaceChild(document.createTextNode(word.textContent), word);
        }
    });
    wrapper.normalize();
}

function animateLanguageTransitionPieces(pieces, direction, beforeStart) {
    return new Promise(function(resolve, reject) {
        try {
            if (!pieces.length) {
                if (beforeStart) { beforeStart(); }
                resolve();
                return;
            }
            let timeline = window.gsap.timeline({ paused: true, onComplete: resolve });
            pieces.forEach(function(piece, index) {
                let angle = Math.random() * Math.PI * 2;
                let scatter = {
                    x: 40 * Math.sin(angle),
                    y: 40 * Math.cos(angle),
                    rotation: 30 * (Math.random() - 0.5),
                    opacity: 0,
                    duration: 0.75,
                    ease: direction === "out" ? "power1.in" : "power1.out"
                };
                let position = (index / pieces.length) * 0.9;
                if (direction === "out") {
                    timeline.to(piece, scatter, position);
                } else {
                    timeline.fromTo(piece, scatter, {
                        x: 0,
                        y: 0,
                        rotation: 0,
                        opacity: 1,
                        duration: 0.75,
                        ease: "power1.out"
                    }, position);
                }
            });
            if (beforeStart) { beforeStart(); }
            timeline.play(0);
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
            let root = document.documentElement;
            let wrappedWords = [];
            let pieces = [];
            try {
                await ensureLanguageTransitionLibrary();
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
                pieces = createLanguageTransitionPieces(wrapper, wrappedWords);
                sessionStorage.setItem(languageTransitionStorageKey, targetUrl);
                root.classList.add("language-transition-running");
                await animateLanguageTransitionPieces(pieces, "out");
                location.assign(targetUrl);
            } catch (error) {
                root.classList.remove("language-transition-running");
                if (window.gsap) {
                    window.gsap.killTweensOf(pieces);
                    window.gsap.set(pieces, { clearProps: "transform,opacity" });
                }
                restoreLanguageTransitionWords(wrappedWords, wrapper);
                try {
                    sessionStorage.removeItem(languageTransitionStorageKey);
                } catch (storageError) {
                    console.error("Could not clear the language transition state.", storageError);
                }
                console.error("The DOM particle transition failed; switching languages without animation.", error);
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
            let wrappedWords = [];
            let pieces = [];
            try {
                await ensureLanguageTransitionLibrary();
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
                pieces = createLanguageTransitionPieces(wrapper, wrappedWords);
                await animateLanguageTransitionPieces(pieces, "in", function() {
                    root.classList.remove("language-transition-pending");
                });
            } catch (error) {
                console.error("The incoming DOM dissolve failed.", error);
            } finally {
                root.classList.remove("language-transition-pending");
                if (window.gsap) {
                    window.gsap.killTweensOf(pieces);
                    window.gsap.set(pieces, { clearProps: "transform,opacity" });
                }
                restoreLanguageTransitionWords(wrappedWords, wrapper);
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

if (document.body.classList.contains("homepage")) {
    let backgroundCanvas = document.createElement("canvas");
    backgroundCanvas.className = "homepage-background";
    backgroundCanvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(backgroundCanvas, document.body.firstChild);

    let backgroundContext = backgroundCanvas.getContext("2d");
    if (!backgroundContext) {
        console.error("Could not create the homepage particle background.");
        backgroundCanvas.remove();
    } else {
        let backgroundWidth = 0;
        let backgroundHeight = 0;
        let pixelRatio = 1;
        let lastFrame = 0;
        let particles = [];
        let particleColors = ["#44C0C9", "#00A6D6", "#44C0C9", "#1F3F8F"];
        let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        function createBackgroundParticle() {
            return {
                x: Math.random() * backgroundWidth,
                y: Math.random() * backgroundHeight,
                radius: 1.3 + Math.random() * .9,
                alpha: .45 + Math.random() * .3,
                color: particleColors[Math.floor(Math.random() * particleColors.length)],
                phase: Math.random() * Math.PI * 2,
                speedX: (Math.random() - .5) * 8,
                speedY: (Math.random() - .5) * 8
            };
        }

        function drawBackgroundParticles(time) {
            backgroundContext.clearRect(0, 0, backgroundWidth, backgroundHeight);
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    let first = particles[i];
                    let second = particles[j];
                    let distance = Math.hypot(first.x - second.x, first.y - second.y);
                    if (distance < 145) {
                        backgroundContext.globalAlpha = (1 - distance / 145) * .09;
                        backgroundContext.strokeStyle = "#44C0C9";
                        backgroundContext.beginPath();
                        backgroundContext.moveTo(first.x, first.y);
                        backgroundContext.lineTo(second.x, second.y);
                        backgroundContext.stroke();
                    }
                }
            }
            particles.forEach(function(particle) {
                let pulse = reducedMotion ? 1 : .82 + .18 * Math.sin(time * .001 + particle.phase);
                backgroundContext.globalAlpha = particle.alpha * pulse;
                backgroundContext.fillStyle = particle.color;
                backgroundContext.beginPath();
                backgroundContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                backgroundContext.fill();
            });
            backgroundContext.globalAlpha = 1;
        }

        function resizeBackgroundCanvas() {
            let previousWidth = backgroundWidth;
            let previousHeight = backgroundHeight;
            backgroundWidth = window.innerWidth;
            backgroundHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
            pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
            backgroundCanvas.width = Math.round(backgroundWidth * pixelRatio);
            backgroundCanvas.height = Math.round(backgroundHeight * pixelRatio);
            backgroundCanvas.style.width = backgroundWidth + "px";
            backgroundCanvas.style.height = backgroundHeight + "px";
            backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

            let particleCount = Math.min(180, Math.max(24, Math.round(backgroundWidth * backgroundHeight / 35000)));
            while (particles.length < particleCount) {
                particles.push(createBackgroundParticle());
            }
            particles.length = particleCount;
            if (previousWidth && previousHeight) {
                particles.forEach(function(particle) {
                    particle.x *= backgroundWidth / previousWidth;
                    particle.y *= backgroundHeight / previousHeight;
                });
            }
            drawBackgroundParticles(performance.now());
        }

        function animateBackground(time) {
            let elapsed = lastFrame ? Math.min((time - lastFrame) / 1000, .05) : 0;
            lastFrame = time;
            particles.forEach(function(particle) {
                particle.x += particle.speedX * elapsed;
                particle.y += particle.speedY * elapsed;
                if (particle.x < -2) { particle.x = backgroundWidth + 2; }
                if (particle.x > backgroundWidth + 2) { particle.x = -2; }
                if (particle.y < -2) { particle.y = backgroundHeight + 2; }
                if (particle.y > backgroundHeight + 2) { particle.y = -2; }
            });
            drawBackgroundParticles(time);
            window.requestAnimationFrame(animateBackground);
        }

        window.addEventListener("resize", resizeBackgroundCanvas);
        if (window.ResizeObserver) {
            let pageSizeObserver = new ResizeObserver(resizeBackgroundCanvas);
            pageSizeObserver.observe(document.body);
        }
        resizeBackgroundCanvas();
        if (!reducedMotion) {
            window.requestAnimationFrame(animateBackground);
        }
    }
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
