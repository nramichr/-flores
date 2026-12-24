/*
  holidays/juneteenth.js: June 12 to 19.
  Scene: a family picnic in the park. A shade tree hung with ribbons on the left, four kids, and a picnic blanket under bunting
  (basket, red drink, a steaming pie). One kid waves a red, black and green flag, one twirls a ribbon wand, one plays a tambourine
  and one carries a bouquet.
  The kids dance in pairs and in a ring (they run to meet in the middle and dance in step, with music notes floating up), wave
  flags together, run over to the picnic, and leap with a burst of confetti. Now and then a flag, the ribbon wand or the bouquet
  is tossed high and comes down on the heatmap, and the squares around it glow red, green, gold and orange.
  Nothing repeats on a timer: every action is picked at random after a short random pause, and actions overlap.
  Background: slow flower petals, confetti and a few warm lights drifting down.
*/
(function () {
    var RED = "#e23246", GREEN = "#2e9e5b", GOLD = "#f5b930", BLACK = "#2f343d", ORANGE = "#f28c28", PINK = "#ff7d8e";
    var STAR = "M0 -12.5 L3.06 -4.21 L11.89 -3.86 L4.95 1.61 L7.35 10.11 L0 5.2 L-7.35 10.11 L-4.95 1.61 L-11.89 -3.86 L-3.06 -4.21 Z";
    var GLINT = "M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z";

    // A flag drawn from its top-left corner: three stripes (red, black, green).
    function flagArt(w, h) {
        var s = h / 3;
        return '<rect x="0" y="0" width="' + w + '" height="' + (s + .05).toFixed(2) + '" fill="' + RED + '"/>' +
            '<rect x="0" y="' + s.toFixed(2) + '" width="' + w + '" height="' + (s + .05).toFixed(2) + '" fill="' + BLACK + '"/>' +
            '<rect x="0" y="' + (s * 2).toFixed(2) + '" width="' + w + '" height="' + (s + .05).toFixed(2) + '" fill="' + GREEN + '"/>' +
            '<rect class="ln-thin" x="0" y="0" width="' + w + '" height="' + h + '" style="stroke-width:.9"/>';
    }

    // Slightly different flutter speed for every flag so no two ever move together.
    function flutter() {
        return 'style="animation-duration:' + (2 + Math.random() * 1.2).toFixed(2) + 's;animation-delay:-' + (Math.random() * 2).toFixed(2) + 's"';
    }

    // ---- things the kids hold or throw. Held items are drawn in the arm's own space: +y runs out along the arm, past the hand. ----
    function ribbon(color, angle, delay) {
        return '<g transform="rotate(' + angle + ')"><g class="a-sway" style="--amp:9deg;--o:0% 50%;--d:' + delay + 's">' +
            '<path class="ln-thin" style="stroke:' + color + ';stroke-width:1.5" d="M0 0 Q-4 -2.6 -8 0 T-16.5 .6"/></g></g>';
    }
    function stickFlag() {
        return '<path class="ln-thin" style="stroke-width:1.2" d="M0 7 L0 30"/>' +
            '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.8" cx="0" cy="30.6" r="1.2"/>' +
            '<g transform="translate(0 20.4) scale(-1 1)"><g class="jt-flutter" ' + flutter() + '>' + flagArt(16, 9.6) + '</g></g>';
    }
    function ribbonWand() {
        return '<path class="ln-thin" style="stroke-width:1.2" d="M0 7 L0 24"/>' +
            '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.8" cx="0" cy="24.6" r="1.3"/>' +
            '<g transform="translate(0 24.4)"><g class="a-pivot a-sway" style="--amp:10deg">' +
            ribbon(RED, -22, -.4) + ribbon(GOLD, 6, -1.3) + ribbon(GREEN, 32, -2.1) + '</g></g>';
    }
    function tambourine() {
        function jingle(x, y) { return '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.6" cx="' + x + '" cy="' + y + '" r="1.15"/>'; }
        return '<g transform="translate(0 14)"><circle class="ln" style="fill:var(--jt-wood)" r="5"/>' +
            '<circle class="ln-thin" style="fill:#fff3d6;stroke-width:.7" r="3.5"/>' +
            '<g class="a-glint">' + jingle(0, -5) + jingle(5, 0) + jingle(0, 5) + jingle(-5, 0) + '</g></g>';
    }
    function flower(x, y, color, r) {
        return '<circle class="ln-thin" style="fill:' + color + ';stroke-width:.7" cx="' + x + '" cy="' + y + '" r="' + (r || 2.5) + '"/>' +
            '<circle cx="' + x + '" cy="' + y + '" r=".8" fill="#fff4c2"/>';
    }
    function bouquet() {
        return '<path class="ln-thin" style="stroke:#2e8b57;stroke-width:1.3" d="M0 8 L0 14.5"/>' +
            '<path class="ln-thin" style="fill:' + GREEN + ';stroke-width:.7" d="M0 14 Q-5 13 -6 17 Q-1 17.5 0 14 M0 14 Q5 13 6 17 Q1 17.5 0 14"/>' +
            '<g transform="translate(0 15.2)">' + flower(-2.9, .6, RED) + flower(2.9, .2, GOLD) + flower(0, 3.2, ORANGE, 2.3) + '</g>';
    }

    // ---- the same things, drawn around 0,0, for when they fly through the air ----
    function flyFlag() {
        return '<path class="ln-thin" style="stroke-width:1.2" d="M0 -9 L0 9"/>' +
            '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.8" cx="0" cy="-9.4" r="1.2"/>' +
            '<g transform="translate(0 -8.8)">' + flagArt(14, 8.4) + '</g>';
    }
    function flyWand() {
        return '<path class="ln-thin" style="stroke-width:1.2" d="M0 -6 L0 6"/>' +
            '<g transform="translate(0 6)"><path class="ln-thin" style="stroke:' + RED + ';stroke-width:1.5" d="M0 0 Q-2.6 3 .4 6 T-.4 12"/>' +
            '<path class="ln-thin" style="stroke:' + GOLD + ';stroke-width:1.5" d="M0 0 Q2.6 3 -.4 6 T.4 12.4"/>' +
            '<path class="ln-thin" style="stroke:' + GREEN + ';stroke-width:1.5" d="M0 0 Q-1 4 2 7 T.8 11.6"/></g>';
    }
    function flyBouquet() {
        return '<path class="ln-thin" style="stroke:#2e8b57;stroke-width:1.3" d="M0 -1 L0 6"/>' +
            '<path class="ln-thin" style="fill:' + GREEN + ';stroke-width:.7" d="M0 5.4 Q-5 4.4 -6 8.4 Q-1 8.9 0 5.4 M0 5.4 Q5 4.4 6 8.4 Q1 8.9 0 5.4"/>' +
            '<g transform="translate(0 -2.6)">' + flower(-2.9, .6, RED) + flower(2.9, .2, GOLD) + flower(0, 3.2, ORANGE, 2.3) + '</g>';
    }
    function petal(color) {
        return '<ellipse class="ln-thin" style="fill:' + color + ';stroke-width:.4" rx="1.1" ry="2"/>';
    }
    function confetti(color) {
        return '<rect class="ln-thin" style="fill:' + color + ';stroke-width:.35" x="-1.8" y="-.9" width="3.6" height="1.8"/>';
    }
    function streamer(color) {
        return '<path style="fill:none;stroke:' + color + ';stroke-width:1.3;stroke-linecap:round" d="M-6 0 Q-3 -3.2 0 0 T6 0"/>';
    }
    function note(color) {
        return '<g transform="scale(.95)"><ellipse class="ln-thin" style="fill:' + color + ';stroke-width:.7" rx="2" ry="1.5" transform="rotate(-20)"/>' +
            '<path class="ln-thin" style="stroke-width:.9" d="M1.8 -.5 L1.8 -7.4 Q4.6 -5.8 4.1 -3.2"/></g>';
    }
    function sparkles() {
        function bit(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="hs-spark" d="' + GLINT + '"/></g>'; }
        return bit(0, 0, .9) + bit(-4, -3, .6) + bit(4, -2, .6) + bit(1, 3.6, .5);
    }

    PortfolioHoliday.define("juneteenth", {
        label: "Juneteenth",

        cells: ["#e8374c", "#2fb36d", "#ffb81c", "#ff7a3d", "#d62839", "#1f9a58"],

        // The heatmap itself wears the day: cream, soft gold, two greens, red and a warm gold-orange.
        heat: {
            light: ["#f8f1e4", "#f6d27a", "#2fa466", "#1c6b43", "#e23246", "#f59e1b"],
            dark: ["#1b2431", "#5b4a1e", "#2a9a5e", "#17603c", "#c82c40", "#d98a12"]
        },

        glow: {
            light: ["rgba(214, 48, 67, .08)", "rgba(38, 168, 98, .07)", "rgba(245, 185, 48, .07)", "rgba(214, 48, 67, .05)"],
            dark: ["rgba(226, 50, 70, .14)", "rgba(38, 168, 98, .12)", "rgba(245, 185, 48, .1)", "rgba(226, 50, 70, .1)"]
        },

        // Flower petals and confetti in red, green and gold, falling slowly, with a few warm lights. Sparse, so it never fights the page.
        ambient: {
            count: { divisor: 16000, min: 40, max: 68, mobileMin: 20, mobileMax: 34 },
            wind: .4,
            kinds: [
                { shape: "petal", weight: 5, size: [9, 17], speed: [14, 26], alpha: [.55, .85], sway: [8, 18], spin: .9, tumble: true, depth: .5,
                  colors: ["#e23246", "#f5b930", "#ff7d8e", "#f28c28"] },
                { shape: "confetti", weight: 4, size: [7, 12], speed: [18, 32], alpha: [.6, .9], sway: [6, 14], spin: 1.2, tumble: true, depth: .6,
                  colors: { light: ["#e23246", "#2e9e5b", "#f5b930", "#2f343d"], dark: ["#ff6b7d", "#3fcf7f", "#ffd24a", "#d5dbe5"] } },
                { shape: "leaf", weight: 2, size: [8, 13], speed: [14, 24], alpha: [.5, .75], sway: [8, 16], spin: .7, tumble: true, depth: .5,
                  colors: ["#2e9e5b", "#46b06c"] },
                { shape: "speck", weight: 2, size: [10, 18], speed: [6, 12], alpha: [.45, .7], sway: [5, 10], motion: "drift", depth: .3,
                  colors: { light: ["#f5b930", "#f28c28"], dark: ["#ffe08a", "#ffb35a"] } }
            ]
        },

        css: ".holiday-scene { --jt-leaf: #46b06c; --jt-trunk: #b9814f; --jt-wood: #c98c52; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --jt-leaf: #3fbf7a; --jt-trunk: #c28a56; --jt-wood: #d89a60; }\n" +
            "@media (prefers-reduced-motion: no-preference) {\n" +
            "  .jt-flutter { transform-box: fill-box; transform-origin: 0% 50%; animation: jt-flutter 2.4s ease-in-out infinite; }\n" +
            "  @keyframes jt-flutter { 0%, 100% { transform: skewY(-3.5deg) scaleX(1); } 50% { transform: skewY(3.5deg) scaleX(.92); } }\n" +
            "}",

        scene: function (kit) {
            var c = kit.c;

            // ---- hair, wraps and caps (drawn around the head: center 0,15.5, top y = 8.3) ----
            var headWrap =
                '<path class="ln" style="fill:' + GOLD + '" d="M-7.9 13.6 Q-9 3.4 -.6 2.8 Q8.6 3.2 7.8 13.6 Z"/>' +
                '<path class="ln-thin" style="fill:' + RED + '" d="M-7.9 12.4 Q0 9.4 7.8 12.4 L7.8 14.2 Q0 11.4 -7.9 14.2 Z"/>' +
                '<circle cx="-3" cy="6.6" r=".9" fill="' + GREEN + '"/><circle cx="1.4" cy="5" r=".9" fill="' + GREEN + '"/><circle cx="4.8" cy="7.6" r=".9" fill="' + GREEN + '"/>' +
                '<g transform="translate(-6.4 6.8)"><ellipse class="ln-thin" style="fill:' + RED + '" rx="3.1" ry="1.8" transform="rotate(-35)"/>' +
                '<ellipse class="ln-thin" style="fill:' + RED + '" rx="3.1" ry="1.8" transform="rotate(35)"/></g>';
            var hairColor = "#2b1d1d";
            var puffs =
                '<circle class="ln" style="fill:' + hairColor + '" cx="-5.7" cy="5.8" r="4.3"/><circle class="ln" style="fill:' + hairColor + '" cx="5.7" cy="5.8" r="4.3"/>' +
                '<path class="ln-thin" style="fill:' + hairColor + '" d="M-7.3 13.6 Q-8 7.4 0 7.2 Q8 7.4 7.3 13.6 Q3 10.6 0 11 Q-3 10.6 -7.3 13.6 Z"/>' +
                '<circle class="ln-thin" style="fill:' + RED + ';stroke-width:.7" cx="-5.7" cy="9.6" r="1.4"/><circle class="ln-thin" style="fill:' + RED + ';stroke-width:.7" cx="5.7" cy="9.6" r="1.4"/>';
            var flatCap =
                '<path class="ln" style="fill:' + GREEN + '" d="M-7.7 12.8 Q-8.1 5.4 0 5.2 Q8.1 5.4 7.7 12.8 Z"/>' +
                '<path class="ln" style="fill:' + GREEN + '" d="M2.4 11.2 Q8.6 10.4 12.8 12.4 L11.4 13.9 Q8 12.7 2.4 12.9 Z"/>' +
                '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.8" cx="0" cy="4.9" r="1.3"/>' +
                '<path class="ln-thin" style="fill:' + GOLD + '" d="M-7.9 11.6 Q0 9.4 7.8 11.6 L7.8 13 Q0 10.8 -7.9 13 Z"/>';
            var braids =
                '<path style="fill:none;stroke:' + hairColor + ';stroke-width:2.8;stroke-linecap:round" d="M-6.6 12 Q-10 19 -8.2 27 M6.6 12 Q10 19 8.2 27"/>' +
                '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.7" cx="-8.2" cy="27.8" r="1.3"/><circle class="ln" style="fill:' + GOLD + ';stroke-width:.7" cx="8.2" cy="27.8" r="1.3"/>' +
                '<path class="ln-thin" style="fill:' + hairColor + '" d="M-7.3 13.6 Q-8 7 0 6.8 Q8 7 7.3 13.6 Q3 10.4 0 10.8 Q-3 10.4 -7.3 13.6 Z"/>' +
                '<path class="ln-thin" style="fill:' + GOLD + '" d="M-7.4 10.6 Q0 8 7.4 10.6 L7.4 12.2 Q0 9.8 -7.4 12.2 Z"/>';

            // ---- shade tree (far left) with ribbons tied to it ----
            function hanging(x, y, color, len, amp) {
                return '<g transform="translate(' + x + ' ' + y + ')"><g class="a-pivot a-sway" style="--amp:' + amp + 'deg">' +
                    '<path class="ln-limb-ink" style="stroke-width:3" d="M0 0 Q2 ' + (len * .35).toFixed(1) + ' 0 ' + (len * .62).toFixed(1) + ' T1 ' + len + '"/>' +
                    '<path class="ln-limb" style="stroke:' + color + ';stroke-width:1.5" d="M0 0 Q2 ' + (len * .35).toFixed(1) + ' 0 ' + (len * .62).toFixed(1) + ' T1 ' + len + '"/></g></g>';
            }
            var tree =
                '<path class="ln" style="fill:var(--jt-trunk)" d="M-3.8 50 Q-3 38 -2.4 27 L2.4 27 Q3 38 3.8 50 Z"/>' +
                '<path class="ln-thin" d="M-2 38 Q-6 35 -9 31.5 M2 36 Q6 33 9.4 30"/>' +
                '<path class="ln" style="fill:var(--jt-leaf)" d="M-17 27 Q-20.5 17 -13 12 Q-12 3 -2 2.4 Q8 0 12 8 Q21 10 19 20 Q22 28 12 29.4 Q0 33 -17 27 Z"/>' +
                '<path class="ln-thin" style="stroke-width:.8" d="M-9 15 Q-6 11.4 -2.6 14.8 M4.4 9.6 Q8.2 8.4 9.6 12.4 M-13 23 Q-9 19.4 -5.4 23.4 M6 22 Q10 19.6 13.6 23.6 M-2 24.6 Q1.4 21.6 4.2 25"/>' +
                '<g class="a-glint"><circle class="ln" style="fill:' + GOLD + ';stroke-width:.6" cx="-6" cy="8.6" r="1.3"/><circle class="ln" style="fill:' + RED + ';stroke-width:.6" cx="9" cy="14" r="1.3"/>' +
                '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.6" cx="-12.4" cy="19" r="1.2"/><circle class="ln" style="fill:' + PINK + ';stroke-width:.6" cx="2" cy="18.6" r="1.2"/></g>' +
                '<g class="jt-treerib" style="transform-box:fill-box;transform-origin:50% 0%">' +
                hanging(-12, 28, RED, 14, 8) + hanging(-3, 30, GOLD, 16.5, 6) + hanging(6, 30.2, GREEN, 15, 7) + hanging(14.5, 27.6, RED, 12.4, 9) + '</g>';

            // ---- a few flowers in the grass ----
            function patch(x, tall) {
                return '<g transform="translate(' + x + ' 50)"><g class="a-pivot a-sway" style="--amp:5deg">' +
                    '<path class="ln-thin" style="stroke:#2e8b57;stroke-width:1" d="M0 0 L0 -' + tall + ' M-3 0 L-3.4 -' + (tall - 3) + ' M3.2 0 L3.6 -' + (tall - 2) + '"/>' +
                    '<circle class="ln-thin" style="fill:' + RED + ';stroke-width:.7" cx="0" cy="-' + tall + '" r="2.2"/>' +
                    '<circle class="ln-thin" style="fill:' + GOLD + ';stroke-width:.7" cx="-3.4" cy="-' + (tall - 3) + '" r="1.9"/>' +
                    '<circle class="ln-thin" style="fill:' + ORANGE + ';stroke-width:.7" cx="3.6" cy="-' + (tall - 2) + '" r="1.9"/></g></g>';
            }

            // ---- the picnic: blanket, basket, red drink, a steaming pie, and bunting between two posts ----
            function bunting(x0, y0, x1, y1, bend, count) {
                var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + bend;
                var out = '<path class="ln-thin" d="M' + x0 + ' ' + y0 + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '"/>';
                var colors = [RED, BLACK, GREEN, GOLD];
                for (var i = 0; i < count; i++) {
                    var t = (i + .6) / (count + .2), m = 1 - t;
                    var px = m * m * x0 + 2 * m * t * cx + t * t * x1, py = m * m * y0 + 2 * m * t * cy + t * t * y1;
                    out += '<g transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"><g class="a-sway" style="--amp:5deg;--o:50% 0%">' +
                        '<path class="ln-thin" style="fill:' + colors[i % 4] + '" d="M-3.6 0 L3.6 0 L0 7.6 Z"/></g></g>';
                }
                return out;
            }
            var cloth = "";
            for (var s = 0; s < 8; s++) {
                var t0 = -30 + 60 * s / 8, t1 = -30 + 60 * (s + 1) / 8, b0 = -38 + 76 * s / 8, b1 = -38 + 76 * (s + 1) / 8;
                cloth += '<path fill="' + (s % 2 === 0 ? RED : "#fff0cf") + '" d="M' + t0 + ' 43.6 L' + t1 + ' 43.6 L' + b1 + ' 49.8 L' + b0 + ' 49.8 Z"/>';
            }
            var picnic =
                cloth + '<path class="ln-thin" d="M-30 43.6 L30 43.6 L38 49.8 L-38 49.8 Z"/>' +
                // basket
                '<path class="ln" style="fill:var(--jt-wood)" d="M-29 46.6 L-15 46.6 L-17 39.2 L-27 39.2 Z"/>' +
                '<path class="ln-thin" d="M-27.6 41.8 L-16.4 41.8 M-28.3 44.2 L-15.7 44.2"/>' +
                '<path class="ln-thin" style="stroke-width:1.3" d="M-26.6 39.2 Q-22 31 -17.4 39.2"/>' +
                '<path class="ln-thin" style="fill:' + RED + '" d="M-27 39.2 Q-22 36.2 -17 39.2 Z"/>' +
                // red drink in a pitcher, and two cups
                '<path class="ln-thin" style="stroke-width:1.3" d="M1.4 37.4 Q6 38.2 1.4 43.4"/>' +
                '<path class="ln" style="fill:#ff5d70" d="M-8.2 46.6 L-8.6 35.6 Q-3.6 34.4 1.6 35.6 L1.4 46.6 Z"/>' +
                '<path class="ln-thin" style="stroke:#fff;stroke-width:.7;opacity:.7" d="M-6.2 38 L-6 44.2"/>' +
                '<path class="ln" style="fill:#ff5d70" d="M6.2 46.6 L6.8 42.2 L10.2 42.2 L10.8 46.6 Z"/>' +
                '<path class="ln" style="fill:#ff5d70" d="M11.6 46.6 L12.2 42.2 L15.6 42.2 L16.2 46.6 Z"/>' +
                // pie with a lattice top, steaming
                '<path class="ln" style="fill:#d6d9de" d="M19 46.6 L20.6 43.4 L34 43.4 L35.6 46.6 Z"/>' +
                '<path class="ln" style="fill:#e9a84a" d="M20.4 43.4 Q27.4 35.2 34.2 43.4 Z"/>' +
                '<path class="ln-thin" style="stroke-width:.7" d="M23.4 42.6 L26.4 37.6 M27.4 42.8 L30.4 38.4 M22.4 40.4 L32 41.4 M24.2 38.6 L31.8 39.4"/>' +
                '<g class="a-blink"><path class="ln-thin" style="stroke-width:.9;opacity:.55" d="M25 33.6 Q23.4 31 25 28.4 M29.6 33.6 Q28 31 29.6 28.4"/></g>' +
                // posts and bunting
                '<path class="ln-thin" style="stroke-width:1.4" d="M-41 50 L-41 3 M41 50 L41 3"/>' +
                '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.9" cx="-41" cy="2.4" r="1.5"/><circle class="ln" style="fill:' + GOLD + ';stroke-width:.9" cx="41" cy="2.4" r="1.5"/>' +
                '<g class="jt-bunting" style="transform-box:fill-box;transform-origin:50% 0%">' + bunting(-41, 4, 41, 4, 12, 8) + '</g>';

            var inner =
                kit.sparkle(104, 0, .7, 0) + kit.sparkle(176, 6, .6, 2.4) + kit.sparkle(318, 0, .65, 4.1) + kit.sparkle(396, 8, .55, 1.3) +
                kit.at(28, 1.1, 1, tree) +
                patch(57, 6) + patch(205, 5) + patch(324, 6) + patch(408, 5) +
                kit.at(252, 1, 1, picnic) +

                // the dancers, who face each other
                kit.kid(80, { id: "A", dir: 1, coat: RED, pants: BLACK, skin: c.skin3, mitt: c.skin3, hat: headWrap,
                    front: { a: 125, item: stickFlag() }, back: { a: 34 }, stance: "wide" }) +
                kit.kid(134, { id: "B", dir: -1, coat: GREEN, pants: GOLD, skin: c.skin4, mitt: c.skin4, hat: puffs,
                    front: { a: 118, item: ribbonWand() }, back: { a: 42 }, bob: true, bobDelay: 1.2 }) +

                // the musician, beside the picnic
                kit.kid(190, { id: "C", dir: -1, coat: BLACK, pants: "#b38b5a", skin: c.skin2, mitt: c.skin2, hat: flatCap,
                    front: { a: 96, item: tambourine() }, back: { a: 26 }, stance: "wide" }) +

                // the flower kid, far right
                kit.kid(372, { id: "D", dir: -1, coat: GOLD, pants: "#1f7a46", skin: c.skin3, mitt: c.skin3, hat: braids,
                    front: { a: 70, item: bouquet() }, back: { a: 34 }, bob: true, bobDelay: .6 });

            return kit.svg(inner);
        },

        // Every action is picked at random after a short random pause, and several run at once.
        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var all = [A, B, C, D];
            all.forEach(function (kid) { kid.base = kid.facing; });
            // how far each kid may run from its spot when it is on its own
            var room = { A: [62, 104], B: [112, 158], C: [170, 204], D: [310, 406] };
            var bunting = scene.querySelector(".jt-bunting"), treeRibbons = scene.querySelector(".jt-treerib");
            var PALETTE = [RED, GREEN, GOLD, ORANGE];
            var NOTES = [RED, GOLD, GREEN, ORANGE, PINK];
            var picnicBusy = false;

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function allIdle(list) { return list.every(function (kid) { return !kid.busy; }); }
            function lock(list) { list.forEach(function (kid) { kid.busy = true; }); }
            function unlock(list) { list.forEach(function (kid) { kid.busy = false; }); }
            function speed() { return api.rand(78, 112); }

            // Props shake when something big happens: the bunting swings and the ribbons on the tree flutter.
            function shake() {
                if (bunting) { api.play(bunting, [{ transform: "none" }, { transform: "rotate(2.8deg)", offset: .2 }, { transform: "rotate(-2.4deg)", offset: .45 },
                    { transform: "rotate(1.4deg)", offset: .7 }, { transform: "none" }], { duration: 1300, easing: "ease-out" }); }
                if (treeRibbons) { api.play(treeRibbons, [{ transform: "none" }, { transform: "skewX(-5deg)", offset: .25 }, { transform: "skewX(4deg)", offset: .55 },
                    { transform: "skewX(-2deg)", offset: .8 }, { transform: "none" }], { duration: 1400, easing: "ease-in-out" }); }
            }

            // Music notes float up from a kid.
            function notes(kid, count) {
                for (var i = 0; i < count; i++) {
                    (function (delay) {
                        api.sleep(delay).then(function () {
                            var head = kid.point("head");
                            api.fly({ from: [head.x + api.rand(-4, 4), head.y - 9], to: [head.x + api.rand(-18, 18), head.y - api.rand(22, 34)], lift: api.rand(3, 8),
                                ms: api.rand(1400, 2000), html: note(api.pick(NOTES)), fadeFrom: .5, spin: api.rand(-40, 40) });
                        });
                    })(i * api.rand(300, 700));
                }
            }

            function goHome(kid) {
                return kid.run(kid.home, { speed: speed() }).then(function () { return kid.face(kid.base); });
            }

            // A hop or a cheer from a few kids who are free (somebody did something wonderful).
            function celebrate(kid) {
                kid.busy = true;
                var pick = Math.random();
                return (pick < .4 ? kid.hop(9, 520) : pick < .78 ? kid.cheer(1300) : kid.wave(1500)).then(function () { kid.busy = false; });
            }
            function cheerSome(count, except) {
                var free = idle(all).filter(function (kid) { return kid !== except; });
                for (var i = 0; i < count && free.length; i++) {
                    var kid = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                    (function (k) { api.sleep(api.rand(80, 600)).then(function () { if (!k.busy) { return celebrate(k); } }); })(kid);
                }
            }

            // ---- dancing alone, with a friend who sometimes joins in a moment later ----
            function solo(kid) {
                kid.busy = true;
                var ms = api.rand(2400, 4200);
                notes(kid, ms > 3400 ? 3 : 2);
                var others = idle(all).filter(function (k) { return k !== kid; });
                if (others.length && api.chance(.55)) {
                    var joiner = api.pick(others);
                    joiner.busy = true;
                    api.sleep(api.rand(250, 900)).then(function () { return joiner.dance(api.rand(1800, 3200)); }).then(function () { joiner.busy = false; });
                }
                return kid.dance(ms).then(function () { return api.chance(.5) ? kid.hop(8, 480) : null; }).then(function () { kid.busy = false; });
            }

            // ---- two, three or all four kids run to meet in the middle and dance (or wave their flags) in step ----
            // Which groups could dance right now (pairs are the most common, all four is rare).
            function ringGroups() {
                var options = [[A, B], [A, B], [B, C], [B, C], [A, B, C], [A, B, C], [A, B, C, D]];
                return options.filter(allIdle);
            }
            function ring() {
                var group = api.pick(ringGroups());
                if (!group) { return Promise.resolve(); }
                lock(group);
                var n = group.length, step = n === 2 ? 36 : n === 3 ? 33 : 30;
                var mid = n === 2 ? (group[0] === A ? api.rand(108, 128) : api.rand(122, 156)) : n === 3 ? api.rand(114, 134) : api.rand(128, 142);
                var places = group.map(function (kid, i) { return mid + (i - (n - 1) / 2) * step; });
                return Promise.all(group.map(function (kid, i) { return kid.run(places[i], { speed: speed() }); })).then(function () {
                    return Promise.all(group.map(function (kid, i) {
                        var side = i < (n - 1) / 2 ? 1 : i > (n - 1) / 2 ? -1 : (api.chance(.5) ? 1 : -1);
                        return kid.face(side);
                    }));
                }).then(function () {
                    shake();
                    var ms = api.rand(2800, 4600);
                    if (api.chance(.28)) {
                        return Promise.all(group.map(function (kid, i) { return api.sleep(i * api.rand(60, 160)).then(function () { return kid.wave(api.rand(1700, 2300)); }); }));
                    }
                    notes(api.pick(group), 2);
                    api.sleep(api.rand(900, 1500)).then(function () { notes(api.pick(group), 2); });
                    return Promise.all(group.map(function (kid) { return kid.dance(ms); }));
                }).then(function () {
                    return api.chance(.7) ? Promise.all(group.map(function (kid) { return kid.cheer(1200); })) : null;
                }).then(function () {
                    return Promise.all(group.map(goHome));
                }).then(function () { unlock(group); });
            }

            // ---- tossing something high so it comes down on the heatmap and lights the squares around it ----
            function burstColors(x, y, n) {
                api.burst(x, y, { n: n, colors: PALETTE, speed: [30, 70], gravity: 110, ms: 900, size: [.9, 1.7] });
            }
            function lightUp(x, y) {
                api.puff(x, y - 2, { grow: 2.4, html: '<g transform="scale(.9)">' + sparkles() + '</g>' });
                api.flash(x, y, { color: api.pick(PALETTE), radius: 100, peak: .9, ms: 1300 });
                api.sleep(200).then(function () { api.flash(x, y, { color: api.pick(PALETTE), radius: 150, peak: .55, ms: 1300, spread: 5 }); });
            }
            var TOSS = {
                A: { html: flyFlag, spin: [-300, 300], land: function (x, y) {
                    lightUp(x, y); burstColors(x, y - 2, 14);
                } },
                B: { html: flyWand, spin: [-540, 540], land: function (x, y) {
                    lightUp(x, y);
                    [RED, GOLD, GREEN].forEach(function (color) {
                        api.burst(x, y - 2, { n: 4, html: streamer(color), speed: [24, 56], gravity: 100, ms: 950 });
                    });
                } },
                D: { html: flyBouquet, spin: [-420, 420], land: function (x, y) {
                    lightUp(x, y);
                    [RED, GOLD, ORANGE, PINK].forEach(function (color) {
                        api.burst(x, y - 2, { n: 4, html: petal(color), speed: [26, 62], gravity: 90, ms: 1000 });
                    });
                } }
            };

            function toss(kid) {
                var box = api.heat(), spec = TOSS[kid.id];
                if (!box || !spec || kid.busy) { return Promise.resolve(); }
                kid.busy = true;
                var lo = Math.max(16, box.left + 16), hi = Math.min(404, box.right - 16);
                var landX = api.rand(lo, hi);
                if (Math.abs(landX - kid.x) < 34) { landX = Math.max(lo, Math.min(hi, kid.x + (kid.x > 210 ? -1 : 1) * api.rand(44, 110))); }
                return kid.face(landX > kid.x ? 1 : -1).then(function () {
                    var release;
                    var released = new Promise(function (resolve) { release = resolve; });
                    var swing = kid.throwBall({ ms: 1000, onRelease: release });
                    return released.then(function () {
                        var hand = kid.point("hand");
                        var to = [landX, box.top + api.rand(10, 28)];
                        var dist = Math.abs(landX - hand.x);
                        var landed = api.fly({ from: [hand.x, hand.y], to: to, lift: 30 + dist * .12, ms: 1000 + dist * 2, html: spec.html(), spin: api.rand(spec.spin[0], spec.spin[1]) })
                            .then(function () {
                                spec.land(to[0], to[1]);
                                shake();
                                cheerSome(api.chance(.5) ? 2 : 1, kid);
                            });
                        // the bouquet also sheds a few loose petals that land on their own spots
                        if (kid === D) {
                            for (var i = 0; i < 5; i++) {
                                (function (k) {
                                    api.sleep(k * api.rand(60, 130)).then(function () {
                                        var color = api.pick([RED, GOLD, ORANGE, PINK]);
                                        var spot = [Math.max(lo, Math.min(hi, landX + api.rand(-46, 46))), box.top + api.rand(8, 32)];
                                        api.fly({ from: [hand.x + api.rand(-3, 3), hand.y], to: spot, lift: api.rand(22, 44), ms: api.rand(1000, 1700), html: petal(color), spin: api.rand(-540, 540) })
                                            .then(function () { api.flash(spot[0], spot[1], { color: color, radius: api.rand(46, 66), peak: .8, ms: 1100, spread: 4 }); });
                                    });
                                })(i);
                            }
                        }
                        return swing.then(function () { return landed; });
                    });
                }).then(function () { return api.chance(.6) ? kid.hop(8, 480) : null; })
                  .then(function () { return api.sleep(api.rand(100, 380)); })
                  .then(function () { return kid.scoop(800); })
                  .then(function () { return kid.face(kid.base); })
                  .then(function () { kid.busy = false; });
            }

            // ---- a celebratory leap with a burst of confetti and streamers that come down on the heatmap ----
            function leap(kid) {
                var box = api.heat();
                if (!box || kid.busy) { return Promise.resolve(); }
                kid.busy = true;
                var lo = Math.max(40, box.left + 30), hi = Math.min(390, box.right - 30);
                var center = api.rand(lo, hi);
                var jump = kid.cheer(1300);
                return api.sleep(320).then(function () {
                    var hand = kid.point("hand"), top = hand.y - 5;
                    api.burst(hand.x, top, { n: 14, colors: PALETTE, speed: [38, 88], gravity: 150, ms: 1000, size: [.9, 1.6] });
                    shake();
                    var pieces = Math.round(api.rand(7, 10));
                    for (var i = 0; i < pieces; i++) {
                        (function (k) {
                            api.sleep(k * api.rand(30, 90)).then(function () {
                                var color = api.pick(PALETTE);
                                var to = [Math.max(lo, Math.min(hi, center + api.rand(-48, 48))), box.top + api.rand(6, 34)];
                                api.fly({ from: [hand.x + api.rand(-3, 3), top], to: to, lift: api.rand(26, 52), ms: api.rand(950, 1750),
                                    html: api.chance(.18) ? streamer(color) : confetti(color), spin: api.rand(-620, 620) })
                                    .then(function () {
                                        api.flash(to[0], to[1], { color: color, radius: api.rand(48, 70), peak: .85, ms: 1100, spread: 4 });
                                        api.burst(to[0], to[1] - 1, { n: 3, colors: [color], speed: [10, 28], gravity: 70, ms: 520, size: [.7, 1.2] });
                                    });
                            });
                        })(i);
                    }
                    cheerSome(api.chance(.5) ? 2 : 1, kid);
                    return jump;
                }).then(function () { kid.busy = false; });
            }

            // ---- running over to the picnic: crouch at the blanket for a treat, then cheer and run back ----
            function visit(kid) {
                if (picnicBusy || kid.busy) { return Promise.resolve(); }
                picnicBusy = true; kid.busy = true;
                var target = kid === C ? api.rand(226, 252) : api.rand(262, 290);
                return kid.run(target, { speed: speed() }).then(function () {
                    api.puff(api.rand(232, 274), 38, { grow: 2.2, html: '<g transform="scale(.9)">' + sparkles() + '</g>' });
                    return kid.scoop(850);
                }).then(function () { return api.chance(.6) ? kid.cheer(1100) : kid.hop(9, 500); })
                  .then(function () { return api.sleep(api.rand(120, 420)); })
                  .then(function () { return goHome(kid); })
                  .then(function () { picnicBusy = false; kid.busy = false; });
            }

            // ---- a dash out to one end of the kid's own room and back ----
            function sprint(kid) {
                var span = room[kid.id];
                kid.busy = true;
                var far = (kid.x - span[0] > span[1] - kid.x) ? span[0] + api.rand(0, 8) : span[1] - api.rand(0, 8);
                return kid.run(far, { speed: speed() }).then(function () {
                    return api.chance(.55) ? kid.cheer(1100) : kid.hop(9, 480);
                }).then(function () { return goHome(kid); }).then(function () { kid.busy = false; });
            }

            function waveFlag(kid) {
                kid.busy = true;
                var show = api.chance(.5) ? kid.wave(2200) : kid.wave(1700).then(function () { return kid.hop(8, 480); });
                return show.then(function () { kid.busy = false; });
            }

            // The musician shakes the tambourine: a few jingles of gold light and some notes.
            function jingle() {
                C.busy = true;
                notes(C, 3);
                var hand = C.point("hand");
                api.burst(hand.x, hand.y - 2, { n: 6, colors: [GOLD, "#ffe08a"], speed: [14, 34], gravity: 60, ms: 700, size: [.8, 1.3] });
                if (api.chance(.5)) { var friend = idle([B, D]); if (friend.length) { api.pick(friend).hop(8, 480); } }
                return C.cheer(api.rand(1100, 1600)).then(function () { C.busy = false; });
            }

            // Each action says whether it could start right now; one of those is picked by weight, so a free kid never waits long.
            var actions = [
                { weight: 16, ready: function () { return ringGroups().length > 0; }, go: function () { return ring(); } },
                { weight: 10, ready: function () { return idle(all).length > 0; }, go: function () { return solo(api.pick(idle(all))); } },
                { weight: 15, ready: function () { return idle([A, B, D]).length > 0; }, go: function () { return toss(api.pick(idle([A, B, D]))); } },
                { weight: 11, ready: function () { return idle(all).length > 0; }, go: function () { return leap(api.pick(idle(all))); } },
                { weight: 10, ready: function () { return !picnicBusy && idle([C, D]).length > 0; }, go: function () { return visit(api.pick(idle([C, D]))); } },
                { weight: 8, ready: function () { return idle(all).length > 0; }, go: function () { return sprint(api.pick(idle(all))); } },
                { weight: 6, ready: function () { return idle([A, B]).length > 0; }, go: function () { return waveFlag(api.pick(idle([A, B]))); } },
                { weight: 6, ready: function () { return !C.busy; }, go: function () { return jingle(); } },
                { weight: 8, ready: function () { return idle(all).length > 0; }, go: function () { return celebrate(api.pick(idle(all))); } }
            ];

            return api.loop(function () {
                if (api.chance(.06)) { return null; }
                var ready = actions.filter(function (action) { return action.ready(); });
                if (!ready.length) { return null; }
                var roll = Math.random() * ready.reduce(function (sum, action) { return sum + action.weight; }, 0);
                for (var k = 0; k < ready.length; k++) {
                    roll -= ready[k].weight;
                    if (roll <= 0) { return ready[k].go(); }
                }
                return ready[ready.length - 1].go();
            }, [700, 1700]);
        }
    });
})();
