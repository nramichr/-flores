/* Footer, brought to life.
   Adds the extra pieces to the footer (see footer-alive.css for the look): the glowing top edge, a small
   canvas of drifting dots, and icons on the links. The footer's own text and links are left exactly as they
   are in the HTML, so if this file fails the plain footer still works.
   Nothing here runs while the footer is off screen. */
(function() {
    const footer = document.querySelector("footer");
    if (!footer || footer.classList.contains("footer-alive")) { return; }

    const root = document.documentElement;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let isLive = false;
    let network = null;

    // The page grows a little when the footer is built. If the reader is already at the very bottom
    // (a reload, or the language switch), they are kept at the bottom.
    const wasAtBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= root.scrollHeight - 2;

    // ---------- Link icons: small outline icons, drawn in the link's own color ----------
    const svgStart = '<svg class="footer-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ' +
        'aria-hidden="true" focusable="false">';
    const icons = {
        linkedin: svgStart + '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>' +
            '<rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
        tableau: svgStart + '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>' +
            '<line x1="6" y1="20" x2="6" y2="14"/></svg>',
        github: svgStart + '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/>' +
            '<circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>',
        mail: svgStart + '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>' +
            '<polyline points="22,6 12,13 2,6"/></svg>'
    };

    function iconFor(link) {
        const href = (link.getAttribute("href") || "").toLowerCase();
        if (href.indexOf("linkedin.") !== -1) { return icons.linkedin; }
        if (href.indexOf("tableau.") !== -1) { return icons.tableau; }
        if (href.indexOf("github.") !== -1) { return icons.github; }
        if (href.indexOf("mailto:") === 0) { return icons.mail; }
        return "";
    }

    function decorateLinks() {
        footer.querySelectorAll("ul a").forEach(function(link) {
            link.classList.add("footer-link");
            const icon = iconFor(link);
            if (icon) { link.insertAdjacentHTML("afterbegin", icon); }
        });
    }

    // ---------- Drifting dots ----------
    // A small version of the page background: slow dots, faint lines between the close ones, a few big soft
    // specks, and the mouse acts as one more dot that the nearby ones lean towards.
    function createNetwork(host) {
        const canvas = document.createElement("canvas");
        canvas.className = "footer-net";
        const context = canvas.getContext("2d");
        if (!context) { return null; }
        host.appendChild(canvas);

        const dotColors = ["rgb(68,192,201)", "rgb(0,166,214)", "rgb(68,192,201)", "rgb(116,148,245)"];
        const linkDistance = 112;
        const pointerDistance = 150;
        const lineAlphas = [0.06, 0.12, 0.19, 0.27];
        const lineStyles = lineAlphas.map(function(alpha) { return "rgba(68,192,201," + alpha + ")"; });
        const segments = lineAlphas.map(function() { return []; });

        // The soft specks are drawn from small pre-made glow pictures, so a frame never builds a gradient.
        const speckRgb = ["68,192,201", "0,166,214", "116,148,245"];
        const speckSprites = speckRgb.map(function(rgb) {
            const sprite = document.createElement("canvas");
            sprite.width = sprite.height = 64;
            const spriteContext = sprite.getContext("2d");
            const gradient = spriteContext.createRadialGradient(32, 32, 0, 32, 32, 32);
            gradient.addColorStop(0, "rgba(" + rgb + ",1)");
            gradient.addColorStop(0.3, "rgba(" + rgb + ",.5)");
            gradient.addColorStop(0.65, "rgba(" + rgb + ",.14)");
            gradient.addColorStop(1, "rgba(" + rgb + ",0)");
            spriteContext.fillStyle = gradient;
            spriteContext.fillRect(0, 0, 64, 64);
            return sprite;
        });

        let width = 0;
        let height = 0;
        let pixelRatio = 1;
        let dots = [];
        let specks = [];
        let frameId = null;
        let lastFrame = 0;
        const pointer = { active: false, x: 0, y: 0 };

        function createDot() {
            const heading = Math.random() * Math.PI * 2;
            const pace = 2.5 + Math.random() * 5;
            const vx = Math.cos(heading) * pace;
            const vy = Math.sin(heading) * pace;
            return {
                x: Math.random() * width, y: Math.random() * height,
                baseX: vx, baseY: vy, vx: vx, vy: vy,
                radius: 1.1 + Math.random() * 0.9,
                alpha: 0.32 + Math.random() * 0.3,
                color: Math.floor(Math.random() * dotColors.length),
                phase: Math.random() * Math.PI * 2,
                twinkle: 0.5 + Math.random() * 0.9
            };
        }

        function createSpeck() {
            const heading = Math.random() * Math.PI * 2;
            const pace = 1.5 + Math.random() * 2.5;
            return {
                x: Math.random() * width, y: Math.random() * height,
                vx: Math.cos(heading) * pace, vy: Math.sin(heading) * pace,
                size: 46 + Math.random() * 44,
                sprite: Math.floor(Math.random() * speckSprites.length),
                peak: 0.12 + Math.random() * 0.09,
                phase: Math.random() * Math.PI * 2,
                breathe: 0.35 + Math.random() * 0.3
            };
        }

        function resize() {
            const newWidth = footer.offsetWidth;
            const newHeight = footer.offsetHeight;
            if (!newWidth || !newHeight) { return; }
            if (width && height) {
                // Keep the dots where they were, relative to the footer.
                dots.concat(specks).forEach(function(item) {
                    item.x *= newWidth / width;
                    item.y *= newHeight / height;
                });
            }
            width = newWidth;
            height = newHeight;
            pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

            const wantedDots = Math.min(34, Math.max(12, Math.round(width * height / 11000)));
            const wantedSpecks = Math.min(5, Math.max(2, Math.round(width / 380)));
            while (dots.length < wantedDots) { dots.push(createDot()); }
            dots.length = wantedDots;
            while (specks.length < wantedSpecks) { specks.push(createSpeck()); }
            specks.length = wantedSpecks;
            if (!frameId) { draw(performance.now()); }
        }

        function step(seconds) {
            const relax = Math.min(1, seconds * 1.6);
            for (let i = 0; i < dots.length; i++) {
                const dot = dots[i];
                dot.vx += (dot.baseX - dot.vx) * relax;
                dot.vy += (dot.baseY - dot.vy) * relax;
                if (pointer.active) {
                    const dx = pointer.x - dot.x;
                    const dy = pointer.y - dot.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < pointerDistance && distance > 1) {
                        const pull = (1 - distance / pointerDistance) * 70 * seconds;
                        dot.vx += dx / distance * pull;
                        dot.vy += dy / distance * pull;
                    }
                }
                dot.x += dot.vx * seconds;
                dot.y += dot.vy * seconds;
                if (dot.x < -8) { dot.x = width + 8; } else if (dot.x > width + 8) { dot.x = -8; }
                if (dot.y < -8) { dot.y = height + 8; } else if (dot.y > height + 8) { dot.y = -8; }
            }
            for (let i = 0; i < specks.length; i++) {
                const speck = specks[i];
                speck.x += speck.vx * seconds;
                speck.y += speck.vy * seconds;
                const margin = speck.size / 2;
                if (speck.x < -margin) { speck.x = width + margin; } else if (speck.x > width + margin) { speck.x = -margin; }
                if (speck.y < -margin) { speck.y = height + margin; } else if (speck.y > height + margin) { speck.y = -margin; }
            }
        }

        function draw(time) {
            context.clearRect(0, 0, width, height);
            const seconds = time * 0.001;

            for (let i = 0; i < specks.length; i++) {
                const speck = specks[i];
                const breath = reducedMotion ? 0.85 : 0.7 + 0.3 * Math.sin(seconds * speck.breathe + speck.phase);
                context.globalAlpha = speck.peak * breath;
                context.drawImage(speckSprites[speck.sprite], speck.x - speck.size / 2, speck.y - speck.size / 2, speck.size, speck.size);
            }

            // Faint lines between dots that are close, grouped by strength so each group is one stroke.
            for (let b = 0; b < segments.length; b++) { segments[b].length = 0; }
            const reach = linkDistance * linkDistance;
            for (let i = 0; i < dots.length; i++) {
                for (let j = i + 1; j < dots.length; j++) {
                    const dx = dots[i].x - dots[j].x;
                    const dy = dots[i].y - dots[j].y;
                    const squared = dx * dx + dy * dy;
                    if (squared < reach) {
                        const closeness = 1 - Math.sqrt(squared) / linkDistance;
                        segments[Math.min(segments.length - 1, Math.floor(closeness * segments.length))]
                            .push(dots[i].x, dots[i].y, dots[j].x, dots[j].y);
                    }
                }
            }
            context.globalAlpha = 1;
            context.lineWidth = 1;
            for (let b = 0; b < segments.length; b++) {
                const group = segments[b];
                if (!group.length) { continue; }
                context.strokeStyle = lineStyles[b];
                context.beginPath();
                for (let k = 0; k < group.length; k += 4) {
                    context.moveTo(group[k], group[k + 1]);
                    context.lineTo(group[k + 2], group[k + 3]);
                }
                context.stroke();
            }

            // Lines from the mouse to the dots near it.
            if (pointer.active) {
                for (let i = 0; i < dots.length; i++) {
                    const dx = dots[i].x - pointer.x;
                    const dy = dots[i].y - pointer.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < pointerDistance) {
                        context.strokeStyle = "rgba(120,225,232," + ((1 - distance / pointerDistance) * 0.5).toFixed(3) + ")";
                        context.beginPath();
                        context.moveTo(pointer.x, pointer.y);
                        context.lineTo(dots[i].x, dots[i].y);
                        context.stroke();
                    }
                }
            }

            for (let i = 0; i < dots.length; i++) {
                const dot = dots[i];
                const twinkle = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(seconds * dot.twinkle + dot.phase);
                context.globalAlpha = dot.alpha * twinkle;
                context.fillStyle = dotColors[dot.color];
                context.beginPath();
                context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
                context.fill();
            }
            context.globalAlpha = 1;
        }

        // About 30 frames a second is plenty for something this slow.
        function frame(time) {
            frameId = window.requestAnimationFrame(frame);
            if (time - lastFrame < 30) { return; }
            const seconds = Math.min((time - lastFrame) / 1000, 0.1);
            lastFrame = time;
            step(seconds);
            draw(time);
        }

        function start() {
            if (frameId || reducedMotion || document.hidden) { return; }
            lastFrame = performance.now();
            frameId = window.requestAnimationFrame(frame);
        }

        function stop() {
            if (frameId) {
                window.cancelAnimationFrame(frameId);
                frameId = null;
            }
        }

        // With reduced motion the dots are drawn once and stay still.
        function refresh() {
            stop();
            if (reducedMotion) { pointer.active = false; draw(0); } else if (isLive) { start(); }
        }

        return { resize: resize, start: start, stop: stop, refresh: refresh, pointer: pointer };
    }

    // ---------- Build ----------
    function build() {
        footer.classList.add("footer-alive");

        const edge = document.createElement("div");
        edge.className = "footer-edge";
        edge.setAttribute("aria-hidden", "true");
        edge.innerHTML = '<span class="footer-edge-glow"></span><span class="footer-edge-line"></span>';

        const effects = document.createElement("div");
        effects.className = "footer-fx";
        effects.setAttribute("aria-hidden", "true");
        const spot = document.createElement("span");
        spot.className = "footer-spot";
        effects.appendChild(spot);

        footer.insertBefore(effects, footer.firstChild);
        footer.insertBefore(edge, footer.firstChild);

        decorateLinks();
        network = createNetwork(effects);

        if (wasAtBottom) {
            window.scrollTo({ top: root.scrollHeight, left: 0, behavior: "instant" });
        }

        // The mouse: a soft spotlight follows it, and the dots lean towards it.
        let pending = false;
        let lastX = 0;
        let lastY = 0;
        function placePointer() {
            pending = false;
            const box = footer.getBoundingClientRect();
            const x = lastX - box.left;
            const y = lastY - box.top;
            spot.style.transform = "translate3d(" + Math.round(x - 170) + "px," + Math.round(y - 170) + "px,0)";
            if (network) { network.pointer.x = x; network.pointer.y = y; }
        }
        footer.addEventListener("pointermove", function(event) {
            if (reducedMotion || event.pointerType === "touch" || !isLive) { return; }
            lastX = event.clientX;
            lastY = event.clientY;
            effects.classList.add("is-hover");
            if (network) { network.pointer.active = true; }
            if (!pending) {
                pending = true;
                window.requestAnimationFrame(placePointer);
            }
        }, { passive: true });
        footer.addEventListener("pointerleave", function() {
            effects.classList.remove("is-hover");
            if (network) { network.pointer.active = false; }
        });

        // Everything that moves runs only while the footer is on screen.
        function setLive(live) {
            if (live === isLive) { return; }
            isLive = live;
            footer.classList.toggle("is-live", live);
            if (live) {
                footer.classList.add("is-revealed");
                if (network) { network.refresh(); }
            } else {
                effects.classList.remove("is-hover");
                if (network) { network.pointer.active = false; network.stop(); }
            }
        }
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function(entries) {
                setLive(entries[entries.length - 1].isIntersecting);
            }, { rootMargin: "60px 0px 60px 0px" }).observe(footer);
        } else {
            setLive(true);
        }

        if ("ResizeObserver" in window && network) {
            new ResizeObserver(function() { network.resize(); }).observe(footer);
        } else if (network) {
            network.resize();
            window.addEventListener("resize", network.resize);
        }
        document.addEventListener("visibilitychange", function() {
            if (!network) { return; }
            if (document.hidden) { network.stop(); } else if (isLive) { network.refresh(); }
        });
        const onMotionChange = function(event) {
            reducedMotion = event.matches;
            if (network) { network.refresh(); }
        };
        if (motionQuery.addEventListener) { motionQuery.addEventListener("change", onMotionChange); }
        else if (motionQuery.addListener) { motionQuery.addListener(onMotionChange); }
    }

    try {
        build();
    } catch (error) {
        console.error("Could not set up the footer effects.", error);
    }
})();
