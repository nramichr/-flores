/*
  holidays/engine.js: the shared runtime for the holiday decorations.

  holiday-theme.js (the small file every page loads) works out which holiday is in season, then loads
  this engine plus that one holiday's file (holidays/<id>.js). Nothing here runs out of season.

  A holiday file describes itself with PortfolioHoliday.define(id, { ... }):
    label      shown in the preview bar
    scene      function (kit) returning an <svg> string: the little scene that stands on the heatmap
    css        extra CSS for the scene (optional)
    cells      CSS colors (hex) that some heatmap squares glow in
    cellCount  how many squares glow (default 10)
    heat       { light: [6 colors], dark: [6 colors] }: holiday accents for the heatmap; steps 2, 4 and 5 are mixed in with the page blues (optional; the first cells colors are used if missing)
    run        function (sceneElement, kit, api) for actions on a random schedule (return a stop function); skip it for reduced motion
    tone       "calm" for quiet days: the idle fidgets and the heatmap twinkles become much smaller and slower (default is lively)
    fidget     false turns off the automatic idle gestures of the kids (default on)
    glow       { light: [4 rgba strings], dark: [4 rgba strings] }: faint color in the screen corners (optional)
    ambient    quiet particles drifting over the page (optional), see "Ambient" below
    fireworks  { colors: [...], interval: [min, max], anchor: "screen" } (optional): rockets rise from the heatmap, burst above it, and the sparks
               that fall back light up the squares they land on. anchor: "screen" ignores the heatmap. Without a heatmap (other pages) bursts are random.

  Everything is drawn so it ignores the mouse, pauses with the tab, and stays still for reduced motion.
*/
(function () {
    "use strict";

    var root = document.documentElement;
    var P = window.PortfolioHoliday = window.PortfolioHoliday || {};
    if (P.engineLoaded) { return; }
    P.engineLoaded = true;
    P.defs = {};
    P.define = function (id, def) { P.defs[id] = def; };

    var session = null;

    // ======================================================================================
    //  Small helpers
    // ======================================================================================
    function rand(low, high) { return low + Math.random() * (high - low); }
    function between(pair, fallback) { var p = pair || fallback; return rand(p[0], p[1]); }

    function hexToRgb(hex) {
        var h = String(hex).replace("#", "");
        if (h.length === 3) { h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; }
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    function rgba(hex, alpha) { var c = hexToRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha + ")"; }
    function lighten(hex, amount) {
        var c = hexToRgb(hex).map(function (v) { return Math.round(v + (255 - v) * amount); });
        return "rgb(" + c.join(",") + ")";
    }
    function darken(hex, amount) {
        var c = hexToRgb(hex).map(function (v) { return Math.round(v * (1 - amount)); });
        return "rgb(" + c.join(",") + ")";
    }

    function makeSprite(size, paint) {
        var sprite = document.createElement("canvas");
        sprite.width = sprite.height = size;
        paint(sprite.getContext("2d"), size);
        return sprite;
    }

    // Everything a holiday adds to the page is registered here so stop() can remove it all again.
    function track(node) { session.nodes.push(node); return node; }
    function onStop(fn) { session.stops.push(fn); }
    function listen(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        onStop(function () { target.removeEventListener(type, handler, options); });
    }
    function addStyles(css) {
        var style = document.createElement("style");
        style.textContent = css;
        document.head.appendChild(style);
        track(style);
    }

    // ======================================================================================
    //  Shared CSS: the scene box, the ink-drawing look, and a small set of gentle animations
    // ======================================================================================
    var BASE_CSS = [
        // The box that holds the scene and the heatmap.
        ".holiday-stage { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 420px; align-self: center; min-width: 0; }",
        "@media (min-width: 1024px) { .holiday-stage { max-width: none; } }",
        ".holiday-stage #heatmap { max-width: none; }",
        // The scene sits above the heatmap (z-index) so things thrown from it can land on the heatmap squares.
        ".holiday-scene { position: relative; z-index: 2; max-height: 0; opacity: 0; overflow: hidden; transition: max-height 1s ease, opacity 1s ease .15s; }",
        ".holiday-scene.is-open { max-height: 110px; opacity: 1; }",
        ".holiday-scene.is-ready { overflow: visible; }",
        ".holiday-art { display: block; width: 92%; height: auto; margin: 0 auto; overflow: visible; }",

        // Colors of the drawing: the ink outline changes with the theme, the fills stay bright.
        ".holiday-scene { --hs-ink: #1f2933; --hs-dot: #1f2933; --hs-paper: #fff; --hs-hat: #232b36; --hs-spark: #e8a317;" +
        " --hs-pup: #f0b878; --hs-shadow: rgba(31, 41, 51, .12); }",
        ":root[data-theme=\"dark\"] .holiday-scene { --hs-ink: #9fb4cc; --hs-spark: #ffe08a; --hs-pup: #f2bd82; --hs-shadow: rgba(0, 0, 0, .35); }",
        // While the theme fades (dark-mode.js adds this class) the outline color fades with it.
        "html.theme-transition .holiday-scene * { transition: fill var(--theme-fade, 1s) ease-in-out, stroke var(--theme-fade, 1s) ease-in-out; }",

        ".ln { fill: var(--hs-paper); stroke: var(--hs-ink); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }",
        ".ln-thin { fill: none; stroke: var(--hs-ink); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; }",
        ".ln-paper { fill: var(--hs-paper); }",
        ".ln-dot { fill: var(--hs-dot); }",
        ".ln-hat { fill: var(--hs-hat); stroke: var(--hs-ink); stroke-width: 1.2; stroke-linejoin: round; }",
        ".ln-ground { fill: none; stroke: var(--hs-ink); stroke-width: 1.4; stroke-linecap: round; }",
        ".ln-pup { fill: var(--hs-pup); }",
        ".ln-limb-ink { fill: none; stroke: var(--hs-ink); stroke-width: 4.6; stroke-linecap: round; }",
        ".ln-limb { fill: none; stroke-width: 2.6; stroke-linecap: round; }",
        ".hs-spark { fill: var(--hs-spark); }",
        // The kids (see kit.kid): every part that the actor functions move has its own group and pivot.
        ".kid-flip { transform-origin: 0 0; }",
        ".kid-lean, .kid-squash { transform-origin: 0 50px; }",
        ".kid-held { transform-box: fill-box; transform-origin: center; }",
        ".hs-shadow { fill: var(--hs-shadow); }",
        ".hs-dust { fill: var(--hs-ink); }",

        // Heatmap squares that glow in holiday colors: a colored layer fades in and out on top of the square.
        // Every square gets the layer (it is invisible until a glow or a flash uses it).
        "#heatmap span.hs-cell { position: relative; --c: #ffffff; }",
        "#heatmap span.hs-cell::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; background: var(--c); box-shadow: 0 0 7px var(--c); opacity: 0; pointer-events: none; }",
        // The squares that glow now and then keep a blank base (the page's repainting cannot color them), so when one lights up it
        // is a clean square of its own color with a halo of that same color, and between glows it is fully off.
        "#heatmap span.hs-glow { background-color: var(--heat-0, #F2F2F2) !important; }",
        "#heatmap span.hs-glow::after { box-shadow: 0 0 10px 2px var(--c); }",

        // Canvas for the particles, and the faint corner colors.
        ".holiday-canvas { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 5; display: block; pointer-events: none; }",
        ".holiday-glow { position: fixed; inset: 0; z-index: -1; pointer-events: none; animation: holiday-glow-breathe 16s ease-in-out infinite alternate; }",
        "@keyframes holiday-glow-breathe { from { opacity: .75; } to { opacity: 1; } }",

        // ---- Gentle animations. Put one of these classes on a <g> (never on a shape that also has a transform="" attribute).
        //      --d is a delay, --dur the length of one cycle, --o the pivot for the fill-box ones, --amp the swing angle for a-sway.
        //      The engine gives every animated piece its own random --d and --dur, so nothing ever lines up into a visible repeat
        //      (add the attribute data-sync to a piece to keep the --d you set).
        //      For a pivot at an exact point use the "pivot pattern": <g transform="translate(x y)"><g class="a-pivot a-wave">...drawn around 0,0...</g></g>
        "@media (prefers-reduced-motion: no-preference) {",
        "  .a-bob, .a-sway, .a-blink, .a-glint, .a-twinkle, .a-spark, .a-hop, .a-wag, .a-wave, .a-tip, .a-flicker, .a-pulse, .a-flap { transform-box: fill-box; transform-origin: var(--o, 50% 50%); animation-delay: var(--d, 0s); animation-iteration-count: infinite; animation-timing-function: ease-in-out; }",
        "  .a-pivot.a-pivot { transform-box: view-box; transform-origin: 0 0; }",
        "  .a-bob { animation-name: hs-bob; animation-duration: var(--dur, 7s); }",
        "  .a-sway { animation-name: hs-sway; animation-duration: var(--dur, 7s); }",
        "  .a-blink { animation-name: hs-blink; animation-duration: var(--dur, 5s); }",
        "  .a-glint { animation-name: hs-glint; animation-duration: var(--dur, 1.9s); }",
        "  .a-twinkle { animation-name: hs-twinkle; animation-duration: var(--dur, 6s); }",
        "  .a-spark { animation-name: hs-spark; animation-duration: var(--dur, 6s); }",
        "  .a-hop { animation-name: hs-hop; animation-duration: var(--dur, 14s); }",
        "  .a-wag { animation-name: hs-wag; animation-duration: var(--dur, 8s); }",
        "  .a-wave { animation-name: hs-wave; animation-duration: var(--dur, 10s); }",
        "  .a-tip { animation-name: hs-tip; animation-duration: var(--dur, 14s); }",
        "  .a-flicker { animation-name: hs-flicker; animation-duration: var(--dur, 3.4s); --o: 50% 100%; }",
        "  .a-pulse { animation-name: hs-pulse; animation-duration: var(--dur, 6s); }",
        "  .a-flap { animation-name: hs-flap; animation-duration: var(--dur, 2.6s); }",
        "  #heatmap span.hs-glow::after { animation: hs-cell var(--dur, 7s) ease-in-out infinite; animation-delay: var(--d, 0s); }",
        "}",
        "@keyframes hs-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.3px); } }",
        "@keyframes hs-sway { 0%, 100% { transform: rotate(calc(var(--amp, 3deg) * -1)); } 50% { transform: rotate(var(--amp, 3deg)); } }",
        "@keyframes hs-blink { 0%, 100% { opacity: .62; } 50% { opacity: 1; } }",
        "@keyframes hs-glint { 0%, 100% { opacity: .35; } 45% { opacity: 1; } 60% { opacity: .8; } }",
        "@keyframes hs-twinkle { 0%, 100% { transform: scale(.96); } 50% { transform: scale(1.07); } }",
        "@keyframes hs-spark { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: .85; transform: scale(1); } }",
        "@keyframes hs-hop { 0%, 80%, 100% { transform: none; } 86% { transform: translateY(-2.4px); } 92% { transform: none; } }",
        "@keyframes hs-wag { 0%, 70%, 100% { transform: rotate(0); } 74% { transform: rotate(-14deg); } 78% { transform: rotate(14deg); } 82% { transform: rotate(-12deg); } 86% { transform: rotate(10deg); } 90% { transform: rotate(0); } }",
        "@keyframes hs-wave { 0%, 60%, 100% { transform: rotate(0); } 68% { transform: rotate(-14deg); } 76% { transform: rotate(-2deg); } 84% { transform: rotate(-12deg); } 92% { transform: rotate(0); } }",
        "@keyframes hs-tip { 0%, 88%, 100% { transform: none; } 92% { transform: translateY(-1px) rotate(-6deg); } 96% { transform: none; } }",
        "@keyframes hs-flicker { 0%, 100% { transform: scaleY(1) scaleX(1); opacity: 1; } 30% { transform: scaleY(1.08) scaleX(.94); opacity: .88; } 60% { transform: scaleY(.94) scaleX(1.05); opacity: 1; } }",
        "@keyframes hs-pulse { 0%, 60%, 100% { transform: scale(1); } 66% { transform: scale(1.09); } 73% { transform: scale(1); } 80% { transform: scale(1.06); } 87% { transform: scale(1); } }",
        "@keyframes hs-flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(.78); } }",
        "@keyframes hs-cell { 0%, 30%, 70%, 100% { opacity: 0; } 42%, 58% { opacity: .95; } }",
        "@media (prefers-reduced-motion: reduce) {",
        "  .holiday-scene { transition: none; }",
        "  .holiday-art *, .holiday-glow { animation: none !important; }",
        "  #heatmap span.hs-glow::after { animation: none; opacity: .85; }",
        "}"
    ].join("\n");

    // ======================================================================================
    //  The kit: building blocks for scenes
    //  Scenes are drawn on a 420 x 64 canvas (viewBox "0 -8 420 64"). The ground is y = 50.
    //  Characters are drawn about 42 tall and then enlarged a little with kit.at(), so they read
    //  clearly without squinting.
    // ======================================================================================
    var COLORS = {
        red: "#e23246", green: "#2e9e5b", gold: "#f5b930", teal: "#44c0c9", navy: "#1f3f8f", orange: "#f28c28",
        blue: "#2684f0", pink: "#ff8fa3", purple: "#7b4fc9", brown: "#8a5a35", white: "#ffffff", ink: "#1f2933",
        skin1: "#f6d2b0", skin2: "#e0a878", skin3: "#b97a4b", skin4: "#7d4a2d"
    };

    function ground() { return '<path class="ln-ground" d="M2 50.8 Q50 48.6 118 50 T262 49.6 T418 49.4"/>'; }

    var kit = {
        c: COLORS,
        lighten: lighten,
        darken: darken,

        // The <svg> wrapper. inner is everything you draw. Pass { ground: false } for no snow/grass line.
        svg: function (inner, options) {
            return '<svg class="holiday-art" viewBox="0 -8 420 64" preserveAspectRatio="xMidYMax meet" focusable="false">' +
                ((options && options.ground === false) ? "" : ground()) + inner + "</svg>";
        },

        // Place something drawn around x = 0 with its feet on y = 50: at x, enlarged by s, mirrored if dir is -1.
        at: function (x, s, dir, inner) {
            var sx = (dir === -1 ? -1 : 1) * (s || 1);
            return '<g transform="translate(' + x + ' 50) scale(' + sx + ' ' + (s || 1) + ') translate(0 -50)">' + inner + "</g>";
        },

        sparkle: function (x, y, size, delay) {
            return '<g transform="translate(' + x + ' ' + y + ') scale(' + size + ')"><g class="a-spark" style="--d:' + (delay || 0) + 's">' +
                '<path class="hs-spark" d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z"/></g></g>';
        },

        // A present. (x, y) is its top-left corner, drawn w wide and h tall; body is its fill color.
        gift: function (x, y, w, h, body, extraClass) {
            var middle = x + w / 2;
            return '<g class="' + (extraClass || "") + '">' +
                '<rect class="ln" style="fill:' + body + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1"/>' +
                '<path class="ln-thin" d="M' + middle + ' ' + y + ' L' + middle + ' ' + (y + h) + ' M' + x + ' ' + (y + 3.4) + ' L' + (x + w) + ' ' + (y + 3.4) + '"/>' +
                '<g transform="translate(' + middle + ' ' + y + ')">' +
                '<ellipse class="ln-thin ln-paper" cx="-2.6" cy="-1.3" rx="2.7" ry="1.4" transform="rotate(-28 -2.6 -1.3)"/>' +
                '<ellipse class="ln-thin ln-paper" cx="2.6" cy="-1.3" rx="2.7" ry="1.4" transform="rotate(28 2.6 -1.3)"/></g></g>';
        },

        // ---- Hats for kit.kid (drawn around the head: center 0,15.5, top y = 8.3) ----
        hats: {
            beanie: function (color, pom) {
                return '<path class="ln" style="fill:' + color + '" d="M-7.7 14 Q-8.1 4.6 0 4.2 Q8.1 4.6 7.7 14 Z"/>' +
                    '<rect class="ln" style="fill:' + kit.lighten(color, .35) + '" x="-8" y="11.4" width="16" height="3.4" rx="1.5"/>' +
                    '<circle class="ln" style="fill:' + (pom || "#fff") + '" cx="0" cy="3.4" r="2.3"/>';
            },
            earmuffs: function (color) {
                return '<path class="ln-thin" style="stroke-width:1.7" d="M-7 15 Q0 2.6 7 15"/>' +
                    '<circle class="ln" style="fill:' + color + '" cx="-7.2" cy="16" r="3"/><circle class="ln" style="fill:' + color + '" cx="7.2" cy="16" r="3"/>';
            },
            santa: function () {
                return '<path class="ln" style="fill:#e23246" d="M-7.3 13.4 Q-7 4.6 3 4.4 Q9.6 5 10 12 L7.6 13.8 Z"/>' +
                    '<rect class="ln" x="-8" y="11.6" width="16" height="3.4" rx="1.6"/><circle class="ln" cx="10.2" cy="11.8" r="2.3"/>';
            }
        },

        // A child, in the same ink style. All angles are in degrees.
        //   id         a name ("A", "kidRed"...). Give one to anything you want to move: api.actor(id) controls it (see "Actors" below)
        //   dir        1 = faces right, -1 = faces left
        //   skin, coat, pants, boot, mitt   fill colors (kit.c has skin1..skin4)
        //   hat        markup, usually from kit.hats; hair  optional hair color shown when there is no hat
        //   scarf      color of a scarf (optional)
        //   scale      overall size, default 1.14
        //   front, back   the two arms: { a: angle, len: 10.5, anim: "wave", delay: 0, item: markup }
        //                 a = 0 hangs down, 90 points forward, 180 points straight up.
        //                 anim is the name of a CSS animation class to add (e.g. "wave" adds class "a-wave"),
        //                 item is drawn at the hand and moves with the arm (the actor can hide it: a snowball that was thrown).
        //   bob        true = gentle idle bounce (delay in bobDelay)
        //   stance     "wide" plants the feet apart
        kid: function (x, o) {
            o = o || {};
            var dir = o.dir === -1 ? -1 : 1;
            var skin = o.skin || COLORS.skin1, coat = o.coat || COLORS.red, pants = o.pants || "#2f4b8f";
            var boot = o.boot || "#5a4636", mitt = o.mitt || kit.lighten(coat, .4), scale = o.scale || 1.14;

            function arm(spec, sx, sy, which) {
                if (!spec) { return ""; }
                var len = spec.len || 10.5;
                var inner = '<path class="ln-limb-ink" d="M0 0 L0 ' + len + '"/><path class="ln-limb" style="stroke:' + coat + '" d="M0 0 L0 ' + len + '"/>' +
                    '<circle class="ln kid-mitt-' + which + '" style="fill:' + mitt + '" cx="0" cy="' + len + '" r="2.3"/>' +
                    (spec.item ? '<g class="kid-held">' + spec.item + "</g>" : "");
                return '<g transform="translate(' + sx + ' ' + sy + ') rotate(' + (-spec.a) + ')">' +
                    '<g class="a-pivot kid-arm-' + which + (spec.anim ? " a-" + spec.anim : "") + '" style="--d:' + (spec.delay || 0) + 's">' + inner + "</g></g>";
            }
            function leg(hipX, which) {
                return '<g transform="translate(' + hipX + ' 37)"><g class="a-pivot kid-leg-' + which + '">' +
                    '<rect class="ln" style="fill:' + pants + '" x="-2.3" y="0" width="4.6" height="11.4" rx="1.8"/>' +
                    '<ellipse class="ln" style="fill:' + boot + '" cx="0" cy="12.2" rx="3.7" ry="1.9"/></g></g>';
            }

            var wide = o.stance === "wide" ? 1.6 : 0;
            var body =
                arm(o.back, -3.6, 27, "b") +
                leg(-3.1 - wide, "a") + leg(3.1 + wide, "b") +
                '<rect class="ln kid-torso" style="fill:' + coat + '" x="-6.6" y="22.4" width="13.2" height="17.4" rx="4.2"/>' +
                '<path class="ln-thin" d="M-6.6 36.4 L6.6 36.4"/>' +
                '<circle class="ln kid-head" style="fill:' + skin + '" cx="0" cy="15.5" r="7.2"/>' +
                (o.hair && !o.hat ? '<path class="ln-thin" style="fill:' + o.hair + '" d="M-7.1 14 Q-7.6 7.4 0 7.6 Q7.6 7.4 7.1 14 Q3 10.4 0 10.8 Q-3 10.4 -7.1 14 Z"/>' : "") +
                '<circle class="ln-dot" cx="1.5" cy="15.8" r=".95"/><circle class="ln-dot" cx="4.7" cy="15.8" r=".95"/>' +
                '<path class="ln-thin" d="M2.1 19 Q3.6 20.5 5.2 19"/>' +
                '<circle cx="6" cy="18" r="1.1" fill="#ff8fa3" opacity=".55"/>' +
                (o.hat || "") +
                (o.scarf ? '<path class="ln-thin" style="fill:' + o.scarf + '" d="M-5.9 22.2 Q0 25.4 5.9 22.2 L5.7 25 Q0 28.2 -5.7 25 Z"/>' +
                    '<g transform="translate(-4.4 24.6)"><g class="a-pivot a-sway" style="--amp:7deg"><path class="ln-thin" style="fill:' + o.scarf + '" d="M0 0 L-3.4 8.2 L-.4 9.2 L2.6 1.4 Z"/></g></g>' : "") +
                arm(o.front, 3.6, 27, "f");
            if (o.bob) { body = '<g class="a-bob" style="--d:' + (o.bobDelay || 0) + 's">' + body + "</g>"; }
            // flip = which way it faces, lean = running lean / falling over / flinch, squash = ducking and hopping. Their pivot is the feet.
            var wrapped = '<g class="kid-flip"><g class="kid-lean"><g class="kid-squash">' + body + "</g></g></g>";
            return '<g class="kid-mv" data-kid="' + (o.id || "") + '" data-x="' + x + '" data-dir="' + dir + '" data-scale="' + scale + '"' +
                ' data-fa="' + (o.front ? o.front.a : 0) + '" data-ba="' + (o.back ? o.back.a : 0) + '">' + kit.at(x, scale, dir, wrapped) + "</g>";
        },

        // The mascot: an original tan pup. hat = markup drawn on its head (head center 4.5,27, top y = 17.5,
        // ears poke up at x = -6.5 and 14). calm = true keeps the tail still.
        pup: function (x, o) {
            o = o || {};
            var collar = o.collar || COLORS.red;
            return kit.at(x, o.scale || 1.12, o.dir, '' +
                '<ellipse class="ln ln-pup' + (o.calm ? "" : " a-wag") + '" style="--o:100% 50%" cx="-11.5" cy="44" rx="4.2" ry="2"/>' +
                '<ellipse class="ln ln-pup" cx="0" cy="42" rx="10" ry="8.5"/>' +
                '<ellipse class="ln-thin ln-paper" cx="5.2" cy="44.6" rx="4.8" ry="5.2"/>' +
                '<ellipse class="ln-thin ln-paper" cx="4.4" cy="49.3" rx="3.4" ry="1.5"/><ellipse class="ln-thin ln-pup" cx="-4.5" cy="49.3" rx="3" ry="1.4"/>' +
                '<path class="ln ln-pup" style="fill:var(--hs-pup)" d="M-4 22 L-6.5 9 L3 17 Z"/><path class="ln ln-pup" d="M8 17 L14 8 L15.5 22 Z"/>' +
                '<circle class="ln ln-pup" cx="4.5" cy="27" r="9.5"/>' +
                '<ellipse class="ln-thin ln-paper" cx="10.5" cy="30.2" rx="5.6" ry="4"/>' +
                '<circle class="ln-dot" cx="15" cy="28.7" r="1.7"/><circle class="ln-dot" cx="7.2" cy="25" r="1.3"/>' +
                '<path class="ln-thin" d="M11 32.3 Q13 33.6 15 32.2"/>' +
                '<ellipse class="ln-thin" style="fill:#ff8fa3" cx="12.6" cy="34.2" rx="1.3" ry="1.5"/>' +
                '<path class="ln-thin" style="stroke:' + collar + ';stroke-width:2" d="M-3.5 34.8 Q4 38.8 11 35.2"/>' +
                (o.hat || ""));
        }
    };
    P.kit = kit;

    // ======================================================================================
    //  Ambient particles: shapes
    //  Each shape paints into a small square canvas (size s) with a color. theme is "light" or "dark".
    // ======================================================================================
    var SNOW = {
        light: { core: "255,255,255", rim: "112,176,228", halo: "120,182,236", line: "96,160,216" },
        dark: { core: "255,255,255", rim: "214,234,255", halo: "186,218,255", line: "236,246,255" }
    };

    function heartPath(c, scale) {
        c.beginPath();
        c.moveTo(0, 22 * scale);
        c.bezierCurveTo(-34 * scale, -2 * scale, -18 * scale, -30 * scale, 0, -12 * scale);
        c.bezierCurveTo(18 * scale, -30 * scale, 34 * scale, -2 * scale, 0, 22 * scale);
        c.closePath();
    }

    function starPath(c, outer, inner, points) {
        c.beginPath();
        for (var i = 0; i < points * 2; i++) {
            var r = i % 2 === 0 ? outer : inner;
            var a = -Math.PI / 2 + i * Math.PI / points;
            if (i === 0) { c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } else { c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        }
        c.closePath();
    }

    var SHAPES = {
        "snow-dot": function (c, s, color, theme) {
            var look = SNOW[theme];
            var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
            g.addColorStop(0, "rgba(" + look.core + ",1)");
            g.addColorStop(.3, "rgba(" + look.core + ",.96)");
            g.addColorStop(.46, "rgba(" + look.rim + ",.85)");
            g.addColorStop(.7, "rgba(" + look.halo + ",.28)");
            g.addColorStop(1, "rgba(" + look.halo + ",0)");
            c.fillStyle = g; c.fillRect(0, 0, s, s);
        },
        "snow-blur": function (c, s, color, theme) {
            var look = SNOW[theme];
            var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
            g.addColorStop(0, "rgba(" + look.core + ",.95)");
            g.addColorStop(.45, "rgba(" + look.rim + ",.55)");
            g.addColorStop(1, "rgba(" + look.halo + ",0)");
            c.fillStyle = g; c.fillRect(0, 0, s, s);
        },
        "snow-crystal": function (c, s, color, theme) {
            var look = SNOW[theme];
            var reach = s * .4;
            c.translate(s / 2, s / 2);
            c.lineCap = "round";
            c.strokeStyle = "rgb(" + look.line + ")";
            c.shadowColor = "rgba(" + look.halo + ",.9)";
            c.shadowBlur = s * .07;
            c.lineWidth = s * .042;
            for (var arm = 0; arm < 6; arm++) {
                c.save(); c.rotate(arm * Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -reach);
                [[.5, .26], [.78, .17]].forEach(function (b) {
                    var up = -reach * b[0];
                    c.moveTo(0, up); c.lineTo(-reach * b[1], up - reach * b[1] * .8);
                    c.moveTo(0, up); c.lineTo(reach * b[1], up - reach * b[1] * .8);
                });
                c.stroke(); c.restore();
            }
            c.beginPath(); c.arc(0, 0, s * .045, 0, Math.PI * 2); c.fillStyle = "rgb(" + look.line + ")"; c.fill();
        },
        // A soft glowing dot in the given color (a "speck" of light).
        speck: function (c, s, color) {
            var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
            g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.3, rgba(color, .95));
            g.addColorStop(.6, rgba(color, .4)); g.addColorStop(1, rgba(color, 0));
            c.fillStyle = g; c.fillRect(0, 0, s, s);
        },
        // A wide, very soft glow (candle light, warm light).
        mote: function (c, s, color) {
            var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
            g.addColorStop(0, rgba(color, .85)); g.addColorStop(.4, rgba(color, .32)); g.addColorStop(1, rgba(color, 0));
            c.fillStyle = g; c.fillRect(0, 0, s, s);
        },
        heart: function (c, s, color) {
            c.translate(s / 2, s / 2 + 2); c.scale(s / 64, s / 64);
            heartPath(c, 1); c.fillStyle = color; c.fill();
            c.beginPath(); c.ellipse(-10, -10, 6, 3.2, -.7, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.4)"; c.fill();
        },
        star: function (c, s, color) {
            c.translate(s / 2, s / 2 + 2); c.scale(s / 64, s / 64);
            starPath(c, 27, 11.5, 5); c.fillStyle = color; c.fill();
            c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = color; c.stroke();
        },
        // A 4-point glint with a faint glow.
        spark: function (c, s, color) {
            c.translate(s / 2, s / 2);
            var g = c.createRadialGradient(0, 0, 0, 0, 0, s * .4);
            g.addColorStop(0, rgba(color, .55)); g.addColorStop(1, rgba(color, 0));
            c.fillStyle = g; c.fillRect(-s / 2, -s / 2, s, s);
            starPath(c, s * .46, s * .07, 4); c.fillStyle = color; c.fill();
        },
        clover: function (c, s, color) {
            c.translate(s / 2, s / 2 - 2); c.scale(s / 64, s / 64);
            c.fillStyle = color;
            for (var i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.translate(0, -12); c.scale(.5, .5); c.rotate(Math.PI); heartPath(c, 1); c.fill(); c.restore(); }
            c.lineWidth = 3.4; c.lineCap = "round"; c.strokeStyle = darken(color, .25);
            c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(4, 16, 9, 26); c.stroke();
        },
        petal: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            var g = c.createLinearGradient(0, -26, 0, 26);
            g.addColorStop(0, lighten(color, .35)); g.addColorStop(1, color);
            c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 12, 25, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = rgba("#ffffff", .35); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 18); c.stroke();
        },
        egg: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            c.beginPath(); c.ellipse(0, 2, 18, 23, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill();
            c.save(); c.clip();
            c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3.4; c.beginPath();
            c.moveTo(-20, 0); for (var i = 0; i < 7; i++) { c.lineTo(-20 + i * 7 + 3.5, i % 2 === 0 ? -5 : 5); } c.stroke();
            c.fillStyle = "rgba(255,255,255,.7)";
            [[-8, -14], [8, -14], [-6, 14], [7, 15]].forEach(function (d) { c.beginPath(); c.arc(d[0], d[1], 2.2, 0, Math.PI * 2); c.fill(); });
            c.restore();
            c.beginPath(); c.ellipse(-7, -8, 3, 6, .4, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.3)"; c.fill();
        },
        confetti: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            c.fillStyle = color; c.fillRect(-22, -9, 44, 18);
            c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-22, -9, 44, 6);
        },
        // Papel picado: a bright paper square with little cut-out diamonds.
        flag: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            c.fillStyle = color; c.fillRect(-24, -17, 48, 34);
            c.globalCompositeOperation = "destination-out";
            [[-14, 0], [0, 0], [14, 0]].forEach(function (d) { c.beginPath(); c.moveTo(d[0], -6); c.lineTo(d[0] + 5, 0); c.lineTo(d[0], 6); c.lineTo(d[0] - 5, 0); c.closePath(); c.fill(); });
            for (var i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * 7, -12.5, 1.6, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(i * 7, 12.5, 1.6, 0, Math.PI * 2); c.fill(); }
            c.globalCompositeOperation = "source-over";
        },
        leaf: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            c.beginPath(); c.moveTo(0, -27); c.bezierCurveTo(23, -14, 24, 12, 0, 27); c.bezierCurveTo(-24, 12, -23, -14, 0, -27);
            c.fillStyle = color; c.fill();
            c.strokeStyle = darken(color, .3); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 27);
            c.moveTo(0, -4); c.lineTo(10, -12); c.moveTo(0, -4); c.lineTo(-10, -12); c.moveTo(0, 10); c.lineTo(9, 3); c.moveTo(0, 10); c.lineTo(-9, 3); c.stroke();
        },
        maple: function (c, s, color) {
            c.translate(s / 2, s / 2 - 1); c.scale(s / 64, s / 64);
            var pts = [[0, -28], [6, -14], [17, -19], [14, -4], [27, -2], [16, 9], [20, 20], [5, 15], [0, 28], [-5, 15], [-20, 20], [-16, 9], [-27, -2], [-14, -4], [-17, -19], [-6, -14]];
            c.beginPath(); pts.forEach(function (p, i) { if (i === 0) { c.moveTo(p[0], p[1]); } else { c.lineTo(p[0], p[1]); } }); c.closePath();
            c.fillStyle = color; c.fill(); c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = color; c.stroke();
            c.strokeStyle = darken(color, .3); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, 28); c.stroke();
        },
        bat: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            c.fillStyle = color; c.strokeStyle = "rgba(180,150,255,.7)"; c.lineWidth = 2; c.lineJoin = "round";
            c.beginPath(); c.moveTo(0, -6); c.lineTo(-4, -14); c.lineTo(-2, -4);
            c.quadraticCurveTo(-14, -16, -30, -8); c.quadraticCurveTo(-24, -2, -26, 8); c.quadraticCurveTo(-16, 2, -10, 8);
            c.quadraticCurveTo(-5, 4, 0, 14); c.quadraticCurveTo(5, 4, 10, 8); c.quadraticCurveTo(16, 2, 26, 8);
            c.quadraticCurveTo(24, -2, 30, -8); c.quadraticCurveTo(14, -16, 2, -4); c.lineTo(4, -14); c.closePath(); c.fill(); c.stroke();
        },
        marigold: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            for (var ring = 0; ring < 2; ring++) {
                var count = ring === 0 ? 12 : 9, rad = ring === 0 ? 19 : 12, w = ring === 0 ? 8.5 : 7;
                c.fillStyle = ring === 0 ? color : lighten(color, .22);
                for (var i = 0; i < count; i++) {
                    c.save(); c.rotate(i * Math.PI * 2 / count + ring * .3); c.beginPath(); c.ellipse(0, -rad, w * .62, w * 1.25, 0, 0, Math.PI * 2); c.fill(); c.restore();
                }
            }
            c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fillStyle = darken(color, .3); c.fill();
        },
        poppy: function (c, s, color) {
            c.translate(s / 2, s / 2); c.scale(s / 64, s / 64);
            c.fillStyle = color;
            for (var i = 0; i < 5; i++) { c.save(); c.rotate(i * Math.PI * 2 / 5); c.beginPath(); c.arc(0, -14, 13, 0, Math.PI * 2); c.fill(); c.restore(); }
            c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fillStyle = "#2b1d1d"; c.fill();
        }
    };

    // ======================================================================================
    //  Stage: the scene that stands on the heatmap, and the glowing squares
    // ======================================================================================
    // A repeating animation is only noticeable when many things repeat together. Every animated piece of a scene gets its
    // own speed (+-20%) and its own starting point, so the cycles drift apart and the scene never looks like a loop.
    var ANIMATED_BASE = { "a-bob": 7, "a-sway": 7, "a-blink": 5, "a-glint": 1.9, "a-twinkle": 6, "a-spark": 6, "a-hop": 14, "a-wag": 8, "a-wave": 10, "a-tip": 14, "a-flicker": 3.4, "a-pulse": 6, "a-flap": 2.6 };
    function desync(scene) {
        Array.prototype.forEach.call(scene.querySelectorAll("*"), function (el) {
            var list = el.classList;
            if (!list || !list.length) { return; }
            for (var i = 0; i < list.length; i++) {
                var base = ANIMATED_BASE[list[i]];
                if (!base) { continue; }
                var duration = base * rand(.8, 1.25);
                el.style.setProperty("--dur", duration.toFixed(2) + "s");
                if (!el.hasAttribute("data-sync")) { el.style.setProperty("--d", (-rand(0, duration)).toFixed(2) + "s"); }
                break;
            }
        });
    }

    function mountStage(def) {
        var heatmap = document.getElementById("heatmap");
        if (!def.scene || !heatmap || !heatmap.parentNode || heatmap.parentNode.classList.contains("holiday-stage")) { return null; }
        var home = heatmap.parentNode;
        var stage = document.createElement("div");
        stage.className = "holiday-stage";
        home.insertBefore(stage, heatmap);
        var scene = document.createElement("div");
        scene.className = "holiday-scene";
        scene.setAttribute("aria-hidden", "true");
        scene.innerHTML = def.scene(kit);
        desync(scene);
        stage.appendChild(scene);
        stage.appendChild(heatmap);

        var squares = heatmap.children;
        Array.prototype.forEach.call(squares, function (square) { square.classList.add("hs-cell"); });
        var picked = [];
        var colors = def.cells || ["#e23246", "#2e9e5b", "#f5b930", "#44c0c9"];
        var wanted = Math.min(def.cellCount || 12, squares.length);
        while (picked.length < wanted) {
            var index = Math.floor(Math.random() * squares.length);
            if (picked.indexOf(index) === -1) { picked.push(index); }
        }
        picked.forEach(function (index, order) {
            var square = squares[index];
            square.classList.add("hs-glow");
            square.style.setProperty("--c", colors[order % colors.length]);
            var cycle = rand(5.5, 9.5);
            square.style.setProperty("--dur", cycle.toFixed(2) + "s");
            square.style.setProperty("--d", (-rand(0, cycle)).toFixed(2) + "s");
        });

        // The scene rises into place instead of making the page jump.
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () { scene.classList.add("is-open"); });
        });
        // Once it has finished opening, things thrown from the scene may leave its box (a snowball landing on the heatmap).
        var readyTimer = window.setTimeout(function () { scene.classList.add("is-ready"); }, 1250);
        onStop(function () { window.clearTimeout(readyTimer); });

        onStop(function () {
            Array.prototype.forEach.call(heatmap.children, function (square) {
                square.classList.remove("hs-cell", "hs-glow");
                square.style.removeProperty("--c");
                square.style.removeProperty("--d");
                square.style.removeProperty("--dur");
            });
            home.insertBefore(heatmap, stage);
            stage.remove();
        });
        return scene;
    }

    // The heatmap keeps its blues and gains the holiday's colors. The page paints every square at random from a six-step scale
    // (--heat-0 to --heat-5): three steps stay the page's own neutral and blues, and three become holiday accents. A definition
    // can give the accents itself as heat: { light: [6 colors], dark: [6 colors] } (steps 2, 4 and 5 are used, so make those the
    // boldest colors of the day); without one, the first three cells colors are used.
    var PAGE_HEAT = {
        light: ["#F2F2F2", "#C9EEF0", "#8FDCE2", "#44C0C9", "#00A6D6", "#1F3F8F"],
        dark: ["#1B2431", "#173E47", "#1F7C86", "#44C0C9", "#00A6D6", "#7494F5"]
    };
    function heatAccents(def) {
        if (def.heat) {
            var h = def.heat;
            return { light: [h.light[2], h.light[4], h.light[5]], dark: [(h.dark || h.light)[2], (h.dark || h.light)[4], (h.dark || h.light)[5]] };
        }
        var base = def.cells;
        if (!base || !base.length) { return null; }
        function pick(i) { return base[i % base.length]; }
        return { light: [pick(0), pick(1), pick(2)], dark: [darken(pick(0), .1), darken(pick(1), .1), darken(pick(2), .1)] };
    }
    // Share of the squares kept blank so the colors have room between them. The page reads it every time it repaints a square
    // (window.heatmapBlankShare in portfolio.js); the squares already on screen are thinned out here to match. With six steps
    // picked evenly, 0.4 blank plus the blank step's own share leaves about half of the grid empty.
    var HEAT_BLANK_SHARE = 0.4;
    var BLANK_SQUARE = "var(--heat-0, #F2F2F2)";
    function thinHeat() {
        window.heatmapBlankShare = HEAT_BLANK_SHARE;
        Array.prototype.forEach.call(heatmapElement().children, function (square) {
            if (Math.random() < HEAT_BLANK_SHARE) { square.style.backgroundColor = BLANK_SQUARE; }
        });
        onStop(function () { window.heatmapBlankShare = 0; });
    }
    function mountHeat(def) {
        if (!heatmapElement()) { return; }
        thinHeat();
        var accents = heatAccents(def);
        if (!accents) { return; }
        function scale(page, add) { return [page[0], add[0], page[3], add[1], page[4], add[2]]; }
        function vars(list) { return list.map(function (color, i) { return "--heat-" + i + ": " + color + ";"; }).join(" "); }
        addStyles("#heatmap { " + vars(scale(PAGE_HEAT.light, accents.light)) + " }\n:root[data-theme=\"dark\"] #heatmap { " + vars(scale(PAGE_HEAT.dark, accents.dark)) + " }");
    }

    // A very soft wash of color in the corners of the screen, behind the text.
    function mountGlow(glow) {
        if (!glow) { return; }
        function wash(c) {
            return "radial-gradient(60vmax 46vmax at 0% 0%, " + c[0] + ", transparent 70%)," +
                "radial-gradient(56vmax 44vmax at 100% 0%, " + c[1] + ", transparent 70%)," +
                "radial-gradient(60vmax 46vmax at 100% 100%, " + c[2] + ", transparent 70%)," +
                "radial-gradient(52vmax 42vmax at 0% 100%, " + c[3] + ", transparent 70%)";
        }
        // Dark mode keeps the page's own dark background: no colored wash in the corners (a holiday's glow.dark is not used).
        addStyles(".holiday-glow { background: " + wash(glow.light) + "; }\n:root[data-theme=\"dark\"] .holiday-glow { display: none; }");
        var node = document.createElement("div");
        node.className = "holiday-glow";
        node.setAttribute("aria-hidden", "true");
        document.body.appendChild(node);
        track(node);
    }


    // ======================================================================================
    //  Heatmap lighting: a flash of color on the squares near a point
    // ======================================================================================
    var cellCache = null;
    function heatmapElement() { return document.getElementById("heatmap"); }

    // Where every square is on screen (re-measured when the page has moved).
    function cellInfo() {
        var heat = heatmapElement();
        if (!heat) { return null; }
        var box = heat.getBoundingClientRect();
        var key = Math.round(box.left) + "," + Math.round(box.top) + "," + heat.children.length;
        var now = performance.now();
        if (cellCache && cellCache.key === key && now - cellCache.time < 700) { return cellCache; }
        var list = Array.prototype.map.call(heat.children, function (el) {
            var r = el.getBoundingClientRect();
            return { el: el, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
        });
        cellCache = { key: key, time: now, list: list, box: box };
        return cellCache;
    }

    // Animations that belong to the running holiday are remembered so stop() can cancel them.
    function keep(animation) {
        if (!session) { return animation; }
        var mine = session;
        mine.anims.push(animation);
        var drop = function () { var i = mine.anims.indexOf(animation); if (i !== -1) { mine.anims.splice(i, 1); } };
        animation.addEventListener("finish", drop);
        animation.addEventListener("cancel", drop);
        return animation;
    }

    function flashCell(el, color, peak, ms, delay) {
        if (!el.animate || !el.classList.contains("hs-cell")) { return; }
        var now = performance.now();
        if (el._hsFlash && now - el._hsFlash < 240) { return; }
        el._hsFlash = now;
        var glow = "0 0 8px " + color;
        try {
            keep(el.animate([
                { opacity: 0, backgroundColor: color, boxShadow: glow },
                { opacity: peak, backgroundColor: color, boxShadow: glow, offset: .22 },
                { opacity: 0, backgroundColor: color, boxShadow: glow }
            ], { duration: ms, delay: delay || 0, easing: "ease-out", pseudoElement: "::after", fill: "backwards" }));
        } catch (error) { /* older browsers: no flash, nothing else changes */ }
    }

    // Light the squares around a screen point, the closest first, like a ripple.
    //   options: color, radius (px, default 90), peak (0..1, default .6), ms (default 900), spread (ms of delay per px, default 3.5)
    P.flashCells = function (x, y, options) {
        var info = cellInfo();
        if (!info) { return; }
        var o = options || {};
        var radius = o.radius || 90;
        info.list.forEach(function (cell) {
            var d = Math.sqrt((cell.x - x) * (cell.x - x) + (cell.y - y) * (cell.y - y));
            if (d > radius) { return; }
            var closeness = 1 - d / radius;
            flashCell(cell.el, o.color || "#ffffff", (o.peak || .6) * (.35 + .65 * closeness), o.ms || 900, d * (o.spread === undefined ? 3.5 : o.spread));
        });
    };
    // Light only the square under a screen point.
    P.flashCellAt = function (x, y, color, peak, ms) {
        var info = cellInfo();
        if (!info) { return false; }
        for (var i = 0; i < info.list.length; i++) {
            var c = info.list[i];
            if (Math.abs(x - c.x) <= c.w / 2 + 1 && Math.abs(y - c.y) <= c.h / 2 + 1) { flashCell(c.el, color, peak || .7, ms || 900, 0); return true; }
        }
        return false;
    };

    // ======================================================================================
    //  The scene API: what a holiday's run(scene, kit, api) uses to bring the scene to life
    //
    //    api.sleep(ms)                       a pause (use with await)
    //    api.loop(fn, [minMs, maxMs])        call fn now and then at random gaps (pauses with the tab); returns a stop function
    //    api.rand(a, b), api.pick(list), api.chance(p)
    //    api.actor("id")                     a kid made with kit.kid(x, { id: "id", ... }), see below
    //    api.fly({ from:[x,y], to:[x,y], lift, ms, html, fadeFrom, shrink, spin })   something thrown in an arc; resolves on arrival
    //    api.arc(from, to, lift, u)          a point {x, y} on that arc (u from 0 to 1), to see what it passes
    //    api.puff(x, y, { html, ms, grow })  a little puff
    //    api.burst(x, y, { n, colors, html, size, angle, speed, gravity, ms })   a spray of little pieces (snow, confetti, candy, leaves) that falls back
    //    api.heat()                          the heatmap's box in scene units { left, top, right, bottom }, or null
    //    api.flash(x, y, { color, radius, peak, ms })   light the heatmap squares near a scene point
    //    api.play(el, frames, options)       Element.animate that is cleaned up when the holiday stops; api.animate(...) resolves when done
    //    api.toScene(clientX, clientY), api.toClient(x, y)
    //    api.reduced                          true when the visitor asked for less motion (run() is not called then)
    //
    //  Actors (kids). Every method returns a promise, so scenes read like a script:  await kid.run(180); await kid.duck();
    //    x, facing (1 right / -1 left), home, busy (yours to use as a flag)
    //    run(toX, {speed, dust})  face(side)  duck(ms)  hop(height, ms)  scoop(ms)  wave(ms)  cheer(ms)  dance(ms)
    //    throwBall({ms, onRelease})  hideBall()  showBall()  flinch()  fall(ms)
    //    point("head" | "hand" | "body")   where that part is now, in scene units
    // ======================================================================================
    var SVGNS = "http://www.w3.org/2000/svg";

    function makeApi(scene) {
        var mine = session;
        var svg = scene.querySelector("svg");
        var actors = {};
        function alive() { return session === mine && !mine.dead; }
        function noop() {}

        function toScene(clientX, clientY) {
            var m = svg.getScreenCTM();
            if (!m) { return { x: 0, y: 0 }; }
            var p = svg.createSVGPoint();
            p.x = clientX; p.y = clientY;
            var q = p.matrixTransform(m.inverse());
            return { x: q.x, y: q.y };
        }
        function toClient(x, y) {
            var m = svg.getScreenCTM();
            if (!m) { return { x: 0, y: 0 }; }
            var p = svg.createSVGPoint();
            p.x = x; p.y = y;
            var q = p.matrixTransform(m);
            return { x: q.x, y: q.y };
        }

        function play(el, frames, options) { return keep(el.animate(frames, options)); }
        function animate(el, frames, options) {
            return new Promise(function (resolve) {
                if (!alive() || !el) { return; }
                var a;
                try { a = play(el, frames, options); } catch (error) { resolve(); return; }
                a.finished.then(function () { if (alive()) { resolve(); } }, noop);
            });
        }
        // Animate and keep the end state as the element's own transform (so it stays where it ended).
        function animateTo(el, frames, options, endTransform) {
            return new Promise(function (resolve) {
                if (!alive() || !el) { return; }
                var settings = {}; for (var key in options) { settings[key] = options[key]; }
                settings.fill = "forwards";
                var a;
                try { a = play(el, frames, settings); } catch (error) { resolve(); return; }
                a.finished.then(function () { if (!alive()) { return; } el.style.transform = endTransform; a.cancel(); resolve(); }, noop);
            });
        }
        function sleep(ms) {
            return new Promise(function (resolve) {
                if (!alive()) { return; }
                var id = window.setTimeout(function () { delete mine.timers[id]; if (alive()) { resolve(); } }, ms);
                mine.timers[id] = true;
            });
        }
        function later(ms, fn) { sleep(ms).then(fn); }

        function loop(fn, gap) {
            var stopped = false;
            function schedule() {
                if (stopped || !alive()) { return; }
                var id = window.setTimeout(function () {
                    delete mine.timers[id];
                    if (stopped || !alive()) { return; }
                    if (document.hidden) { waitUntilVisible(); return; }
                    try {
                        var result = fn();
                        if (result && result.catch) { result.catch(function (error) { console.error(error); }); }
                    } catch (error) { console.error(error); }
                    schedule();
                }, rand(gap[0], gap[1]));
                mine.timers[id] = true;
            }
            function waitUntilVisible() {
                var back = function () {
                    if (document.hidden) { return; }
                    document.removeEventListener("visibilitychange", back);
                    schedule();
                };
                document.addEventListener("visibilitychange", back);
                mine.stops.push(function () { document.removeEventListener("visibilitychange", back); });
            }
            schedule();
            return function () { stopped = true; };
        }

        function arc(from, to, lift, u) {
            return { x: from[0] + (to[0] - from[0]) * u, y: from[1] + (to[1] - from[1]) * u - 4 * (lift || 0) * u * (1 - u) };
        }
        function fly(o) {
            return new Promise(function (resolve) {
                if (!alive()) { return; }
                var g = document.createElementNS(SVGNS, "g");
                var heading = o.to[0] >= o.from[0] ? 1 : -1;
                // the default snowball leaves a short fading trail behind it (pass your own html to draw something else)
                g.innerHTML = o.html || ('<circle class="ln-thin ln-paper" style="stroke-width:.5;opacity:.5" cx="' + (-5.6 * heading) + '" r="1.7"/>' +
                    '<circle class="ln-thin ln-paper" style="stroke-width:.5;opacity:.3" cx="' + (-9.8 * heading) + '" r="1.1"/>' +
                    '<circle class="ln" style="fill:#fff" r="2.8"/>');
                svg.appendChild(g);
                var steps = 20, frames = [];
                for (var i = 0; i <= steps; i++) {
                    var u = i / steps, p = arc(o.from, o.to, o.lift, u);
                    var fade = o.fadeFrom !== undefined && u > o.fadeFrom ? 1 - (u - o.fadeFrom) / (1 - o.fadeFrom) : 1;
                    frames.push({
                        transform: "translate(" + p.x.toFixed(2) + "px," + p.y.toFixed(2) + "px) rotate(" + ((o.spin || 0) * u).toFixed(1) + "deg) scale(" + (1 - (o.shrink || 0) * u).toFixed(3) + ")",
                        opacity: fade, offset: u
                    });
                }
                var a = play(g, frames, { duration: o.ms || 1200, easing: "linear", fill: "both" });
                a.finished.then(function () { if (g.parentNode) { g.parentNode.removeChild(g); } if (alive()) { resolve(); } }, noop);
            });
        }
        function puff(x, y, o) {
            o = o || {};
            var outer = document.createElementNS(SVGNS, "g");
            outer.setAttribute("transform", "translate(" + x + " " + y + ")");
            var inner = document.createElementNS(SVGNS, "g");
            inner.style.transformBox = "fill-box"; inner.style.transformOrigin = "center";
            inner.innerHTML = o.html || '<circle class="ln-thin ln-paper" cx="-2.6" cy="1" r="2.3"/><circle class="ln-thin ln-paper" cx="2.2" cy="-1.6" r="2.7"/><circle class="ln-thin ln-paper" cx=".2" cy="2.3" r="2.1"/>';
            outer.appendChild(inner);
            svg.appendChild(outer);
            return animate(inner, [{ opacity: .95, transform: "scale(.4)" }, { opacity: 0, transform: "scale(" + (o.grow || 1.8) + ")" }], { duration: o.ms || 650, easing: "ease-out" })
                .then(function () { if (outer.parentNode) { outer.parentNode.removeChild(outer); } });
        }

        // A spray of little pieces thrown out from a point and falling back (snow, confetti, candy, leaves, sparks...).
        //   options: n (default 9), colors (fills; default snow), html (your own piece, drawn around 0,0), size [min,max],
        //            angle [fromDeg, toDeg] (default upward fan, -165..-15), speed [min,max] units/s, gravity, ms
        function burst(x, y, o) {
            o = o || {};
            var n = o.n || 9, ms = o.ms || 760, gravity = o.gravity || 120;
            var colors = o.colors || ["#ffffff", "#e3f3ff"];
            var angles = o.angle || [-165, -15], speeds = o.speed || [24, 58], sizes = o.size || [.9, 1.8];
            for (var i = 0; i < n; i++) {
                var a = rand(angles[0], angles[1]) * Math.PI / 180, v = rand(speeds[0], speeds[1]);
                var piece = document.createElementNS(SVGNS, "g");
                piece.innerHTML = o.html || ('<circle class="ln-thin" style="fill:' + colors[i % colors.length] + ';stroke-width:.45" r="' + rand(sizes[0], sizes[1]).toFixed(2) + '"/>');
                svg.appendChild(piece);
                var frames = [];
                for (var k = 0; k <= 9; k++) {
                    var u = k / 9, t = u * ms / 1000;
                    frames.push({ transform: "translate(" + (x + Math.cos(a) * v * t).toFixed(2) + "px," + (y + Math.sin(a) * v * t + .5 * gravity * t * t).toFixed(2) + "px) scale(" + (1 - .45 * u).toFixed(2) + ")",
                        opacity: u < .55 ? 1 : 1 - (u - .55) / .45, offset: u });
                }
                (function (el) {
                    var run = play(el, frames, { duration: ms, easing: "linear", fill: "both" });
                    run.finished.then(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, noop);
                })(piece);
            }
        }
        // A tiny puff of dust at the feet while someone runs.
        function dust(x, y, side) {
            var el = document.createElementNS(SVGNS, "g");
            el.innerHTML = '<circle class="hs-dust" r="1.6"/>';
            svg.appendChild(el);
            var run = play(el, [{ transform: "translate(" + x + "px," + y + "px) scale(.7)", opacity: .38 },
                { transform: "translate(" + (x - side * 4) + "px," + (y - 3.2) + "px) scale(1.9)", opacity: 0 }], { duration: 520, easing: "ease-out", fill: "both" });
            run.finished.then(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, noop);
        }
        function every(ms, fn) {
            var id = window.setInterval(function () { if (alive()) { fn(); } }, ms);
            mine.timers[id] = true;
            return function () { window.clearInterval(id); delete mine.timers[id]; };
        }

        function heat() {
            var h = heatmapElement();
            if (!h) { return null; }
            var b = h.getBoundingClientRect();
            var a = toScene(b.left, b.top), z = toScene(b.right, b.bottom);
            return { left: a.x, top: a.y, right: z.x, bottom: z.y };
        }
        function flash(x, y, o) { var c = toClient(x, y); P.flashCells(c.x, c.y, o); }

        // ---- actors ----
        function makeActor(g) {
            function q(selector) { return g.querySelector(selector); }
            var parts = {
                flip: q(".kid-flip"), lean: q(".kid-lean"), squash: q(".kid-squash"), legA: q(".kid-leg-a"), legB: q(".kid-leg-b"),
                armF: q(".kid-arm-f"), armB: q(".kid-arm-b"), held: q(".kid-held"), hand: q(".kid-mitt-f"), head: q(".kid-head"), torso: q(".kid-torso")
            };
            var home = parseFloat(g.getAttribute("data-x")) || 0;
            var dir0 = parseFloat(g.getAttribute("data-dir")) || 1;
            var fa = parseFloat(g.getAttribute("data-fa")) || 0, ba = parseFloat(g.getAttribute("data-ba")) || 0;
            var flipState = 1, offset = 0;
            var actor = { el: g, home: home, busy: false };
            Object.defineProperty(actor, "x", { get: function () { return home + offset; } });
            Object.defineProperty(actor, "facing", { get: function () { return dir0 * flipState; } });

            function rot(deg, at, easing) { var f = { transform: "rotate(" + deg + "deg)" }; if (at !== undefined) { f.offset = at; } if (easing) { f.easing = easing; } return f; }
            var REST = function (at) { var f = { transform: "none" }; if (at !== undefined) { f.offset = at; } return f; };
            var up = function (a, extra) { return -((165 + (extra || 0)) - a); };   // how far an arm turns from its resting angle a to point up

            actor.face = function (side) {
                if (side === actor.facing) { return Promise.resolve(); }
                var from = flipState;
                flipState = -flipState;
                return animateTo(parts.flip, [{ transform: "scaleX(" + from + ")" }, { transform: "scaleX(.08)", offset: .5 }, { transform: "scaleX(" + flipState + ")" }],
                    { duration: 170 }, "scaleX(" + flipState + ")");
            };

            actor.run = function (toX, o) {
                o = o || {};
                var dx = toX - actor.x;
                if (Math.abs(dx) < 1.5) { return Promise.resolve(); }
                var ms = Math.max(380, Math.abs(dx) / (o.speed || 72) * 1000);
                return actor.face(dx > 0 ? 1 : -1).then(function () {
                    var from = offset, to = offset + dx;
                    var stride = { duration: 200, iterations: Infinity, direction: "alternate", easing: "ease-in-out" };
                    var loops = [play(parts.legA, [rot(-34), rot(34)], stride), play(parts.legB, [rot(34), rot(-34)], stride)];
                    if (parts.armF) { loops.push(play(parts.armF, [rot(40), rot(-40)], stride)); }
                    if (parts.armB) { loops.push(play(parts.armB, [rot(-40), rot(40)], stride)); }
                    loops.push(play(parts.lean, [{ transform: "rotate(7deg) translateY(0)" }, { transform: "rotate(7deg) translateY(-1.6px)" }],
                        { duration: 100, iterations: Infinity, direction: "alternate", easing: "ease-out" }));
                    var side = dx > 0 ? 1 : -1, began = performance.now();
                    var stopDust = (o.dust === false || (o.speed && o.speed < 40)) ? noop : every(140, function () {
                        var progress = Math.min(1, (performance.now() - began) / ms);
                        dust(home + from + dx * progress - side * 5, 49.4, side);
                    });
                    return animateTo(g, [{ transform: "translateX(" + from + "px)" }, { transform: "translateX(" + to + "px)" }],
                        { duration: ms, easing: "cubic-bezier(.35,.05,.6,.95)" }, "translateX(" + to + "px)").then(function () {
                        offset = to;
                        stopDust();
                        loops.forEach(function (l) { l.cancel(); });
                    });
                });
            };

            actor.duck = function (ms) {
                var crouch = "scale(1.1,.56)";
                return animate(parts.squash, [{ transform: "none" }, { transform: crouch, offset: .18 }, { transform: crouch, offset: .8 }, { transform: "none" }],
                    { duration: ms || 1000, easing: "ease-in-out" });
            };
            actor.hop = function (height, ms) {
                return animate(parts.squash, [{ transform: "none" }, { transform: "scale(1.08,.88)", offset: .16 },
                    { transform: "translateY(" + (-(height || 7)) + "px)", offset: .55, easing: "ease-in" }, { transform: "none" }], { duration: ms || 480, easing: "ease-out" });
            };
            actor.hideBall = function () { if (parts.held) { parts.held.style.opacity = "0"; } };
            actor.showBall = function () {
                if (!parts.held) { return Promise.resolve(); }
                parts.held.style.opacity = "";
                return animate(parts.held, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 320, easing: "ease-out" });
            };
            actor.scoop = function (ms) {
                ms = ms || 900;
                var crouch = "scale(1.08,.62)";
                if (parts.armF) { play(parts.armF, [rot(0, 0), rot(50, .3), rot(50, .55), rot(0, 1)], { duration: ms, easing: "ease-in-out" }); }
                return animate(parts.squash, [{ transform: "none" }, { transform: crouch, offset: .3 }, { transform: crouch, offset: .55 }, { transform: "none" }],
                    { duration: ms, easing: "ease-in-out" }).then(function () { return actor.showBall(); });
            };
            actor.throwBall = function (o) {
                o = o || {};
                var ms = o.ms || 1100;
                later(ms * .5, function () { actor.hideBall(); if (o.onRelease) { o.onRelease(); } });
                play(parts.lean, [rot(0, 0), rot(-5, .3), rot(-5, .4), rot(9, .52), rot(3, .7), rot(0, 1)], { duration: ms, easing: "ease-in-out" });
                return animate(parts.armF, [rot(0, 0), rot(96, .3), rot(96, .4), rot(-34, .52), rot(-22, .68), rot(0, 1)], { duration: ms, easing: "ease-in-out" });
            };
            actor.flinch = function () {
                return animate(parts.lean, [REST(0), rot(-7, .2), rot(2, .55), REST(1)], { duration: 650, easing: "ease-out" });
            };
            // Knocked down: sits in the snow for a moment, then pops back up (it does not topple onto its neighbors).
            actor.fall = function (ms) {
                ms = ms || 1900;
                var sit = "scale(1.14,.5)";
                play(parts.lean, [REST(0), rot(-20, .14, "ease-in"), rot(-20, .72), rot(4, .88), REST(1)], { duration: ms, easing: "ease-out" });
                return animate(parts.squash, [{ transform: "none" }, { transform: sit, offset: .14, easing: "ease-in" }, { transform: sit, offset: .72 },
                    { transform: "translateY(-4px)", offset: .86 }, { transform: "none" }], { duration: ms, easing: "ease-out" });
            };
            actor.wave = function (ms) {
                ms = ms || 1500;
                var top = up(fa, -15), a = rot(top, .2);
                play(parts.armF, [rot(0, 0), a, rot(top + 16, .35), rot(top - 10, .5), rot(top + 16, .65), rot(top - 10, .8), rot(0, 1)], { duration: ms, easing: "ease-in-out" });
                return sleep(ms);
            };
            actor.cheer = function (ms) {
                ms = ms || 1300;
                if (parts.armF) { play(parts.armF, [rot(0, 0), rot(up(fa), .18), rot(up(fa, -14), .4), rot(up(fa), .6), rot(up(fa, -14), .8), rot(0, 1)], { duration: ms, easing: "ease-in-out" }); }
                if (parts.armB) { play(parts.armB, [rot(0, 0), rot(up(ba), .18), rot(up(ba, -14), .45), rot(up(ba), .65), rot(up(ba, -14), .85), rot(0, 1)], { duration: ms, easing: "ease-in-out" }); }
                return actor.hop(8, ms * .4).then(function () { return actor.hop(8, ms * .4); });
            };
            actor.dance = function (ms) {
                ms = ms || 3000;
                var beat = { duration: 380, iterations: Infinity, direction: "alternate", easing: "ease-in-out" };
                var loops = [play(parts.lean, [rot(-8), rot(8)], beat),
                    play(parts.squash, [{ transform: "none" }, { transform: "translateY(-2.4px)" }], { duration: 190, iterations: Infinity, direction: "alternate", easing: "ease-out" })];
                if (parts.armF) { loops.push(play(parts.armF, [rot(0), rot(up(fa, -40))], beat)); }
                if (parts.armB) { loops.push(play(parts.armB, [rot(up(ba, -40)), rot(0)], beat)); }
                return sleep(ms).then(function () { loops.forEach(function (l) { l.cancel(); }); });
            };
            actor.point = function (what) {
                var el = what === "hand" ? parts.hand : what === "head" ? parts.head : parts.torso;
                var r = el.getBoundingClientRect();
                return toScene(r.left + r.width / 2, r.top + r.height / 2);
            };
            // A small idle gesture (sway, arm swing, a little bounce, shifting feet) so nobody ever stands frozen between actions.
            // The engine calls this by itself for every kid that has an id; calm = much smaller and slower.
            actor.fidget = function (calm) {
                if (actor.active > 0 || actor.busy) { return Promise.resolve(); }
                var pick = Math.floor(Math.random() * (calm ? 2 : 4)), p;
                if (pick === 0) {
                    var a = calm ? 2.4 : 5;
                    p = animate(parts.lean, [REST(0), rot(-a, .3), rot(a, .65), REST(1)], { duration: calm ? 1700 : 950, easing: "ease-in-out" });
                } else if (pick === 1) {
                    var d = calm ? 8 : 18;
                    p = parts.armF ? animate(parts.armF, [rot(0, 0), rot(-d, .35), rot(d * .5, .7), rot(0, 1)], { duration: calm ? 1500 : 800, easing: "ease-in-out" }) : sleep(300);
                } else if (pick === 2) {
                    p = animate(parts.squash, [{ transform: "none" }, { transform: "translateY(-2px)", offset: .25 }, { transform: "none", offset: .5 },
                        { transform: "translateY(-2px)", offset: .75 }, { transform: "none" }], { duration: 540, easing: "ease-out" });
                } else {
                    p = animate(parts.squash, [{ transform: "none" }, { transform: "scale(1.05,.92)", offset: .2 }, { transform: "none", offset: .45 },
                        { transform: "scale(1.05,.92)", offset: .65 }, { transform: "none" }], { duration: 660, easing: "ease-in-out" });
                }
                actor.active++;
                var done = function () { actor.active = Math.max(0, actor.active - 1); };
                p.then(done, done);
                return p;
            };
            // Count the actions in progress so the idle fidgets never fight with them.
            actor.active = 0;
            ["face", "run", "duck", "hop", "scoop", "throwBall", "flinch", "fall", "wave", "cheer", "dance"].forEach(function (name) {
                var original = actor[name];
                actor[name] = function () {
                    actor.active++;
                    var result = original.apply(actor, arguments);
                    var done = function () { actor.active = Math.max(0, actor.active - 1); };
                    result.then(done, done);
                    return result;
                };
            });
            return actor;
        }

        function actorList() {
            var list = [];
            Array.prototype.forEach.call(scene.querySelectorAll(".kid-mv[data-kid]"), function (g) {
                var id = g.getAttribute("data-kid");
                if (id && actor(id)) { list.push(actor(id)); }
            });
            return list;
        }
        function actor(id) {
            if (!actors[id]) {
                var g = scene.querySelector('.kid-mv[data-kid="' + id + '"]');
                if (!g) { return null; }
                actors[id] = makeActor(g);
                actors[id].id = id;
            }
            return actors[id];
        }

        return {
            svg: svg, scene: scene, reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            rand: rand, pick: function (list) { return list[Math.floor(Math.random() * list.length)]; }, chance: function (p) { return Math.random() < p; },
            sleep: sleep, loop: loop, play: play, animate: animate, actor: actor, actorList: actorList,
            arc: arc, fly: fly, puff: puff, burst: burst, heat: heat, flash: flash, toScene: toScene, toClient: toClient
        };
    }

    // Squares of the heatmap twinkle in the holiday colors on their own, so the heatmap is never still.
    function startTwinkle(def, tone) {
        if (!def.cells || !heatmapElement() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
        var mine = session, calm = tone === "calm";
        function next() {
            if (session !== mine || mine.dead) { return; }
            var id = window.setTimeout(function () {
                delete mine.timers[id];
                if (session !== mine || mine.dead) { return; }
                var info = document.hidden ? null : cellInfo();
                if (info && info.list.length) {
                    var count = calm ? 1 : (Math.random() < .4 ? 3 : 1);
                    for (var i = 0; i < count; i++) {
                        var cell = info.list[Math.floor(Math.random() * info.list.length)];
                        flashCell(cell.el, def.cells[Math.floor(Math.random() * def.cells.length)], calm ? .4 : .66, calm ? 1900 : 1400, i * 170);
                    }
                }
                next();
            }, calm ? rand(1800, 4200) : rand(500, 1400));
            mine.timers[id] = true;
        }
        next();
    }

    function startFidgets(api, tone) {
        var calm = tone === "calm";
        api.actorList().forEach(function (kid) {
            api.loop(function () { return kid.fidget(calm); }, calm ? [2400, 5600] : [800, 2200]);
        });
    }

    // ======================================================================================
    //  Ambient particles + fireworks: one canvas, one animation loop
    //
    //  ambient: {
    //    count: { divisor: 15000, min: 45, max: 80, mobileMin: 22, mobileMax: 36 },   // roughly one particle per divisor px of screen
    //    wind: 0..1,        how much the wind pushes sideways (default .5)
    //    pointer: true,     particles slip away from the mouse (default true)
    //    kinds: [{
    //      shape: "heart",                      one of the names in SHAPES, or pass draw: function (ctx, size, color, theme)
    //      colors: ["#ff5d8f", ...]             hex colors; or { light: [...], dark: [...] } (same length)
    //      weight: 3,                           how common this kind is
    //      size: [10, 20], speed: [20, 35],     pixels, and pixels per second
    //      alpha: [.4, .7], sway: [6, 14],      opacity, and sideways wobble (px/s)
    //      motion: "fall" | "rise" | "drift" | "fly",
    //      spin: .4,                            greatest spin in radians per second (omit for none)
    //      tumble: true,                        flips over like confetti
    //      twinkle: .1,                         how much the opacity shimmers (0..1)
    //      depth: .6,                           0..1, how strongly wind and scrolling move it
    //      spriteSize: 64                       resolution of the cached image
    //    }]
    //  }
    // ======================================================================================
    function startCanvas(def) {
        var amb = def.ambient || null;
        var fw = def.fireworks || null;
        if (!amb && !fw) { return; }

        var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        var canHover = window.matchMedia("(hover: hover)").matches;
        var canvas = document.createElement("canvas");
        canvas.className = "holiday-canvas";
        canvas.setAttribute("aria-hidden", "true");
        var ctx = canvas.getContext("2d");
        if (!ctx) { return; }
        document.body.appendChild(canvas);
        track(canvas);

        var viewWidth = 0, viewHeight = 0, pixelRatio = 1;
        var themeAmount = root.getAttribute("data-theme") === "dark" ? 1 : 0;
        var themeFade = null;
        var quality = 1, slowFrames = 0, lastTime = 0, frameId = 0;
        var pointer = { active: false, x: 0, y: 0 };
        var scrollPosition = window.scrollY || 0;
        var particles = [];
        var kinds = amb ? amb.kinds : [];
        var totalWeight = kinds.reduce(function (sum, k) { return sum + (k.weight || 1); }, 0);
        var windScale = amb && amb.wind !== undefined ? amb.wind : .5;
        var spriteCache = {};

        function kindColors(kind, theme) {
            var colors = kind.colors || ["#ffffff"];
            if (Array.isArray(colors)) { return colors; }
            return colors[theme] || colors.light;
        }
        function isThemed(kind) { return !!kind.colors && !Array.isArray(kind.colors) || /^snow-/.test(kind.shape || ""); }

        function getSprite(kind, ci, theme) {
            var colors = kindColors(kind, theme);
            var color = colors[ci % colors.length];
            var key = (kind.shape || "custom") + "|" + color + "|" + theme + "|" + (kind.spriteSize || 64);
            if (!spriteCache[key]) {
                var painter = kind.draw || SHAPES[kind.shape];
                spriteCache[key] = makeSprite(kind.spriteSize || 64, function (c, s) { painter(c, s, color, theme); });
            }
            return spriteCache[key];
        }

        function pickKind() {
            var roll = Math.random() * totalWeight;
            for (var i = 0; i < kinds.length; i++) {
                roll -= (kinds[i].weight || 1);
                if (roll <= 0) { return kinds[i]; }
            }
            return kinds[kinds.length - 1];
        }

        function targetCount() {
            var c = amb.count || {};
            var perScreen = Math.round(viewWidth * viewHeight / (c.divisor || 15000));
            return viewWidth < 700
                ? Math.min(Math.max(perScreen, c.mobileMin || 20), c.mobileMax || 34)
                : Math.min(Math.max(perScreen, c.min || 40), c.max || 80);
        }

        function createParticle(anywhere) {
            var kind = pickKind();
            var p = {
                kind: kind,
                ci: Math.floor(Math.random() * kindColors(kind, "light").length),
                x: rand(0, viewWidth),
                size: between(kind.size, [8, 14]),
                speed: between(kind.speed, [20, 30]),
                alpha: between(kind.alpha, [.5, .7]),
                sway: between(kind.sway, [6, 12]),
                swaySpeed: rand(.6, 1.5),
                phase: rand(0, Math.PI * 2),
                angle: kind.spin !== undefined ? rand(0, Math.PI * 2) : 0,
                spin: kind.spin ? rand(-kind.spin, kind.spin) : 0,
                tumble: rand(0, Math.PI * 2),
                tumbleRate: kind.tumble ? rand(1.4, 3) : 0,
                shimmer: rand(0, Math.PI * 2),
                depth: kind.depth !== undefined ? kind.depth : .6,
                pushX: 0, pushY: 0
            };
            var motion = kind.motion || "fall";
            if (motion === "fall") { p.y = anywhere ? rand(0, viewHeight) : -p.size * 3 - rand(0, viewHeight * .3); }
            else if (motion === "rise") { p.y = anywhere ? rand(0, viewHeight) : viewHeight + p.size * 2 + rand(0, viewHeight * .3); }
            else if (motion === "drift") { p.y = rand(0, viewHeight); }
            else if (motion === "fly") {
                p.dir = Math.random() < .5 ? -1 : 1;
                p.baseY = rand(.08, .6) * viewHeight;
                p.amp = rand(10, 40);
                p.wait = anywhere ? 0 : rand(0, 5);
                p.x = anywhere ? rand(0, viewWidth) : (p.dir > 0 ? -p.size * 2 : viewWidth + p.size * 2);
                p.y = p.baseY;
            }
            return p;
        }

        function fillParticles() {
            if (!amb) { return; }
            var wanted = Math.round(targetCount() * quality);
            while (particles.length < wanted) { particles.push(createParticle(true)); }
            if (particles.length > wanted) { particles.length = wanted; }
        }

        function stepParticles(seconds, time) {
            var scrollNow = window.scrollY || 0;
            var scrolled = scrollNow - scrollPosition;
            scrollPosition = scrollNow;
            // The wind slowly changes strength and direction; every so often a gust leans on it.
            var wind = (Math.sin(time * .00021) * 18 + Math.sin(time * .00067 + 1.3) * 9 +
                Math.max(0, Math.sin(time * .00041 + 2)) * Math.max(0, Math.sin(time * .0011)) * 32) * windScale;
            var decay = Math.exp(-1.7 * seconds);
            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                var kind = p.kind;
                var motion = kind.motion || "fall";
                var sway = Math.cos(time * .001 * p.swaySpeed + p.phase) * p.sway;

                if (motion === "fly") {
                    if (p.wait > 0) { p.wait -= seconds; continue; }
                    p.x += p.dir * p.speed * seconds;
                    p.y = p.baseY + Math.sin(time * .0012 * p.swaySpeed + p.phase) * p.amp;
                    if ((p.dir > 0 && p.x > viewWidth + p.size * 2) || (p.dir < 0 && p.x < -p.size * 2)) {
                        var fresh = createParticle(false); fresh.kind = kind; fresh.ci = p.ci;
                        particles[i] = fresh;
                    }
                    continue;
                }

                if (pointer.active && canHover && (amb.pointer !== false)) {
                    var dx = p.x - pointer.x, dy = p.y - pointer.y;
                    var reach = 70 + p.depth * 40;
                    var distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < reach && distance > .5) {
                        var strength = (1 - distance / reach) * 280 * seconds;
                        p.pushX += dx / distance * strength;
                        p.pushY += dy / distance * strength * .5;
                    }
                }
                p.pushX *= decay; p.pushY *= decay;

                if (motion === "drift") {
                    p.x += (Math.cos(time * .0004 * p.swaySpeed + p.phase) * p.speed + p.pushX) * seconds;
                    p.y += (Math.sin(time * .0003 * p.swaySpeed + p.phase * 1.3) * p.speed + p.pushY) * seconds - scrolled * (.1 + .3 * p.depth);
                } else {
                    var vertical = motion === "rise" ? -p.speed : p.speed;
                    p.x += (wind * (.35 + .65 * p.depth) + sway + p.pushX) * seconds;
                    p.y += (vertical + p.pushY) * seconds - scrolled * (.1 + .4 * p.depth);
                }
                p.angle += p.spin * seconds;
                p.tumble += p.tumbleRate * seconds;

                var edge = p.size * 1.2;
                if (motion === "rise") {
                    if (p.y < -edge) { p.y = viewHeight + edge; p.x = rand(0, viewWidth); }
                    else if (p.y > viewHeight + edge * 3) { p.y -= viewHeight + edge * 4; }
                } else if (motion === "fall") {
                    if (p.y > viewHeight + edge) { p.y = -edge; p.x = rand(0, viewWidth); }
                    else if (p.y < -edge * 3) { p.y += viewHeight + edge * 4; }
                } else {
                    if (p.y < -edge) { p.y += viewHeight + edge * 2; } else if (p.y > viewHeight + edge) { p.y -= viewHeight + edge * 2; }
                }
                if (p.x < -edge) { p.x += viewWidth + edge * 2; } else if (p.x > viewWidth + edge) { p.x -= viewWidth + edge * 2; }
            }
        }

        function renderParticles(time) {
            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                var kind = p.kind;
                if (p.wait > 0) { continue; }
                var themed = isThemed(kind);
                var weights = themed ? [["light", 1 - themeAmount], ["dark", themeAmount]] : [["light", 1]];
                var motion = kind.motion || "fall";
                var alpha = p.alpha;
                if (motion === "drift") { alpha *= .2 + .8 * (.5 + .5 * Math.sin(time * .0011 * p.swaySpeed + p.phase)); }
                else if (kind.twinkle) { alpha *= 1 - kind.twinkle + kind.twinkle * Math.sin(time * .0018 + p.shimmer); }
                var flip = p.tumbleRate ? Math.max(.12, Math.abs(Math.cos(p.tumble))) : 1;
                var flap = motion === "fly" ? .55 + .45 * Math.abs(Math.cos(time * .011 + p.phase)) : 1;
                var needsTransform = p.angle !== 0 || p.tumbleRate || motion === "fly";
                for (var w = 0; w < weights.length; w++) {
                    if (weights[w][1] <= .002) { continue; }
                    var sprite = getSprite(kind, p.ci, weights[w][0]);
                    ctx.globalAlpha = Math.max(0, alpha) * weights[w][1];
                    if (needsTransform) {
                        ctx.save();
                        ctx.translate(p.x, p.y);
                        if (motion === "fly") { ctx.scale(p.dir > 0 ? 1 : -1, 1); ctx.scale(flap, 1); } else { ctx.rotate(p.angle); }
                        if (p.tumbleRate) { ctx.scale(1, flip); }
                        ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
                        ctx.restore();
                    } else {
                        ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
                    }
                }
            }
            ctx.globalAlpha = 1;
        }

        // ---- Fireworks: now and then a rocket climbs from the heatmap and opens into a soft burst above it.
        //      Sparks that fall back onto the heatmap light up the square they land on, and a burst close to it lights the squares nearby. ----
        var rockets = [], sparks = [], bursts = [], nextLaunch = 0;
        var aimAtHeatmap = !!fw && fw.anchor !== "screen";
        function heatBox() {
            if (!aimAtHeatmap) { return null; }
            var heat = heatmapElement();
            if (!heat) { return null; }
            var b = heat.getBoundingClientRect();
            return b.width > 0 ? b : null;
        }
        function launchRocket(box) {
            var colors = fw.colors || ["#ff4a5f", "#ffffff", "#4aa3ff", "#ffc83a"];
            var rocket = {
                color: colors[Math.floor(Math.random() * colors.length)], color2: colors[Math.floor(Math.random() * colors.length)], px: 0, py: 0
            };
            if (aimAtHeatmap && heatmapElement()) {
                if (!box || box.top < 110 || box.top > viewHeight - 40) { return false; }
                rocket.x = box.left + rand(-.1, 1.1) * box.width;   // mostly over the heatmap, sometimes beside it
                rocket.y = box.top - 6;
                rocket.vy = -rand(250, 320);
                rocket.targetY = Math.max(64, box.top - rand(95, 190));
            } else {
                rocket.x = rand(.15, .85) * viewWidth; rocket.y = viewHeight + 6;
                rocket.vy = -rand(380, 480); rocket.targetY = rand(.12, .42) * viewHeight;
            }
            rockets.push(rocket);
            return true;
        }
        function explode(r, box) {
            var count = Math.round(rand(40, 56));
            var power = rand(70, 112);
            for (var i = 0; i < count; i++) {
                var a = (i / count) * Math.PI * 2 + rand(-.05, .05);
                var v = power * rand(.7, 1.05);
                sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(1.2, 1.8), age: 0, color: i % 3 === 0 ? r.color2 : r.color, landed: false });
            }
            bursts.push({ x: r.x, y: r.y, age: 0, life: .6, color: r.color });
            if (box) { P.flashCells(r.x, r.y, { color: r.color, radius: 190, peak: .5, ms: 900, spread: 2.5 }); }
        }
        function stepFireworks(seconds, time) {
            var gap = fw.interval || [3, 6];
            var box = heatBox();
            if (time >= nextLaunch && rockets.length < 1) {
                var launched = launchRocket(box);
                nextLaunch = time + (launched ? rand(gap[0], gap[1]) : 1200) * (launched ? 1000 : 1);
            }
            for (var i = rockets.length - 1; i >= 0; i--) {
                var r = rockets[i]; r.px = r.x; r.py = r.y; r.y += r.vy * seconds; r.vy *= Math.exp(-.35 * seconds);
                if (r.y <= r.targetY) { explode(r, box); rockets.splice(i, 1); }
            }
            for (var j = sparks.length - 1; j >= 0; j--) {
                var s = sparks[j]; s.age += seconds; s.px = s.x; s.py = s.y;
                s.vx *= Math.exp(-1.5 * seconds); s.vy = s.vy * Math.exp(-1.5 * seconds) + 70 * seconds;
                s.x += s.vx * seconds; s.y += s.vy * seconds;
                if (box && !s.landed && s.x > box.left && s.x < box.right && s.y > box.top && s.y < box.bottom) {
                    s.landed = true;
                    P.flashCellAt(s.x, s.y, s.color, .8, 1000);
                    if (Math.random() < .8) { s.age = s.life; }
                }
                if (s.age >= s.life) { sparks.splice(j, 1); }
            }
            for (var k = bursts.length - 1; k >= 0; k--) { bursts[k].age += seconds; if (bursts[k].age >= bursts[k].life) { bursts.splice(k, 1); } }
        }
        function renderFireworks() {
            ctx.lineCap = "round";
            var glowy = themeAmount > .5;
            // the flash of light where a burst opens
            bursts.forEach(function (b) {
                var fade = 1 - b.age / b.life;
                var g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 90);
                g.addColorStop(0, rgba(b.color, .3 * fade * fade)); g.addColorStop(1, rgba(b.color, 0));
                ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(b.x - 90, b.y - 90, 180, 180);
            });
            if (glowy) { ctx.globalCompositeOperation = "lighter"; }
            rockets.forEach(function (r) {
                ctx.globalAlpha = .7; ctx.strokeStyle = r.color; ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(r.x, r.y + 14); ctx.lineTo(r.x, r.y); ctx.stroke();
            });
            sparks.forEach(function (s) {
                var fade = 1 - s.age / s.life;
                ctx.globalAlpha = Math.max(0, Math.sqrt(fade)) * .95; ctx.strokeStyle = s.color; ctx.lineWidth = 2.4 * (.5 + fade * .5);
                ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
            });
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = 1;
        }

        function render(time) {
            ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            ctx.clearRect(0, 0, viewWidth, viewHeight);
            if (amb) { renderParticles(time); }
            if (fw) { renderFireworks(); }
        }

        function resize() {
            pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            viewWidth = root.clientWidth;
            viewHeight = window.innerHeight;
            canvas.width = Math.round(viewWidth * pixelRatio);
            canvas.height = Math.round(viewHeight * pixelRatio);
            fillParticles();
            if (reducedQuery.matches) { render(0); }
        }

        function updateThemeFade(time) {
            if (!themeFade) { return; }
            var progress = themeFade.duration > 0 ? Math.min(Math.max((time - themeFade.start) / themeFade.duration, 0), 1) : 1;
            var eased = progress * progress * (3 - 2 * progress);
            themeAmount = progress >= 1 ? themeFade.to : themeFade.from + (themeFade.to - themeFade.from) * eased;
            if (progress >= 1) { themeFade = null; }
        }

        listen(document, "themechange", function (event) {
            var detail = event.detail || {};
            var target = detail.theme === "dark" ? 1 : 0;
            themeFade = { from: themeAmount, to: target, start: performance.now(), duration: detail.duration || 0 };
            if (reducedQuery.matches) { themeAmount = target; themeFade = null; render(0); }
        });

        function frame(time) {
            frameId = window.requestAnimationFrame(frame);
            var gap = lastTime ? (time - lastTime) / 1000 : .016;
            lastTime = time;
            if (gap > 1) { gap = .016; }
            slowFrames = gap > .034 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
            if (slowFrames > 90 && quality > .5) { quality = .55; slowFrames = 0; fillParticles(); }
            var seconds = Math.min(gap, .05);
            updateThemeFade(time);
            if (amb) { stepParticles(seconds, time); }
            if (fw) { stepFireworks(seconds, time); }
            render(time);
        }

        function applyMotionPreference() {
            window.cancelAnimationFrame(frameId);
            frameId = 0; lastTime = 0;
            if (reducedQuery.matches) {
                themeFade = null;
                themeAmount = root.getAttribute("data-theme") === "dark" ? 1 : 0;
                render(0);
            } else {
                nextLaunch = performance.now() + 1500;
                frameId = window.requestAnimationFrame(frame);
            }
        }

        var resizeTimer = 0;
        listen(window, "resize", function () { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(resize, 120); });
        listen(window, "pointermove", function (event) {
            pointer.active = event.pointerType !== "touch"; pointer.x = event.clientX; pointer.y = event.clientY;
        }, { passive: true });
        listen(document, "mouseleave", function () { pointer.active = false; });
        if (reducedQuery.addEventListener) { listen(reducedQuery, "change", applyMotionPreference); }
        onStop(function () { window.cancelAnimationFrame(frameId); window.clearTimeout(resizeTimer); });

        resize();
        applyMotionPreference();
    }

    // ======================================================================================
    //  start / stop
    // ======================================================================================
    P.stop = function () {
        if (!session) { return; }
        var current = session;
        session = null;
        current.dead = true;
        Object.keys(current.timers).forEach(function (id) { window.clearTimeout(+id); });
        current.anims.slice().forEach(function (animation) { try { animation.cancel(); } catch (error) { /* already gone */ } });
        current.stops.forEach(function (fn) { try { fn(); } catch (error) { console.error(error); } });
        current.nodes.forEach(function (node) { if (node.parentNode) { node.parentNode.removeChild(node); } });
        root.removeAttribute("data-holiday");
    };

    P.start = function (id) {
        P.stop();
        var def = P.defs[id];
        if (!def) { return false; }
        session = { id: id, nodes: [], stops: [], timers: {}, anims: [], dead: false };
        try {
            addStyles(BASE_CSS + (def.css ? "\n" + def.css : ""));
            mountHeat(def);
            var sceneElement = mountStage(def);
            startTwinkle(def, def.tone);
            if (sceneElement) {
                // A scene can script its own randomly timed actions (def.run). Skipped for visitors who asked for less motion.
                var api = makeApi(sceneElement);
                if (!api.reduced) {
                    if (def.run) {
                        var stopRun = def.run(sceneElement, kit, api);
                        if (typeof stopRun === "function") { onStop(stopRun); }
                    }
                    if (def.fidget !== false) { startFidgets(api, def.tone); }
                }
            }
            mountGlow(def.glow);
            startCanvas(def);
            root.setAttribute("data-holiday", id);
        } catch (error) {
            console.error("Could not draw the " + id + " decorations.", error);
            P.stop();
            return false;
        }
        return true;
    };
})();
