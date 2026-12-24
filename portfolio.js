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
if (page === "tableau.html" || page === "python.html" || page === "javascript.html") { page = "projects.html"; }
if (page === "tableau-es.html" || page === "python-es.html" || page === "javascript-es.html") { page = "projects-es.html"; }
document.querySelectorAll("nav ul a").forEach(function(link) {
    if (link.getAttribute("href") === page) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    }
});


let year = document.getElementById("year");
if (year) { year.textContent = new Date().getFullYear(); }

const languageTransitionStorageKey = "portfolio-language-transition";
// The floating language and back-to-top buttons are left out so they stay put during the transition.
const languageTransitionVisualSelector = ".tile, .button, .job, .project-card, #heatmap, img, input, textarea, select, #menuButton";
// On the dark theme the navy speck would vanish, so it becomes a lighter blue (see dark-mode.js).
function pickLanguageTransitionPalette() {
    return document.documentElement.dataset.theme === "dark"
        ? ["#C9EEF0", "#8FDCE2", "#44C0C9", "#00A6D6", "#8FADFF"]
        : ["#C9EEF0", "#8FDCE2", "#44C0C9", "#00A6D6", "#1F3F8F"];
}
let languageTransitionPalette = pickLanguageTransitionPalette();
document.addEventListener("themechange", function() { languageTransitionPalette = pickLanguageTransitionPalette(); });
let languageTransition = null;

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

// Wraps every visible word in a span and collects the visible pictures, buttons and tiles.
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
            "script, style, noscript, textarea, select, option, svg, .sr-only, [aria-hidden='true'], .language-toggle, .back-to-top"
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
    return pieces;
}

function restoreLanguageTransitionWords(words, wrapper) {
    words.forEach(function(word) {
        if (word.parentNode) {
            word.parentNode.replaceChild(document.createTextNode(word.textContent), word);
        }
    });
    if (wrapper) { wrapper.normalize(); }
}

// Picks colors for a picture's dust from the picture itself.
function sampleLanguageImageColors(image) {
    try {
        let size = 16;
        let canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        let context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0, size, size);
        let data = context.getImageData(0, 0, size, size).data;
        let colors = [];
        for (let index = 0; index < data.length; index += 4) {
            if (data[index + 3] > 30) {
                colors.push("rgb(" + data[index] + "," + data[index + 1] + "," + data[index + 2] + ")");
            }
        }
        if (colors.length) { return colors; }
    } catch (error) {
        // Cross-origin pictures cannot be read; the palette below is used instead.
    }
    return languageTransitionPalette;
}

function languagePieceColors(piece, isWord) {
    let style = window.getComputedStyle(piece);
    if (isWord) { return [style.color]; }
    let image = piece.tagName === "IMG" ? piece : piece.querySelector("img");
    if (image) { return sampleLanguageImageColors(image); }
    let background = style.backgroundColor;
    if (background && background !== "rgba(0, 0, 0, 0)" && background !== "transparent") { return [background]; }
    return languageTransitionPalette;
}

// One animation per piece plus a cloud of dust that bursts off it (out) or gathers into it (in).
function setupLanguageTransition(pieces, direction) {
    let sweep = 420;
    let animations = [];
    let particles = [];
    let total = 0;
    let width = window.innerWidth;
    pieces.forEach(function(piece) {
        let rect = piece.getBoundingClientRect();
        if (!languageTransitionRectIsVisible(rect)) { return; }
        let isWord = piece.classList.contains("language-transition-word");
        let delay = ((rect.left + rect.width / 2) / width) * sweep + Math.random() * 90;
        let drift = isWord ? 5 : 10;
        let from = { opacity: 1, transform: "none" };
        let to = { opacity: 0, transform: "translate(" + ((Math.random() - .3) * drift) + "px, " + ((Math.random() - .5) * drift) + "px)" };
        if (piece.classList.contains("project-card")) {
            // The ring cards keep their own 3D pose, so they only fade.
            from = { opacity: 1 };
            to = { opacity: 0 };
        }
        animations.push(piece.animate(direction === "out" ? [from, to] : [to, from], {
            duration: direction === "out" ? 300 : 360,
            delay: delay,
            easing: direction === "out" ? "ease-in" : "ease-out",
            fill: "both"
        }));
        total = Math.max(total, delay + 360);

        let colors = languagePieceColors(piece, isWord);
        let count = isWord
            ? Math.min(80, Math.max(10, Math.round(rect.width / 2)))
            : Math.min(300, Math.max(16, Math.round(rect.width * rect.height / 130)));
        for (let index = 0; index < count; index++) {
            // About one speck in eight is a bigger, glowing teal sparkle.
            let sparkle = Math.random() < .13;
            let angle = Math.random() * Math.PI * 2;
            let distance = 40 + Math.random() * 170;
            let life = 480 + Math.random() * 440;
            let startX = rect.left + Math.random() * rect.width;
            let startY = rect.top + Math.random() * rect.height;
            let farX = startX + Math.cos(angle) * distance + 55;
            let farY = startY + Math.sin(angle) * distance - 24;
            let begin = direction === "out"
                ? delay + Math.random() * 140
                : Math.max(0, delay - life * .55 + Math.random() * 140);
            particles.push({
                fromX: direction === "out" ? startX : farX,
                fromY: direction === "out" ? startY : farY,
                toX: direction === "out" ? farX : startX,
                toY: direction === "out" ? farY : startY,
                arc: (Math.random() - .5) * 90,
                color: sparkle
                    ? languageTransitionPalette[2 + Math.floor(Math.random() * 3)]
                    : colors[Math.floor(Math.random() * colors.length)],
                size: sparkle ? 3 + Math.random() * 3 : 1.5 + Math.random() * 2.6,
                sparkle: sparkle,
                begin: begin,
                life: life
            });
            total = Math.max(total, begin + life);
        }
    });
    return { animations: animations, particles: particles, total: total + 40 };
}

function runLanguageTransition(wrapper, direction, beforeStart) {
    return new Promise(function(resolve, reject) {
        try {
            let wrappedWords = [];
            let pieces = createLanguageTransitionPieces(wrapper, wrappedWords);
            let setup = setupLanguageTransition(pieces, direction);
            let canvas = document.createElement("canvas");
            canvas.setAttribute("aria-hidden", "true");
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            Object.assign(canvas.style, {
                position: "fixed", left: "0", top: "0", width: "100%", height: "100%",
                pointerEvents: "none", zIndex: "2147483000"
            });
            document.body.appendChild(canvas);
            let context = canvas.getContext("2d");
            let state = { words: wrappedWords, wrapper: wrapper, animations: setup.animations, canvas: canvas, frame: null };
            languageTransition = state;
            setLanguageScrollLock(true);
            if (beforeStart) { beforeStart(); }
            let startTime = performance.now();
            function frame() {
                let elapsed = performance.now() - startTime;
                context.clearRect(0, 0, canvas.width, canvas.height);
                setup.particles.forEach(function(particle) {
                    let local = (elapsed - particle.begin) / particle.life;
                    if (local < 0 || local > 1) { return; }
                    let eased = 1 - Math.pow(1 - local, 2);
                    let alpha = direction === "out" ? 1 - local : local;
                    let x = particle.fromX + (particle.toX - particle.fromX) * eased;
                    // Each speck follows a curved path instead of a straight line.
                    let y = particle.fromY + (particle.toY - particle.fromY) * eased + Math.sin(eased * Math.PI) * particle.arc;
                    context.fillStyle = particle.color;
                    if (particle.sparkle) {
                        // A soft halo behind the sparkle, drawn as a larger faint square.
                        context.globalAlpha = alpha * .22;
                        context.fillRect(x - particle.size, y - particle.size, particle.size * 3, particle.size * 3);
                    }
                    context.globalAlpha = alpha;
                    context.fillRect(x, y, particle.size, particle.size);
                });
                context.globalAlpha = 1;
                if (elapsed < setup.total) {
                    state.frame = window.requestAnimationFrame(frame);
                } else {
                    state.frame = null;
                    resolve();
                }
            }
            state.frame = window.requestAnimationFrame(frame);
        } catch (error) {
            reject(error);
        }
    });
}

function preventLanguageScroll(event) {
    if (event.type === "keydown" && [" ", "PageUp", "PageDown", "ArrowUp", "ArrowDown", "Home", "End"].indexOf(event.key) === -1) {
        return;
    }
    event.preventDefault();
}

function setLanguageScrollLock(locked) {
    let method = locked ? "addEventListener" : "removeEventListener";
    window[method]("wheel", preventLanguageScroll, { passive: false });
    window[method]("touchmove", preventLanguageScroll, { passive: false });
    window[method]("keydown", preventLanguageScroll);
}

function clearLanguageTransition() {
    setLanguageScrollLock(false);
    if (!languageTransition) { return; }
    if (languageTransition.frame !== null) { window.cancelAnimationFrame(languageTransition.frame); }
    languageTransition.animations.forEach(function(animation) { animation.cancel(); });
    languageTransition.canvas.remove();
    restoreLanguageTransitionWords(languageTransition.words, languageTransition.wrapper);
    languageTransition = null;
}

