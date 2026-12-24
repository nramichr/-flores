/*
  holidays/independence.js: June 27 to July 4.
  Scene: a backyard cookout under bunting. A flagpole on the left, a picnic table draped in a flag with a watermelon on it,
  two kids with sparklers who run in little circles leaving a trail of sparks, a kid marching with a flag and a kid who
  tosses glittering stars up onto the heatmap.
  The fireworks themselves belong to the engine: rockets climb from the heatmap, open above it, and falling sparks light
  the squares they land on. The kids hear every burst: a low one makes them duck, a high one makes them hop and cheer,
  and the bunting and the flag shake with it.
  Nothing repeats on a timer: every action is chosen at random after a short random pause, and actions overlap.
  Background: a few red, white and blue specks drifting.
*/
PortfolioHoliday.define("independence", {
    label: "Independence Day",

    cells: ["#e8374c", "#b3d4ff", "#1f3f8f", "#ff6b7d", "#2f6fe0", "#e8374c"],

    // The heatmap wears the colors too: pale sky, soft blue, bright and navy blue, red and gold.
    heat: {
        light: ["#f2f5fb", "#c2d7fa", "#3f7fe8", "#1f3f8f", "#e8374c", "#ffc13a"],
        dark: ["#1b2431", "#1f3560", "#2f6fd0", "#233f94", "#d62f46", "#d9a012"]
    },

    glow: {
        light: ["rgba(214, 48, 67, .08)", "rgba(38, 100, 220, .07)", "rgba(245, 185, 48, .06)", "rgba(214, 48, 67, .06)"],
        dark: ["rgba(226, 50, 70, .14)", "rgba(40, 110, 235, .14)", "rgba(245, 185, 48, .09)", "rgba(226, 50, 70, .1)"]
    },

    // Rockets climb from the heatmap and open above it. White is kept rare: on a light page white sparks would vanish.
    fireworks: {
        colors: ["#ff4a5f", "#3b8bff", "#ffc83a", "#ff4a5f", "#3b8bff", "#f2f6ff"],
        interval: [2.5, 5]
    },

    // A few soft specks of red, white and blue light. They stay sparse so they never fight the page.
    ambient: {
        count: { divisor: 26000, min: 16, max: 30, mobileMin: 9, mobileMax: 16 },
        wind: .25,
        kinds: [
            { shape: "speck", weight: 5, size: [9, 16], speed: [7, 15], alpha: [.5, .75], sway: [5, 11], motion: "drift", depth: .3,
              colors: { light: ["#e23246", "#4a86f0", "#f5b930"], dark: ["#ff6b7d", "#ffffff", "#6bb2ff"] } },
            { shape: "spark", weight: 3, size: [12, 20], speed: [8, 14], alpha: [.55, .85], sway: [5, 10], motion: "drift", depth: .3, twinkle: .3,
              colors: { light: ["#e8a317", "#e23246", "#4a86f0"], dark: ["#ffe08a", "#ff8a98", "#9cc8ff"] } }
        ]
    },

    css: ".holiday-scene { --hs-wood: #c98c52; }\n" +
        ":root[data-theme=\"dark\"] .holiday-scene { --hs-wood: #d89a60; }\n" +
        "@media (prefers-reduced-motion: no-preference) {\n" +
        "  .ind-flutter { transform-box: fill-box; transform-origin: 0% 50%; animation: ind-flutter 2.4s ease-in-out infinite; }\n" +
        "  @keyframes ind-flutter { 0%, 100% { transform: skewY(-3.5deg) scaleX(1); } 50% { transform: skewY(3.5deg) scaleX(.92); } }\n" +
        "}",

    scene: function (kit) {
        var c = kit.c;
        var RED = "#e23246", BLUE = "#2f6fe0", NAVY = "#2a4ea3", GOLD = "#f5b930";
        var STAR = "M0 -12.5 L3.06 -4.21 L11.89 -3.86 L4.95 1.61 L7.35 10.11 L0 5.2 L-7.35 10.11 L-4.95 1.61 L-11.89 -3.86 L-3.06 -4.21 Z";
        var GLINT = "M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z";

        function flutter() {
            return 'style="animation-duration:' + (2 + Math.random() * 1.2).toFixed(2) + 's;animation-delay:-' + (Math.random() * 2).toFixed(2) + 's"';
        }

        // A flag drawn from its top-left corner: w by h, with stripes and a blue corner holding a few white stars.
        function flagArt(w, h, stripes) {
            var sh = h / stripes, out = "", i;
            for (i = 0; i < stripes; i++) {
                out += '<rect x="0" y="' + (i * sh).toFixed(2) + '" width="' + w + '" height="' + (sh + .06).toFixed(2) + '" fill="' + (i % 2 === 0 ? RED : "#fff") + '"/>';
            }
            var cw = w * .44, ch = sh * Math.ceil(stripes / 2);
            out += '<rect x="0" y="0" width="' + cw.toFixed(2) + '" height="' + ch.toFixed(2) + '" fill="' + NAVY + '"/>';
            var rows = ch > 6 ? 2 : 1, cols = cw > 8 ? 3 : 2;
            for (var r = 0; r < rows; r++) {
                for (var k = 0; k < cols; k++) {
                    out += '<circle cx="' + (cw * (k + .5) / cols).toFixed(2) + '" cy="' + (ch * (r + .5) / rows).toFixed(2) + '" r=".8" fill="#fff"/>';
                }
            }
            return out + '<rect class="ln-thin" x="0" y="0" width="' + w + '" height="' + h + '" style="stroke-width:.9"/>';
        }

        // ---- hats ----
        function cap(color, trim) {
            return '<path class="ln" style="fill:' + color + '" d="M-7.7 12.8 Q-8.1 5.4 0 5.2 Q8.1 5.4 7.7 12.8 Z"/>' +
                '<path class="ln" style="fill:' + color + '" d="M2.4 11.2 Q8.6 10.4 12.8 12.4 L11.4 13.9 Q8 12.7 2.4 12.9 Z"/>' + trim;
        }
        var starOnCap = '<g transform="translate(-1.2 9) scale(.3)"><path style="fill:#fff" d="' + STAR + '"/></g>';
        function sunHat(band) {
            return '<path class="ln" style="fill:#e9c46a" d="M-6.2 11 Q-6.6 4.6 0 4.4 Q6.6 4.6 6.2 11 Z"/>' +
                '<rect x="-6.3" y="8.2" width="12.6" height="2.4" style="fill:' + band + '"/>' +
                '<ellipse class="ln" style="fill:#e9c46a" cx="0.5" cy="11.4" rx="11.6" ry="2.3"/>';
        }
        var headband = '<path class="ln-thin" style="fill:' + RED + '" d="M-7.2 11.6 Q0 9 7.2 11.6 L7.2 13.4 Q0 11 -7.2 13.4 Z"/>' +
            '<g transform="translate(3.6 8.6) scale(.28)"><path class="ln" style="fill:' + GOLD + ';stroke-width:3.4" d="' + STAR + '"/></g>';
        var hairB = '<path class="ln-thin" style="fill:#6b3f26" d="M-7.1 14 Q-7.6 7.4 0 7.6 Q7.6 7.4 7.1 14 Q3 10.4 0 10.8 Q-3 10.4 -7.1 14 Z"/>';
        var hairC = '<path class="ln-thin" style="fill:#2b1d1d" d="M-7.1 14 Q-7.6 6.8 0 7 Q7.6 6.8 7.1 14 Q3 10 0 10.4 Q-3 10 -7.1 14 Z"/>' +
            '<g transform="translate(-3.4 9.6) scale(.3)"><path class="ln" style="fill:#fff;stroke-width:3.4" d="' + STAR + '"/></g>';

        // ---- what the kids hold (drawn in the arm's own space: +y runs out along the arm, past the hand) ----
        function sparkler() {
            function speck(x, y, s) {
                return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="a-glint" style="--o:50% 50%"><path class="hs-spark" d="' + GLINT + '"/></g></g>';
            }
            return '<path class="ln-thin" style="stroke-width:1.1" d="M0 12.6 L0 22.4"/>' +
                '<g class="sp-tip" transform="translate(0 23.6)">' +
                '<circle r="5.4" class="a-flicker" style="fill:#ffd24a;opacity:.32;--o:50% 50%"/>' +
                '<circle r="1.5" style="fill:#fff6cf"/>' +
                speck(3.8, -1.8, .66) + speck(-3.4, -2.8, .58) + speck(1.6, 3.8, .64) + speck(-2.6, 2.8, .54) + speck(4.4, 2.2, .48) + speck(-.6, -4.8, .54) +
                '</g>';
        }
        // A little flag on a stick. When the arm points up, the flag trails off toward the way the kid faces.
        function stickFlag() {
            return '<path class="ln-thin" style="stroke-width:1.2" d="M0 7 L0 30"/>' +
                '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.8" cx="0" cy="30.6" r="1.2"/>' +
                '<g transform="translate(0 20.4) scale(-1 1)"><g class="ind-flutter" ' + flutter() + '>' + flagArt(16, 9.6, 5) + '</g></g>';
        }
        var starToy = '<g transform="translate(0 13.3) scale(.3)"><path class="ln" style="fill:#ffd24a;stroke-width:3.4" d="' + STAR + '"/></g>';

        // ---- flagpole (far left) ----
        var pole =
            '<path class="ln-thin" style="stroke-width:1.5" d="M0 50 L0 -4.4"/>' +
            '<path class="ln-thin" d="M-5.4 50 Q0 45.8 5.4 50"/>' +
            '<circle class="ln" style="fill:' + GOLD + ';stroke-width:1" cx="0" cy="-5.2" r="1.7"/>' +
            '<g transform="translate(.8 -2.6)"><g class="ind-flutter ind-polefl" ' + flutter() + '>' + flagArt(26, 15.4, 7) + '</g></g>';

        // ---- picnic table with a flag laid over it, a watermelon, and bunting strung between two posts ----
        function bunting(x0, y0, x1, y1, bend, count) {
            var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + bend, out = '<path class="ln-thin" d="M' + x0 + ' ' + y0 + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '"/>';
            var colors = [RED, "#fff", BLUE];
            for (var i = 0; i < count; i++) {
                var t = (i + .6) / (count + .2), m = 1 - t;
                var px = m * m * x0 + 2 * m * t * cx + t * t * x1, py = m * m * y0 + 2 * m * t * cy + t * t * y1;
                out += '<g transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"><g class="a-sway" style="--amp:5deg;--o:50% 0%">' +
                    '<path class="ln-thin" style="fill:' + colors[i % 3] + '" d="M-3.6 0 L3.6 0 L0 7.4 Z"/></g></g>';
            }
            return out;
        }
        var cloth = "";
        for (var s = 0; s < 8; s++) { cloth += '<rect x="' + (-17 + s * 4.25) + '" y="34.4" width="4.3" height="10.4" fill="' + (s % 2 === 0 ? RED : "#fff") + '"/>'; }
        var table =
            '<path class="ln-thin" style="stroke-width:1.5" d="M-18 36 L-24 50 M-18 36 L-11 50 M18 36 L11 50 M18 36 L24 50"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-35" y="43" width="18" height="3" rx="1"/><rect class="ln" style="fill:var(--hs-wood)" x="17" y="43" width="18" height="3" rx="1"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-28" y="32.6" width="56" height="3.8" rx="1"/>' +
            cloth + '<rect class="ln-thin" x="-17" y="34.4" width="34" height="10.4"/>' +
            '<rect x="-17.4" y="34.4" width="13.4" height="5.4" style="fill:' + NAVY + '"/>' +
            '<circle cx="-14" cy="37" r=".7" fill="#fff"/><circle cx="-10" cy="37" r=".7" fill="#fff"/><circle cx="-6.4" cy="37" r=".7" fill="#fff"/>' +
            // watermelon slice
            '<g transform="translate(-13 32.4)"><path class="ln" style="fill:#3f9b57" d="M-6.6 -6.4 L6.6 -6.4 A6.6 6.6 0 0 1 -6.6 -6.4 Z"/>' +
            '<path style="fill:#ff5a6e" d="M-5 -6.4 L5 -6.4 A5 5 0 0 1 -5 -6.4 Z"/>' +
            '<circle class="ln-dot" cx="-2" cy="-4.4" r=".6"/><circle class="ln-dot" cx="1.4" cy="-3.4" r=".6"/><circle class="ln-dot" cx="2.8" cy="-5.2" r=".6"/></g>' +
            // whole watermelon
            '<g transform="translate(12 32.6)"><ellipse class="ln" style="fill:#3f9b57" cx="0" cy="-4.8" rx="7.4" ry="4.8"/>' +
            '<path class="ln-thin" style="stroke:#1f6b3a;stroke-width:.9" d="M-3.4 -9.2 Q-5 -4.8 -3.4 -.6 M0 -9.6 Q-1.4 -4.8 0 -.2 M3.4 -9.2 Q4.8 -4.8 3.4 -.6"/></g>' +
            // posts and bunting
            '<path class="ln-thin" style="stroke-width:1.4" d="M-31 50 L-31 4 M31 50 L31 4"/>' +
            '<circle class="ln" style="fill:' + GOLD + ';stroke-width:.9" cx="-31" cy="3.4" r="1.5"/><circle class="ln" style="fill:' + GOLD + ';stroke-width:.9" cx="31" cy="3.4" r="1.5"/>' +
            '<g class="ind-bunting" style="transform-box:fill-box;transform-origin:50% 0%">' + bunting(-31, 5, 31, 5, 13, 7) + '</g>';

        var inner =
            kit.sparkle(112, 2, .7, 0) + kit.sparkle(176, -2, .6, 2.4) + kit.sparkle(300, 0, .65, 4.1) + kit.sparkle(372, 6, .55, 1.3) +
            kit.at(22, 1, 1, pole) +
            kit.at(236, 1.04, 1, table) +

            // sparkler kids (they run in little circles)
            kit.kid(86, { id: "A", dir: 1, coat: RED, pants: "#2f4b8f", skin: c.skin3, hat: cap(BLUE, starOnCap),
                front: { a: 122, item: sparkler() }, back: { a: 26 }, stance: "wide" }) +
            kit.kid(312, { id: "C", dir: -1, coat: "url(#ind-stripes)", mitt: "#fff", pants: "#2f4b8f", skin: c.skin4, hat: hairC,
                front: { a: 116, item: sparkler() }, back: { a: 28 }, bob: true, bobDelay: .8 }) +

            // the flag marcher
            kit.kid(164, { id: "B", dir: 1, coat: BLUE, pants: "#c9a96b", skin: c.skin1, hat: hairB + headband,
                front: { a: 128, item: stickFlag() }, back: { a: 22 }, bob: true, bobDelay: 1.6 }) +

            // the star tosser (far right)
            kit.kid(392, { id: "D", dir: -1, coat: GOLD, pants: "#2f4b8f", skin: c.skin2, hat: sunHat(RED),
                front: { a: 70, item: starToy }, back: { a: 34 }, stance: "wide" });

        var defs = '<defs><pattern id="ind-stripes" width="4" height="4" patternUnits="userSpaceOnUse">' +
            '<rect width="4" height="2.1" fill="' + RED + '"/><rect y="2" width="4" height="2.1" fill="#fff"/></pattern></defs>';
        return kit.svg(defs + inner);
    },

    // Every action is picked at random after a short random pause, and several run at once. The kids also react to the fireworks.
    run: function (scene, kit, api) {
        var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
        if (!A || !B || !C || !D) { return null; }
        var all = [A, B, C, D], sparklers = [A, C];
        all.forEach(function (kid) { kid.base = kid.facing; });
        // how far each kid may run from its spot (kids run in front of the table, never into each other)
        var room = { A: [72, 124], B: [152, 190], C: [268, 330], D: [354, 402] };
        var bunting = scene.querySelector(".ind-bunting"), poleFlag = scene.querySelector(".ind-polefl");
        var SPECK = '<g transform="scale(.8)"><path class="hs-spark" d="M0 -3.2 L.9 -.9 L3.2 0 L.9 .9 L0 3.2 L-.9 .9 L-3.2 0 L-.9 -.9 Z"/></g>';
        var STAR = '<g transform="scale(.4)"><path class="ln" style="fill:#ffd24a;stroke-width:3.4" d="M0 -12.5 L3.06 -4.21 L11.89 -3.86 L4.95 1.61 L7.35 10.11 L0 5.2 L-7.35 10.11 L-4.95 1.61 L-11.89 -3.86 L-3.06 -4.21 Z"/></g>';
        var CONFETTI = ["#ff4a5f", "#3b8bff", "#ffc83a", "#ffffff"];

        function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }

        // Props shake when something big happens: the bunting swings and the flag on the pole snaps.
        function shake() {
            if (bunting) { api.play(bunting, [{ transform: "none" }, { transform: "rotate(3.2deg)", offset: .2 }, { transform: "rotate(-2.6deg)", offset: .45 },
                { transform: "rotate(1.6deg)", offset: .7 }, { transform: "none" }], { duration: 1300, easing: "ease-out" }); }
            if (poleFlag) { api.play(poleFlag, [{ transform: "scaleX(1)" }, { transform: "scaleX(.78) skewY(6deg)", offset: .25 }, { transform: "scaleX(1.04) skewY(-5deg)", offset: .55 },
                { transform: "scaleX(1)" }], { duration: 900, easing: "ease-in-out" }); }
        }

        // Sparkler kids drop a little trail of sparks from the tip while they run.
        function trailWhile(kid, going) {
            (function drop() {
                if (!going()) { return; }
                var tip = kid.el.querySelector(".sp-tip");
                if (tip) {
                    var r = tip.getBoundingClientRect();
                    var p = api.toScene(r.left + r.width / 2, r.top + r.height / 2);
                    api.puff(p.x + api.rand(-1.2, 1.2), p.y + api.rand(-1, 2), { html: SPECK, ms: api.rand(420, 640), grow: 1.3 });
                }
                api.sleep(api.rand(60, 110)).then(drop);
            })();
        }

        // Run out to one end of the kid's room, back across to the other, then home: a little circle, with sparks.
        function circles(kid) {
            var span = room[kid.id], flag = { on: true };
            kid.busy = true;
            var first = (kid.x - span[0] > span[1] - kid.x) ? span[0] + api.rand(0, 6) : span[1] - api.rand(0, 6);
            var second = first < (span[0] + span[1]) / 2 ? span[1] - api.rand(0, 8) : span[0] + api.rand(0, 8);
            var stops = api.chance(.5) ? [first, second, first + (second - first) * api.rand(.15, .4), second, kid.home] : [first, second, kid.home];
            trailWhile(kid, function () { return flag.on; });
            return stops.reduce(function (chain, to) {
                return chain.then(function () { return kid.run(to, { speed: api.rand(95, 125) }); });
            }, Promise.resolve()).then(function () {
                flag.on = false;
                return kid.face(kid.base);
            }).then(function () { return api.chance(.5) ? kid.hop(8, 460) : null; }).then(function () { kid.busy = false; });
        }

        // A dash out and back for the kids without a sparkler (the flag marcher waves as he goes).
        function sprint(kid) {
            var span = room[kid.id];
            kid.busy = true;
            var far = (kid.x - span[0] > span[1] - kid.x) ? span[0] : span[1];
            return kid.run(far, { speed: api.rand(80, 105) }).then(function () {
                return api.chance(.6) ? kid.cheer(1100) : kid.hop(8, 460);
            }).then(function () { return kid.run(kid.home, { speed: api.rand(80, 105) }); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        function celebrate(kid) {
            kid.busy = true;
            var pick = Math.random();
            return (pick < .4 ? kid.hop(9, 520) : pick < .8 ? kid.cheer(1300) : kid.wave(1500)).then(function () { kid.busy = false; });
        }

        // Something landed or burst: a few of the kids who are free join in with a hop or a cheer.
        function cheerSome(count, except) {
            var free = idle(all).filter(function (kid) { return kid !== except; });
            for (var i = 0; i < count && free.length; i++) {
                var kid = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                (function (k) { api.sleep(api.rand(60, 500)).then(function () { if (!k.busy) { return celebrate(k); } }); })(kid);
            }
        }

        // The star tosser: a high lob that comes down on the heatmap and lights the squares around it.
        function toss(kid) {
            var box = api.heat();
            if (!box || kid.busy) { return Promise.resolve(); }
            kid.busy = true;
            var lo = Math.max(18, box.left + 14), hi = Math.min(402, box.right - 14);
            var landX = api.rand(lo, hi);
            if (Math.abs(landX - kid.x) < 26) { landX = kid.x - 40; }
            return kid.face(landX > kid.x ? 1 : -1).then(function () {
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = kid.throwBall({ ms: 950, onRelease: release });
                return released.then(function () {
                    var hand = kid.point("hand");
                    var to = [landX, box.top + api.rand(8, 26)];
                    var landed = api.fly({ from: [hand.x, hand.y], to: to, lift: 32, ms: 1000 + Math.abs(landX - hand.x) * 1.8, html: STAR, spin: 540 })
                        .then(function () {
                            var color = api.pick(["#ff4a5f", "#3b8bff", "#ffc83a", "#9cc8ff"]);
                            api.puff(to[0], to[1] - 2, { grow: 2.4, html: '<g transform="scale(.9)">' + SPECK + '</g><g transform="translate(-4 -3) scale(.6)">' + SPECK + '</g><g transform="translate(4 -2) scale(.6)">' + SPECK + '</g>' });
                            api.burst(to[0], to[1] - 2, { n: 14, colors: CONFETTI, speed: [30, 72], gravity: 110, ms: 900, size: [.9, 1.7] });
                            api.flash(to[0], to[1], { color: color, radius: 100, peak: .9, ms: 1300 });
                            api.sleep(200).then(function () { api.flash(to[0], to[1], { color: api.pick(["#ff4a5f", "#3b8bff", "#ffc83a"]), radius: 150, peak: .55, ms: 1300, spread: 5 }); });
                            cheerSome(api.chance(.5) ? 2 : 1, kid);
                        });
                    return swing.then(function () { return landed; });
                });
            }).then(function () { return api.chance(.6) ? kid.hop(8, 460) : null; })
              .then(function () { return api.sleep(api.rand(120, 400)); })
              .then(function () { return kid.scoop(800); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        function waveFlag(kid) {
            kid.busy = true;
            var show = api.chance(.5) ? kid.wave(2200) : kid.wave(1700).then(function () { return kid.hop(8, 480); });
            return show.then(function () { kid.busy = false; });
        }

        // ---- the fireworks: the engine reports each burst through flashCells (radius 190). A low burst makes the kids
        //      duck, a high one gets a hop and a cheer, and the props shake. ----
        var P = window.PortfolioHoliday, original = P.flashCells;
        function react(clientX, clientY) {
            var heat = document.getElementById("heatmap");
            if (!heat) { return; }
            var drop = heat.getBoundingClientRect().top - clientY;
            var low = drop < 135;
            shake();
            idle(all).forEach(function (kid) {
                kid.busy = true;
                api.sleep(api.rand(low ? 80 : 350, low ? 480 : 900)).then(function () {
                    if (low && api.chance(.8)) { return kid.duck(api.rand(800, 1100)).then(function () { return api.chance(.6) ? kid.hop(8, 460) : null; }); }
                    return api.chance(.5) ? kid.hop(9, 520) : kid.cheer(1300);
                }).then(function () { kid.busy = false; });
            });
        }
        P.flashCells = function (x, y, options) {
            if (options && options.radius === 190) { try { react(x, y); } catch (error) { /* a missed reaction is fine */ } }
            return original.apply(this, arguments);
        };

        var stopLoop = api.loop(function () {
            var roll = Math.random();
            if (roll < .34) {
                var runners = idle(sparklers);
                if (runners.length) { return circles(api.pick(runners)); }
            } else if (roll < .5) {
                if (!D.busy) { return toss(D); }
            } else if (roll < .62) {
                if (!B.busy) { return waveFlag(B); }
            } else if (roll < .76) {
                var marchers = idle([B, D]);
                if (marchers.length) { return sprint(api.pick(marchers)); }
            } else if (roll < .9) {
                var rest = idle(all);
                if (rest.length) { return celebrate(api.pick(rest)); }
            }
            return null;
        }, [650, 1700]);

        return function () {
            stopLoop();
            if (P.flashCells !== original) { P.flashCells = original; }
        };
    }
});
