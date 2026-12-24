/*
  holidays/stpatricks.js: March 10 to 17.
  Scene: kids in green hats and clover outfits chase a rainbow to the pot of gold at its end. They sprint in a line under
  the arch (ducking at the top), jig when they get there, and the pot pops coins that sail out and land on the heatmap in
  a spray of gold and clover. Kids also lob lucky coins, dash back and forth and duck under flying coins. The rainbow
  shimmers, the pot bounces, the cloud and the clover plants sway. Nothing repeats on a timer: every action is random.
  Background: a few clovers drifting down.
*/
(function () {
    var GOLD = "#f5b930", GOLD2 = "#ffd24a", GOLD3 = "#ffe27a";
    var GREEN = "#2e9e5b", GREEN2 = "#49b86b", GREEN3 = "#7bd68a", DEEP = "#1f7a4a";
    var BANDS = ["#ef4f66", "#f79a3a", "#f7d94a", "#4cbf7a", "#4aa3f0", "#9168d9"];
    var ARCH = { cx: 222, rx: 128, ry: 54, w: 2.95 };

    // ---- small drawing helpers ----
    // A shamrock: three round leaves around (cx, cy). Drawn in the ink style, so it works in both themes.
    function shamrock(cx, cy, r, fill, line) {
        var out = '<g transform="translate(' + cx + " " + cy + ')">';
        for (var k = 0; k < 3; k++) {
            var a = (-90 + k * 120) * Math.PI / 180;
            out += '<circle class="ln-thin" style="fill:' + fill + ";stroke-width:" + (line || .6) + '" cx="' + (Math.cos(a) * r * .9).toFixed(2) + '" cy="' + (Math.sin(a) * r * .9).toFixed(2) + '" r="' + r + '"/>';
        }
        return out + "</g>";
    }
    // A clover plant that sways from its root.
    function plant(x, height, r, fill) {
        return '<g transform="translate(' + x + ' 50)"><g class="a-sway" style="--o:50% 100%;--amp:5deg">' +
            '<path class="ln-thin" style="stroke-width:1.1" d="M0 0 Q1.6 -' + (height * .5).toFixed(1) + " 0 -" + height + '"/>' +
            shamrock(0, -height - r * .55, r, fill) + "</g></g>";
    }
    // A gold coin with a little mark, for the hand and for flying (drawn around 0,0 unless moved).
    function coinShape(cy) {
        return '<circle class="ln" style="fill:' + GOLD + '" cx="0" cy="' + cy + '" r="2.8"/><path class="ln-thin" style="stroke-width:.65" d="M-1.1 ' + cy + " L1.1 " + cy + '"/>';
    }

    // ---- hats (drawn around the head: center 0,15.5, top y = 8.3; nothing above y = 1) ----
    function bucketHat(color, band) {
        return '<path class="ln" style="fill:' + color + '" d="M-6.8 11.6 Q-6.8 4.4 0 4.2 Q6.8 4.4 6.8 11.6 Z"/>' +
            '<rect style="fill:' + band + '" x="-6.7" y="8.4" width="13.4" height="2.5"/>' +
            '<ellipse class="ln" style="fill:' + color + '" cx="0" cy="11.8" rx="10.8" ry="2.6"/>' + shamrock(-1.6, 6.3, 1.25, "#fff", .45);
    }
    function boppers(band, leaf) {
        function spring(x, tilt) {
            return '<path class="ln-thin" style="stroke-width:.9" d="M' + (x * .7) + " 9.6 Q" + (x * 1.5) + " 7 " + (x * 1.05) + " 5 Q" + (x * 1.55) + " 3.6 " + (x + tilt) + ' 3"/>' + shamrock(x + tilt, 2.6, 1.55, leaf, .5);
        }
        return '<path class="ln-thin" style="stroke:' + band + ';stroke-width:2.4" d="M-7.6 13.2 Q0 4.6 7.6 13.2"/>' +
            '<path class="ln-thin" style="stroke-width:.7;opacity:.7" d="M-7.6 13.2 Q0 4.6 7.6 13.2"/>' + spring(-4.4, -1) + spring(4.4, 1);
    }
    function flatCap(color, darker) {
        return '<path class="ln" style="fill:' + color + '" d="M-7.4 11.6 Q-7.4 4.4 0 4.8 Q8 5 8 11.6 Z"/>' +
            '<path class="ln" style="fill:' + darker + '" d="M3 11 Q11 10.4 13 12.6 L3 12.8 Z"/>' +
            '<circle class="ln" style="fill:' + darker + '" cx="0" cy="4.6" r="1.4"/>' + shamrock(-2.6, 8.6, 1.2, "#fff", .45);
    }
    function coneHat(color, pom) {
        return '<path class="ln" style="fill:' + color + '" d="M-6.5 11.8 L0 2.4 L6.5 11.8 Z"/>' +
            '<path class="ln-thin" style="stroke:#fff;stroke-width:1.5" d="M-4.9 9.7 L4.9 9.7"/>' +
            '<circle class="ln" style="fill:' + pom + '" cx="0" cy="2.4" r="1.8"/>';
    }

    PortfolioHoliday.define("stpatricks", {
        label: "St. Patrick's Day",

        cells: ["#2e9e5b", "#f5b930", "#49b86b", "#ffd24a", "#1f7a4a", "#7bd68a"],
        cellCount: 12,

        // The heatmap in full holiday color: cream, pale clover, two greens, gold and a bright lime.
        heat: {
            light: ["#f2f6ec", "#bfe8b8", "#3bb36a", "#1c7d4d", "#ffb81c", "#62d04f"],
            dark: ["#1b2431", "#1f5238", "#2fa96a", "#17794e", "#d9a012", "#4cb83e"]
        },

        glow: {
            light: ["rgba(46, 158, 91, .09)", "rgba(245, 185, 48, .07)", "rgba(46, 158, 91, .07)", "rgba(245, 185, 48, .07)"],
            dark: ["rgba(52, 190, 110, .15)", "rgba(245, 185, 48, .11)", "rgba(52, 190, 110, .12)", "rgba(245, 185, 48, .11)"]
        },

        // Clovers drifting down slowly, in a few greens.
        ambient: {
            count: { divisor: 24000, min: 22, max: 40, mobileMin: 10, mobileMax: 16 },
            wind: .4,
            kinds: [
                { shape: "clover", weight: 5, size: [14, 24], speed: [14, 26], alpha: [.4, .62], sway: [6, 14], spin: .5, tumble: true, depth: .5,
                    colors: { light: [GREEN, GREEN2, DEEP, "#6bc47a"], dark: ["#4fd18a", "#7be09f", "#3fbf7a", "#9be8a8"] } },
                { shape: "clover", weight: 1, size: [10, 16], speed: [20, 32], alpha: [.28, .42], sway: [4, 10], spin: .8, depth: .9,
                    colors: { light: [GREEN3, GREEN2, GREEN, "#a7dd8a"], dark: ["#7be09f", "#9be8a8", "#4fd18a", "#bdf0a6"] } }
            ]
        },

        css: ".holiday-scene { --hs-pot: #46526a; --hs-pot-hi: rgba(255, 255, 255, .42); --hs-cloud: #fff; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-pot: #5d6d86; --hs-pot-hi: rgba(255, 255, 255, .35); --hs-cloud: #f3f7ff; }\n" +
            ".sp-band, .sp-pot { transform-box: fill-box; transform-origin: 50% 100%; }",

        scene: function (kit) {
            var c = kit.c;

            // ---- the rainbow: six colored bands inside one steady outline ----
            var bands = "", i;
            for (i = 0; i < 6; i++) {
                var rx = ARCH.rx - ARCH.w / 2 - i * ARCH.w, ry = ARCH.ry - ARCH.w / 2 - i * ARCH.w;
                bands += '<path class="sp-band" fill="none" stroke="' + BANDS[i] + '" stroke-width="' + (ARCH.w + .12) + '" d="M' + (ARCH.cx - rx) + " 49.6 A" + rx + " " + ry + " 0 0 1 " + (ARCH.cx + rx) + ' 49.6"/>';
            }
            var thick = ARCH.w * 6, rxIn = ARCH.rx - thick, ryIn = ARCH.ry - thick;
            var rainbow = bands +
                '<path class="ln-thin" style="stroke-width:1.1" d="M' + (ARCH.cx - ARCH.rx) + " 49.6 A" + ARCH.rx + " " + ARCH.ry + " 0 0 1 " + (ARCH.cx + ARCH.rx) + ' 49.6"/>' +
                '<path class="ln-thin" style="stroke-width:1.1" d="M' + (ARCH.cx - rxIn) + " 49.6 A" + rxIn + " " + ryIn + " 0 0 1 " + (ARCH.cx + rxIn) + ' 49.6"/>';

            // ---- the cloud the rainbow starts from (left) ----
            var cloud = '<g class="a-bob" style="--d:0s"><path class="ln" style="fill:var(--hs-cloud)" d="M-16 50.9 Q-18.4 43.6 -11 43.2 Q-10 36.6 -2.6 37.4 Q2.4 33.2 8.2 37.8 Q15.6 37.2 16.2 44 Q20.4 46 17.6 50.9 Z"/>' +
                '<path class="ln-thin" style="stroke-width:.7;opacity:.55" d="M-9 46.4 Q-5 44.6 -1 46.2 M5 44.6 Q9 43.2 12.6 45"/></g>';

            // ---- the pot of gold (right end of the rainbow) ----
            var pot = '<g class="sp-pot">' +
                '<path class="ln-thin" style="stroke-width:1.5" d="M-13.2 39.4 Q-19.6 39.6 -17.8 45.6 M13.2 39.4 Q19.6 39.6 17.8 45.6"/>' +
                '<path class="ln" style="fill:var(--hs-pot)" d="M-13.6 36.6 Q-17.4 50 -8 50 L8 50 Q17.4 50 13.6 36.6 Z"/>' +
                '<path class="ln-thin" style="stroke:var(--hs-pot-hi);stroke-width:1.2" d="M-9.6 41 Q-11.4 45.4 -8.6 48"/>' +
                '<ellipse class="ln" style="fill:var(--hs-pot)" cx="0" cy="36.6" rx="14.2" ry="3.1"/>' +
                '<ellipse class="ln-thin" style="fill:' + GOLD + '" cx="0" cy="35.8" rx="11.8" ry="2.4"/>' +
                '<circle class="ln-thin" style="fill:' + GOLD2 + '" cx="-6.6" cy="33.8" r="3.3"/><circle class="ln-thin" style="fill:' + GOLD + '" cx="6.4" cy="34" r="3.3"/>' +
                '<circle class="ln-thin" style="fill:' + GOLD + '" cx="-1" cy="32.4" r="3.6"/><circle class="ln-thin" style="fill:' + GOLD2 + '" cx="2.6" cy="30.2" r="3"/>' +
                '<circle class="ln-thin" style="fill:' + GOLD3 + '" cx="-3.8" cy="29.8" r="2.7"/>' +
                '<path class="ln-thin" style="stroke-width:.6" d="M-1.2 31.2 L1 31.2 M2.2 29 L4 29 M-4.6 28.6 L-3 28.6 M-7.6 33 L-5.8 33 M5.6 33.2 L7.4 33.2"/></g>';

            var loose = '<circle class="ln-thin" style="fill:' + GOLD + ';stroke-width:.8" cx="326" cy="48.4" r="2.2"/><circle class="ln-thin" style="fill:' + GOLD2 + ';stroke-width:.8" cx="364.4" cy="48.6" r="2"/>';

            var plants = plant(14, 15, 3.4, GREEN2) + plant(24, 10, 2.8, GREEN) + plant(398, 14, 3.4, GREEN2) + plant(408, 9, 2.7, GREEN3);

            var inner = rainbow + kit.at(102.5, 1, 1, cloud) + plants + loose + kit.at(343, 1.1, 1, pot) +
                kit.sparkle(333, 26, .8, .4) + kit.sparkle(353, 29, .7, 1.8) + kit.sparkle(343, 22, .6, 3.1);

            var coin = coinShape(12.9);
            inner +=
                kit.kid(58, { id: "A", dir: 1, skin: c.skin1, coat: GREEN, pants: "#6b3f2a", hat: bucketHat(GREEN, "#d8f2c4"),
                    front: { a: 70, item: coin }, back: { a: 28 }, stance: "wide" }) +
                kit.kid(138, { id: "B", dir: 1, skin: c.skin3, coat: "#8ad04f", pants: "#2f4b8f", hat: boppers(GREEN, GREEN2), bob: true,
                    front: { a: 70, item: coin }, back: { a: 24 } }) +
                kit.kid(216, { id: "C", dir: 1, skin: c.skin4, coat: DEEP, pants: "#5a3d7a", scarf: "#f28c28", hat: flatCap(GREEN, DEEP),
                    front: { a: 70, item: coin }, back: { a: 30 } }) +
                kit.kid(288, { id: "D", dir: 1, skin: c.skin2, coat: "#e6f6dc", pants: GREEN, hat: coneHat(GREEN, "#fff"), bob: true, bobDelay: 1.1,
                    front: { a: 70, item: coin }, back: { a: 26 }, stance: "wide" });

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var all = [A, B, C, D];
            all.forEach(function (kid) { kid.ready = true; kid.goal = kid.x; kid.moving = false; });
            // where each kid likes to roam on its own (a chase takes everyone much farther, in a line)
            var room = { A: [30, 92], B: [110, 168], C: [180, 254], D: [262, 312] };
            var POT = [343, 31], GAP = 34, EAST = 308, WEST = 36;
            var bandEls = Array.prototype.slice.call(scene.querySelectorAll(".sp-band"));
            var potEl = scene.querySelector(".sp-pot");
            var popping = false;

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function clover(color) { return shamrock(0, 0, 1.15, color, .35); }

            // Nobody runs through anybody: a runner stops short of the neighbor that is in its way (counting where that neighbor is going).
            function limit(kid, dest) {
                var dir = dest > kid.x ? 1 : -1, cap = dest;
                all.forEach(function (other) {
                    if (other === kid) { return; }
                    if (dir > 0 && other.x > kid.x) { cap = Math.min(cap, other.goal - GAP); }
                    if (dir < 0 && other.x < kid.x) { cap = Math.max(cap, other.goal + GAP); }
                });
                return dir > 0 ? Math.max(kid.x, Math.min(cap, dest)) : Math.min(kid.x, Math.max(cap, dest));
            }
            function go(kid, dest, o) {
                var d = Math.max(WEST, Math.min(EAST, limit(kid, dest)));
                if (Math.abs(d - kid.x) < 6) { kid.goal = kid.x; kid.moving = false; return Promise.resolve(); }
                kid.goal = d; kid.moving = true;
                return kid.run(d, o).then(function () { kid.goal = kid.x; kid.moving = false; });
            }

            // A kid running under the top of the arch ducks as it passes.
            function duckAtApex(kid, ms) {
                var started = false;
                (function poll() {
                    if (!kid.moving || started) { return; }
                    var bx = kid.point("body").x;
                    if (bx > ARCH.cx - 34 && bx < ARCH.cx + 34) { started = true; kid.duck(ms || 950); return; }
                    api.sleep(45).then(poll);
                })();
            }

            // The rainbow shimmers: each band dims and brightens in turn, like a ripple of light.
            function shimmer() {
                bandEls.forEach(function (el, i) {
                    api.play(el, [{ opacity: 1 }, { opacity: .5, offset: .4 }, { opacity: 1 }], { duration: 950, delay: i * 90, easing: "ease-in-out" });
                });
            }
            function bounce() {
                if (!potEl) { return; }
                api.play(potEl, [{ transform: "none" }, { transform: "scale(1.08,.9)", offset: .25 }, { transform: "scale(.96,1.06)", offset: .55 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
            }

            // Anyone whose head a flying coin would pass through ducks as it goes by.
            function warn(from, to, lift, ms) {
                all.forEach(function (kid) {
                    if (kid.busy) { return; }
                    var lo = Math.min(from[0], to[0]), hi = Math.max(from[0], to[0]);
                    if (kid.x < lo + 6 || kid.x > hi - 6) { return; }
                    var u = (kid.x - from[0]) / (to[0] - from[0]);
                    var p = api.arc(from, to, lift, u);
                    if (Math.abs(p.y - kid.point("head").y) < 12) {
                        kid.busy = true;
                        api.sleep(Math.max(0, ms * u - 380)).then(function () { return kid.duck(950); }).then(function () { kid.busy = false; });
                    }
                });
            }

            // Where a coin comes down on the heatmap, gold and clover spray up and the squares light.
            function landing(x, y, strong) {
                api.puff(x, y - 2, { grow: 2.3 });
                api.burst(x, y - 2, { n: strong ? 13 : 9, colors: [GOLD, GOLD2, GOLD3], size: [1.1, 2.1], speed: [28, 64], gravity: 110 });
                api.burst(x, y - 2, { n: 4, html: clover(GREEN2), speed: [20, 46], gravity: 70, ms: 1000 });
                api.flash(x, y, { color: api.chance(.75) ? GOLD2 : api.pick([GREEN2, GREEN3]), radius: strong ? 105 : 80, peak: .9, ms: 1300 });
                if (strong) { api.sleep(200).then(function () { api.flash(x, y, { color: api.pick([GREEN2, GOLD]), radius: 150, peak: .5, ms: 1300, spread: 5 }); }); }
            }

            // The pot pops coins: they hop out, arc over the scene and land on the heatmap.
            function eruption(count) {
                var box = api.heat();
                if (!box || popping) { return Promise.resolve(); }
                popping = true;
                var lo = Math.max(16, box.left + 14), hi = Math.min(406, box.right - 14);
                shimmer();
                var pops = [];
                for (var i = 0; i < count; i++) {
                    pops.push(api.sleep(i * api.rand(110, 220)).then(function () {
                        bounce();
                        var from = [POT[0] + api.rand(-5, 5), POT[1]];
                        var landX = Math.max(lo, Math.min(hi, POT[0] + api.rand(-175, 55)));
                        var to = [landX, box.top + api.rand(8, 26)];
                        var lift = 34 + Math.abs(landX - POT[0]) / 9, ms = 1000 + Math.abs(landX - POT[0]) * 2.2;
                        api.burst(from[0], from[1], { n: 3, colors: [GOLD2, GOLD3], size: [.8, 1.4], speed: [16, 34], angle: [-150, -30], gravity: 90, ms: 500 });
                        warn(from, to, lift, ms);
                        return api.fly({ from: from, to: to, lift: lift, ms: ms, html: coinShape(0), spin: api.pick([-1, 1]) * 720 }).then(function () { landing(to[0], to[1], false); onlookers(); });
                    }));
                }
                return Promise.all(pops).then(function () { popping = false; });
            }

            // A coin lands: one or two free kids cheer or hop for it.
            function onlookers() {
                var free = idle(all);
                if (!free.length || api.chance(.45)) { return; }
                var kid = api.pick(free);
                kid.busy = true;
                (api.chance(.5) ? kid.hop(9, 480) : kid.cheer(1100)).then(function () { kid.busy = false; });
            }

            function reload(kid) {
                return api.sleep(api.rand(150, 450)).then(function () { return kid.scoop(800); }).then(function () { kid.ready = true; });
            }

            // A high lob of a lucky coin that comes down on the heatmap.
            function lob(kid) {
                var box = api.heat();
                if (!box) { return Promise.resolve(); }
                kid.busy = true; kid.ready = false;
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = kid.throwBall({ ms: 1000, onRelease: release });
                return released.then(function () {
                    var hand = kid.point("hand");
                    var lo = Math.max(14, box.left + 12), hi = Math.min(406, box.right - 12);
                    var landX = Math.max(lo, Math.min(hi, kid.x + kid.facing * api.rand(50, 170)));
                    var to = [landX, box.top + api.rand(8, 26)], from = [hand.x, hand.y];
                    warn(from, to, 28, 1250);
                    var landed = api.fly({ from: from, to: to, lift: 28, ms: 1250, html: coinShape(0), spin: 540 * kid.facing }).then(function () { landing(to[0], to[1], true); });
                    return swing.then(function () { return landed; }).then(function () {
                        var roll = Math.random();
                        return roll < .4 ? kid.hop(9, 480) : roll < .7 ? kid.cheer(1100) : null;
                    }).then(function () { return reload(kid); });
                }).then(function () { kid.busy = false; });
            }

            // Everyone races to the pot (or back), one behind the other, ducking at the top of the arch.
            function chase() {
                var free = idle(all);
                if (free.length < 3) { return null; }
                var east = api.chance(.7);
                free.sort(function (a, b) { return east ? b.x - a.x : a.x - b.x; });
                free.forEach(function (kid) { kid.busy = true; });
                var runs = free.map(function (kid, i) {
                    var dest = east ? EAST - i * GAP : WEST + i * GAP;
                    var wanted = limit(kid, dest);
                    kid.goal = wanted;
                    var speed = api.rand(80, 96);
                    return api.sleep(i * 140).then(function () {
                        var job = go(kid, wanted, { speed: speed });
                        if (api.chance(.65)) { duckAtApex(kid, 900); }
                        return job;
                    });
                });
                shimmer();
                return Promise.all(runs).then(function () {
                    // arrived: the leader reaches the pot, it pops, everybody cheers and dances
                    var lead = free[0];
                    var cheers = free.map(function (kid, i) {
                        return api.sleep(i * 120).then(function () { return kid.face(east ? 1 : -1); }).then(function () {
                            var roll = Math.random();
                            return roll < .45 ? kid.cheer(1300) : roll < .8 ? kid.dance(api.rand(1800, 2600)) : kid.hop(10, 520);
                        });
                    });
                    if (east) { api.sleep(200).then(function () { return eruption(Math.round(api.rand(4, 6))); }); }
                    api.burst(lead.x, 46, { n: 6, html: clover(GREEN3), angle: [-160, -20], speed: [30, 60], gravity: 120, ms: 900 });
                    return Promise.all(cheers);
                }).then(function () { return api.sleep(api.rand(200, 700)); }).then(function () {
                    // and back home, the leftmost first so nobody collides
                    free.sort(function (a, b) { return a.home - b.home; });
                    return Promise.all(free.map(function (kid, i) {
                        return api.sleep(i * 130).then(function () { return go(kid, kid.home, { speed: api.rand(78, 92) }); });
                    }));
                }).then(function () {
                    return Promise.all(free.map(function (kid) { return kid.face(1); }));
                }).then(function () { free.forEach(function (kid) { kid.busy = false; }); });
            }

            // A solo sprint to the far end of its patch and back.
            function dash(kid) {
                var span = room[kid.id];
                kid.busy = true;
                var dest = api.chance(.5) ? api.rand(span[0], (span[0] + span[1]) / 2 - 6) : api.rand((span[0] + span[1]) / 2 + 6, span[1]);
                if (Math.abs(dest - kid.x) < 14) { dest = kid.x < (span[0] + span[1]) / 2 ? span[1] - 2 : span[0] + 2; }
                return go(kid, dest, { speed: api.rand(78, 100) }).then(function () {
                    return api.chance(.5) ? kid.hop(8, 460) : kid.wave(1100);
                }).then(function () { return go(kid, kid.home, { speed: api.rand(78, 100) }); })
                  .then(function () { return kid.face(1); }).then(function () { kid.busy = false; });
            }

            // Run right under the top of the rainbow, ducking, and out the other side.
            function limbo(kid) {
                kid.busy = true;
                var fromLeft = kid.x < ARCH.cx;
                return go(kid, fromLeft ? ARCH.cx - 44 : ARCH.cx + 44, { speed: 80 }).then(function () {
                    shimmer();
                    var pass = go(kid, fromLeft ? ARCH.cx + 46 : ARCH.cx - 46, { speed: 62 });
                    duckAtApex(kid, 1000);
                    return pass;
                }).then(function () { return kid.hop(8, 480); })
                  .then(function () { return go(kid, kid.home, { speed: 82 }); })
                  .then(function () { return kid.face(1); }).then(function () { kid.busy = false; });
            }

            // A jig: dancing feet, a hop or two and a few clovers kicked up.
            function jig(kid) {
                kid.busy = true;
                api.burst(kid.x, 47, { n: 5, html: clover(GREEN3), angle: [-150, -30], speed: [18, 40], gravity: 80, ms: 900 });
                return kid.dance(api.rand(1700, 2500)).then(function () { return kid.hop(9, 480); }).then(function () { kid.busy = false; });
            }

            function celebrate(kid) {
                kid.busy = true;
                var roll = Math.random();
                return (roll < .35 ? kid.hop(9, 500) : roll < .7 ? kid.cheer(1200) : kid.wave(1400)).then(function () { kid.busy = false; });
            }

            // Pick something that can happen right now; if the pick is not possible, someone celebrates instead.
            return api.loop(function () {
                var roll = Math.random();
                var armed = all.filter(function (kid) { return !kid.busy && kid.ready; });
                var rest = idle(all);
                var done = null;
                if (roll < .17) { done = chase(); }
                else if (roll < .31) { done = eruption(Math.round(api.rand(3, 5))); }
                else if (roll < .5) { done = armed.length ? lob(api.pick(armed)) : null; }
                else if (roll < .68) { done = rest.length ? dash(api.pick(rest)) : null; }
                else if (roll < .77) { done = C.busy ? null : limbo(C); }
                else if (roll < .9) { done = rest.length ? jig(api.pick(rest)) : null; }
                var again = idle(all);
                if (!done && again.length) { return celebrate(api.pick(again)); }
                return done;
            }, [600, 1500]);
        }
    });
})();