// Keeps the reader in the same spot when the language changes. The English and Spanish pages share
// one structure but their text is different lengths, so instead of a raw pixel offset the position is
// stored as "which section, and how far through it" and matched up again on the other page.
const languageScrollStorageKey = "portfolio-language-scroll";
const languageScrollLandmarkSelector = "#wrapper h1, #wrapper h2, #wrapper h3, #wrapper section, #wrapper article, " +
    "#wrapper .job, #wrapper .tile, #wrapper form, #wrapper table, #wrapper footer, " +
    "#wrapper p, #wrapper li, #wrapper tr, #wrapper blockquote, #wrapper figure";
let incomingLanguageScroll = null;
let incomingLanguageScrollTop = null;

function getLanguageScrollLandmarks() {
    return Array.from(document.querySelectorAll(languageScrollLandmarkSelector)).filter(function(element) {
        return element.offsetParent !== null && element.offsetHeight > 0 &&
            !element.closest(".project-carousel, .project-detail-overlay, nav, .language-toggle");
    });
}

// Layout position that ignores transforms, so the scroll-reveal slide doesn't throw the numbers off.
function getLanguageScrollBox(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) {
        top += node.offsetTop;
    }
    return { top: top, height: element.offsetHeight };
}

function saveLanguageScroll(targetUrl) {
    try {
        let scrollTop = window.scrollY;
        let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        let landmarks = getLanguageScrollLandmarks();
        let record = {
            target: new URL(targetUrl, location.href).pathname,
            at: Date.now(),
            top: scrollTop,
            ratio: maxScroll ? scrollTop / maxScroll : 0,
            atBottom: maxScroll > 0 && scrollTop >= maxScroll - 4,
            count: landmarks.length,
            mode: "inside",
            index: -1,
            fraction: 0,
            delta: 0
        };
        // The last section in document order that spans the top of the screen is the most specific one.
        landmarks.forEach(function(element, index) {
            let box = getLanguageScrollBox(element);
            if (box.top <= scrollTop && box.top + box.height > scrollTop) {
                record.index = index;
                record.fraction = (scrollTop - box.top) / box.height;
            }
        });
        if (record.index >= 0) {
            // If the top of the screen sits in the gap between the blocks of a larger section, stretching the
            // whole section would drift. Spacing doesn't change between languages, so measure in pixels instead.
            let container = landmarks[record.index];
            let containerBox = getLanguageScrollBox(container);
            let anchorIndex = -1;
            let anchorBottom = -Infinity;
            landmarks.forEach(function(element, index) {
                if (index <= record.index || !container.contains(element)) { return; }
                let box = getLanguageScrollBox(element);
                if (box.top + box.height <= scrollTop && box.top + box.height >= anchorBottom) {
                    anchorIndex = index;
                    anchorBottom = box.top + box.height;
                }
            });
            let hasChildren = landmarks.some(function(element, index) {
                return index > record.index && container.contains(element);
            });
            if (anchorIndex >= 0) {
                record.mode = "after";
                record.index = anchorIndex;
                record.delta = scrollTop - anchorBottom;
            } else if (hasChildren) {
                record.mode = "from-top";
                record.delta = scrollTop - containerBox.top;
            }
        }
        sessionStorage.setItem(languageScrollStorageKey, JSON.stringify(record));
    } catch (error) {
        console.error("Could not remember the scroll position for the language switch.", error);
    }
}

function readIncomingLanguageScroll() {
    try {
        let raw = sessionStorage.getItem(languageScrollStorageKey);
        if (!raw) { return null; }
        sessionStorage.removeItem(languageScrollStorageKey);
        let record = JSON.parse(raw);
        // Ignore a leftover record that was meant for a different page or is old.
        if (!record || record.target !== location.pathname || Date.now() - record.at > 15000) { return null; }
        return record;
    } catch (error) {
        console.error("Could not read the scroll position for the language switch.", error);
        return null;
    }
}

