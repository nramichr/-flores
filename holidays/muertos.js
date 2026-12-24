/*
  holidays/muertos.js: November 1 and 2 (Día de los Muertos).
  Scene: a quiet, warm ofrenda. A stepped altar in purple, pink and cream stands under a string of papel picado. It has a
  photo frame wreathed in cempasúchil (marigolds), candles, pan de muerto, two small sugar skulls and a clay censer with a
  thin wisp of copal smoke. Three kids and a calm pup keep it company: one kid carries marigolds or a candle over from a
  basket (or a crate of candles), kneels, and lays it down beside the altar; a second does the same from the other side;
  a third stands with hands folded and now and then bows their head or glances at the pup.
  Every offering is set down slowly. Marigold petals drift off the altar and down onto the heatmap, and candlelight spills
  over it, so the squares glow softly in marigold orange, purple, magenta and candle gold.
  Everything moves slowly: one gentle action every few seconds, nothing sudden, nothing thrown.
  Background: a very few marigolds and petals drifting down, far apart.
*/
(function () {
    "use strict";

    var NS = "http://www.w3.org/2000/svg";
    var ORANGE = "#f5a02a", GOLD = "#ffc83d", DEEP = "#e07612";
    var MAGENTA = "#e0508f", PURPLE = "#8a54d0", TEAL = "#2fb3b0", CREAM = "#f4e6c8";
    var FLAME = "#ffd24a", FLAME_CORE = "#fff3b8";
    var BLOOMS = {
        orange: [ORANGE, GOLD, DEEP],
        gold: [GOLD, "#ffe28f", ORANGE],
        pink: [MAGENTA, "#f47fae", "#a52c63"],
        purple: [PURPLE, "#b58be8", "#5a2f9c"]
    };
    var JARS = ["#ffc27a", MAGENTA, TEAL, "#b58be8"];

    function rnd(low, high) { return low + Math.random() * (high - low); }
    function f(n) { return Math.round(n * 100) / 100; }

    // ---------------------------------------------------------------------------------------------
    //  Drawing pieces shared by the still scene and by run()
    // ---------------------------------------------------------------------------------------------

    // The scalloped outline of a marigold: seven small circles around the middle, in one path.
    function bumps(r) {
        var n = 7, br = r * .46, d = "";
        for (var i = 0; i < n; i++) {
            var a = i * Math.PI * 2 / n - Math.PI / 2;
            var cx = Math.cos(a) * r * .62, cy = Math.sin(a) * r * .62;
            d += "M" + f(cx + br) + " " + f(cy) + "a" + f(br) + " " + f(br) + " 0 1 0 " + f(-2 * br) + " 0a" + f(br) + " " + f(br) + " 0 1 0 " + f(2 * br) + " 0";
        }
        return d;
    }

    // A marigold (or a pink/purple companion flower) of radius r centered at x, y.
    function bloom(x, y, r, tone) {
        var p = BLOOMS[tone || "orange"];
        return '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' +
            '<path class="ln-thin" style="fill:' + p[0] + ';stroke-width:.5" d="' + bumps(r) + '"/>' +
            '<circle style="fill:' + p[1] + '" r="' + f(r * .5) + '"/>' +
            '<circle style="fill:' + p[2] + '" r="' + f(r * .2) + '"/></g>';
    }

    // A teardrop flame whose base sits at y (it rises about 6 units). The flicker class gives it its own random speed.
    function flame(y) {
        return '<g class="a-flicker" style="--dur:' + f(rnd(2.4, 4.2)) + 's;--d:-' + f(rnd(0, 3)) + 's">' +
            '<path class="ln-thin" style="fill:' + FLAME + ';stroke-width:.5" d="M0 ' + f(y - 5.8) + ' Q2.1 ' + f(y - 3) + ' 1.6 ' + f(y - 1.4) + ' Q0 ' + f(y + .3) + ' -1.6 ' + f(y - 1.4) + ' Q-2.1 ' + f(y - 3) + ' 0 ' + f(y - 5.8) + ' Z"/>' +
            '<path style="fill:' + FLAME_CORE + '" d="M0 ' + f(y - 3.4) + ' Q.9 ' + f(y - 2.2) + ' .6 ' + f(y - 1.2) + ' Q0 ' + f(y - .5) + ' -.6 ' + f(y - 1.2) + ' Q-.9 ' + f(y - 2.2) + ' 0 ' + f(y - 3.4) + ' Z"/></g>';
    }

    // Soft warm light around a flame.
    function glow(cx, cy, r) {
        return '<g class="a-blink" style="--dur:' + f(rnd(4, 6)) + 's;--d:-' + f(rnd(0, 4)) + 's"><circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" style="fill:url(#mu-glow)"/></g>';
    }

    // A candle on a surface: (x, y) is the middle of its base.
    function altarCandle(x, y, h, wax) {
        return '<g transform="translate(' + x + ' ' + y + ')">' + glow(0, -h - 2.4, 8) +
            '<rect class="ln-thin" style="fill:' + wax + ';stroke-width:.8" x="-1.7" y="' + (-h) + '" width="3.4" height="' + h + '" rx=".6"/>' +
            '<path class="ln-thin" style="stroke-width:.6" d="M0 ' + (-h) + ' V' + (-h - 1) + '"/>' + flame(-h - .6) + '</g>';
    }

    // A flower or a candle set down beside the altar. It is drawn around x = 0 with its feet on y = 50, and placed at x.
    function offering(kind, x, side) {
        var inner;
        if (kind === "flower") {
            var h1 = rnd(6.4, 8.4), h2 = rnd(4.4, 6.4), tone = Math.random() < .8 ? "orange" : "gold";
            inner = '<g class="a-sway" style="--o:50% 100%;--amp:2.2deg;--dur:' + f(rnd(6, 9)) + 's;--d:-' + f(rnd(0, 6)) + 's">' +
                '<path class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:1" d="M-1.1 50 Q-1.8 ' + f(50 - h1 / 2) + ' -1.4 ' + f(50 - h1) + ' M1.2 50 Q1.9 ' + f(50 - h2 / 2) + ' 1.7 ' + f(50 - h2) + '"/>' +
                '<path class="ln-thin" style="fill:var(--hs-leaf);stroke-width:.6" d="M-1.2 48.4 Q-4.6 47.2 -5 44.6 Q-2 45.4 -1.2 48.4 Z"/>' +
                bloom(-1.4, 50 - h1 - 1.6, 3.1, tone) + bloom(1.7, 50 - h2 - 1.4, 2.6, "orange") + '</g>';
        } else {
            var jar = JARS[Math.floor(Math.random() * JARS.length)];
            inner = glow(0, 41, 8.6) +
                '<rect class="ln-thin" style="fill:' + jar + ';stroke-width:.8" x="-2.4" y="44.2" width="4.8" height="5.8" rx="1"/>' +
                '<path style="stroke:#fff;stroke-width:.6;opacity:.55;stroke-linecap:round;fill:none" d="M-1.4 45.6 V48.6"/>' +
                '<path class="ln-thin" style="stroke-width:.6" d="M0 44.2 V43"/>' +
                '<g class="mu-fl" style="transform-origin:0 43.4px">' + flame(43.4) + '</g>';
        }
        return '<g class="mu-item" data-x="' + f(x) + '" data-side="' + side + '" data-kind="' + kind + '" transform="translate(' + f(x) + ' 0)">' +
            '<g class="mu-grow" style="transform-origin:0 50px">' + inner + '</g></g>';
    }

    // What the kids hold. These are drawn in the arm's own space: the arm points along +y, so +x is "up" (a bit forward).
    var BOUQUET = '<path class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:1.1" d="M0 10.5 L7.6 8.2 M0 10.5 L8.8 11 M0 10.5 L7.2 13.8"/>' +
        bloom(9.6, 8, 2.7, "orange") + bloom(10.8, 11.2, 2.9, "gold") + bloom(8.8, 14.2, 2.6, "orange");
    var CANDLE = '<g class="a-blink"><circle cx="9" cy="10.5" r="6.4" style="fill:url(#mu-glow)"/></g>' +
        '<rect class="ln-thin" style="fill:#ffc27a;stroke-width:.8" x="1" y="8.4" width="5.2" height="4.2" rx=".9"/>' +
        '<g class="mu-held-flame"><path class="ln-thin" style="fill:' + FLAME + ';stroke-width:.5" d="M6.6 10.5 Q8.6 8.7 12.2 10.5 Q8.6 12.3 6.6 10.5 Z"/>' +
        '<path style="fill:' + FLAME_CORE + '" d="M7 10.5 Q8.4 9.6 10 10.5 Q8.4 11.4 7 10.5 Z"/></g>';

    // Papel picado: a paper flag with a scalloped hem and cut-out holes (the holes are real holes, so the page shows through).
    function flag(x, y, color, kind) {
        var w = 3.4, h = 3.7, tip = 4.7;
        var d = "M" + (-w) + " 0H" + w + "V" + h + "L" + (w / 2) + " " + tip + "L0 " + h + "L" + (-w / 2) + " " + tip + "L" + (-w) + " " + h + "Z";
        var hole = kind === 0 ? "M0 .8L1 1.9L0 3L-1 1.9Z" :
            kind === 1 ? "M.9 1.9a.9 .9 0 1 0-1.8 0a.9 .9 0 1 0 1.8 0Z" :
            "M-1.8 1.2L-.9 2L-1.8 2.9L-2.7 2ZM1.8 1.2L2.7 2L1.8 2.9L.9 2Z";
        return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="a-pivot a-sway" style="--amp:' + f(rnd(2.5, 5)) + 'deg">' +
            '<path class="ln-thin" fill-rule="evenodd" style="fill:' + color + ';stroke-width:.55" d="' + d + hole + '"/></g></g>';
    }

    // The string of papel picado across the top, tied to a post at each end.
    function banner() {
        var colors = [MAGENTA, ORANGE, PURPLE, TEAL, GOLD, "#ff8fb3"];
        var out = '<path class="ln-thin" style="stroke:var(--hs-post);stroke-width:1.8" d="M9 -6.5 V50 M411 -6.5 V50"/>' +
            '<path class="ln-thin" style="stroke-width:.9" d="M8 -6.5 Q210 -3.5 412 -6.5"/>';
        var n = 0;
        for (var x = 21; x <= 400; x += 11, n++) {
            var t = (x - 8) / 404;
            out += flag(x, -6.5 + 6 * t * (1 - t), colors[(n * 5) % colors.length], n % 3);
        }
        return out;
    }

    // A small decorated sugar skull sitting on the altar (x is its middle, y the surface it sits on).
    function sugarSkull(x, y, eye) {
        return '<g transform="translate(' + x + ' ' + y + ')"><g class="a-twinkle" style="--o:50% 100%">' +
            '<path class="ln" style="fill:#fff4de;stroke-width:1" d="M-3.6 -3.6 Q-3.6 -7.8 0 -7.8 Q3.6 -7.8 3.6 -3.6 Q3.6 -1.8 2.2 -1 L2.2 0 L-2.2 0 L-2.2 -1 Q-3.6 -1.8 -3.6 -3.6 Z"/>' +
            '<circle class="ln-thin" style="fill:' + eye + ';stroke-width:.5" cx="-1.6" cy="-4" r="1.3"/><circle class="ln-thin" style="fill:' + eye + ';stroke-width:.5" cx="1.6" cy="-4" r="1.3"/>' +
            '<circle style="fill:#fff4de" cx="-1.6" cy="-4" r=".35"/><circle style="fill:#fff4de" cx="1.6" cy="-4" r=".35"/>' +
            '<path style="fill:var(--hs-ink)" d="M0 -2.8 L.55 -1.8 L-.55 -1.8 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.4" d="M-1 -.9 V0 M0 -.9 V0 M1 -.9 V0"/>' +
            '<circle style="fill:' + ORANGE + '" cx="0" cy="-6.4" r=".75"/><circle style="fill:' + MAGENTA + '" cx="-2.5" cy="-2.4" r=".5"/><circle style="fill:' + MAGENTA + '" cx="2.5" cy="-2.4" r=".5"/></g></g>';
    }

    // A row of little cut-paper diamonds across a tier of the altar cloth.
    function diamonds(y, from, to, step, size, color, gap) {
        var out = "";
        for (var x = from; x <= to + .01; x += step) {
            if (gap && Math.abs(x) < gap) { continue; }
            out += '<path style="fill:' + color + ';opacity:.85" d="M' + x + ' ' + f(y - size) + ' L' + f(x + size) + ' ' + y + ' L' + x + ' ' + f(y + size) + ' L' + f(x - size) + ' ' + y + ' Z"/>';
        }
        return out;
    }

    // Wisps of copal smoke. Each one fades in, climbs and thins out, on its own slow timing.
    function smoke(x, y) {
        var out = "";
        [[-1.6, 1], [.4, .85], [2, 1.1]].forEach(function (w) {
            out += '<g transform="translate(' + f(x + w[0]) + ' ' + y + ')"><path class="mu-smoke" style="--d:-' + f(rnd(0, 5)) + 's;--dur:' + f(rnd(4.4, 6.4)) + 's;opacity:.6" d="M0 0 C-2.4 -3 2.4 -6 0 -9 C-2.4 -12 2.4 -14 0 ' + f(-16 * w[1]) + '"/></g>';
        });
        return out;
    }

    // The ofrenda, drawn around x = 0 with its feet on y = 50.
    function altar() {
        var o = '';
        // three cloth-covered tiers (purple, pink, cream)
        o += '<rect class="ln" style="fill:' + PURPLE + '" x="-38" y="41" width="76" height="9" rx=".9"/>' +
            '<rect class="ln" style="fill:' + MAGENTA + '" x="-28" y="33" width="56" height="8" rx=".9"/>' +
            '<rect class="ln" style="fill:' + CREAM + '" x="-18" y="26" width="36" height="7" rx=".9"/>';
        o += diamonds(45.6, -32, 32, 8, 1.7, "#c7a8ef", 8) + diamonds(37.2, -22, 22, 7, 1.5, "#f7a8c8") + diamonds(29.6, -12, 12, 6, 1.3, "#e2b86a");

        // the wreath of marigolds around a photo frame
        o += '<ellipse cx="0" cy="16" rx="9.6" ry="10.2" style="fill:none;stroke:var(--hs-leaf);stroke-width:3.4"/>';
        var tones = ["orange", "gold", "orange", "pink", "orange", "gold", "orange", "purple", "orange", "gold", "orange", "pink"];
        for (var i = 0; i < 12; i++) {
            var a = -Math.PI / 2 + i * Math.PI * 2 / 12;
            o += bloom(Math.cos(a) * 9.6, 16 + Math.sin(a) * 10.2, i % 2 ? 2.5 : 2.8, tones[i]);
        }
        o += '<ellipse class="ln" style="fill:#d9c09c;stroke-width:1.4" cx="0" cy="16" rx="5.4" ry="6.8"/>' +
            '<ellipse cx="0" cy="16" rx="4.7" ry="6.1" style="fill:none;stroke:#e8b12d;stroke-width:1.1"/>' +
            '<circle style="fill:#7a5a45" cx="0" cy="13.4" r="1.9"/>' +
            '<path style="fill:#7a5a45" d="M-2.8 21.4 Q-2.9 17.4 0 17 Q2.9 17.4 2.8 21.4 Z"/>';

        // pan de muerto (left), candles, and the skulls
        o += '<path class="ln" style="fill:#e3a867" d="M-26.5 33 Q-26.5 26.6 -22 26.6 Q-17.5 26.6 -17.5 33 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-24.6 27.8 Q-25.8 30.4 -24.6 33 M-22 26.8 V33 M-19.4 27.8 Q-18.2 30.4 -19.4 33"/>' +
            '<circle class="ln" style="fill:#f1c58c;stroke-width:.8" cx="-22" cy="26" r="1.3"/>';
        o += altarCandle(-15, 26, 6, "#fff4de") + altarCandle(15, 26, 6, "#fff4de") + altarCandle(22, 33, 6.5, "#ffc27a");
        o += sugarSkull(-33, 41, MAGENTA) + sugarSkull(33, 41, TEAL);

        // the clay censer at the front, with its smoke
        o += '<path class="ln" style="fill:var(--hs-clay)" d="M-4.6 44.4 L4.6 44.4 Q4.2 49.4 0 49.8 Q-4.2 49.4 -4.6 44.4 Z"/>' +
            '<ellipse class="ln" style="fill:var(--hs-clay)" cx="0" cy="44.4" rx="5" ry="1.3"/>' +
            '<ellipse style="fill:' + ORANGE + '" cx="0" cy="44.2" rx="2.6" ry=".6"/>' + smoke(0, 43.4);
        return o;
    }

    // a woven basket heaped with marigolds (left of the scene)
    function basket() {
        var o = '<path class="ln" style="fill:var(--hs-wood)" d="M-9 41.4 L9 41.4 L7.2 50 L-7.2 50 Z"/>' +
            '<path class="ln-thin" d="M-8.4 44.6 L8.4 44.6 M-3 41.4 L-3.4 50 M3 41.4 L3.4 50"/>' +
            '<path class="ln-thin" style="fill:var(--hs-leaf);stroke-width:.6" d="M-8 40 Q-11 36 -8.6 34 Q-6.4 37 -6 40 Z M8 40 Q11 36.6 9 34.4 Q6.6 37 6 40 Z"/>';
        [[-5.4, 39, 3.4, "orange"], [-.4, 37.4, 3.6, "gold"], [5.4, 38.8, 3.3, "orange"], [-2.6, 34.2, 3.2, "orange"], [3, 34.6, 3.1, "gold"], [.2, 31.4, 2.7, "orange"]].forEach(function (b) {
            o += bloom(b[0], b[1], b[2], b[3]);
        });
        return o;
    }

    // a small crate of candles (right of the scene)
    function crate() {
        var o = '';
        [[-6.4, JARS[1]], [0, JARS[2]], [6.4, JARS[0]]].forEach(function (c) {
            o += glow(c[0], 35, 7.5) +
                '<rect class="ln-thin" style="fill:' + c[1] + ';stroke-width:.8" x="' + f(c[0] - 2.5) + '" y="36.6" width="5" height="6.2" rx="1"/>' +
                '<g transform="translate(' + c[0] + ' 0)">' + flame(36.2) + '</g>';
        });
        return o + '<rect class="ln" style="fill:var(--hs-wood)" x="-11" y="42" width="22" height="8" rx="1"/>' +
            '<path class="ln-thin" d="M-11 46 L11 46 M-3.6 42 V46 M4 46 V50"/>';
    }

    // petals lying on the path to the altar
    function petalTrail() {
        var spots = [[63, ORANGE], [71, GOLD], [80, ORANGE], [90, MAGENTA], [97, ORANGE], [106, GOLD], [113, ORANGE], [246, GOLD], [255, ORANGE], [263, ORANGE], [272, MAGENTA], [279, GOLD], [270, ORANGE]];
        var o = '';
        spots.forEach(function (s, i) {
            var ay = i % 3 === 0 ? 49.1 : 49.6;
            o += '<ellipse style="fill:' + s[1] + ';opacity:.9" cx="' + (s[0] + (i % 2 ? .6 : -.6)) + '" cy="' + ay + '" rx="1.5" ry=".7" transform="rotate(' + ((i * 37) % 70 - 35) + ' ' + s[0] + ' ' + ay + ')"/>';
        });
        return o;
    }

    // hair for a kid's head (drawn around the head: center 0,15.5, top y = 8.3)
    function hair(color) {
        return '<path class="ln-thin" style="fill:' + color + '" d="M-7.1 14 Q-7.6 7.4 0 7.6 Q7.6 7.4 7.1 14 Q3 10.4 0 10.8 Q-3 10.4 -7.1 14 Z"/>';
    }

    window.PortfolioHoliday.define("muertos", {
        label: "D\u00eda de los Muertos",
        tone: "calm",

        // marigold orange, deep purple, magenta and candle gold
        cells: ["#f5a02a", "#8a54d0", "#ffc83d", "#e0508f", "#ffd36b"],
        cellCount: 10,

        // The heatmap keeps its blues and adds three muted accents (steps 2, 4 and 5): marigold, plum-magenta and candle gold.
        heat: {
            light: ["#f6f0e8", "#fbd9a3", "#f2a64b", "#8d5fc0", "#b9559f", "#f5c34e"],
            dark: ["#1b2431", "#5a3f1c", "#c98a2e", "#5f3d96", "#9a3f86", "#c9a02e"]
        },

        glow: {
            light: ["rgba(245, 160, 42, .075)", "rgba(138, 84, 208, .055)", "rgba(224, 80, 143, .05)", "rgba(255, 200, 61, .06)"],
            dark: ["rgba(245, 160, 42, .13)", "rgba(138, 84, 208, .13)", "rgba(224, 80, 143, .1)", "rgba(255, 200, 61, .1)"]
        },

        // A very few marigolds and petals, far apart, drifting down slowly.
        ambient: {
            count: { divisor: 80000, min: 8, max: 14, mobileMin: 5, mobileMax: 8 },
            wind: .3,
            kinds: [
                { shape: "marigold", colors: [ORANGE, "#ffb52e"], weight: 2, size: [14, 22], speed: [10, 16], alpha: [.34, .5], sway: [5, 11], spin: .14, depth: .35 },
                { shape: "petal", colors: [ORANGE, GOLD, MAGENTA, "#9a63d6"], weight: 3, size: [10, 17], speed: [11, 18], alpha: [.3, .46], sway: [6, 13], spin: .3, tumble: true, depth: .45 }
            ]
        },

        css: ".holiday-scene { --hs-leaf: #4f9a58; --hs-clay: #c9774a; --hs-wood: #c98c52; --hs-post: #a67845; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-leaf: #49a762; --hs-clay: #d98a5c; --hs-wood: #d89a60; --hs-post: #b88a58; }\n" +
            ".mu-smoke { fill: none; stroke: #efe8fa; stroke-width: 1.3; stroke-linecap: round; }\n" +
            "@keyframes mu-rise { 0% { transform: translateY(2px) scaleX(.7); opacity: 0; } 25% { opacity: .75; } 100% { transform: translateY(-9px) scaleX(1.5); opacity: 0; } }\n" +
            "@keyframes mu-held { 0%, 100% { transform: scale(1); opacity: 1; } 40% { transform: scale(1.14, .92); opacity: .86; } 70% { transform: scale(.94, 1.06); opacity: 1; } }\n" +
            "@media (prefers-reduced-motion: no-preference) {\n" +
            "  .mu-smoke { transform-box: fill-box; transform-origin: 50% 100%; animation: mu-rise var(--dur, 5s) ease-out infinite; animation-delay: var(--d, 0s); }\n" +
            "  .mu-held-flame { transform-box: fill-box; transform-origin: 0% 50%; animation: mu-held 2.1s ease-in-out infinite; }\n" +
            "}",

        scene: function (kit) {
            var c = kit.c;
            var defs = '<defs><radialGradient id="mu-glow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".75"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>';

            // hats for the kids: hair, with marigolds in it
            var hatA = '<path class="ln-thin" style="fill:#2b1d17" d="M-6.6 14 Q-9.2 19 -7.6 25.4 L-5.2 25 Q-6 19.4 -5.4 14.6 Z"/>' + hair("#2b1d17") + bloom(-3.9, 8.8, 2.2, "orange");
            var hatB = '<circle class="ln-thin" style="fill:#3a2a20" cx="-2" cy="8.2" r="2.7"/>' + hair("#3a2a20") + bloom(3.4, 8.6, 2.1, "pink");
            var hatC = hair("#1d1614") + bloom(-4.6, 9.4, 1.7, "orange") + bloom(0, 7.6, 1.8, "pink") + bloom(4.6, 9.4, 1.7, "gold");

            var inner = defs + banner() + petalTrail() +
                kit.at(180, 1, 1, altar()) +
                '<g class="mu-offerings">' + offering("flower", 123, "L") + offering("candle", 131, "L") + offering("candle", 232, "R") + offering("flower", 239, "R") + '</g>' +
                kit.at(22, 1, 1, basket()) + kit.at(318, 1, 1, crate()) +
                kit.sparkle(150, 13, .6, 0) + kit.sparkle(212, 9, .55, 2.4) +

                // left: brings marigolds
                kit.kid(44, { id: "A", dir: 1, coat: MAGENTA, pants: "#3a3a78", skin: c.skin3, hat: hatA, front: { a: 70, item: BOUQUET }, back: { a: 10 } }) +
                // right: brings candles
                kit.kid(292, { id: "B", dir: -1, coat: TEAL, pants: "#5a3d7a", skin: c.skin2, hat: hatB, front: { a: 70, item: CANDLE }, back: { a: 10 } }) +
                // stands quietly with hands folded
                kit.kid(346, { id: "C", dir: -1, coat: CREAM, pants: PURPLE, skin: c.skin4, hat: hatC, bob: true, bobDelay: 1.1, front: { a: 42, len: 8 }, back: { a: 64.5, len: 14 } }) +
                // the pup
                '<g class="mu-pup" style="transform-box:fill-box;transform-origin:50% 100%">' + kit.pup(390, { dir: -1, collar: PURPLE, hat: bloom(4, 18.6, 2.2, "orange") }) + '</g>';

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C");
            if (!A || !B || !C) { return null; }
            var svg = api.svg, rand = api.rand;
            var layer = scene.querySelector(".mu-offerings");
            var pup = scene.querySelector(".mu-pup");
            if (!layer || !pup) { return null; }

            A.side = "L"; B.side = "R";
            A.carry = "flower"; B.carry = "candle";
            // where each kid sets things down: a patch of ground between the kid's side of the scene and the altar
            var BEDS = { L: { lo: 118, hi: 136, dir: 1 }, R: { lo: 224, hi: 242, dir: -1 } };
            var placed = { L: [], R: [] };
            Array.prototype.forEach.call(scene.querySelectorAll(".mu-item"), function (el) {
                placed[el.getAttribute("data-side")].push({ el: el, x: parseFloat(el.getAttribute("data-x")) });
            });
            var PETALS = [ORANGE, ORANGE, GOLD, GOLD, MAGENTA, PURPLE];
            var inFlight = 0;

            function noop() {}
            function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

            // ---------------- things that glow on the heatmap ----------------
            function petalShape(color) {
                return '<path class="ln-thin" style="fill:' + color + ';stroke-width:.45" d="M0 -2.7 Q2.5 -.5 0 2.7 Q-2.5 -.5 0 -2.7 Z"/>';
            }
            // a soft landing: the squares near the point light slowly, and two or three specks settle
            function land(x, y, color, o) {
                o = o || {};
                api.flash(x, y, { color: color, radius: o.radius || rand(62, 86), peak: o.peak || .5, ms: o.ms || 2600, spread: 5 });
                api.burst(x, y - 1, { n: 3, html: '<circle r=".8" style="fill:' + color + '"/>', angle: [-160, -20], speed: [4, 11], gravity: 10, ms: 1100 });
            }
            // a petal sways down from (x0, y0) to (x1, y1), turning over as it goes
            function drift(x0, y0, x1, y1, ms, color) {
                var g = document.createElementNS(NS, "g");
                g.innerHTML = petalShape(color);
                svg.appendChild(g);
                var phase = rand(0, 6.283), swing = rand(5, 10), turns = rand(1.1, 2), frames = [], steps = 26;
                for (var i = 0; i <= steps; i++) {
                    var u = i / steps;
                    var x = x0 + (x1 - x0) * u + Math.sin(phase + u * turns * 6.283) * swing * (1 - u * .55);
                    var y = y0 + (y1 - y0) * u;
                    var turn = Math.sin(phase + u * turns * 6.283 + 1.2) * 70;
                    var flip = .55 + .45 * Math.abs(Math.cos(phase + u * turns * 6.283));
                    var opacity = u < .08 ? u / .08 : (u > .88 ? (1 - u) / .12 : 1);
                    frames.push({ transform: "translate(" + f(x) + "px," + f(y) + "px) rotate(" + f(turn) + "deg) scale(" + f(flip) + ",1)", opacity: f(opacity), offset: u });
                }
                var run = api.play(g, frames, { duration: ms, easing: "linear", fill: "both" });
                return new Promise(function (resolve) {
                    run.finished.then(function () { if (g.parentNode) { g.parentNode.removeChild(g); } resolve(); }, noop);
                });
            }
            function dropPetals(x, y, count) {
                var box = api.heat();
                if (!box) { return; }
                for (var i = 0; i < count; i++) {
                    (function (delay) {
                        api.sleep(delay).then(function () {
                            var color = api.pick(PETALS);
                            var to = [clamp(x + rand(-16, 16), box.left + 8, box.right - 8), box.top + rand(4, 16)];
                            inFlight++;
                            return drift(x + rand(-2, 2), y, to[0], to[1], rand(3200, 4600), color).then(function () { inFlight--; land(to[0], to[1], color); });
                        });
                    })(i * rand(500, 900));
                }
            }
            function candleLight(x) {
                var box = api.heat();
                if (!box) { return; }
                land(clamp(x + rand(-8, 8), box.left + 8, box.right - 8), box.top + rand(5, 13), "#ffd36b", { radius: rand(80, 100), peak: .42, ms: 3200 });
            }

            // ---------------- the offerings beside the altar ----------------
            function fadeOut(entry) {
                var a = api.play(entry.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 2200, easing: "ease-in", fill: "forwards" });
                a.finished.then(function () { if (entry.el.parentNode) { entry.el.parentNode.removeChild(entry.el); } }, noop);
            }
            function pickSpot(side) {
                var bed = BEDS[side], best = bed.lo, gap = -1;
                for (var i = 0; i < 10; i++) {
                    var x = rand(bed.lo, bed.hi), g = 99;
                    placed[side].forEach(function (p) { g = Math.min(g, Math.abs(p.x - x)); });
                    if (g > gap) { best = x; gap = g; }
                }
                return best;
            }
            function addItem(kind, x, side) {
                var wrap = document.createElementNS(NS, "g");
                wrap.innerHTML = offering(kind, x, side);
                var el = wrap.firstChild;
                layer.appendChild(el);
                var fl = el.querySelector(".mu-fl"), halo = el.querySelector(".a-blink");
                if (fl) { fl.style.opacity = "0"; }
                if (halo) { halo.style.opacity = "0"; }
                api.play(el.querySelector(".mu-grow"), [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 1000, easing: "ease-out" });
                placed[side].push({ el: el, x: x });
                while (placed[side].length > 5) { fadeOut(placed[side].shift()); }
                return el;
            }
            // the wick catches: the flame grows out of nothing and its light fills in
            function ignite(el, x) {
                var fl = el.querySelector(".mu-fl"), halo = el.querySelector(".a-blink");
                if (fl) {
                    api.play(fl, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.25)", offset: .5 }, { opacity: 1, transform: "scale(1)" }], { duration: 1500, easing: "ease-out" });
                    fl.style.opacity = "";
                }
                if (halo) {
                    api.play(halo, [{ opacity: 0 }, { opacity: 1 }], { duration: 2000, easing: "ease-out" });
                    halo.style.opacity = "";
                }
                api.burst(x, 40, { n: 4, html: '<circle r=".85" style="fill:#ffd36b"/>', angle: [-110, -70], speed: [6, 14], gravity: -6, ms: 1700 });
                candleLight(x);
            }

            // ---------------- the kids ----------------
            function held(kid) { return kid.el.querySelector(".kid-held"); }
            function bow(kid, ms) {
                var lean = kid.el.querySelector(".kid-lean"), deg = f(rand(6, 9));
                return api.animate(lean, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + deg + "deg)", offset: .3 }, { transform: "rotate(" + deg + "deg)", offset: .72 }, { transform: "none" }],
                    { duration: ms, easing: "ease-in-out" });
            }
            // back at home: take a new flower or candle from the basket or the crate
            function pickUp(kid, toward) {
                var kind = Math.random() < (kid === A ? .68 : .38) ? "flower" : "candle";
                return kid.face(toward).then(function () {
                    var crouch = kid.duck(1500);
                    api.sleep(520).then(function () {
                        var h = held(kid);
                        if (h) { h.innerHTML = kind === "flower" ? BOUQUET : CANDLE; }
                        kid.carry = kind;
                        kid.showBall();
                    });
                    return crouch;
                });
            }

            // Walk over, kneel, set the flower or candle down, rest a moment, walk back and take another.
            async function offer(kid) {
                kid.busy = true;
                var side = kid.side, sign = BEDS[side].dir, kind = kid.carry;
                var x = pickSpot(side);
                await kid.run(x - sign * 14, { speed: 28 });
                await kid.face(sign);
                await api.sleep(rand(500, 1000));
                var kneel = kid.duck(2500);
                await api.sleep(950);
                kid.hideBall();
                if (kind === "flower") {
                    var hand = kid.point("hand");
                    await api.fly({ from: [hand.x, hand.y], to: [x, 44], lift: 4, ms: 800, spin: 30, fadeFrom: .85, html: bloom(0, 0, 2.8, "orange") });
                    addItem("flower", x, side);
                    dropPetals(x, 42, api.chance(.6) ? 3 : 2);
                } else {
                    var el = addItem("candle", x, side);
                    await api.sleep(rand(700, 1000));
                    ignite(el, x);
                }
                await kneel;
                await api.sleep(rand(700, 1400));
                if (api.chance(.6)) { await bow(kid, rand(2400, 3400)); }
                await kid.run(kid.home, { speed: 28 });
                await pickUp(kid, -sign);
                kid.busy = false;
            }

            // The kid with folded hands: bows slowly, glances at the pup, or shifts a step.
            async function pause() {
                C.busy = true;
                await bow(C, rand(2800, 4200));
                C.busy = false;
            }
            function pupTilt() {
                var deg = f(rand(4, 8) * (api.chance(.5) ? -1 : 1));
                return api.animate(pup, [{ transform: "none" }, { transform: "rotate(" + deg + "deg)", offset: .3 }, { transform: "rotate(" + deg + "deg)", offset: .7 }, { transform: "none" }],
                    { duration: rand(2200, 3200), easing: "ease-in-out" });
            }
            function pupPerk() {
                return api.animate(pup, [{ transform: "none" }, { transform: "translateY(-1.6px)", offset: .2 }, { transform: "none", offset: .4 }, { transform: "translateY(-1.2px)", offset: .6 }, { transform: "none" }],
                    { duration: 1400, easing: "ease-out" });
            }
            async function glance() {
                C.busy = true;
                await C.face(1);
                await api.sleep(rand(1200, 2200));
                if (api.chance(.7)) { await pupTilt(); }
                await api.sleep(rand(400, 900));
                await C.face(-1);
                C.busy = false;
            }
            async function shift() {
                C.busy = true;
                var dest = clamp(C.x + rand(-9, 9), 338, 352);
                if (Math.abs(dest - C.x) > 3) { await C.run(dest, { speed: 22 }); }
                await C.face(-1);
                C.busy = false;
            }

            function choose(options) {
                var total = 0;
                options.forEach(function (o) { total += o[0]; });
                var roll = Math.random() * total;
                for (var i = 0; i < options.length; i++) {
                    roll -= options[i][0];
                    if (roll <= 0) { return options[i][1]; }
                }
                return null;
            }

            var stops = [];
            // the main loop: one gentle action every few seconds
            stops.push(api.loop(function () {
                var options = [[1.1, null]];
                if (!A.busy) { options.push([3, function () { return offer(A); }]); }
                if (!B.busy) { options.push([3, function () { return offer(B); }]); }
                if (!C.busy) { options.push([1.5, pause], [.9, glance], [.8, shift]); }
                var action = choose(options);
                return action ? action() : null;
            }, [2800, 5400]));

            // petals let go of the wreath (or of the sky) and settle on the heatmap
            stops.push(api.loop(function () {
                var box = api.heat();
                if (!box || inFlight >= 3) { return null; }
                var fromAltar = api.chance(.55);
                var x0 = fromAltar ? 180 + rand(-11, 11) : rand(20, 400), y0 = fromAltar ? rand(6, 22) : rand(-12, -4);
                var to = [clamp(x0 + rand(-26, 26), box.left + 8, box.right - 8), box.top + rand(4, 16)];
                var color = api.pick(PETALS);
                inFlight++;
                return drift(x0, y0, to[0], to[1], rand(5200, 7400), color).then(function () { inFlight--; land(to[0], to[1], color); });
            }, [2600, 5400]));

            // the pup tilts its head or perks up now and then
            stops.push(api.loop(function () { return api.chance(.6) ? pupTilt() : pupPerk(); }, [5500, 12000]));

            return function () { stops.forEach(function (stop) { stop(); }); };
        }
    });
})();
