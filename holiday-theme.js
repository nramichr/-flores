/*
  holiday-theme.js: seasonal decorations for the site.

  The idea
  - The heatmap on the home page is the main event. Every holiday gets a small scene that stands
    on top of it, and some of the heatmap squares themselves light up in the holiday's colors.
  - Holidays where it fits also get a quiet effect in the background (snow, for Christmas).
    Solemn days would only get the heatmap scene, and no background effect.
  - The date comes from the visitor's own clock. Nothing is sent anywhere and no location is used.
  - Outside every holiday the page is left exactly as it was.

  Right now only Christmas (December 1 to 25) is built. To add a holiday, add an entry to the
  "holidays" table: an isActive(date) rule and a start() function that calls the helpers below
  (mountHeroScene for the heatmap, then whatever background effect suits it).

  Trying a holiday out of season
    index.html?holiday=christmas   shows it (and keeps showing it on every page until the tab closes)
    index.html?holiday=off         hides all decorations for the tab
    index.html?holiday=auto        goes back to following the real date

  Everything ignores the mouse (pointer-events: none), pauses when the tab is hidden, and stays
  still for visitors who asked their device for reduced motion.
*/
(function () {
    "use strict";

    var root = document.documentElement;
    var previewKey = "portfolio-holiday-preview";

    var holidays = {
        christmas: {
            // December 1 through December 25, by the visitor's own calendar.
            isActive: function (now) { return now.getMonth() === 11 && now.getDate() <= 25; },
            start: startChristmas
        }
    };

    // ---- Which holiday should be showing? ----
    function previewChoice() {
        var choice = null;
        try {
            var asked = new URLSearchParams(window.location.search).get("holiday");
            if (asked !== null) {
                asked = asked.toLowerCase();
                if (asked === "auto" || asked === "date") {
                    window.sessionStorage.removeItem(previewKey);
                    return null;
                }
                choice = holidays[asked] ? asked : "off";
                window.sessionStorage.setItem(previewKey, choice);
            } else {
                choice = window.sessionStorage.getItem(previewKey);
            }
        } catch (error) {
            // Storage can be blocked: then a preview simply lasts for this one page.
        }
        return choice;
    }

    function init() {
        var choice = previewChoice();
        if (choice === "off") { return; }
        var name = holidays[choice] ? choice : null;
        if (!name) {
            var now = new Date();
            Object.keys(holidays).some(function (key) {
                if (holidays[key].isActive(now)) { name = key; return true; }
                return false;
            });
        }
        if (!name) { return; }
        try {
            holidays[name].start();
            root.setAttribute("data-holiday", name);
        } catch (error) {
            console.error("Could not draw the " + name + " decorations.", error);
        }
    }

    // ======================================================================================
    //  SHARED HELPERS
    // ======================================================================================
    function makeSprite(size, paint) {
        var sprite = document.createElement("canvas");
        sprite.width = sprite.height = size;
        paint(sprite.getContext("2d"), size);
        return sprite;
    }

    function addStyles(css) {
        var style = document.createElement("style");
        style.textContent = css;
        document.head.appendChild(style);
        return style;
    }

    // The hero scene: stands on top of the heatmap. Pages without a heatmap simply skip this.
    //   markup:  the scene as an SVG string
    //   colors:  CSS colors that some heatmap squares light up in, one after another
    function mountHeroScene(markup, colors) {
        var heatmap = document.getElementById("heatmap");
        if (!heatmap || !heatmap.parentNode || heatmap.parentNode.classList.contains("holiday-stage")) { return; }

        // The heatmap and the scene share one box, so the hero's layout treats them as a single column.
        var stage = document.createElement("div");
        stage.className = "holiday-stage";
        heatmap.parentNode.insertBefore(stage, heatmap);
        var scene = document.createElement("div");
        scene.className = "holiday-scene";
        scene.setAttribute("aria-hidden", "true");
        scene.innerHTML = markup;
        stage.appendChild(scene);
        stage.appendChild(heatmap);

        // Some heatmap squares glow in the holiday colors, each on its own beat.
        var squares = heatmap.children;
        var chosen = {};
        var wanted = Math.min(18, squares.length);
        while (Object.keys(chosen).length < wanted) { chosen[Math.floor(Math.random() * squares.length)] = true; }
        Object.keys(chosen).forEach(function (index, order) {
            var square = squares[index];
            square.classList.add("hs-cell");
            square.style.setProperty("--c", colors[order % colors.length]);
            square.style.setProperty("--d", (Math.random() * 3.6).toFixed(2) + "s");
        });

        // The scene rises into place instead of making the page jump.
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () { scene.classList.add("is-open"); });
        });
    }

    // A very soft wash of color in the corners of the screen, behind the text.
    function startCornerGlow(light, dark) {
        function wash(colors) {
            return "radial-gradient(60vmax 46vmax at 0% 0%, " + colors[0] + ", transparent 70%)," +
                "radial-gradient(56vmax 44vmax at 100% 0%, " + colors[1] + ", transparent 70%)," +
                "radial-gradient(60vmax 46vmax at 100% 100%, " + colors[2] + ", transparent 70%)," +
                "radial-gradient(52vmax 42vmax at 0% 100%, " + colors[3] + ", transparent 70%)";
        }
        addStyles(
            ".holiday-glow { position: fixed; inset: 0; z-index: -1; pointer-events: none; background: " + wash(light) + ";" +
            "  animation: holiday-glow-breathe 7s ease-in-out infinite alternate; }" +
            ":root[data-theme=\"dark\"] .holiday-glow { background: " + wash(dark) + "; }" +
            "@keyframes holiday-glow-breathe { from { opacity: .55; } to { opacity: 1; } }" +
            "@media (prefers-reduced-motion: reduce) { .holiday-glow { animation: none; } }"
        );
        var glow = document.createElement("div");
        glow.className = "holiday-glow";
        glow.setAttribute("aria-hidden", "true");
        document.body.appendChild(glow);
    }

    // ======================================================================================
    //  CHRISTMAS
    // ======================================================================================

    // ---------------- The scene: a small row of Christmas characters standing on the heatmap ----------------
    // Drawn like an assembly-manual / comic-strip doodle: flat fills, one steady ink outline, no gradients.
    // About the height of the menu bar: a snowman, a tree with presents, a pup and a candy cane.
    // Everything sits on a 480 x 54 canvas where y = 50 is the ground.
    function miniGift(x, y, w, h, body, extra) {
        var middle = x + w / 2;
        return '<g class="hs-gift ' + (extra || "") + '">' +
            '<rect class="ln" style="fill:' + body + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1"/>' +
            '<path class="ln-thin" d="M' + middle + ' ' + y + ' L' + middle + ' ' + (y + h) + ' M' + x + ' ' + (y + 3.4) + ' L' + (x + w) + ' ' + (y + 3.4) + '"/>' +
            '<g transform="translate(' + middle + ' ' + y + ')">' +
            '<ellipse class="ln-thin ln-paper" cx="-2.6" cy="-1.3" rx="2.7" ry="1.4" transform="rotate(-28 -2.6 -1.3)"/>' +
            '<ellipse class="ln-thin ln-paper" cx="2.6" cy="-1.3" rx="2.7" ry="1.4" transform="rotate(28 2.6 -1.3)"/></g></g>';
    }

    function miniBulb(x, y, color, delay) {
        return '<circle class="hs-bulb-core c-' + color + '" style="--d:' + delay + 's" cx="' + x + '" cy="' + y + '" r="1.7"/>';
    }

    function sparkle(x, y, size, delay) {
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + size + ')">' +
            '<path class="hs-spark" style="--d:' + delay + 's" d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z"/></g>';
    }

    function christmasScene() {
        return '<svg class="holiday-art" viewBox="0 -5 480 59" preserveAspectRatio="xMidYMax meet" focusable="false">' +
            // one wobbly line of snow to stand on
            '<path class="ln-ground" d="M2 50.6 Q60 48.4 140 50 T300 49.6 T478 49.4"/>' +
            sparkle(70, 22, .75, 0) + sparkle(160, 9, .6, 1.2) + sparkle(268, 12, .8, .6) + sparkle(345, 20, .6, 1.9) + sparkle(404, 14, .7, 2.4) +

            // ---- snowman ----
            '<g transform="translate(115 0)">' +
            '<g class="ln-arm"><path d="M-7.5 25 L-17 19 M-17 19 L-19.5 14.5 M-17 19 L-20 21.5"/></g>' +
            '<g class="ln-arm hs-arm"><path d="M7.5 25 L17 18.5 M17 18.5 L19.5 14 M17 18.5 L20.5 20.8"/></g>' +
            '<circle class="ln" cx="0" cy="40" r="10"/><circle class="ln" cx="0" cy="26" r="7.6"/><circle class="ln" cx="0" cy="14" r="6"/>' +
            '<circle class="ln-dot" cx="-2.2" cy="13" r=".95"/><circle class="ln-dot" cx="2.2" cy="13" r=".95"/>' +
            '<path class="ln-thin" style="fill:#f28c28" d="M0 14.2 L8.4 15.6 L0 16.7 Z"/>' +
            '<circle class="ln-dot" cx="0" cy="28.2" r="1"/><circle class="ln-dot" cx="0" cy="33" r="1"/><circle class="ln-dot" cx="0" cy="40" r="1"/>' +
            '<path class="ln-thin" style="fill:#e23246" d="M-6.4 19.4 Q0 24 6.4 19.4 L6 22.6 Q0 27 -6 22.6 Z"/>' +
            '<path class="ln-thin hs-tail" style="fill:#e23246" d="M2.4 23.4 L5.6 22.8 L7.2 31 L4 31.6 Z"/>' +
            '<g class="hs-hat"><rect class="ln-hat" x="-4.8" y=".6" width="9.6" height="8" rx="1"/><rect x="-4.2" y="5" width="8.4" height="2.2" fill="#e23246"/>' +
            '<ellipse class="ln-hat" cx="0" cy="8.8" rx="8.2" ry="1.8"/></g>' +
            '</g>' +

            // ---- tree ----
            '<g transform="translate(195 0)">' +
            '<rect class="ln ln-trunk" x="-2.6" y="44" width="5.2" height="6.4" rx=".6"/>' +
            '<path class="ln ln-tree" d="M0 24 L15 46 Q0 49 -15 46 Z"/>' +
            '<path class="ln ln-tree" d="M0 14 L11.5 35 Q0 38 -11.5 35 Z"/>' +
            '<path class="ln ln-tree" d="M0 6.5 L8 24 Q0 27 -8 24 Z"/>' +
            miniBulb(-5.5, 41, "red", 0) + miniBulb(5.5, 42, "gold", .8) + miniBulb(0, 34, "blue", .4) +
            miniBulb(-4.5, 29, "gold", 1.3) + miniBulb(4.2, 27.5, "red", 1.7) + miniBulb(-1, 20, "red", 1) + miniBulb(2.4, 16.5, "gold", .2) +
            '<g transform="translate(0 4.5) scale(.25)"><path class="hs-star" d="M0 -12.5 L3.06 -4.21 L11.89 -3.86 L4.95 1.61 L7.35 10.11 L0 5.2 L-7.35 10.11 L-4.95 1.61 L-11.89 -3.86 L-3.06 -4.21 Z"/></g>' +
            '</g>' +

            // ---- presents ----
            miniGift(209, 38, 14, 12, "#e23246", "hs-hop-a") +
            miniGift(225, 42, 11, 8, "#f5b930") +
            miniGift(238, 35, 9.5, 15, "#44c0c9", "hs-hop-b") +

            // ---- pup: an original tan puppy in a Santa hat ----
            '<g transform="translate(305 0)">' +
            '<ellipse class="ln ln-pup hs-pup-tail" cx="-11.5" cy="44" rx="4.2" ry="2"/>' +
            '<ellipse class="ln ln-pup" cx="0" cy="42" rx="10" ry="8.5"/>' +
            '<ellipse class="ln-thin ln-paper" cx="5.2" cy="44.6" rx="4.8" ry="5.2"/>' +
            '<ellipse class="ln-thin ln-paper" cx="4.4" cy="49.3" rx="3.4" ry="1.5"/><ellipse class="ln-thin ln-pup" cx="-4.5" cy="49.3" rx="3" ry="1.4"/>' +
            '<path class="ln ln-pup" d="M-4 22 L-6.5 9 L3 17 Z"/><path class="ln ln-pup" d="M8 17 L14 8 L15.5 22 Z"/>' +
            '<circle class="ln ln-pup" cx="4.5" cy="27" r="9.5"/>' +
            '<ellipse class="ln-thin ln-paper" cx="10.5" cy="30.2" rx="5.6" ry="4"/>' +
            '<circle class="ln-dot" cx="15" cy="28.7" r="1.7"/><circle class="ln-dot" cx="7.2" cy="25" r="1.3"/>' +
            '<path class="ln-thin" d="M11 32.3 Q13 33.6 15 32.2"/>' +
            '<ellipse class="ln-thin" style="fill:#ff8fa3" cx="12.6" cy="34.2" rx="1.3" ry="1.5"/>' +
            '<path class="ln-thin" style="stroke:#e23246;stroke-width:2" d="M-3.5 34.8 Q4 38.8 11 35.2"/>' +
            '<g class="hs-pup-hat"><path class="ln-thin" style="fill:#e23246" d="M0 19.2 Q1.5 8.5 11 9 L11 19.5 Z"/>' +
            '<ellipse class="ln-thin ln-paper" cx="5.5" cy="19.4" rx="7" ry="2"/><circle class="ln-thin ln-paper" cx="11.2" cy="9.2" r="2"/></g>' +
            '</g>' +

            // ---- candy cane (an ink outline, then white, then red stripes) ----
            '<g transform="translate(368 0)" fill="none" stroke-linecap="round">' +
            '<path class="ln-cane" d="M0 49.6 L0 37 Q0 30.8 5.4 30.8 Q10.8 30.8 10.8 36.4"/>' +
            '<path d="M0 49.6 L0 37 Q0 30.8 5.4 30.8 Q10.8 30.8 10.8 36.4" stroke="#fff" stroke-width="2.8"/>' +
            '<path d="M0 49.6 L0 37 Q0 30.8 5.4 30.8 Q10.8 30.8 10.8 36.4" stroke="#e23246" stroke-width="2.8" stroke-linecap="butt" stroke-dasharray="2 3.4" stroke-dashoffset="1.2"/>' +
            '</g>' +
            '</svg>';
    }

    function christmasStyles() {
        return [
            // The box that holds the scene and the heatmap.
            ".holiday-stage { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 420px; align-self: center; min-width: 0; }",
            "@media (min-width: 1024px) { .holiday-stage { max-width: none; } }",
            ".holiday-stage #heatmap { max-width: none; }",
            ".holiday-scene { max-height: 0; opacity: 0; overflow: hidden; transition: max-height 1s ease, opacity 1s ease .15s; }",
            ".holiday-scene.is-open { max-height: 90px; opacity: 1; }",
            ".holiday-art { display: block; width: 100%; height: auto; }",

            // Colors of the scene: the ink outline changes with the theme, the fills stay bright.
            ".holiday-scene { --hs-ink: #1f2933; --hs-dot: #1f2933; --hs-paper: #fff; --hs-hat: #232b36; --hs-tree: #4cb877; --hs-trunk: #b9814f;" +
            " --hs-pup: #f0b878; --hs-spark: #e8a317; }",
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-ink: #9fb4cc; --hs-paper: #fff; --hs-tree: #3fbf7a; --hs-trunk: #c28a56;" +
            " --hs-pup: #f2bd82; --hs-spark: #ffe08a; }",
            // While the theme fades (dark-mode.js adds this class) the outline color fades with it.
            "html.theme-transition .holiday-scene * { transition: fill var(--theme-fade, 1s) ease-in-out, stroke var(--theme-fade, 1s) ease-in-out; }",

            ".ln { fill: var(--hs-paper); stroke: var(--hs-ink); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }",
            ".ln-thin { fill: none; stroke: var(--hs-ink); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; }",
            ".ln-paper { fill: var(--hs-paper); }",
            ".ln-dot { fill: var(--hs-dot); }",
            ".ln-hat { fill: var(--hs-hat); stroke: var(--hs-ink); stroke-width: 1.2; stroke-linejoin: round; }",
            ".ln-arm path { fill: none; stroke: var(--hs-ink); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }",
            ".ln-ground { fill: none; stroke: var(--hs-ink); stroke-width: 1.4; stroke-linecap: round; }",
            ".ln-cane { stroke: var(--hs-ink); stroke-width: 4.8; }",
            ".ln.ln-tree { fill: var(--hs-tree); }",
            ".ln.ln-trunk { fill: var(--hs-trunk); }",
            ".ln.ln-pup, .ln-thin.ln-pup { fill: var(--hs-pup); }",
            ".hs-star { fill: #ffd24a; stroke: var(--hs-ink); stroke-width: 3.2; stroke-linejoin: round; }",
            ".hs-spark { fill: var(--hs-spark); }",
            ".c-red { --c: #ff4a5f; } .c-gold { --c: #ffc83a; } .c-blue { --c: #4aa3ff; }",
            ".hs-bulb-core { fill: var(--c); stroke: var(--hs-ink); stroke-width: .6; }",

            // Heatmap squares that glow in holiday colors: a colored layer fades in and out on top of the square.
            "#heatmap span.hs-cell { position: relative; }",
            "#heatmap span.hs-cell::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; background: var(--c); box-shadow: 0 0 12px var(--c); opacity: 0; pointer-events: none; }",

            // Motion. Everything below is switched off for reduced motion further down.
            // Note: a CSS animation on "transform" replaces any transform="..." attribute on the same element,
            // so every animated shape keeps its placement on a parent <g>, never on itself.
            "@media (prefers-reduced-motion: no-preference) {",
            // fill-box makes percentages and "center" mean the shape's own box. It is only set on the shapes that
            // animate: on a group that is positioned with a transform="" attribute it would shift the whole group.
            "  .hs-star, .hs-spark, .hs-bulb-core, .hs-arm, .hs-tail, .hs-hat, .hs-pup-tail, .hs-pup-hat, .hs-hop-a, .hs-hop-b { transform-box: fill-box; }",
            "  .hs-star, .hs-spark, .hs-bulb-core { transform-origin: center; }",
            "  .hs-star { animation: hs-twinkle 2.6s ease-in-out infinite; }",
            "  .hs-spark { animation: hs-spark 3s ease-in-out infinite; animation-delay: var(--d, 0s); }",
            "  .hs-bulb-core { animation: hs-bulb 2.4s ease-in-out infinite; animation-delay: var(--d, 0s); }",
            "  .hs-arm { transform-origin: 0% 100%; animation: hs-wave 2.8s ease-in-out infinite; }",
            "  .hs-tail { transform-origin: 20% 0%; animation: hs-sway 3.2s ease-in-out infinite; }",
            "  .hs-hat { transform-origin: 50% 100%; animation: hs-tip 7s ease-in-out infinite; }",
            "  .hs-pup-tail { transform-origin: 100% 50%; animation: hs-wag .55s ease-in-out infinite alternate; }",
            "  .hs-pup-hat { transform-origin: 50% 100%; animation: hs-bob 2.4s ease-in-out infinite; }",
            "  .hs-hop-a { animation: hs-hop 6s ease-in-out infinite; }",
            "  .hs-hop-b { animation: hs-hop 6s ease-in-out 2.2s infinite; }",
            "  #heatmap span.hs-cell::after { animation: hs-cell 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); }",
            "}",
            "@media (prefers-reduced-motion: reduce) {",
            "  .holiday-scene { transition: none; }",
            "  #heatmap span.hs-cell::after { opacity: .8; }",
            "}",
            "@keyframes hs-twinkle { 0%, 100% { transform: scale(.9) rotate(-5deg); } 50% { transform: scale(1.15) rotate(5deg); } }",
            "@keyframes hs-spark { 0%, 100% { opacity: 0; transform: scale(.3) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }",
            "@keyframes hs-bulb { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }",
            "@keyframes hs-wave { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-20deg); } 50% { transform: rotate(-3deg); } 75% { transform: rotate(-15deg); } }",
            "@keyframes hs-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(9deg); } }",
            "@keyframes hs-tip { 0%, 84%, 100% { transform: none; } 88% { transform: translateY(-1.5px) rotate(-9deg); } 93% { transform: translateY(-.5px) rotate(3deg); } }",
            "@keyframes hs-wag { from { transform: rotate(-22deg); } to { transform: rotate(24deg); } }",
            "@keyframes hs-bob { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(3deg); } }",
            "@keyframes hs-hop { 0%, 76%, 100% { transform: none; } 82% { transform: translateY(-3.5px); } 88% { transform: none; } 92% { transform: translateY(-1.2px); } }",
            "@keyframes hs-cell { 0%, 100% { opacity: 0; } 35%, 65% { opacity: .92; } }"
        ].join("\n");
    }

    // ---------------- Snow in the background ----------------
    function startSnow() {
        var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        var canHover = window.matchMedia("(hover: hover)").matches;

        // 0 is the light theme, 1 is the dark theme, and anything between is a fade in progress.
        var themeAmount = root.getAttribute("data-theme") === "dark" ? 1 : 0;
        var themeFade = null;

        addStyles(".holiday-snow { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 5; display: block; pointer-events: none; }");
        var snowCanvas = document.createElement("canvas");
        snowCanvas.className = "holiday-snow";
        snowCanvas.setAttribute("aria-hidden", "true");
        var snowContext = snowCanvas.getContext("2d");
        if (!snowContext) { return; }
        document.body.appendChild(snowCanvas);

        var viewWidth = 0;
        var viewHeight = 0;
        var pixelRatio = 1;

        // Each kind of flake is drawn once into a small hidden canvas and then stamped many times.
        // The white page needs a cool blue edge on every flake or the snow would vanish into it,
        // so the light theme gets icy-blue flakes and the dark theme gets bright white ones.
        var snowStyles = {
            light: { core: "255,255,255", rim: "112,176,228", halo: "120,182,236", line: "96,160,216" },
            dark: { core: "255,255,255", rim: "214,234,255", halo: "186,218,255", line: "236,246,255" }
        };

        function buildDotSprite(look) {
            return makeSprite(64, function (context, size) {
                var gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
                gradient.addColorStop(0, "rgba(" + look.core + ",1)");
                gradient.addColorStop(.3, "rgba(" + look.core + ",.96)");
                gradient.addColorStop(.46, "rgba(" + look.rim + ",.85)");
                gradient.addColorStop(.7, "rgba(" + look.halo + ",.28)");
                gradient.addColorStop(1, "rgba(" + look.halo + ",0)");
                context.fillStyle = gradient;
                context.fillRect(0, 0, size, size);
            });
        }

        // A soft, out-of-focus blob for the big flakes close to the screen.
        function buildBlurSprite(look) {
            return makeSprite(64, function (context, size) {
                var gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
                gradient.addColorStop(0, "rgba(" + look.core + ",.95)");
                gradient.addColorStop(.45, "rgba(" + look.rim + ",.55)");
                gradient.addColorStop(1, "rgba(" + look.halo + ",0)");
                context.fillStyle = gradient;
                context.fillRect(0, 0, size, size);
            });
        }

        // A six-armed crystal with little branches.
        function buildCrystalSprite(look) {
            return makeSprite(96, function (context, size) {
                var reach = size * .4;
                context.translate(size / 2, size / 2);
                context.lineCap = "round";
                context.strokeStyle = "rgb(" + look.line + ")";
                context.shadowColor = "rgba(" + look.halo + ",.9)";
                context.shadowBlur = size * .07;
                context.lineWidth = size * .042;
                for (var arm = 0; arm < 6; arm++) {
                    context.save();
                    context.rotate(arm * Math.PI / 3);
                    context.beginPath();
                    context.moveTo(0, 0);
                    context.lineTo(0, -reach);
                    [[.5, .26], [.78, .17]].forEach(function (branch) {
                        var up = -reach * branch[0];
                        context.moveTo(0, up);
                        context.lineTo(-reach * branch[1], up - reach * branch[1] * .8);
                        context.moveTo(0, up);
                        context.lineTo(reach * branch[1], up - reach * branch[1] * .8);
                    });
                    context.stroke();
                    context.restore();
                }
                context.beginPath();
                context.arc(0, 0, size * .045, 0, Math.PI * 2);
                context.fillStyle = "rgb(" + look.line + ")";
                context.fill();
            });
        }

        var snowSprites = {};
        Object.keys(snowStyles).forEach(function (theme) {
            snowSprites[theme] = {
                dot: buildDotSprite(snowStyles[theme]),
                blur: buildBlurSprite(snowStyles[theme]),
                crystal: buildCrystalSprite(snowStyles[theme])
            };
        });

        var flakes = [];
        var wind = 0;
        var scrollPosition = window.scrollY || 0;
        var pointer = { active: false, x: 0, y: 0 };
        // If the computer is slow, quietly use fewer flakes instead of stuttering.
        var quality = 1;
        var slowFrames = 0;
        var lastTime = 0;
        var frameId = 0;

        function flakeTarget() {
            var perScreen = Math.round(viewWidth * viewHeight / 7000);
            return viewWidth < 700 ? Math.min(Math.max(perScreen, 45), 75) : Math.min(Math.max(perScreen, 90), 190);
        }

        function createFlake(anywhere) {
            var roll = Math.random();
            var flake = {
                x: Math.random() * viewWidth,
                phase: Math.random() * Math.PI * 2,
                swaySpeed: .6 + Math.random() * .9,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - .5) * 1.4,
                shimmer: Math.random() * Math.PI * 2,
                pushX: 0,
                pushY: 0
            };
            if (roll < .48) {
                // Far away: tiny, slow, and a little faint.
                flake.kind = "dot"; flake.depth = .25; flake.radius = 1.3 + Math.random() * 1.1;
                flake.speed = 26 + Math.random() * 16; flake.alpha = .6 + Math.random() * .2; flake.sway = 8 + Math.random() * 10;
            } else if (roll < .82) {
                // Middle distance.
                flake.kind = "dot"; flake.depth = .6; flake.radius = 2.6 + Math.random() * 2;
                flake.speed = 46 + Math.random() * 24; flake.alpha = .85; flake.sway = 12 + Math.random() * 16;
            } else if (roll < .89) {
                // Close to the screen and out of focus.
                flake.kind = "blur"; flake.depth = 1; flake.radius = 7 + Math.random() * 7;
                flake.speed = 86 + Math.random() * 40; flake.alpha = .4; flake.sway = 20 + Math.random() * 22;
            } else {
                // Close to the screen and sharp enough to see the crystal.
                flake.kind = "crystal"; flake.depth = .85; flake.radius = 8 + Math.random() * 6;
                flake.speed = 52 + Math.random() * 26; flake.alpha = .95; flake.sway = 16 + Math.random() * 18;
            }
            flake.y = anywhere ? Math.random() * viewHeight : -flake.radius * 3 - Math.random() * viewHeight * .3;
            return flake;
        }

        function fillFlakes() {
            var wanted = Math.round(flakeTarget() * quality);
            while (flakes.length < wanted) { flakes.push(createFlake(true)); }
            if (flakes.length > wanted) { flakes.length = wanted; }
        }

        function stepSnow(seconds, time) {
            var scrollNow = window.scrollY || 0;
            var scrolled = scrollNow - scrollPosition;
            scrollPosition = scrollNow;
            // The wind slowly changes strength and direction; every few seconds a gust leans on it.
            wind = Math.sin(time * .00021) * 18 + Math.sin(time * .00067 + 1.3) * 9 +
                Math.max(0, Math.sin(time * .00041 + 2)) * Math.max(0, Math.sin(time * .0011)) * 46;
            var decay = Math.exp(-1.7 * seconds);
            for (var i = 0; i < flakes.length; i++) {
                var flake = flakes[i];
                var sway = Math.cos(time * .001 * flake.swaySpeed + flake.phase) * flake.sway;
                if (pointer.active && canHover) {
                    var dx = flake.x - pointer.x;
                    var dy = flake.y - pointer.y;
                    var reach = 90 + flake.depth * 50;
                    var distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < reach && distance > .5) {
                        var strength = (1 - distance / reach) * 520 * seconds;
                        flake.pushX += dx / distance * strength;
                        flake.pushY += dy / distance * strength * .5;
                    }
                }
                flake.pushX *= decay;
                flake.pushY *= decay;
                flake.x += (wind * (.35 + .65 * flake.depth) + sway + flake.pushX) * seconds;
                flake.y += (flake.speed + flake.pushY) * seconds - scrolled * (.1 + .4 * flake.depth);
                flake.angle += flake.spin * seconds;
                var edge = flake.radius * 2.2;
                if (flake.y > viewHeight + edge) { flake.y = -edge; flake.x = Math.random() * viewWidth; }
                else if (flake.y < -edge * 2) { flake.y += viewHeight + edge * 3; }
                if (flake.x < -edge) { flake.x += viewWidth + edge * 2; }
                else if (flake.x > viewWidth + edge) { flake.x -= viewWidth + edge * 2; }
            }
        }

        function renderSnow(time) {
            snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            snowContext.clearRect(0, 0, viewWidth, viewHeight);
            var weights = [["light", 1 - themeAmount], ["dark", themeAmount]];
            for (var w = 0; w < weights.length; w++) {
                var weight = weights[w][1];
                if (weight <= .002) { continue; }
                var sprites = snowSprites[weights[w][0]];
                for (var i = 0; i < flakes.length; i++) {
                    var flake = flakes[i];
                    var shimmer = flake.kind === "dot" ? .82 + .18 * Math.sin(time * .0026 + flake.shimmer) : 1;
                    snowContext.globalAlpha = flake.alpha * shimmer * weight;
                    if (flake.kind === "crystal") {
                        var crystalSize = flake.radius * 2.4;
                        snowContext.save();
                        snowContext.translate(flake.x, flake.y);
                        snowContext.rotate(flake.angle);
                        snowContext.drawImage(sprites.crystal, -crystalSize / 2, -crystalSize / 2, crystalSize, crystalSize);
                        snowContext.restore();
                    } else {
                        var size = flake.kind === "blur" ? flake.radius * 2.6 : flake.radius * 4;
                        snowContext.drawImage(sprites[flake.kind], flake.x - size / 2, flake.y - size / 2, size, size);
                    }
                }
            }
            snowContext.globalAlpha = 1;
        }

        function resize() {
            pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            viewWidth = root.clientWidth;
            viewHeight = window.innerHeight;
            snowCanvas.width = Math.round(viewWidth * pixelRatio);
            snowCanvas.height = Math.round(viewHeight * pixelRatio);
            fillFlakes();
            if (reducedQuery.matches) { renderSnow(0); }
        }

        function updateThemeFade(time) {
            if (!themeFade) { return; }
            var progress = themeFade.duration > 0 ? Math.min(Math.max((time - themeFade.start) / themeFade.duration, 0), 1) : 1;
            var eased = progress * progress * (3 - 2 * progress);
            themeAmount = progress >= 1 ? themeFade.to : themeFade.from + (themeFade.to - themeFade.from) * eased;
            if (progress >= 1) { themeFade = null; }
        }

        document.addEventListener("themechange", function (event) {
            var detail = event.detail || {};
            var target = detail.theme === "dark" ? 1 : 0;
            themeFade = { from: themeAmount, to: target, start: performance.now(), duration: detail.duration || 0 };
            if (reducedQuery.matches) {
                themeAmount = target;
                themeFade = null;
                renderSnow(0);
            }
        });

        function frame(time) {
            frameId = window.requestAnimationFrame(frame);
            var gap = lastTime ? (time - lastTime) / 1000 : .016;
            lastTime = time;
            if (gap > 1) { gap = .016; }
            slowFrames = gap > .034 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
            if (slowFrames > 90 && quality > .5) {
                quality = .55;
                slowFrames = 0;
                fillFlakes();
            }
            updateThemeFade(time);
            stepSnow(Math.min(gap, .05), time);
            renderSnow(time);
        }

        function applyMotionPreference() {
            window.cancelAnimationFrame(frameId);
            frameId = 0;
            lastTime = 0;
            if (reducedQuery.matches) {
                themeFade = null;
                themeAmount = root.getAttribute("data-theme") === "dark" ? 1 : 0;
                renderSnow(0);
            } else {
                frameId = window.requestAnimationFrame(frame);
            }
        }

        var resizeTimer = 0;
        window.addEventListener("resize", function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(resize, 120);
        });
        window.addEventListener("pointermove", function (event) {
            pointer.active = event.pointerType !== "touch";
            pointer.x = event.clientX;
            pointer.y = event.clientY;
        }, { passive: true });
        document.addEventListener("mouseleave", function () { pointer.active = false; });
        if (reducedQuery.addEventListener) { reducedQuery.addEventListener("change", applyMotionPreference); }

        resize();
        applyMotionPreference();
    }

    function startChristmas() {
        addStyles(christmasStyles());
        // The main event: the scene on the heatmap, with squares that glow red, green, gold and ice blue.
        mountHeroScene(christmasScene(), ["#e8374c", "#2fb36d", "#ffb81c", "#7cc8ff"]);
        // The background: snow, plus a faint wash of Christmas colors in the corners.
        startCornerGlow(
            ["rgba(214, 48, 67, .13)", "rgba(38, 168, 98, .12)", "rgba(255, 184, 28, .12)", "rgba(38, 132, 240, .11)"],
            ["rgba(226, 50, 70, .22)", "rgba(38, 168, 98, .19)", "rgba(255, 184, 28, .17)", "rgba(38, 132, 240, .2)"]
        );
        startSnow();
    }

    if (document.body) { init(); } else { document.addEventListener("DOMContentLoaded", init); }
})();