// Called a few times while the new page settles (fonts and images can change heights); it stops
// trying once the reader scrolls on their own or the page has been open for a few seconds.
function applyIncomingLanguageScroll() {
    let record = incomingLanguageScroll;
    if (!record || performance.now() > 5000) { return; }
    if (incomingLanguageScrollTop !== null && Math.abs(window.scrollY - incomingLanguageScrollTop) > 40) { return; }
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let landmarks = getLanguageScrollLandmarks();
    let top;
    if (record.top <= 4) {
        top = 0;
    } else if (record.atBottom) {
        top = maxScroll;
    } else if (record.index >= 0 && record.count === landmarks.length && landmarks[record.index]) {
        let box = getLanguageScrollBox(landmarks[record.index]);
        if (record.mode === "after") {
            top = box.top + box.height + record.delta;
        } else if (record.mode === "from-top") {
            top = box.top + record.delta;
        } else {
            top = box.top + record.fraction * box.height;
        }
    } else if (record.index < 0) {
        top = record.top;
    } else {
        top = record.ratio * maxScroll;
    }
    window.scrollTo({ top: Math.round(Math.min(Math.max(top, 0), maxScroll)), left: 0, behavior: "instant" });
    incomingLanguageScrollTop = window.scrollY;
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
        // Measured before the transition touches the page, since it wraps words and can nudge the layout.
        saveLanguageScroll(targetUrl);
        languageToggle.disabled = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !wrapper) {
            location.assign(targetUrl);
            return;
        }

        (async function() {
            let root = document.documentElement;
            try {
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
                sessionStorage.setItem(languageTransitionStorageKey, targetUrl);
                root.classList.add("language-transition-running");
                await runLanguageTransition(wrapper, "out");
                location.assign(targetUrl);
            } catch (error) {
                console.error("The language transition failed; switching languages without animation.", error);
                clearLanguageTransition();
                root.classList.remove("language-transition-running");
                try {
                    sessionStorage.removeItem(languageTransitionStorageKey);
                } catch (storageError) {
                    console.error("Could not clear the language transition state.", storageError);
                }
                location.assign(targetUrl);
            }
        })();
    });

    // Coming back with the browser's back button can restore the page mid-transition.
    window.addEventListener("pageshow", function(event) {
        if (!event.persisted) { return; }
        clearLanguageTransition();
        document.documentElement.classList.remove("language-transition-running", "language-transition-pending");
        languageToggle.disabled = false;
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

    (async function() {
        try {
            if (document.fonts && document.fonts.ready) {
                await document.fonts.ready;
            }
            // The page is put back where the reader was before the pieces are measured.
            applyIncomingLanguageScroll();
            // Everything starts invisible and gathers itself back together.
            await runLanguageTransition(wrapper, "in", function() {
                root.classList.remove("language-transition-pending");
            });
        } catch (error) {
            console.error("The incoming language transition failed.", error);
        } finally {
            root.classList.remove("language-transition-pending");
            clearLanguageTransition();
        }
    })();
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

if (document.body) {
    let backgroundCanvas = document.createElement("canvas");
    backgroundCanvas.className = "site-background";
    backgroundCanvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(backgroundCanvas, document.body.firstChild);

    let backgroundContext = backgroundCanvas.getContext("2d");
    if (!backgroundContext) {
        console.error("Could not create the site particle background.");
        backgroundCanvas.remove();
    } else {
        let backgroundWidth = 0;
        let backgroundHeight = 0;
        let pixelRatio = 1;
        let lastFrame = 0;
        let particles = [];
        let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // ---- Colors, and fading them when the theme changes ----
        // Every small dot picks one of four color slots, so a theme change only has to mix four colors.
        // The navy slot becomes a lighter blue on the dark theme so it stays visible.
        let dotPalettes = {
            light: [[68, 192, 201], [0, 166, 214], [68, 192, 201], [31, 63, 143]],
            dark: [[68, 192, 201], [0, 166, 214], [68, 192, 201], [116, 148, 245]]
        };
        // 0 is the light theme, 1 is the dark theme, and anything in between is a fade in progress.
        // dark-mode.js says how long the fade lasts; it runs inside the animation loop below, so no
        // extra loop is ever started.
        let themeAmount = document.documentElement.dataset.theme === "dark" ? 1 : 0;
        let themeFade = null;
        let dotColors = ["", "", "", ""];

        function updateThemeFade(time) {
            if (!themeFade) { return; }
            let progress = themeFade.duration > 0
                ? Math.min(Math.max((time - themeFade.start) / themeFade.duration, 0), 1)
                : 1;
            let eased = progress * progress * (3 - 2 * progress);
            themeAmount = progress >= 1 ? themeFade.to : themeFade.from + (themeFade.to - themeFade.from) * eased;
            if (progress >= 1) { themeFade = null; }
        }

        function mixDotColors() {
            for (let slot = 0; slot < dotColors.length; slot++) {
                let from = dotPalettes.light[slot];
                let to = dotPalettes.dark[slot];
                dotColors[slot] = "rgb(" +
                    Math.round(from[0] + (to[0] - from[0]) * themeAmount) + "," +
                    Math.round(from[1] + (to[1] - from[1]) * themeAmount) + "," +
                    Math.round(from[2] + (to[2] - from[2]) * themeAmount) + ")";
            }
        }

        // ---- Big soft specks: a second, quieter layer over the dots ----
        // A handful of larger glowing specks drift very slowly, breathe, and now and then glint. Each is a
        // pre-drawn sprite (radial glow, and a small cross for the glint) stamped with drawImage, so a frame
        // costs a few dozen image draws instead of gradients. "peak" is the strongest opacity a speck is
        // allowed to reach: low enough that text over the brightest part of a speck keeps its contrast
        // (AA for body, muted and link text) on both themes.
        let speckStyles = {
            light: [{ rgb: [68, 192, 201], peak: .16 }, { rgb: [0, 166, 214], peak: .12 }, { rgb: [58, 98, 216], peak: .12 }],
            dark: [{ rgb: [68, 192, 201], peak: .16 }, { rgb: [0, 166, 214], peak: .2 }, { rgb: [116, 148, 245], peak: .19 }]
        };
        let speckSprites = null;
        let speckSpriteSize = 96;
        let speckCoreShare = .11;
        let specks = [];
        let scrollOffset = window.scrollY || 0;
        // The pointer nudges nearby dots and specks away; skipped on touch screens and for reduced motion.
        let pointerReaction = !reducedMotion && window.matchMedia("(hover: hover)").matches;
        let pointer = { active: false, x: 0, y: 0 };

        function buildSpeckSprites() {
            let sprites = {};
            Object.keys(speckStyles).forEach(function(theme) {
                sprites[theme] = speckStyles[theme].map(function(style) {
                    let rgb = style.rgb.join(",");
                    let size = speckSpriteSize;
                    let glow = document.createElement("canvas");
                    glow.width = glow.height = size;
                    let glowContext = glow.getContext("2d");
                    let gradient = glowContext.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
                    gradient.addColorStop(0, "rgba(" + rgb + ",1)");
                    gradient.addColorStop(speckCoreShare, "rgba(" + rgb + ",.92)");
                    gradient.addColorStop(.34, "rgba(" + rgb + ",.52)");
                    gradient.addColorStop(.6, "rgba(" + rgb + ",.18)");
                    gradient.addColorStop(1, "rgba(" + rgb + ",0)");
                    glowContext.fillStyle = gradient;
                    glowContext.fillRect(0, 0, size, size);

                    let glint = document.createElement("canvas");
                    glint.width = glint.height = size;
                    let glintContext = glint.getContext("2d");
                    let across = glintContext.createLinearGradient(0, 0, size, 0);
                    across.addColorStop(0, "rgba(" + rgb + ",0)");
                    across.addColorStop(.5, "rgba(" + rgb + ",1)");
                    across.addColorStop(1, "rgba(" + rgb + ",0)");
                    glintContext.fillStyle = across;
                    glintContext.fillRect(0, size / 2 - 1, size, 2);
                    let down = glintContext.createLinearGradient(0, 0, 0, size);
                    down.addColorStop(0, "rgba(" + rgb + ",0)");
                    down.addColorStop(.5, "rgba(" + rgb + ",1)");
                    down.addColorStop(1, "rgba(" + rgb + ",0)");
                    glintContext.fillStyle = down;
                    glintContext.fillRect(size / 2 - 1, 0, 2, size);
                    return { glow: glow, glint: glint, peak: style.peak };
                });
            });
            return sprites;
        }

        function createBackgroundSpeck() {
            let heading = Math.random() * Math.PI * 2;
            let pace = 1.5 + Math.random() * 2.5;
            return {
                x: Math.random() * backgroundWidth,
                y: Math.random() * backgroundHeight,
                core: 1.5 + Math.random() * 2.5,
                style: Math.floor(Math.random() * speckStyles.light.length),
                phase: Math.random() * Math.PI * 2,
                breathe: .25 + Math.random() * .25,
                depth: .05 + Math.random() * .1,
                speedX: Math.cos(heading) * pace,
                speedY: Math.sin(heading) * pace,
                // About a third of them glint now and then, the first time after a few quiet seconds.
                glints: Math.random() < .35,
                glintAt: performance.now() + 4000 + Math.random() * 12000,
                glintStart: -1
            };
        }

        function createBackgroundParticle() {
            return {
                x: Math.random() * backgroundWidth,
                y: Math.random() * backgroundHeight,
                radius: 1.3 + Math.random() * .9,
                alpha: .45 + Math.random() * .3,
                colorSlot: Math.floor(Math.random() * dotColors.length),
                phase: Math.random() * Math.PI * 2,
                speedX: (Math.random() - .5) * 8,
                speedY: (Math.random() - .5) * 8
            };
        }

        function drawBackgroundSpecks(time) {
            if (!speckSprites) { speckSprites = buildSpeckSprites(); }
            // During a theme fade both themes' sprites are drawn, each at its share of the opacity.
            let weights = [["light", 1 - themeAmount], ["dark", themeAmount]];
            for (let i = 0; i < specks.length; i++) {
                let speck = specks[i];
                let breath = reducedMotion ? .85 : .72 + .28 * Math.sin(time * .001 * speck.breathe + speck.phase);
                let scale = reducedMotion ? 1 : 1 + .06 * Math.sin(time * .001 * speck.breathe * 1.3 + speck.phase);
                let y = reducedMotion ? speck.y : (((speck.y + scrollOffset * speck.depth) % backgroundHeight) + backgroundHeight) % backgroundHeight;
                // Specks fade out towards the top and bottom of the page, where they wrap around.
                let edge = Math.min(1, Math.min(y, backgroundHeight - y) / 80);
                let size = speck.core * 2 / speckCoreShare * scale;
                let glint = 0;
                if (speck.glintStart >= 0) {
                    let progress = (time - speck.glintStart) / 900;
                    if (progress >= 1) {
                        speck.glintStart = -1;
                        speck.glintAt = time + 9000 + Math.random() * 16000;
                    } else {
                        glint = Math.pow(Math.sin(Math.PI * progress), 2);
                    }
                }
                for (let w = 0; w < weights.length; w++) {
                    if (weights[w][1] <= .002) { continue; }
                    let sprite = speckSprites[weights[w][0]][speck.style];
                    // While a speck glints its glow dims a little, so the glint never makes it brighter than its normal peak.
                    backgroundContext.globalAlpha = sprite.peak * breath * edge * weights[w][1] * (1 - .5 * glint);
                    backgroundContext.drawImage(sprite.glow, speck.x - size / 2, y - size / 2, size, size);
                    if (glint > 0) {
                        backgroundContext.globalAlpha = sprite.peak * .5 * glint * edge * weights[w][1];
                        backgroundContext.drawImage(sprite.glint, speck.x - size * .45, y - size * .45, size * .9, size * .9);
                    }
                }
            }
            backgroundContext.globalAlpha = 1;
        }

        function drawBackgroundParticles(time) {
            backgroundContext.clearRect(0, 0, backgroundWidth, backgroundHeight);
            mixDotColors();
            drawBackgroundSpecks(time);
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
                backgroundContext.fillStyle = dotColors[particle.colorSlot];
                backgroundContext.beginPath();
                backgroundContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                backgroundContext.fill();
            });
            backgroundContext.globalAlpha = 1;
        }

        function resizeBackgroundCanvas() {
            let previousWidth = backgroundWidth;
            let previousHeight = backgroundHeight;
            backgroundWidth = document.documentElement.clientWidth;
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
            // Roughly 10 to 24 big specks, depending on how large the page is.
            let speckCount = Math.min(24, Math.max(10, Math.round(backgroundWidth * backgroundHeight / 150000)));
            while (specks.length < speckCount) {
                specks.push(createBackgroundSpeck());
            }
            specks.length = speckCount;
            if (previousWidth && previousHeight) {
                particles.concat(specks).forEach(function(particle) {
                    particle.x *= backgroundWidth / previousWidth;
                    particle.y *= backgroundHeight / previousHeight;
                });
            }
            drawBackgroundParticles(performance.now());
        }

        function animateBackground(time) {
            let elapsed = lastFrame ? Math.min((time - lastFrame) / 1000, .05) : 0;
            lastFrame = time;
            updateThemeFade(time);
            // A gentle push away from the pointer, strongest right next to it (in page coordinates).
            let pointerX = pointer.x;
            let pointerY = pointer.y + scrollOffset;
            let react = pointerReaction && pointer.active;
            function nudge(item, strength) {
                let dx = item.x - pointerX;
                let dy = item.y - pointerY;
                let distance = Math.hypot(dx, dy);
                if (distance > 0 && distance < 140) {
                    let push = Math.pow(1 - distance / 140, 2) * strength * elapsed;
                    item.x += dx / distance * push;
                    item.y += dy / distance * push;
                }
            }
            particles.forEach(function(particle) {
                particle.x += particle.speedX * elapsed;
                particle.y += particle.speedY * elapsed;
                if (react) { nudge(particle, 22); }
                if (particle.x < -2) { particle.x = backgroundWidth + 2; }
                if (particle.x > backgroundWidth + 2) { particle.x = -2; }
                if (particle.y < -2) { particle.y = backgroundHeight + 2; }
                if (particle.y > backgroundHeight + 2) { particle.y = -2; }
            });
            specks.forEach(function(speck) {
                speck.x += speck.speedX * elapsed;
                speck.y += speck.speedY * elapsed;
                if (react) { nudge(speck, 14); }
                if (speck.x < -40) { speck.x = backgroundWidth + 40; }
                if (speck.x > backgroundWidth + 40) { speck.x = -40; }
                if (speck.y < 0) { speck.y += backgroundHeight; }
                if (speck.y > backgroundHeight) { speck.y -= backgroundHeight; }
                if (speck.glints && speck.glintStart < 0 && time >= speck.glintAt) { speck.glintStart = time; }
            });
            drawBackgroundParticles(time);
            window.requestAnimationFrame(animateBackground);
        }

        // dark-mode.js announces the change and how long its color fade lasts. The dots and specks fade
        // over that same time inside the animation loop; with no animation (or no duration) it is instant.
        document.addEventListener("themechange", function(event) {
            let duration = event.detail && event.detail.duration ? event.detail.duration : 0;
            themeFade = {
                from: themeAmount,
                to: document.documentElement.dataset.theme === "dark" ? 1 : 0,
                start: performance.now(),
                duration: duration
            };
            if (reducedMotion || !duration) {
                updateThemeFade(performance.now());
                drawBackgroundParticles(performance.now());
            }
        });
        window.addEventListener("scroll", function() { scrollOffset = window.scrollY; }, { passive: true });
        if (pointerReaction) {
            window.addEventListener("pointermove", function(event) {
                if (event.pointerType !== "mouse") { return; }
                pointer.active = true;
                pointer.x = event.clientX;
                pointer.y = event.clientY;
            }, { passive: true });
            document.documentElement.addEventListener("pointerleave", function() { pointer.active = false; });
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

let projectGallery = document.querySelector("[data-project-gallery]");
if (projectGallery) {
    // The gallery data mirrors the projects that were previously listed below the carousel.
    let projectGalleryProjects = [
        {
            name: { en: "Spotify Global Top 50: The Holiday Takeover", es: "Spotify Global Top 50: la temporada festiva toma las listas" },
            description: {
                en: "I tracked the Spotify Global Top 50 for Dec 5 to 11, 2025. Holiday classics jumped into the top spots, with Mariah Carey and Wham! at #2 and #3, while Taylor Swift's \"The Fate of Ophelia\" held #1. This dashboard shows how the holiday wave shifts the charts each year.",
                es: "Di seguimiento a Spotify Global Top 50 del 5 al 11 de diciembre de 2025. Los cl\u00e1sicos festivos llegaron a los primeros puestos: Mariah Carey y Wham! ocuparon el segundo y tercer lugar, mientras que \u201cThe Fate of Ophelia\u201d de Taylor Swift se mantuvo en el primero. Este panel muestra c\u00f3mo la temporada festiva modifica las listas cada a\u00f1o."
            },
            tags: { en: ["Tableau"], es: ["Tableau"] },
            id: "Spotify",
            category: "tableau",
            date: { en: "December 2025", es: "diciembre de 2025" },
            link: { en: "tableau.html#Spotify", es: "tableau-es.html#Spotify" },
            action: {
                en: { label: "View the live dashboard", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/SpotifyCharts_17661169471010/SpotifyDashboard" },
                es: { label: "Ver el panel interactivo", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/SpotifyCharts_17661169471010/SpotifyDashboard" }
            },
            image: "images/dash-spotify.jpg"
        },
        {
            name: { en: "2024 Paris Olympic Medals", es: "Medallas de los Juegos Ol\u00edmpicos de Par\u00eds 2024" },
            description: {
                en: "I analyzed the Olympic medal counts across different countries and time periods. This dashboard highlights the performance of various nations in the Winter and Summer Olympics.",
                es: "Analic\u00e9 la cantidad de medallas ol\u00edmpicas de distintos pa\u00edses y periodos. Este panel destaca el desempe\u00f1o de varias naciones en los Juegos Ol\u00edmpicos de Invierno y de Verano."
            },
            tags: { en: ["Tableau"], es: ["Tableau"] },
            id: "Olympics",
            category: "tableau",
            date: { en: "August 2025", es: "agosto de 2025" },
            link: { en: "tableau.html#Olympics", es: "tableau-es.html#Olympics" },
            action: {
                en: { label: "View the live dashboard", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/OlympicMedalScores/TotalOlympicMedlasbyCountry-Map" },
                es: { label: "Ver el panel interactivo", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/OlympicMedalScores/TotalOlympicMedlasbyCountry-Map" }
            },
            image: "images/dash-olympic-medals.jpg"
        },
        {
            name: { en: "Monkeypox Outbreak", es: "Brote de viruela s\u00edmica" },
            description: {
                en: "I analyzed the Monkeypox outbreak data across different regions and time periods. This dashboard provides insights into the spread and impact of the outbreak.",
                es: "Analic\u00e9 los datos del brote de viruela s\u00edmica en distintas regiones y periodos. Este panel ofrece informaci\u00f3n sobre la propagaci\u00f3n y el impacto del brote."
            },
            tags: { en: ["Tableau"], es: ["Tableau"] },
            id: "Monkeypox",
            category: "tableau",
            date: { en: "October 2024", es: "octubre de 2024" },
            link: { en: "tableau.html#Monkeypox", es: "tableau-es.html#Monkeypox" },
            action: {
                en: { label: "View the live dashboard", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/ProfolioProject_1/Monkeypox" },
                es: { label: "Ver el panel interactivo", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/ProfolioProject_1/Monkeypox" }
            },
            image: "images/dash-mpox.jpg"
        },
        {
            name: { en: "Top 100 Independent Restaurants", es: "Los 100 mejores restaurantes independientes" },
            description: {
                en: "I analyzed the performance of various restaurants across different metrics and time periods. This dashboard provides insights into customer satisfaction, revenue trends, and operational efficiency.",
                es: "Analic\u00e9 el desempe\u00f1o de varios restaurantes seg\u00fan distintas m\u00e9tricas y periodos. Este panel ofrece informaci\u00f3n sobre la satisfacci\u00f3n del cliente, las tendencias de ingresos y la eficiencia operativa."
            },
            tags: { en: ["Tableau"], es: ["Tableau"] },
            id: "Restaurants",
            category: "tableau",
            date: { en: "April 2025", es: "abril de 2025" },
            link: { en: "tableau.html#Restaurants", es: "tableau-es.html#Restaurants" },
            action: {
                en: { label: "View the live dashboard", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/Top100IndependantRestaurants/Homepage" },
                es: { label: "Ver el panel interactivo", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/Top100IndependantRestaurants/Homepage" }
            },
            image: "images/dash-restaurants.jpg"
        },
        {
            name: { en: "The Open University Analysis", es: "An\u00e1lisis de The Open University" },
            description: {
                en: "I analyzed the performance of students at the Open University across different courses and time periods. This dashboard provides insights into enrollment trends, academic performance, and student engagement.",
                es: "Analic\u00e9 el desempe\u00f1o de los estudiantes de The Open University en distintos cursos y periodos. Este panel ofrece informaci\u00f3n sobre las tendencias de inscripci\u00f3n, el rendimiento acad\u00e9mico y la participaci\u00f3n estudiantil."
            },
            tags: { en: ["Tableau"], es: ["Tableau"] },
            id: "OpenUniversity",
            category: "tableau",
            date: { en: "August 2024", es: "agosto de 2024" },
            link: { en: "tableau.html#OpenUniversity", es: "tableau-es.html#OpenUniversity" },
            action: {
                en: { label: "View the live dashboard", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/OULAEC2_/OULADashboard-Students" },
                es: { label: "Ver el panel interactivo", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/OULAEC2_/OULADashboard-Students" }
            },
            image: "images/dash-open-university.jpg"
        },
        {
            name: {
                en: "2024 Paris Olympic Track & Field Predictions",
                es: "Predicciones de atletismo de los Juegos Ol\u00edmpicos de Par\u00eds 2024"
            },
            description: {
                en: "I analyzed the performance of athletes in the Olympics across different sports and time periods. This dashboard provides insights into medal predictions, athlete performance, and competition trends.",
                es: "Analic\u00e9 el desempe\u00f1o de atletas en distintas disciplinas y periodos de los Juegos Ol\u00edmpicos. Este panel ofrece informaci\u00f3n sobre las predicciones de medallas, el rendimiento de los atletas y las tendencias de la competencia."
            },
            tags: { en: ["Tableau"], es: ["Tableau"] },
            id: "OlympicField",
            category: "tableau",
            date: { en: "August 2024", es: "agosto de 2024" },
            link: { en: "tableau.html#OlympicField", es: "tableau-es.html#OlympicField" },
            action: {
                en: { label: "View the live dashboard", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/OlympicPredictions2024/Field" },
                es: { label: "Ver el panel interactivo", url: "https://public.tableau.com/app/profile/christian.ramirez.flores/viz/OlympicPredictions2024/Field" }
            },
            image: "images/dash-olympic-field.jpg"
        },
        {
            name: {
                en: "Dry Eye Disease Detection",
                es: "Detecci\u00f3n de la enfermedad del ojo seco"
            },
            description: {
                en: "I developed a Python program to analyze eye health data and detect signs of dry eye disease. The program uses machine learning algorithms to identify patterns and provide early warnings.",
                es: "Desarroll\u00e9 un programa en Python para analizar datos de salud ocular y detectar signos de enfermedad del ojo seco. El programa utiliza algoritmos de aprendizaje autom\u00e1tico para identificar patrones y generar alertas tempranas."
            },
            tags: { en: ["Python", "Machine Learning"], es: ["Python", "Aprendizaje autom\u00e1tico"] },
            id: "shpe-spring",
            category: "python",
            date: { en: "April 2026", es: "abril de 2026" },
            link: { en: "python.html#shpe-spring", es: "python-es.html#shpe-spring" },
            action: {
                en: { label: "View the code", url: "https://github.com/nramichr/Dry-Eye-Disease-DED-Study" },
                es: { label: "Ver el c\u00f3digo", url: "https://github.com/nramichr/Dry-Eye-Disease-DED-Study" }
            },
            image: "images/shpe-research-poster-thumb.jpg"
        },
        {
            name: { en: "DroneDogs", es: "DroneDogs" },
            description: {
                en: "This GUI was built as a restaurant POS system. The user is able to submit orders and see their total cost.",
                es: "Esta interfaz gr\u00e1fica se cre\u00f3 como sistema de punto de venta para un restaurante. El usuario puede enviar pedidos y consultar el costo total."
            },
            tags: { en: ["Python", "GUI"], es: ["Python", "GUI"] },
            id: "drone-dogs",
            category: "python",
            date: { en: "October 2026", es: "octubre de 2026" },
            link: { en: "python.html#drone-dogs", es: "python-es.html#drone-dogs" },
            action: {
                en: { label: "View the code", url: "https://github.com/nramichr/SDEV140_Q" },
                es: { label: "Ver el c\u00f3digo", url: "https://github.com/nramichr/SDEV140_Q" }
            },
            image: "images/python-drone-dogs-1.png"
        },
        {
            name: { en: "LinkedIn Industry Badge Chrome Extension", es: "Extensi\u00f3n de Chrome LinkedIn Industry Badge" },
            description: {
                en: "I built a Chrome extension through Prompt Engineering using IBM Bob that displays industry badges on LinkedIn profiles, helping users quickly identify professionals in their field.",
                es: "Cre\u00e9 una extensi\u00f3n de Chrome mediante ingenier\u00eda de prompts con IBM Bob. Muestra distintivos de sector en los perfiles de LinkedIn y ayuda a identificar r\u00e1pidamente a profesionales de cada campo."
            },
            tags: { en: ["JavaScript", "Chrome extension"], es: ["JavaScript", "Extensi\u00f3n de Chrome"] },
            id: "linkedin-badge",
            category: "javascript",
            date: { en: "November 2026", es: "noviembre de 2026" },
            link: { en: "javascript.html#linkedin-badge", es: "javascript-es.html#linkedin-badge" },
            action: {
                en: { label: "Download the extension", url: "https://github.com/nramichr/LinkedInIndustry" },
                es: { label: "Descargar la extensi\u00f3n", url: "https://github.com/nramichr/LinkedInIndustry" }
            },
            image: "images/linkedin-settings.png"
        },
        {
            name: { en: "This portfolio website!", es: "\u00a1Este sitio web de portafolio!" },
            description: {
                en: "This portfolio website is built with HTML, CSS, and JavaScript.",
                es: "Este sitio web de portafolio est\u00e1 creado con HTML, CSS y JavaScript."
            },
            tags: { en: ["HTML", "CSS", "JavaScript"], es: ["HTML", "CSS", "JavaScript"] },
            id: "portfolio-site",
            category: "site",
            date: { en: "November 2026", es: "noviembre de 2026" },
            link: { en: "https://github.com/nramichr/-flores", es: "https://github.com/nramichr/-flores" },
            action: {
                en: { label: "View the code", url: "https://github.com/nramichr/-flores" },
                es: { label: "Ver el c\u00f3digo", url: "https://github.com/nramichr/-flores" }
            },
            image: "images/portfolio-site.jpg"
        }
    ];
    let galleryLanguage = document.documentElement.lang === "es" ? "es" : "en";
    let projectCarousel = projectGallery.querySelector("[data-project-carousel]");
    let projectCarouselTrack = projectGallery.querySelector("[data-carousel-track]");
    let projectGalleryTitle = projectGallery.querySelector("[data-gallery-title]");
    let projectGalleryCount = projectGallery.querySelector("[data-gallery-count]");
    let projectGalleryTags = projectGallery.querySelector("[data-gallery-tags]");
    let projectGalleryTotal =projectGallery.querySelector("[data-gallery-total]");
    let galleryTickTrack = projectGallery.querySelector("[data-gallery-ticks]");
    let galleryTicks = [];
    let snapTimer = null;
    let detailDialog = document.querySelector("[data-project-dialog]");
    let detailCloseButton = detailDialog.querySelector("[data-detail-close]");
    let detailImage = detailDialog.querySelector("[data-detail-image]");
    let originalProjectCards = [];
    let currentCarouselIndex = -1;
    let currentOffset = 0;
    let targetOffset = 0;
    let cardStep = 0;
    let cycleWidth = 0;
    let carouselFrame = null;
    let previousFrameTime = null;
    let autoPaused = document.hidden;
    let detailIsOpen = false;
    let detailIsClosing = false;
    let detailCloseTimer = null;
    let returnFocusCard = null;
    let openedWithKeyboard = false;
    let fadingProjectCards = [];
    let projectCardFadeTimer = null;
    const projectCardFadeDuration = 30000;
    let previousBodyOverflow = "";
    let detailBackgroundInert = [];
    let detailAnimationClone = null;
    let detailAnimation = null;
    let activePointerId = null;
    let pointerStartX = 0;
    let targetAtPointerStart = 0;
    let pointerMoved = false;
    let suppressClickUntil = 0;
    let galleryReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dissolveStates = new WeakMap();
    let dissolveLayerCount = 18;

    // Draws the text onto a canvas using the element's own font, color, width and line height.
    function paintTextCanvas(element, text, rect) {
        let style = window.getComputedStyle(element);
        let ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        let canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.ceil(rect.width * ratio));
        canvas.height = Math.max(1, Math.ceil(rect.height * ratio));
        let context = canvas.getContext("2d", { willReadFrequently: true });
        context.scale(ratio, ratio);
        context.font = style.fontStyle + " " + style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
        if ("letterSpacing" in context) {
            context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
        }
        context.fillStyle = style.color;
        context.textBaseline = "middle";
        let lineHeight = parseFloat(style.lineHeight);
        if (!lineHeight) { lineHeight = parseFloat(style.fontSize) * 1.2; }
        let lines = [];
        let line = "";
        text.split(" ").forEach(function(word) {
            let attempt = line ? line + " " + word : word;
            if (line && context.measureText(attempt).width > rect.width) {
                lines.push(line);
                line = word;
            } else {
                line = attempt;
            }
        });
        lines.push(line);
        lines.forEach(function(lineText, lineIndex) {
            context.fillText(lineText, 0, (lineIndex + .5) * lineHeight);
        });
        return canvas;
    }

    // Deals the painted pixels out across many canvases, sweeping from left to right.
    function splitIntoLayers(canvas, rect) {
        let width = canvas.width;
        let height = canvas.height;
        let imageData = canvas.getContext("2d").getImageData(0, 0, width, height);
        let source = new Uint32Array(imageData.data.buffer);
        let buffers = [];
        for (let layer = 0; layer < dissolveLayerCount; layer++) {
            buffers.push(new Uint32Array(width * height));
        }
        for (let pixel = 0; pixel < source.length; pixel++) {
            if ((source[pixel] >>> 24) === 0) { continue; }
            let x = pixel % width;
            let layer = Math.floor(dissolveLayerCount * (Math.random() + (2 * x) / width) / 3);
            buffers[Math.min(layer, dissolveLayerCount - 1)][pixel] = source[pixel];
        }
        return buffers.map(function(buffer) {
            let layerCanvas = document.createElement("canvas");
            layerCanvas.width = width;
            layerCanvas.height = height;
            layerCanvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(buffer.buffer), width, height), 0, 0);
            Object.assign(layerCanvas.style, {
                position: "absolute",
                left: (rect.left + window.scrollX) + "px",
                top: (rect.top + window.scrollY) + "px",
                width: rect.width + "px",
                height: rect.height + "px",
                pointerEvents: "none",
                zIndex: "900"
            });
            layerCanvas.setAttribute("aria-hidden", "true");
            return layerCanvas;
        });
    }

    function scatterPose() {
        let angle = Math.random() * 2 * Math.PI;
        return "translate(" + (36 * Math.sin(angle)) + "px, " + (36 * Math.cos(angle)) + "px) rotate(" + (30 * (Math.random() - .5)) + "deg)";
    }

    // Swaps the text with a dissolve: the old pixels drift away while the new ones drift in.
    function dissolveText(element, text) {
        let activeState = dissolveStates.get(element);
        if (activeState) { activeState.cancel(); }
        let oldText = element.textContent;
        let oldRect = element.getBoundingClientRect();
        if (oldText === text) { return; }
        if (galleryReducedMotion || !oldText || !oldRect.width || !oldRect.height || typeof element.animate !== "function") {
            element.textContent = text;
            return;
        }
        let oldLayers = splitIntoLayers(paintTextCanvas(element, oldText, oldRect), oldRect);
        element.textContent = text;
        let newRect = element.getBoundingClientRect();
        let newLayers = splitIntoLayers(paintTextCanvas(element, text, newRect), newRect);
        let animations = [];
        let state = { cancel: function() {} };
        function cleanup() {
            animations.forEach(function(animation) { animation.cancel(); });
            oldLayers.concat(newLayers).forEach(function(layer) { layer.remove(); });
            element.style.opacity = "";
            if (dissolveStates.get(element) === state) { dissolveStates.delete(element); }
        }
        state.cancel = cleanup;
        dissolveStates.set(element, state);
        element.style.opacity = "0";
        document.body.append.apply(document.body, oldLayers.concat(newLayers));
        oldLayers.forEach(function(layer, index) {
            animations.push(layer.animate(
                [{ transform: "none", opacity: 1 }, { transform: scatterPose(), opacity: 0 }],
                { duration: 560, delay: (index / dissolveLayerCount) * 420, easing: "ease-out", fill: "both" }
            ));
        });
        newLayers.forEach(function(layer, index) {
            animations.push(layer.animate(
                [{ transform: scatterPose(), opacity: 0 }, { transform: "none", opacity: 1 }],
                { duration: 560, delay: 260 + (index / dissolveLayerCount) * 420, easing: "ease-out", fill: "both" }
            ));
        });
        Promise.all(animations.map(function(animation) { return animation.finished; })).then(cleanup, function() {});
    }

    function positiveModulo(value, divisor) {
        return ((value % divisor) + divisor) % divisor;
    }

    function showGalleryProject(index, scramble) {
        index = positiveModulo(index, projectGalleryProjects.length);
        let name = projectGalleryProjects[index].name[galleryLanguage];
        let cards = projectCarouselTrack.querySelectorAll('[data-project-index="' + index + '"]');
        cards.forEach(function(card) {
            card.querySelector(".project-card-title").textContent = name;
        });
        let tags = projectGalleryProjects[index].tags[galleryLanguage].join(" \u00b7 ");
        if (scramble) {
            dissolveText(projectGalleryTitle, name);
            dissolveText(projectGalleryTags, tags);
        } else {
            projectGalleryTitle.textContent = name;
            projectGalleryTags.textContent = tags;
        }
        projectGalleryCount.textContent = String(index + 1).padStart(2, "0");
        galleryTicks.forEach(function(tick, tickIndex) {
            tick.classList.toggle("is-active", tickIndex === index);
        });
    }

    function createProjectCard(project, index, visualCopy) {
        let card = document.createElement(visualCopy ? "div" : "button");
        card.className = "project-card";
        card.dataset.projectIndex = String(index);
        card.style.setProperty("--card-image", 'url("' + project.image + '")');
        if (visualCopy) {
            card.setAttribute("aria-hidden", "true");
            card.setAttribute("role", "presentation");
        } else {
            card.type = "button";
            card.setAttribute("aria-label", (galleryLanguage === "es" ? "Ver detalles de " : "View details for ") + project.name[galleryLanguage]);
        }
        let image = document.createElement("img");
        image.src = project.image;
        image.alt = "";
        image.loading = "lazy";
        image.draggable = false;
        let title = document.createElement("span");
        title.className = "project-card-title";
        title.setAttribute("aria-hidden", "true");
        title.textContent = project.name[galleryLanguage];
        card.append(image, title);
        return card;
    }

    projectGalleryProjects.forEach(function(project, index) {
        projectCarouselTrack.appendChild(createProjectCard(project, index, true));
    });
    projectGalleryProjects.forEach(function(project, index) {
        let card = createProjectCard(project, index, false);
        originalProjectCards.push(card);
        projectCarouselTrack.appendChild(card);
    });
    projectGalleryProjects.forEach(function(project, index) {
        projectCarouselTrack.appendChild(createProjectCard(project, index, true));
    });

    projectGalleryTotal.textContent = String(projectGalleryProjects.length).padStart(2, "0");
    for (let tickNumber = 0; tickNumber < projectGalleryProjects.length; tickNumber++) {
        let tick = document.createElement("span");
        tick.className = "project-gallery-tick";
        galleryTickTrack.appendChild(tick);
        galleryTicks.push(tick);
    }

    // After the wheel or a drag stops, ease the nearest card back to the center.
    function scheduleSnap() {
        window.clearTimeout(snapTimer);
        snapTimer = window.setTimeout(function() {
            if (activePointerId !== null || !cardStep) { return; }
            targetOffset = Math.round(targetOffset / cardStep) * cardStep;
            requestCarouselAnimation();
        }, 140);
    }

    function getCarouselIndex() {
        if (!cycleWidth || !cardStep) { return 0; }
        return positiveModulo(Math.round(positiveModulo(currentOffset, cycleWidth) / cardStep), projectGalleryProjects.length);
    }

    function renderCarousel() {
        let visualOffset = cycleWidth ? positiveModulo(currentOffset, cycleWidth) : 0;
        let trackOffset = cycleWidth + visualOffset;
        projectCarouselTrack.style.transform = "translate3d(" + (-trackOffset) + "px, 0, 0)";
        let centerX = projectCarousel.clientWidth / 2;
        projectCarouselTrack.querySelectorAll(".project-card").forEach(function(card) {
            let cardCenter = card.offsetLeft + card.offsetWidth / 2 - trackOffset;
            // distance runs from -1 (far right) to 1 (far left); the cards sit on the inside of a ring.
            let distance = Math.max(-1.15, Math.min(1.15, (centerX - cardCenter) / Math.max(centerX, 1)));
            let curve = Math.abs(distance);
            // Cards well outside the visible ring only need their pose set once.
            if (curve >= 1.15 && card.dataset.far === "true") { return; }
            card.dataset.far = curve >= 1.15 ? "true" : "false";
            card.style.setProperty("--track-tilt", (-distance * 52) + "deg");
            card.style.setProperty("--track-pull", (distance * curve * 70) + "px");
            card.style.setProperty("--track-depth", (-Math.pow(curve, 1.6) * 240) + "px");
            card.style.setProperty("--track-dim", String(1 - Math.min(curve, 1) * .55));
        });
        let nextIndex = getCarouselIndex();
        if (nextIndex !== currentCarouselIndex) {
            currentCarouselIndex = nextIndex;
            showGalleryProject(nextIndex, true);
        }
    }

    function measureCarousel() {
        let oldCycleWidth = cycleWidth;
        let progress = oldCycleWidth ? positiveModulo(currentOffset, oldCycleWidth) / oldCycleWidth : 0;
        let firstCard = originalProjectCards[0];
        let firstCopy = projectCarouselTrack.children[projectGalleryProjects.length * 2];
        let cardWidth = firstCard.offsetWidth;
        projectCarouselTrack.style.paddingLeft = Math.max(0, (projectCarousel.clientWidth - cardWidth) / 2) + "px";
        projectCarouselTrack.style.paddingRight = projectCarouselTrack.style.paddingLeft;
        cardStep = originalProjectCards[1].offsetLeft - firstCard.offsetLeft;
        cycleWidth = firstCopy.offsetLeft - firstCard.offsetLeft;
        currentOffset = targetOffset = progress * cycleWidth;
        renderCarousel();
    }

    function requestCarouselAnimation() {
        if (galleryReducedMotion) {
            currentOffset = targetOffset;
            renderCarousel();
            return;
        }
        if (carouselFrame !== null) { return; }
        previousFrameTime = null;
        carouselFrame = window.requestAnimationFrame(animateCarousel);
    }

    function animateCarousel(time) {
        carouselFrame = null;
        let difference = targetOffset - currentOffset;
        if (galleryReducedMotion) {
            currentOffset = targetOffset;
        } else {
            currentOffset += difference * .16;
        }
        renderCarousel();
        if (Math.abs(targetOffset - currentOffset) > .15) {
            carouselFrame = window.requestAnimationFrame(animateCarousel);
        } else if (currentOffset !== targetOffset) {
            // Land exactly on the target. A leftover fraction of a pixel leaves the centered card with a
            // tiny 3D tilt, and the browser's 3D hit-testing then misses part of it when clicked.
            currentOffset = targetOffset;
            renderCarousel();
        }
    }

    function moveOneProject(direction) {
        targetOffset += direction * cardStep;
        requestCarouselAnimation();
    }

    function moveToProject(index) {
        if (!cycleWidth || !cardStep) { return; }
        let desiredOffset = index * cardStep;
        let difference = desiredOffset - positiveModulo(targetOffset, cycleWidth);
        if (difference > cycleWidth / 2) { difference -= cycleWidth; }
        if (difference < -cycleWidth / 2) { difference += cycleWidth; }
        targetOffset += difference;
        requestCarouselAnimation();
    }

    function getCardFromTarget(target) {
        if (!(target instanceof Element)) { return null; }
        let card = target.closest(".project-card");
        return card && projectCarouselTrack.contains(card) ? card : null;
    }

    function clearDetailAnimation() {
        if (detailAnimation) {
            detailAnimation.cancel();
            detailAnimation = null;
        }
        if (detailAnimationClone) {
            detailAnimationClone.remove();
            detailAnimationClone = null;
        }
        detailImage.style.opacity = "";
    }

    function fillProjectDetail(index) {
        let project = projectGalleryProjects[index];
        let detailTitle = detailDialog.querySelector("[data-detail-title]");
        let description = detailDialog.querySelector("[data-detail-description]");
        let category = detailDialog.querySelector("[data-detail-category]");
        let tags = detailDialog.querySelector("[data-detail-tags]");
        let link = detailDialog.querySelector("[data-detail-link]");
        detailTitle.textContent = project.name[galleryLanguage];
        description.textContent = project.description[galleryLanguage];
        let categoryParts = project.tags[galleryLanguage].slice();
        if (project.date) { categoryParts.push(project.date[galleryLanguage]); }
        // Each part is kept on one line and the dot travels with the part after it, so a wrapped line never ends on a dot.
        category.replaceChildren();
        categoryParts.forEach(function(part, partIndex) {
            if (partIndex > 0) { category.appendChild(document.createTextNode(" ")); }
            let partSpan = document.createElement("span");
            partSpan.style.whiteSpace = "nowrap";
            partSpan.textContent = (partIndex > 0 ? "\u00b7 " : "") + part;
            category.appendChild(partSpan);
        });
        tags.replaceChildren();
        project.tags[galleryLanguage].forEach(function(tag) {
            let item = document.createElement("li");
            item.textContent = tag;
            tags.appendChild(item);
        });
        link.href = project.link[galleryLanguage];
        // Links that leave the site open in a new tab, like the external links on the project pages.
        if (/^https?:/.test(project.link[galleryLanguage])) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
        } else {
            link.removeAttribute("target");
            link.removeAttribute("rel");
        }
        link.textContent = project.link[galleryLanguage].indexOf("github.com") !== -1
            ? (galleryLanguage === "es" ? "Ver el c\u00f3digo en GitHub" : "View source on GitHub")
            : (galleryLanguage === "es" ? "Ver proyecto" : "View project");
        detailImage.src = project.image;
        detailImage.alt = project.name[galleryLanguage];
    }

    // Where the picture really sits in the popup: the image fills its padded frame with object-fit: contain,
    // so work out the contained box. The panel is still easing in (small offset and scale), so undo that too.
    function getDetailImageRect(sourceImage) {
        let frame = detailImage.getBoundingClientRect();
        let panel = detailDialog.querySelector(".project-detail-panel");
        let left = frame.left;
        let top = frame.top;
        let width = frame.width;
        let height = frame.height;
        if (panel) {
            let panelRect = panel.getBoundingClientRect();
            let transform = getComputedStyle(panel).transform;
            let matrix = transform && transform !== "none" ? new DOMMatrix(transform) : new DOMMatrix();
            let scaleX = matrix.a || 1;
            let scaleY = matrix.d || 1;
            let centerX = panelRect.left + panelRect.width / 2;
            let centerY = panelRect.top + panelRect.height / 2;
            left = centerX - matrix.e + (frame.left - centerX) / scaleX;
            top = centerY - matrix.f + (frame.top - centerY) / scaleY;
            width = frame.width / scaleX;
            height = frame.height / scaleY;
        }
        // The card image has the same file and is already loaded; the popup image may still show the previous one.
        let naturalWidth = sourceImage.naturalWidth || detailImage.naturalWidth;
        let naturalHeight = sourceImage.naturalHeight || detailImage.naturalHeight;
        if (!naturalWidth || !naturalHeight || !width || !height) {
            return { left: left, top: top, width: width, height: height };
        }
        let fit = Math.min(width / naturalWidth, height / naturalHeight);
        let fitWidth = naturalWidth * fit;
        let fitHeight = naturalHeight * fit;
        return {
            left: left + (width - fitWidth) / 2,
            top: top + (height - fitHeight) / 2,
            width: fitWidth,
            height: fitHeight
        };
    }

    // After a project is closed with a mouse or tap, its card glows and then fades back to normal over
    // 30 seconds instead of staying highlighted. The classes only set up the start and the slow transition.
    function clearProjectCardFade() {
        window.clearTimeout(projectCardFadeTimer);
        fadingProjectCards.forEach(function(card) {
            card.classList.remove("is-lit", "is-snap", "is-fading");
        });
        fadingProjectCards = [];
    }

    function fadeProjectCardHighlight(index) {
        clearProjectCardFade();
        if (galleryReducedMotion) { return; }
        fadingProjectCards = Array.from(projectCarouselTrack.querySelectorAll('.project-card[data-project-index="' + index + '"]'));
        // Show the lit look straight away, with no transition, so the slow fade starts from it.
        fadingProjectCards.forEach(function(card) { card.classList.add("is-lit", "is-snap"); });
        projectCarouselTrack.getBoundingClientRect();
        fadingProjectCards.forEach(function(card) {
            card.classList.remove("is-lit", "is-snap");
            card.classList.add("is-fading");
        });
        projectCardFadeTimer = window.setTimeout(clearProjectCardFade, projectCardFadeDuration + 300);
    }

    function openProjectDetail(index, sourceCard, viaKeyboard) {
        if (detailIsOpen || Date.now() < suppressClickUntil) { return; }
        detailIsOpen = true;
        detailIsClosing = false;
        openedWithKeyboard = Boolean(viaKeyboard);
        clearProjectCardFade();
        window.clearTimeout(detailCloseTimer);
        clearDetailAnimation();
        returnFocusCard = originalProjectCards[index];
        previousBodyOverflow = document.body.style.overflow;
        autoPaused = true;
        fillProjectDetail(index);
        let sourceImage = sourceCard.querySelector("img");
        let sourceRect = sourceImage.getBoundingClientRect();
        detailDialog.hidden = false;
        detailDialog.classList.remove("is-open");
        document.body.style.overflow = "hidden";
        detailBackgroundInert = Array.from(detailDialog.parentElement.children).filter(function(element) {
            return element !== detailDialog && !element.hasAttribute("inert");
        });
        detailBackgroundInert.forEach(function(element) {
            element.setAttribute("inert", "");
        });
        detailCloseButton.focus({ preventScroll: true });
        document.addEventListener("keydown", handleDetailKeydown);
        if (galleryReducedMotion) {
            detailDialog.classList.add("is-open");
        } else {
            requestAnimationFrame(function() {
                if (!detailIsOpen) { return; }
                detailDialog .classList.add("is-open");
                let targetRect = getDetailImageRect(sourceImage);
                if (!sourceRect.width || !sourceRect.height || !targetRect.width || !targetRect.height) { return; }
                detailImage.style.opacity = "0";
                let imageClone = sourceImage.cloneNode();
                imageClone.alt = "";
                imageClone.setAttribute("aria-hidden", "true");
                Object.assign(imageClone.style, {
                    position: "fixed",
                    zIndex: "10002",
                    left: sourceRect.left + "px",
                    top: sourceRect.top + "px",
                    width: sourceRect.width + "px",
                    height: sourceRect.height + "px",
                    margin: "0",
                    objectFit: "cover",
                    borderRadius: "18px",
                    pointerEvents: "none"
                });
                document.body.appendChild(imageClone);
                detailAnimationClone = imageClone;
                detailAnimation = imageClone.animate([
                    { left: sourceRect.left + "px", top: sourceRect.top + "px", width: sourceRect.width + "px", height: sourceRect.height + "px", borderRadius: "18px" },
                    { left: targetRect.left + "px", top: targetRect.top + "px", width: targetRect.width + "px", height: targetRect.height + "px", borderRadius: "0px" }
                ], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
                detailAnimation.addEventListener("finish", function() {
                    if (!detailIsOpen || detailAnimationClone !== imageClone) { return; }
                    // The clone now sits exactly on top of the contained image, so swap them without a fade.
                    detailImage.style.transition = "none";
                    clearDetailAnimation();
                    detailImage.getBoundingClientRect();
                    detailImage.style.transition = "";
                }, { once: true });
            });
        }
    }

    function closeProjectDetail() {
        if (!detailIsOpen || detailIsClosing) { return; }
        detailIsClosing = true;
        clearDetailAnimation();
        detailDialog.classList.remove("is-open");
        detailCloseTimer = window.setTimeout(function() {
            detailDialog.hidden = true;
            detailIsOpen = false;
            detailIsClosing = false;
            document.body.style.overflow = previousBodyOverflow;
            document.removeEventListener("keydown", handleDetailKeydown);
            detailBackgroundInert.forEach(function(element) {
                element.removeAttribute("inert");
            });
            detailBackgroundInert = [];
            if (returnFocusCard) {
                if (openedWithKeyboard) {
                    // Keyboard users keep a visible focus ring so they don't lose their place.
                    returnFocusCard.focus({ preventScroll: true });
                } else {
                    fadeProjectCardHighlight(Number(returnFocusCard.dataset.projectIndex));
                }
            }
            autoPaused = document.hidden || projectCarousel.matches(":hover") || projectCarousel.contains(document.activeElement);
            requestCarouselAnimation();
        }, galleryReducedMotion ? 0 : 280);
    }

    function handleDetailKeydown(event) {
        if (!detailIsOpen) { return; }
        if (event.key === "Escape") {
            event.preventDefault();
            closeProjectDetail();
            return;
        }
        if (event.key !== "Tab") { return; }
        let focusable = Array.from(detailDialog.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])"));
        let first = focusable[0];
        let last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    projectGallery.querySelectorAll("[data-carousel-step]").forEach(function(button) {
        button.addEventListener("click", function() {
            moveOneProject(Number(button.dataset.carouselStep));
        });
    });
    projectCarousel.addEventListener("wheel", function(event) {
        let distance = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (!distance) { return; }
        event.preventDefault();
        targetOffset += Math.max(-240, Math.min(240, distance * .65));
        requestCarouselAnimation();
        scheduleSnap();
    }, { passive: false });
    projectCarousel.addEventListener("keydown", function(event) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") { return; }
        event.preventDefault();
        let direction = event.key === "ArrowLeft" ? -1 : 1;
        let focusedCard = getCardFromTarget(event.target);
        if (focusedCard && focusedCard.tagName === "BUTTON") {
            let index = positiveModulo(Number(focusedCard.dataset.projectIndex) + direction, projectGalleryProjects.length);
            originalProjectCards[index].focus();
            return;
        }
        moveOneProject(direction);
    });
    projectCarousel.addEventListener("pointerenter", function() {
        autoPaused = true;
    });
    projectCarousel.addEventListener("pointerleave", function() {
        autoPaused = document.hidden || projectCarousel.contains(document.activeElement);
        requestCarouselAnimation();
    });
    projectCarouselTrack.addEventListener("pointerover", function(event) {
        let card = getCardFromTarget(event.target);
        if (card && !card.contains(event.relatedTarget)) {
            showGalleryProject(Number(card.dataset.projectIndex), true);
        }
    });
    projectCarouselTrack.addEventListener("pointerout", function(event) {
        let card = getCardFromTarget(event.target);
        if (card && !card.contains(event.relatedTarget) && !getCardFromTarget(event.relatedTarget)) {
            showGalleryProject(getCarouselIndex(), true);
        }
    });
    projectCarousel.addEventListener("focusin", function(event) {
        autoPaused = true;
        let card = getCardFromTarget(event.target);
        if (card && card.tagName === "BUTTON") {
            let index = Number(card.dataset.projectIndex);
            moveToProject(index);
            showGalleryProject(index, true);
        }
    });
    projectCarousel.addEventListener("focusout", function(event) {
        if (!projectCarousel.contains(event.relatedTarget)) {
            autoPaused = document.hidden || projectCarousel.matches(":hover");
            showGalleryProject(getCarouselIndex(), true);
            requestCarouselAnimation();
        }
    });
    projectCarouselTrack.addEventListener("click", function(event) {
        let card = getCardFromTarget(event.target);
        if (!card) { return; }
        if (Date.now() < suppressClickUntil) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        // A click with no pointer position (detail 0) comes from Enter or Space on the focused card.
        openProjectDetail(Number(card.dataset.projectIndex), card, event.detail === 0);
    });
    detailDialog.querySelectorAll("[data-detail-close], [data-detail-back]").forEach(function(button) {
        button.addEventListener("click", closeProjectDetail);
    });
    detailDialog.addEventListener("click", function(event) {
        if (event.target === detailDialog) { closeProjectDetail(); }
    });
    projectCarousel.addEventListener("pointerdown", function(event) {
        if (event.target.closest(".project-carousel-control") ||
            (event.pointerType === "mouse" && event.button !== 0)) {
            return;
        }
        activePointerId = event.pointerId;
        pointerStartX = event.clientX;
        targetAtPointerStart = targetOffset;
        pointerMoved = false;
    });
    projectCarousel.addEventListener("pointermove", function(event) {
        if (event.pointerId !== activePointerId) { return; }
        let dragDistance = event.clientX - pointerStartX;
        if (!pointerMoved && Math.abs(dragDistance) > 6) {
            pointerMoved = true;
            projectCarousel.setPointerCapture(event.pointerId);
        }
        if (pointerMoved) {
            event.preventDefault();
            targetOffset = targetAtPointerStart - dragDistance;
            requestCarouselAnimation();
        }
    });
    function finishCarouselPointer(event) {
        if (event.pointerId !== activePointerId) { return; }
        if (pointerMoved) {
            suppressClickUntil = Date.now() + 350;
        }
        activePointerId = null;
        pointerMoved = false;
        scheduleSnap();
    }
    projectCarousel.addEventListener("pointerup", finishCarouselPointer);
    projectCarousel.addEventListener("pointercancel", finishCarouselPointer);
    window.addEventListener("resize", measureCarousel);
    document.addEventListener("visibilitychange", function() {
        if (document.hidden) {
            autoPaused = true;
        } else {
            autoPaused = projectCarousel.matches(":hover") || projectCarousel.contains(document.activeElement);
            requestCarouselAnimation();
        }
    });
    detailImage.src = projectGalleryProjects[0].image;
    measureCarousel();
    requestCarouselAnimation();
}

let heatmap = document.getElementById("heatmap");
if (heatmap) {
    // Each color is a CSS variable with the light-theme color as its fallback, so dark-mode.css can
    // swap the whole scale and the cells recolor themselves when the theme changes.
    let colors = ["var(--heat-0, #F2F2F2)", "var(--heat-1, #C9EEF0)", "var(--heat-2, #8FDCE2)",
                  "var(--heat-3, #44C0C9)", "var(--heat-4, #00A6D6)", "var(--heat-5, #1F3F8F)"];
    let squares = [];
    for (let i = 0; i < 84; i++) {
        let sq = document.createElement("span");
        heatmap.appendChild(sq);
        squares.push(sq);
    }
    // A color for one square. A holiday theme can set window.heatmapBlankShare (0 to 1) so that share of the
    // squares stay blank, which keeps room between the colored ones. Without it every step is equally likely.
    function pickColor() {
        let blank = window.heatmapBlankShare || 0;
        if (blank > 0 && Math.random() < blank) {
            return colors[0];
        }
        return colors[Math.floor(Math.random() * colors.length)];
    }
    function paint() {
        squares.forEach(function(sq) {
            sq.style.backgroundColor = pickColor();
        });
    }
    paint();
    let calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) {
        setInterval(function() {
            // repaint a handful of squares at a time
            for (let i = 0; i < 10; i++) {
                let sq = squares[Math.floor(Math.random() * squares.length)];
                sq.style.backgroundColor = pickColor();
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

// Scroll reveal that works both ways. A section fades in when it enters the screen and resets
// once it has fully left, so the effect replays on every pass up or down, however the page was reached.
let fadeItems = document.querySelectorAll(".fade");
if ("IntersectionObserver" in window) {
    let revealWatcher = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.intersectionRatio >= 0.1) {
                entry.target.classList.remove("above");
                entry.target.classList.add("show");
            }
        });
    }, { threshold: 0.1 });

    // Resetting only after the section is completely out of view keeps anything on screen from popping out.
    let resetWatcher = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (!entry.isIntersecting) {
                // "above" makes a section that left through the top drop back in from above on the way up.
                entry.target.classList.toggle("above", entry.boundingClientRect.top < 0);
                entry.target.classList.remove("show");
            }
        });
    });

    fadeItems.forEach(function(item) {
        revealWatcher.observe(item);
        resetWatcher.observe(item);
    });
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

incomingLanguageScroll = readIncomingLanguageScroll();
if (incomingLanguageScroll) {
    applyIncomingLanguageScroll();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(applyIncomingLanguageScroll); }
    if (document.readyState === "complete") {
        applyIncomingLanguageScroll();
    } else {
        window.addEventListener("load", function() {
            applyIncomingLanguageScroll();
            window.requestAnimationFrame(applyIncomingLanguageScroll);
        });
    }
}
startIncomingLanguageTransition();


