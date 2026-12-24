/*
  holidays/cinco.js: May 1 to 5 (Cinco de Mayo).
  Scene: a pinata party. A papel picado banner sways across the top, a star pinata hangs from it, and four kids play:
  blindfolded, one takes a short run-up and swings a stick at the pinata (hit, miss, or it bursts and showers candy onto the
  heatmap, flashing red / green / yellow / pink / teal squares). The others rush in to catch, hop, cheer, dance, shake maracas
  (little notes float up), and pop confetti. A cactus, a serape on a stool and a guitar finish the picture.
  Nothing repeats on a timer: every action, gap and outcome is random.
  Background: a few slow papel picado squares.
*/
(function () {
    "use strict";

    var PAPER = ["#ff4f9a", "#ff9a2e", "#19b5a5", "#ffd23f", "#3cbf6e", "#e84855", "#9b5de5"];
    var CANDY = ["#e8374c", "#2fb36d", "#ffc83a", "#ff6fa5", "#2cc5b8"];
    var PIN_X = 214;      // where the pinata hangs
    var PIN_Y = 16;       // center of the star
    var HIT_REST = 118;   // resting angle of the stick arm (see the kids below)

    function num(v) { return Math.round(v * 100) / 100; }

    // ---------------------------------------------------------------- drawing

    // Papel picado: a rope with paper flags that have little cut-out holes (real holes, so the page shows through).
    function banner() {
        var out = '<path class="ln-thin" style="stroke-width:.9" d="M10 -6.5 Q210 -1.5 410 -6.5"/>';
        var cut = "M-5.6 0 L5.6 0 L5.6 6.4 L3.7 7.8 L1.9 6.4 L0 7.8 L-1.9 6.4 L-3.7 7.8 L-5.6 6.4 Z" +
            " M0 1.5 L1.6 3.1 L0 4.7 L-1.6 3.1 Z M-3.7 1.1 L-2.9 1.9 L-3.7 2.7 L-4.5 1.9 Z M3.7 1.1 L4.5 1.9 L3.7 2.7 L2.9 1.9 Z";
        for (var k = 0; k < 24; k++) {
            var x = 24 + 16.5 * k;
            var t = (x - 10) / 400, y = -6.5 + 10 * t * (1 - t);
            out += '<g transform="translate(' + num(x) + ' ' + num(y) + ')"><g class="pf-jig" data-x="' + num(x) + '"><g class="a-pivot a-sway" style="--amp:' + (4 + (k % 3)) + 'deg">' +
                '<path class="ln-thin" style="fill:' + PAPER[k % PAPER.length] + ';fill-rule:evenodd;stroke-width:.8" d="' + cut + '"/></g></g></g>';
        }
        return out;
    }

    // A star pinata made of five colored points, hanging on a string from the banner. Drawn around its own center (0,0).
    function starArt() {
        var pts = [], i;
        for (i = 0; i < 10; i++) {
            var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 === 0 ? 13 : 6.2;
            pts.push([num(r * Math.cos(a)), num(r * Math.sin(a))]);
        }
        var out = "", outline = "";
        for (i = 0; i < 5; i++) {
            var tip = pts[i * 2], before = pts[(i * 2 + 9) % 10], after = pts[(i * 2 + 1) % 10];
            out += '<path class="ln-thin" style="fill:' + CANDY[i] + ';stroke-width:.8" d="M0 0 L' + before.join(" ") + " L" + tip.join(" ") + " L" + after.join(" ") + ' Z"/>';
            // a little fringe on every point
            out += '<path class="ln-thin" style="stroke:' + CANDY[i] + ';stroke-width:1.1" d="M' + num(tip[0] * 1.02) + " " + num(tip[1] * 1.02) + " L" + num(tip[0] * 1.3) + " " + num(tip[1] * 1.3) + '"/>';
        }
        for (i = 0; i < 10; i++) { outline += (i ? " L" : "M") + pts[i].join(" "); }
        out += '<path class="ln-thin" style="stroke-width:1.5" d="' + outline + ' Z"/>';
        out += '<circle class="ln" style="fill:#fff3b0;stroke-width:1" cx="0" cy="0" r="2.6"/>';
        return out;
    }

    function pinata() {
        return '<g transform="translate(' + PIN_X + ' -4)"><g class="pin-swing"><g class="a-pivot a-sway" style="--amp:4deg">' +
            '<path class="ln-thin" d="M0 0 L0 ' + (PIN_Y - 13 + 4) + '"/>' +
            '<g transform="translate(0 ' + (PIN_Y + 4) + ')"><g class="pin-star">' + starArt() + "</g></g></g></g></g>";
    }

    function cactus() {
        var cap = "stroke-linecap:round;stroke-linejoin:round;";
        var body = "M0 45 L0 29", armL = "M-1 40 L-8 40 L-8 32", armR = "M1 36 L8 36 L8 27.5";
        return '<path class="ln-limb-ink" style="' + cap + 'stroke-width:11.2" d="' + body + '"/>' +
            '<path class="ln-limb-ink" style="' + cap + 'stroke-width:7.2" d="' + armL + '"/>' +
            '<path class="ln-limb-ink" style="' + cap + 'stroke-width:7.2" d="' + armR + '"/>' +
            '<path class="ln-limb" style="' + cap + 'stroke:var(--hs-cactus);stroke-width:8.8" d="' + body + '"/>' +
            '<path class="ln-limb" style="' + cap + 'stroke:var(--hs-cactus);stroke-width:5" d="' + armL + '"/>' +
            '<path class="ln-limb" style="' + cap + 'stroke:var(--hs-cactus);stroke-width:5" d="' + armR + '"/>' +
            '<path class="ln-thin" style="stroke:var(--hs-cactus-line);stroke-width:.7" d="M-2.2 46 L-2.2 29 M2.2 46 L2.2 29 M-8 39 L-8 33 M8 35 L8 29"/>' +
            '<g transform="translate(0 24.4)"><g class="a-twinkle"><circle class="ln-thin" style="fill:#ff6fa5;stroke-width:.8" r="2.5"/><circle class="ln-dot" style="fill:#ffd23f" r="1"/></g></g>';
    }

    // A stool with a woven serape draped over it, and a guitar leaning on it.
    function stool() {
        return '<path class="ln-thin" style="stroke-width:1.5" d="M-6 39.4 L-8 50 M6 39.4 L8 50"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-9" y="36" width="18" height="3.4" rx="1.2"/>' +
            '<path class="ln-thin" style="fill:#e8374c" d="M-8.6 36.6 L8.6 36.6 L10 46.6 L-10 46.6 Z"/>' +
            '<path class="ln-thin" style="stroke:#ffc83a;stroke-width:2" d="M-9.3 41 L9.3 41"/>' +
            '<path class="ln-thin" style="stroke:#2cc5b8;stroke-width:1.2" d="M-9.7 44 L9.7 44"/>' +
            '<path class="ln-thin" style="stroke:#2fb36d;stroke-width:1.2" d="M-8.9 38.8 L8.9 38.8"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-8.4 46.6 L-8.4 48.6 M-6 46.6 L-6 48.6 M-3.6 46.6 L-3.6 48.6 M-1.2 46.6 L-1.2 48.6 M1.2 46.6 L1.2 48.6 M3.6 46.6 L3.6 48.6 M6 46.6 L6 48.6 M8.4 46.6 L8.4 48.6"/>';
    }
    function guitar() {
        return '<rect class="ln" style="fill:var(--hs-stick)" x="-1.6" y="7" width="3.2" height="24" rx="1"/>' +
            '<rect class="ln" style="fill:var(--hs-stick)" x="-2.6" y="2.6" width="5.2" height="6.2" rx="1.4"/>' +
            '<ellipse class="ln" style="fill:#e8913a" cx="0" cy="42" rx="8" ry="7.6"/><ellipse class="ln" style="fill:#e8913a" cx="0" cy="31.6" rx="6" ry="5.8"/>' +
            '<ellipse style="fill:#e8913a" cx="0" cy="42" rx="7.2" ry="6.8"/><ellipse style="fill:#e8913a" cx="0" cy="31.6" rx="5.2" ry="5"/>' +
            '<circle class="ln-dot" cx="0" cy="36.8" r="2.4"/><rect class="ln-dot" x="-3.2" y="46.4" width="6.4" height="1.3" rx=".5"/>' +
            '<path class="ln-thin" style="stroke-width:.5" d="M-.6 7 L-.6 46 M.6 7 L.6 46"/>';
    }

    function hairCap(color) {
        return '<path class="ln-thin" style="fill:' + color + '" d="M-7.1 14 Q-7.6 7.4 0 7.6 Q7.6 7.4 7.1 14 Q3 10.4 0 10.8 Q-3 10.4 -7.1 14 Z"/>';
    }
    function crown() {
        var spots = [[-5.4, 10.4, "#ff6fa5"], [-2, 8.8, "#ffd23f"], [1.8, 8.6, "#ffffff"], [5.2, 10, "#e8374c"]];
        return spots.map(function (s) { return '<circle class="ln-thin" style="fill:' + s[2] + ';stroke-width:.7" cx="' + s[0] + '" cy="' + s[1] + '" r="2"/>'; }).join("");
    }
    // The blindfold is drawn on the two kids who swing, but hidden; the action fades it in while they take their turn.
    function blindfold() {
        return '<g class="blindfold" style="opacity:0;transition:opacity .25s"><rect class="ln-thin" style="fill:#ffd23f" x="-7.3" y="12.8" width="14.6" height="4.4" rx="1"/>' +
            '<path class="ln-thin" style="fill:#ffd23f" d="M-7 14 L-11.2 12.4 L-10.6 16.4 Z"/></g>';
    }
    function stick() {
        return '<path class="ln-limb-ink" style="stroke-width:3.6" d="M0 6 L0 33"/><path class="ln-limb" style="stroke:#c98c52;stroke-width:2" d="M0 6 L0 33"/>' +
            '<path class="ln-limb" style="stroke:#e8374c;stroke-width:2" d="M0 24 L0 27"/><path class="ln-limb" style="stroke:#2fb36d;stroke-width:2" d="M0 28.4 L0 31.4"/>';
    }
    function maraca(color) {
        return '<path class="ln-limb-ink" style="stroke-width:3" d="M0 8 L0 14"/><path class="ln-limb" style="stroke:#c98c52;stroke-width:1.4" d="M0 8 L0 14"/>' +
            '<ellipse class="ln" style="fill:' + color + '" cx="0" cy="17.8" rx="3.1" ry="4"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-2.5 16.6 Q0 18 2.5 16.6 M-2.3 19.2 Q0 20.6 2.3 19.2"/>';
    }

    // Things that fly (drawn around 0,0).
    function candyHtml(color, kind) {
        if (kind === 0) {
            return '<path class="ln-thin" style="fill:' + color + ';stroke-width:.7" d="M2 0 L4.9 -1.8 L4.9 1.8 Z M-2 0 L-4.9 -1.8 L-4.9 1.8 Z"/>' +
                '<ellipse class="ln-thin" style="fill:' + color + ';stroke-width:.8" rx="2.5" ry="1.8"/>';
        }
        if (kind === 1) {
            return '<path class="ln-thin" style="fill:' + color + ';stroke-width:.7" d="M0 -3 L.9 -.9 L3 -.9 L1.3 .5 L1.9 2.8 L0 1.5 L-1.9 2.8 L-1.3 .5 L-3 -.9 L-.9 -.9 Z"/>';
        }
        return '<circle class="ln-thin" style="fill:' + color + ';stroke-width:.8" r="2.1"/><circle cx="-.7" cy="-.7" r=".6" fill="#fff" opacity=".7"/>';
    }
    function confettiHtml(color) {
        return '<rect class="ln-thin" style="fill:' + color + ';stroke-width:.4" x="-1.7" y="-1" width="3.4" height="2" rx=".3"/>';
    }
    function dotsHtml(color) {
        return '<circle cx="-2.4" cy=".6" r="1.3" fill="' + color + '"/><circle cx="2.2" cy="-1.2" r="1.6" fill="' + color + '"/><circle cx=".2" cy="1.8" r="1.2" fill="#fff"/>';
    }
    var SPARK = '<path class="ln-thin" style="stroke:#ffc83a;stroke-width:1.3" d="M-4 0 L4 0 M0 -4 L0 4 M-2.8 -2.8 L2.8 2.8 M-2.8 2.8 L2.8 -2.8"/>';
    var BANG = '<path class="ln-thin" style="fill:#ffd23f;stroke-width:.9" d="M0 -6 L1.6 -2.2 L5.6 -3.8 L3.2 0 L6.4 2.6 L2.2 2.4 L1.4 6.4 L-.6 2.6 L-4.4 4.8 L-2.8 .8 L-6.6 -1.4 L-2.2 -1.6 Z"/>';
    function noteHtml(color) {
        return '<ellipse class="ln-thin" style="fill:' + color + ';stroke-width:.6" cx="0" cy="3" rx="2" ry="1.5" transform="rotate(-20 0 3)"/>' +
            '<path class="ln-thin" style="stroke-width:.9" d="M1.7 2.6 L1.7 -4 Q4.6 -3 4.2 0"/>';
    }

    // ---------------------------------------------------------------- the holiday

    PortfolioHoliday.define("cinco", {
        label: "Cinco de Mayo",

        cells: ["#e8374c", "#2fb36d", "#ffc83a", "#ff6fa5", "#2cc5b8"],
        cellCount: 12,

        // The heatmap keeps its blues and adds the fiesta: steps 2, 4 and 5 are the bold ones (green, red, sunny yellow).
        heat: {
            light: ["#fff3dc", "#ffd0e0", "#2f9e5b", "#19b5a5", "#e8374c", "#ffb81c"],
            dark: ["#1b2431", "#6b2d4a", "#27a65e", "#12877c", "#d62f46", "#d9a012"]
        },

        glow: {
            light: ["rgba(232, 55, 76, .075)", "rgba(47, 179, 109, .065)", "rgba(255, 200, 58, .075)", "rgba(255, 111, 165, .07)"],
            dark: ["rgba(232, 55, 76, .14)", "rgba(47, 179, 109, .12)", "rgba(255, 200, 58, .1)", "rgba(255, 111, 165, .12)"]
        },

        // Slow papel picado squares: few, soft and bright.
        ambient: {
            count: { divisor: 26000, min: 14, max: 26, mobileMin: 8, mobileMax: 14 },
            wind: .35,
            kinds: [
                { shape: "flag", weight: 1, colors: PAPER, size: [18, 30], speed: [12, 22], alpha: [.45, .65], sway: [7, 16], depth: .5, spin: .45, tumble: true },
                { shape: "flag", weight: 1, colors: PAPER, size: [14, 22], speed: [8, 15], alpha: [.4, .55], sway: [10, 20], depth: .8, motion: "drift" }
            ]
        },

        css: ".holiday-scene { --hs-wood: #c98c52; --hs-stick: #8a5a35; --hs-cactus: #4cb877; --hs-cactus-line: #2f8a55; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-wood: #d89a60; --hs-stick: #b17a48; --hs-cactus: #3fbf7a; --hs-cactus-line: #28784a; }",

        scene: function (kit) {
            var c = kit.c;
            var inner =
                banner() + pinata() +
                kit.sparkle(150, 20, .7, 0) + kit.sparkle(282, 14, .6, 2.4) + kit.sparkle(240, 38, .5, 4.1) +
                kit.at(24, 1.14, 1, cactus()) +

                // serape stool and guitar at the far right
                kit.at(400, 1.14, 1, stool()) +
                kit.at(381, 1.14, 1, '<g transform="rotate(10 0 50)">' + guitar() + "</g>") +

                // A: dances, catches, pops confetti. B: swings from the left. C: swings from the right. D: maracas.
                kit.kid(62, { id: "A", dir: 1, skin: c.skin2, coat: "#ffc83a", pants: "#7b3f9e", bob: true, bobDelay: .4,
                    hat: hairCap("#2b1d1d") + '<path class="ln-thin" style="fill:#2b1d1d" d="M-7.2 13 Q-9.6 18 -8.2 25 L-5.4 24 Q-5.8 18 -5 13 Z"/>' + crown(),
                    front: { a: 58 }, back: { a: 46 } }) +
                kit.kid(112, { id: "B", dir: 1, skin: c.skin3, coat: c.red, pants: "#2f4b8f", stance: "wide",
                    hat: hairCap("#241818") + blindfold(), front: { a: HIT_REST, item: stick() }, back: { a: 30 } }) +
                kit.kid(312, { id: "C", dir: -1, skin: c.skin1, coat: "#ff6fa5", pants: "#2f6f6a",
                    hat: hairCap("#7a4a2a") + '<circle class="ln-thin" style="fill:#7a4a2a" cx="-9" cy="12.6" r="2.7"/><circle class="ln-thin" style="fill:#e8374c;stroke-width:.7" cx="-7.6" cy="11.4" r="1.4"/>' + blindfold(),
                    front: { a: HIT_REST, item: stick() }, back: { a: 28 } }) +
                kit.kid(352, { id: "D", dir: -1, skin: c.skin4, coat: c.teal, pants: "#5a3d7a", bob: true, bobDelay: 1.1,
                    hat: hairCap("#1b1414") + '<rect class="ln-thin" style="fill:#e8374c" x="-7.5" y="10.6" width="15" height="2.4" rx=".8"/>',
                    front: { a: 95, item: maraca("#e8374c") }, back: { a: 80, item: maraca("#ffc83a") } });

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            var swingEl = scene.querySelector(".pin-swing"), star = scene.querySelector(".pin-star");
            if (!A || !B || !C || !D || !swingEl || !star) { return null; }
            var all = [A, B, C, D], hitters = [B, C], watchers = [A, D];
            all.forEach(function (kid) { kid.base = kid.facing; });
            var crowd = { A: 94, D: 326 };           // where the two watchers crowd in around the pinata
            var pin = { ready: true, busy: false, hits: 0, popped: null };
            var jigs = Array.prototype.slice.call(scene.querySelectorAll(".pf-jig"));
            swingEl.style.transformBox = "view-box"; swingEl.style.transformOrigin = "0 0";
            jigs.forEach(function (g) { g.style.transformBox = "view-box"; g.style.transformOrigin = "0 0"; });

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function turn(deg, at, easing) { var f = { transform: "rotate(" + deg + "deg)" }; if (at !== undefined) { f.offset = at; } if (easing) { f.easing = easing; } return f; }
            function blind(kid, on) { var band = kid.el.querySelector(".blindfold"); if (band) { band.style.opacity = on ? "1" : "0"; } }
            function box() { return api.heat() || { left: 8, right: 412, top: 58, bottom: 160 }; }

            // The banner ripples outward from a point (a hit, a burst).
            function flutter(fromX, strength) {
                jigs.forEach(function (g) {
                    var d = Math.abs(parseFloat(g.getAttribute("data-x")) - fromX) * 3.2;
                    var s = strength * api.rand(.6, 1);
                    api.play(g, [turn(0, 0), turn(s * (api.chance(.5) ? 1 : -1), .3), turn(-s * .5, .6), turn(0, 1)], { duration: 950, delay: d, easing: "ease-in-out" });
                });
            }

            // Colored confetti (little paper bits) thrown from a point.
            function sprinkle(x, y, n, o) {
                o = o || {};
                var colors = CANDY.concat(["#ffd23f", "#ff9a2e"]);
                colors.forEach(function (color) {
                    api.burst(x, y, { n: Math.max(1, Math.round(n / colors.length)), html: confettiHtml(color), angle: o.angle, speed: o.speed || [30, 80], gravity: o.gravity || 130, ms: o.ms || 1000 });
                });
            }

            // A candy lands on the heatmap: a puff, a few bits, and the squares around it light up.
            function land(to, color) {
                api.puff(to[0], to[1] - 1, { html: dotsHtml(color), ms: 480, grow: 2.2 });
                api.burst(to[0], to[1] - 1, { n: 6, colors: [color, "#ffffff"], speed: [14, 40], gravity: 110, ms: 650 });
                api.flash(to[0], to[1], { color: color, radius: 78, peak: .9, ms: 1300 });
            }

            // Candy thrown from a point: it arcs up and over, and comes down on the heatmap.
            function shower(from, count, centerX, spread) {
                var area = box(), jobs = [];
                function one(i) {
                    var color = CANDY[Math.floor(Math.random() * CANDY.length)];
                    var x = Math.max(area.left + 12, Math.min(area.right - 12, centerX + api.rand(-spread, spread)));
                    var to = [x, area.top + api.rand(6, 30)];
                    jobs.push(api.sleep(api.rand(0, 240)).then(function () {
                        return api.fly({ from: [from[0] + api.rand(-3, 3), from[1] + api.rand(-3, 3)], to: to, lift: api.rand(22, 42), ms: api.rand(850, 1400),
                            html: candyHtml(color, i % 3), spin: api.rand(-420, 420) });
                    }).then(function () { land(to, color); }));
                }
                for (var i = 0; i < count; i++) { one(i); }
                return Promise.all(jobs);
            }

            // Somebody nearby reacts to what just happened.
            function react(except) {
                var spare = idle(all).filter(function (kid) { return kid !== except; });
                if (!spare.length || !api.chance(.7)) { return; }
                var kid = api.pick(spare);
                kid.busy = true;
                var roll = Math.random();
                var job = roll < .5 ? kid.hop(9, 480) : roll < .85 ? kid.cheer(1100) : kid.wave(1300);
                job.then(function () { kid.busy = false; });
            }

            // ---- the pinata ----
            function popPinata(hitter) {
                pin.ready = false; pin.hits = 0;
                var rushed = watchers.filter(function (w) { return w.rushed; });
                pin.popped = api.play(star, [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.9) rotate(50deg)", opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" });
                api.puff(PIN_X, PIN_Y, { html: BANG, ms: 460, grow: 3 });
                flutter(PIN_X, 16);
                sprinkle(PIN_X, PIN_Y, 28, { speed: [34, 110], gravity: 150, ms: 1500 });

                // Two pieces go straight to the kids who rushed in; the rest come down on the heatmap.
                rushed.forEach(function (w, i) {
                    var to = [w.x + w.facing * 4, 9];
                    api.sleep(60 + i * 90).then(function () {
                        api.fly({ from: [PIN_X, PIN_Y], to: to, lift: 24, ms: 760, html: candyHtml(CANDY[i], i), spin: 360, fadeFrom: .88, shrink: .4 });
                    });
                    api.sleep(420 + i * 90).then(function () { return w.cheer(1300); });
                });
                shower([PIN_X, PIN_Y], 12, PIN_X, 105);

                // everyone is delighted; the kids who rushed in go home
                hitter.hop(9, 500).then(function () { return hitter.cheer(1200); });
                watchers.forEach(function (w) {
                    if (w.rushed) {
                        api.sleep(2100).then(function () { return w.run(w.home, { speed: 90 }); }).then(function () { return w.face(w.base); }).then(function () { w.rushed = false; w.busy = false; });
                    } else { react(hitter); }
                });
                // a new pinata is lowered a little later
                api.sleep(api.rand(2600, 3600)).then(function () {
                    if (pin.popped) { pin.popped.cancel(); pin.popped = null; }
                    api.play(star, [{ opacity: 0, transform: "translateY(-16px) scale(.5)" }, { opacity: 1, transform: "none" }], { duration: 650, easing: "ease-out" });
                    pin.ready = true;
                });
            }

            // One swing: wind up, whack, follow through. It hits, misses (the pinata is tugged up and away), or bursts it.
            function strike(kid, side, miss, pops) {
                var arm = kid.el.querySelector(".kid-arm-f"), lean = kid.el.querySelector(".kid-lean");
                var dur = 1100, hitAt = .58;
                api.play(arm, [turn(0, 0, "ease-out"), turn(HIT_REST - 170, .3), turn(HIT_REST - 170, .4, "ease-in"), turn(HIT_REST - 100, hitAt, "ease-out"),
                    turn(HIT_REST - 62, .74, "ease-in-out"), turn(0, 1)], { duration: dur, easing: "linear" });
                api.play(lean, [turn(0, 0), turn(-6, .3), turn(-6, .4), turn(10, hitAt), turn(3, .78), turn(0, 1)], { duration: dur, easing: "ease-in-out" });
                var away = -side;   // the pinata swings away from the kid
                return api.sleep(dur * hitAt).then(function () {
                    var spot = [PIN_X - side * 11.5, PIN_Y - 1];
                    if (miss) {
                        api.play(swingEl, [{ transform: "none" }, { transform: "translateY(-8px) rotate(" + (away * 7) + "deg)", offset: .35 }, { transform: "translateY(-3px) rotate(" + (-away * 4) + "deg)", offset: .7 }, { transform: "none" }],
                            { duration: 800, easing: "ease-in-out" });
                        api.puff(spot[0], spot[1], { ms: 400, grow: 1.4 });
                        return api.sleep(dur * (1 - hitAt) + 60);
                    }
                    pin.hits++;
                    api.puff(spot[0], spot[1], { html: SPARK, ms: 420, grow: 2.4 });
                    if (pops) {
                        popPinata(kid);
                    } else {
                        var big = api.chance(.4) ? 26 : 17;
                        api.play(swingEl, [turn(0, 0), turn(away * big, .2), turn(-away * big * .55, .46), turn(away * big * .25, .72), turn(0, 1)], { duration: 1500, easing: "ease-in-out" });
                        api.play(star, [turn(0, 0), turn(away * 55, .3), turn(-away * 20, .65), turn(0, 1)], { duration: 1200, easing: "ease-in-out" });
                        flutter(PIN_X, 7);
                        sprinkle(PIN_X, PIN_Y + 5, 7, { angle: [20, 160], speed: [14, 46], gravity: 150, ms: 950 });
                        api.sleep(650).then(function () {
                            var h = box();
                            api.flash(PIN_X + api.rand(-26, 26), h.top + 8, { color: api.pick(CANDY), radius: 60, peak: .75, ms: 1100 });
                        });
                        react(kid);
                    }
                    return api.sleep(dur * (1 - hitAt) + 60);
                });
            }

            // Blindfold on, a short run-up, a few swings, then back home.
            function pinataTurn(kid) {
                var side = kid.home < PIN_X ? 1 : -1;
                var stand = PIN_X - side * 50;
                kid.busy = true; pin.busy = true;
                blind(kid, true);
                var swings = api.pick([2, 3, 3, 4]), n = 0;
                function next() {
                    if (n >= swings || !pin.ready) { return Promise.resolve(); }
                    n++;
                    var miss = api.chance(.28);
                    var pops = !miss && pin.hits >= 1 && api.chance(.42 + pin.hits * .16);
                    var rush = Promise.resolve();
                    if (pops) {
                        rush = Promise.all(idle(watchers).filter(function () { return api.chance(.9); }).map(function (w) {
                            w.busy = true; w.rushed = true;
                            return w.run(crowd[w.id], { speed: 100 });
                        }));
                    }
                    return rush.then(function () { return strike(kid, side, miss, pops); }).then(function () {
                        if (pops) { return null; }
                        return api.sleep(api.rand(150, 380)).then(next);
                    });
                }
                return kid.run(stand, { speed: 100 }).then(function () { return kid.face(side); }).then(next)
                    .then(function () { blind(kid, false); return api.sleep(api.rand(100, 300)); })
                    .then(function () { return kid.run(kid.home, { speed: 95 }); })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { kid.busy = false; pin.busy = false; });
            }

            // ---- everything else ----
            function notes(kid, ms) {
                var spent = 0;
                (function next() {
                    if (spent > ms) { return; }
                    var p = kid.point("head");
                    api.fly({ from: [p.x, p.y - 8], to: [p.x + api.rand(-16, 16), p.y - api.rand(14, 22)], lift: 0, ms: 1250,
                        html: noteHtml(api.pick(CANDY)), spin: api.rand(-40, 40), fadeFrom: .4 });
                    var gap = api.rand(330, 560);
                    spent += gap;
                    api.sleep(gap).then(next);
                })();
            }

            function dance(kid) {
                kid.busy = true;
                var ms = api.rand(2200, 3800);
                if (kid === D || api.chance(.35)) { notes(kid, ms); }
                return kid.dance(ms).then(function () { return api.chance(.6) ? kid.hop(9, 480) : null; }).then(function () { kid.busy = false; });
            }

            // A party popper: confetti shoots up, and candy-colored paper comes down on the heatmap.
            function popper(kid) {
                kid.busy = true;
                var cheer = kid.cheer(1200);
                api.sleep(360).then(function () {
                    var h = kid.point("hand");
                    api.puff(h.x, h.y - 3, { html: BANG, ms: 380, grow: 2.2 });
                    sprinkle(h.x, h.y - 2, 12, { angle: [-135, -45], speed: [40, 95], gravity: 110, ms: 1250 });
                    shower([h.x, h.y - 4], 5, kid.x + kid.facing * 36, 60);
                });
                return cheer.then(function () { kid.busy = false; });
            }

            // One of the watchers sprints toward the pinata (and back), cheering.
            function sprint(kid) {
                kid.busy = true;
                var far = crowd[kid.id];
                var dest = api.chance(.6) ? far : (kid.home + far) / 2;
                return kid.run(dest, { speed: 105 }).then(function () {
                    var roll = Math.random();
                    return roll < .4 ? kid.cheer(1000) : roll < .75 ? kid.hop(10, 480) : kid.wave(1200);
                }).then(function () { return kid.run(kid.home, { speed: 95 }); })
                  .then(function () { return kid.face(kid.base); })
                  .then(function () { kid.busy = false; });
            }

            function celebrate(kid) {
                kid.busy = true;
                var roll = Math.random();
                var job = roll < .35 ? kid.hop(10, 500) : roll < .75 ? kid.cheer(1200) : kid.wave(1400);
                if (roll >= .35 && roll < .75) {
                    api.sleep(300).then(function () {
                        var h = kid.point("hand");
                        sprinkle(h.x, h.y - 3, 7, { angle: [-140, -40], speed: [26, 60], gravity: 120, ms: 900 });
                    });
                }
                return job.then(function () { kid.busy = false; });
            }

            return api.loop(function () {
                var roll = Math.random();
                if (roll < .34) {
                    var turners = idle(hitters);
                    if (pin.ready && !pin.busy && turners.length) { return pinataTurn(api.pick(turners)); }
                } else if (roll < .5) {
                    var dancers = idle(all);
                    if (dancers.length) { return dance(api.pick(dancers)); }
                } else if (roll < .63) {
                    var poppers = idle(all);
                    if (poppers.length) { return popper(api.pick(poppers)); }
                } else if (roll < .76) {
                    var runners = idle(watchers);
                    if (runners.length) { return sprint(api.pick(runners)); }
                } else if (roll < .92) {
                    var rest = idle(all);
                    if (rest.length) { return celebrate(api.pick(rest)); }
                } else if (!D.busy) {
                    return dance(D);
                }
                return null;
            }, [650, 1700]);
        }
    });
})();
