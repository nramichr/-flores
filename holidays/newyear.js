/*
  holidays/newyear.js: December 29 to January 2.
  Scene: a midnight bottle-popping party. Three kids hold sparkling bottles (plain dark green, gold foil, no label) and one has a confetti
  cannon. A big clock stands a few minutes before midnight (with a sweeping second hand), bunting hangs over everything and an ice bucket of
  bottles waits on the right. Nobody drinks: the fun is shaking the bottle, the loud POP, the cork flying and bouncing off the heatmap, and
  the foam spraying out over the heatmap so the squares light up gold, silver and white. Kids sprint, run laps holding a bottle up, pop in
  volleys, clink bottles and spray each other; one ducks the cork, one gets sprayed, one cheers. Now and then everybody counts 3-2-1 and the
  clock strikes midnight. Background: fireworks rising from the heatmap, plus slow gold and silver confetti and glints.
*/
PortfolioHoliday.define("newyear", {
    label: "New Year",

    cells: ["#ffc83a", "#c3ccdc", "#3d8bff", "#ff4fb8"],
    cellCount: 12,

    // The heatmap keeps its normal blues; the three bold party colors added to it are steps 2, 4 and 5: gold, magenta and violet.
    heat: {
        light: ["#f2f4fa", "#ffe9a8", "#ffb81c", "#1f3f8f", "#e8409c", "#8e5cf0"],
        dark: ["#1b2431", "#6b5620", "#d9a012", "#1c3a82", "#c2347f", "#7a4fd8"]
    },

    glow: {
        light: ["rgba(245, 185, 48, .09)", "rgba(38, 132, 240, .07)", "rgba(232, 64, 156, .06)", "rgba(160, 174, 200, .09)"],
        dark: ["rgba(245, 185, 48, .14)", "rgba(38, 132, 240, .13)", "rgba(232, 64, 156, .11)", "rgba(160, 174, 200, .1)"]
    },

    // Rockets climb from the heatmap; the sparks that fall back light up the squares they land on.
    fireworks: { colors: ["#ffb81c", "#c9d2e6", "#3d8bff", "#ff4fb8", "#ffd75e"], interval: [3, 6] },

    // Slow gold and silver confetti, a few glints and a couple of drifting stars.
    ambient: {
        count: { divisor: 22000, min: 30, max: 56, mobileMin: 14, mobileMax: 26 },
        wind: .4,
        kinds: [
            { shape: "confetti", weight: 56, size: [7, 12], speed: [15, 27], alpha: [.5, .78], sway: [8, 16], tumble: true, spin: .7, depth: .5,
              colors: ["#f5b930", "#aab6cc", "#2684f0", "#e8409c", "#ffd75e"] },
            { shape: "spark", weight: 30, size: [12, 20], speed: [10, 18], alpha: [.5, .85], motion: "drift", twinkle: .3, depth: .3,
              colors: { light: ["#e8a317", "#5f9ff2", "#ff6fc1"], dark: ["#ffe08a", "#bcd6ff", "#ffa6e0"] } },
            { shape: "star", weight: 8, size: [9, 14], speed: [12, 20], alpha: [.4, .65], motion: "rise", spin: .4, twinkle: .2, depth: .4,
              colors: ["#f5b930", "#ffd75e", "#c3ccdc"] }
        ]
    },

    css: ".ny-rock { transform-origin: 0 50px; }\n" +
        ".ny-digit { font: 800 11px/1 'Segoe UI', Arial, sans-serif; fill: #f5b930; stroke: var(--hs-ink); stroke-width: 1px; paint-order: stroke; text-anchor: middle; stroke-linejoin: round; }\n" +
        "@keyframes ny-tick { to { transform: rotate(360deg); } }\n" +
        "@media (prefers-reduced-motion: no-preference) { .ny-second { animation: ny-tick 60s steps(60) infinite; animation-delay: var(--sd, 0s); } }",

    scene: function (kit) {
        var c = kit.c;
        var GOLD = c.gold, SILVER = "#c3ccdc", BLUE = c.blue, MAG = "#e8409c", TEAL = "#2fb5bd";
        var GLASS = "#25885a";

        // A party hat: cone, stripe band and a pompom. Drawn around the head (center 0,15.5).
        function partyHat(color, band, pom) {
            return '<path class="ln" style="fill:' + color + '" d="M-6 11.8 L0 1.4 L6 11.8 Q0 13.6 -6 11.8 Z"/>' +
                '<path class="ln-thin" style="fill:' + band + ';stroke-width:.7" d="M-2.9 6.2 L2.9 6.2 L4.1 8.6 L-4.1 8.6 Z"/>' +
                '<circle class="ln" style="fill:' + pom + '" cx="0" cy="1.2" r="1.9"/>';
        }

        // A sparkling-wine style bottle with no label: dark green glass, foil neck, cork. Held by its base (the hand is at y = 10.5,
        // the arm points toward +y, so the cork end points away from the kid). Marks: .ny-mouth (the opening), .ny-cork.
        function heldBottle(foil) {
            return '<path class="ln" style="fill:' + GLASS + '" d="M-3.5 7.2 L-3.5 17.8 Q-3.5 19.8 -1.5 21.4 L-1.5 22 L1.5 22 L1.5 21.4 Q3.5 19.8 3.5 17.8 L3.5 7.2 Q0 8.6 -3.5 7.2 Z"/>' +
                '<path style="fill:none;stroke:#fff;stroke-width:.8;stroke-linecap:round;opacity:.45" d="M-2.2 9.4 L-2.2 16.4"/>' +
                '<rect class="ln" style="fill:' + foil + ';stroke-width:1.1" x="-1.9" y="21.6" width="3.8" height="6.2" rx=".6"/>' +
                '<path class="ln-thin" style="stroke-width:.6" d="M-1.9 25 L1.9 25"/>' +
                '<g class="ny-cork"><rect class="ln" style="fill:#d9a066;stroke-width:1" x="-1.5" y="27.6" width="3" height="2.6" rx=".6"/></g>' +
                '<circle class="ny-mouth" cx="0" cy="30.4" r="1" fill="none"/>';
        }
        // A confetti cannon: a striped cone with a ring at the mouth.
        var cannon =
            '<path class="ln" style="fill:' + MAG + '" d="M-2.2 10.4 L-5 22.2 L5 22.2 L2.2 10.4 Z"/>' +
            '<path class="ln-thin" style="fill:' + GOLD + ';stroke-width:.6" d="M-3.6 16.2 L3.6 16.2 L4.3 19 L-4.3 19 Z"/>' +
            '<ellipse class="ln" style="fill:#fff" cx="0" cy="22.4" rx="5.2" ry="1.5"/>' +
            '<path class="ln-thin" style="stroke:#2684f0;stroke-width:.9" d="M-1 22.8 Q-3 25.6 -.6 26.8 Q1.6 27.8 1 25.2"/>' +
            '<circle class="ny-mouth" cx="0" cy="22.4" r="1" fill="none"/>';

        // ---- the clock: a few minutes to midnight, with a sweeping second hand (feet at y = 50) ----
        var ticks = "";
        for (var i = 0; i < 12; i++) {
            var a = i * Math.PI / 6, major = i % 3 === 0, r1 = 11.1, r2 = major ? 8 : 9.6;
            ticks += '<path class="ln-thin" style="stroke-width:' + (major ? 1.2 : .8) + '" d="M' + (Math.sin(a) * r1).toFixed(2) + ' ' + (26 - Math.cos(a) * r1).toFixed(2) +
                ' L' + (Math.sin(a) * r2).toFixed(2) + ' ' + (26 - Math.cos(a) * r2).toFixed(2) + '"/>';
        }
        var secondStart = -Math.floor(Math.random() * 60);
        var clock =
            '<g class="ny-rock">' +
            '<path class="ln" style="fill:#7d8ba8" d="M-10 50 L-5 44.6 L5 44.6 L10 50 Z"/>' +
            '<rect class="ln" style="fill:#7d8ba8" x="-2.2" y="39" width="4.4" height="6.4" rx="1"/>' +
            '<circle class="ln" style="fill:' + GOLD + '" cx="0" cy="26" r="15.4"/><circle class="ln" cx="0" cy="26" r="12.3"/>' +
            ticks +
            '<g transform="translate(0 26) rotate(-3)"><path class="ln-thin" style="stroke-width:1.7" d="M0 1 L0 -6.2"/></g>' +
            '<g transform="translate(0 26) rotate(-27)"><path class="ln-thin" style="stroke-width:1.2" d="M0 1.5 L0 -8.8"/></g>' +
            '<g transform="translate(0 26)"><g class="a-pivot ny-second" style="--sd:' + secondStart + 's"><path style="fill:none;stroke:#e23246;stroke-width:.65;stroke-linecap:round" d="M0 2.6 L0 -10.4"/></g></g>' +
            '<circle class="ln-dot" cx="0" cy="26" r="1.5"/>' +
            '</g>';

        // ---- balloons: each hangs from an anchor point and sways on its string ----
        function balloon(dx, h, color, star, tilt) {
            var cy = -h;
            var shape = star
                ? '<path class="ln" style="fill:' + color + '" d="M' + dx + ' ' + (cy - 8) + ' L' + (dx + 2.4) + ' ' + (cy - 2.6) + ' L' + (dx + 8) + ' ' + (cy - 2.2) + ' L' + (dx + 3.6) + ' ' + (cy + 1.8) +
                  ' L' + (dx + 5) + ' ' + (cy + 7.6) + ' L' + dx + ' ' + (cy + 4.2) + ' L' + (dx - 5) + ' ' + (cy + 7.6) + ' L' + (dx - 3.6) + ' ' + (cy + 1.8) + ' L' + (dx - 8) + ' ' + (cy - 2.2) + ' L' + (dx - 2.4) + ' ' + (cy - 2.6) + ' Z"/>'
                : '<ellipse class="ln" style="fill:' + color + '" cx="' + dx + '" cy="' + cy + '" rx="5.4" ry="6.8"/>' +
                  '<path style="fill:none;stroke:#fff;stroke-width:.9;stroke-linecap:round;opacity:.7" d="M' + (dx - 2.7) + ' ' + (cy - 3.2) + ' Q' + (dx - 3.7) + ' ' + (cy - .6) + ' ' + (dx - 2.8) + ' ' + (cy + 1.2) + '"/>' +
                  '<path class="ln-thin" style="fill:' + color + ';stroke-width:.8" d="M' + (dx - 1.2) + ' ' + (cy + 8.2) + ' L' + (dx + 1.2) + ' ' + (cy + 8.2) + ' L' + dx + ' ' + (cy + 6.6) + ' Z"/>';
            return '<g class="a-pivot a-sway" style="--amp:' + (tilt || 5) + 'deg"><path class="ln-thin" style="stroke-width:.7" d="M0 0 Q' + (dx * .2) + ' ' + (-h * .5) + ' ' + dx + ' ' + (cy + 8) + '"/>' + shape + '</g>';
        }
        function bunch(x, parts) {
            return '<ellipse class="ln" style="fill:#8c97ab" cx="' + x + '" cy="48.4" rx="4.6" ry="2.6"/>' +
                '<g transform="translate(' + x + ' 47)">' + parts.map(function (p) { return balloon(p[0], p[1], p[2], p[3], p[4]); }).join("") + '</g>';
        }

        // ---- an ice bucket with spare bottles (only their tops show) ----
        function standing(x, y, tilt, foil) {
            return '<g transform="translate(' + x + ' ' + y + ') rotate(' + tilt + ')">' +
                '<path class="ln" style="fill:' + GLASS + '" d="M-3.4 0 L-3.4 -11 Q-3.4 -13 -1.4 -14.6 L-1.4 -17 L1.4 -17 L1.4 -14.6 Q3.4 -13 3.4 -11 L3.4 0 Z"/>' +
                '<rect class="ln" style="fill:' + foil + ';stroke-width:1.1" x="-1.9" y="-23.4" width="3.8" height="6.8" rx=".6"/>' +
                '<rect class="ln" style="fill:#d9a066;stroke-width:1" x="-1.5" y="-26" width="3" height="2.6" rx=".6"/></g>';
        }
        var bucket =
            standing(-4.4, 44, -14, GOLD) + standing(1.6, 44, 3, "#e3e8f1") + standing(6.6, 44, 17, GOLD) +
            '<path class="ln" style="fill:#9fb0c8" d="M-9.6 38.4 L9.6 38.4 L7.4 50 L-7.4 50 Z"/>' +
            '<rect class="ln" style="fill:#c9d4e6" x="-10.4" y="36.8" width="20.8" height="3" rx="1.2"/>' +
            '<path class="ln-thin" style="fill:#e4f4ff;stroke-width:.7" d="M-6 36.8 L-4 34.6 L-1.6 36.8 M0 36.8 L2.2 34.4 L4.4 36.8 M5.6 36.8 L7 35 L8.4 36.8"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-7 43 L7.6 43"/>';

        // ---- a string of bunting along the top, behind everybody ----
        var flags = "", palette = [GOLD, BLUE, MAG, SILVER, TEAL];
        for (var f = 1; f < 22; f++) {
            var t = f / 22, bx = 10 + 400 * t, by = -4 + 16 * t * (1 - t) * 1.0;
            flags += '<path class="ln-thin" style="fill:' + palette[f % palette.length] + ';stroke-width:.55" d="M' + (bx - 3).toFixed(1) + ' ' + by.toFixed(1) + ' L' + (bx + 3).toFixed(1) + ' ' + by.toFixed(1) + ' L' + bx.toFixed(1) + ' ' + (by + 6.4).toFixed(1) + ' Z"/>';
        }
        var bunting = '<g class="a-sway" style="--amp:.6deg"><path class="ln-thin" style="stroke-width:.7" d="M10 -4 Q210 28 410 -4"/>' + flags + '</g>';

        var inner =
            bunting +
            bunch(17, [[-5, 30, GOLD, false, 5], [3, 44, BLUE, false, 4], [9, 34, SILVER, true, 6]]) +
            kit.at(398, 1, 1, bucket) +
            kit.at(212, 1, 1, clock) +

            kit.kid(62, { id: "A", dir: 1, coat: BLUE, pants: "#2f3f7a", skin: c.skin1, hat: partyHat(GOLD, MAG, "#fff"),
                front: { a: 120, item: heldBottle(GOLD) }, back: { a: 38 }, bob: true, bobDelay: .3, stance: "wide" }) +
            kit.kid(140, { id: "B", dir: 1, coat: MAG, pants: "#33407a", skin: c.skin3, hat: partyHat(BLUE, SILVER, GOLD),
                front: { a: 136, item: heldBottle("#e3e8f1") }, back: { a: 56 }, bob: true, bobDelay: 1.1 }) +
            kit.kid(288, { id: "C", dir: -1, coat: GOLD, pants: "#5a3d7a", skin: c.skin4, hat: partyHat(MAG, GOLD, SILVER),
                front: { a: 112, item: heldBottle(GOLD) }, back: { a: 30 }, bob: true, bobDelay: .7, stance: "wide" }) +
            kit.kid(346, { id: "D", dir: -1, coat: "#7b4fc9", pants: "#2f3f7a", skin: c.skin2, hat: partyHat(GOLD, BLUE, "#fff"),
                front: { a: 124, item: cannon }, back: { a: 46 }, bob: true, bobDelay: 1.8 });

        return kit.svg(inner);
    },

    run: function (scene, kit, api) {
        var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
        if (!A || !B || !C || !D) { return null; }
        var all = [A, B, C, D], holders = [A, B, C];
        all.forEach(function (kid) { kid.base = kid.facing; kid.ready = true; });
        // each kid's patch of ground, and the angle each kid holds its front arm at when resting
        var room = { A: [50, 94], B: [114, 170], C: [258, 306], D: [326, 374] };
        var rest = { A: 120, B: 136, C: 112, D: 124 };
        var CLOCK = 212;
        var clockRock = scene.querySelector(".ny-rock");
        var CONFETTI = ["#f5b930", "#e8409c", "#2684f0", "#c3ccdc", "#ffd75e", "#2fb5bd"];
        var FOAM = ["#ffc83a", "#dfe6f3", "#ffffff", "#ffe9a8", "#c3ccdc"];
        var SPARK = '<path class="hs-spark" d="M0 -2.6 L.7 -.7 L2.6 0 L.7 .7 L0 2.6 L-.7 .7 L-2.6 0 L-.7 -.7 Z"/>';
        // the loud comic burst drawn at the mouth of a bottle when the cork goes
        var POW = '<path class="ln-thin" style="fill:#ffe27a;stroke-width:.8" d="M0 -8 L2 -3 L7.4 -5.2 L4 -.8 L8.4 2.2 L3 2 L2.4 7.6 L-.6 3 L-5.8 6 L-3.2 1 L-8.2 -1.6 L-2.6 -2.2 Z"/>';
        var POW_LINES = '<g fill="none" stroke="#f5b930" stroke-width="1.1" stroke-linecap="round"><path d="M0 -11 L0 -8.4 M-9 -7 L-7 -5.4 M9 -7 L7 -5.4 M-11 1 L-8.6 1 M11 1 L8.6 1"/></g>';

        function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
        function readyHolders() { return holders.filter(function (kid) { return !kid.busy && kid.ready; }); }
        function pickFrom(list) { return list.length ? api.pick(list) : null; }

        function bit(color, shape) {
            var r = shape === undefined ? Math.random() : shape;
            if (r < .5) { return '<rect x="-1.8" y="-1" width="3.6" height="2" fill="' + color + '"/>'; }
            if (r < .8) { return '<circle r="1.3" fill="' + color + '"/>'; }
            return '<path d="M-1.8 1.3 L0 -1.9 L1.8 1.3 Z" fill="' + color + '"/>';
        }
        function droplet() {
            var r = api.rand(1.3, 2.3);
            return '<circle r="' + r.toFixed(2) + '" fill="#ffffff" stroke="' + (Math.random() < .6 ? "#e0a21a" : "#8fa3c0") + '" stroke-width=".6"/>';
        }
        function streamer(color) {
            return '<path d="M-6 0 q1.5 -3.4 3 0 t3 0 t3 0 t3 0" fill="none" stroke="' + color + '" stroke-width="1.3" stroke-linecap="round"/>';
        }
        // somewhere on the top rows of the heatmap
        function heatSpot(x) {
            var box = api.heat();
            if (!box) { return null; }
            var lo = Math.max(14, box.left + 10), hi = Math.min(406, box.right - 10);
            return [Math.max(lo, Math.min(hi, x)), box.top + api.rand(6, 30)];
        }
        // the center of a marked part of a kid's held item (the mouth of a bottle)
        function partPoint(kid, selector) {
            var el = kid.el.querySelector(selector);
            if (!el) { var p = kid.point("hand"); return [p.x, p.y]; }
            var r = el.getBoundingClientRect(), s = api.toScene(r.left + r.width / 2, r.top + r.height / 2);
            return [s.x, s.y];
        }
        function armOf(kid) { return kid.el.querySelector(".kid-arm-f"); }
        // Move the front arm through a list of [ms, degrees] poses (the kid must be marked busy while this runs).
        function armPose(kid, from, steps, total) {
            var arm = armOf(kid);
            if (!arm) { return Promise.resolve(); }
            var frames = [{ transform: "rotate(" + from + "deg)", offset: 0, easing: "ease-in-out" }];
            steps.forEach(function (s) { frames.push({ transform: "rotate(" + s[1] + "deg)", offset: Math.min(1, s[0] / total), easing: "ease-in-out" }); });
            return api.animate(arm, frames, { duration: total, easing: "linear" });
        }

        // Confetti that goes up in a fan from a point.
        function fan(x, y, n) {
            CONFETTI.slice(0, 4).forEach(function (col, i) {
                api.burst(x, y, { n: Math.ceil(n / 4), html: bit(col, i / 4 + .05), angle: [-155, -25], speed: [40, 96], gravity: 150, ms: 950 });
            });
        }
        // A shower of confetti that arcs over and comes down on the heatmap, lighting the squares where it lands.
        function shower(from, count, spread) {
            var jobs = [];
            for (var i = 0; i < count; i++) {
                (function (i) {
                    var spot = heatSpot(from[0] + api.rand(-spread, spread));
                    if (!spot) { return; }
                    var col = api.pick(CONFETTI);
                    jobs.push(api.sleep(i * api.rand(25, 70)).then(function () {
                        return api.fly({ from: from, to: spot, lift: api.rand(14, 34), ms: api.rand(850, 1500), html: bit(col), spin: api.rand(-540, 540), fadeFrom: .86 });
                    }).then(function () {
                        if (i % 2 === 0) {
                            api.burst(spot[0], spot[1], { n: 3, colors: [col, "#ffffff"], angle: [-170, -10], speed: [14, 34], gravity: 90, ms: 520, size: [.7, 1.3] });
                        }
                        if (i % 3 === 0) { api.flash(spot[0], spot[1], { color: col, radius: 42, peak: .75, ms: 900 }); }
                    }));
                })(i);
            }
            return Promise.all(jobs);
        }
        // Anyone whose head the flying thing passes through ducks as it goes by.
        function warn(from, to, lift, ms, except) {
            all.forEach(function (kid) {
                if (kid === except || kid.busy) { return; }
                var lo = Math.min(from[0], to[0]), hi = Math.max(from[0], to[0]);
                if (kid.x < lo + 6 || kid.x > hi - 6) { return; }
                var u = (kid.x - from[0]) / (to[0] - from[0]);
                var p = api.arc(from, to, lift, u);
                if (Math.abs(p.y - kid.point("head").y) < 13) {
                    kid.busy = true;
                    api.sleep(Math.max(0, ms * u - 340)).then(function () { return kid.duck(900); }).then(function () { kid.busy = false; });
                }
            });
        }
        // Nearby kids startle, hop or cheer when something goes off.
        function react(source, chance) {
            idle(all).forEach(function (kid) {
                if (kid === source || Math.abs(kid.x - source.x) > 140 || !api.chance(chance)) { return; }
                kid.busy = true;
                var roll = Math.random();
                (roll < .3 ? kid.flinch() : roll < .6 ? kid.hop(8, 480) : kid.cheer(1000)).then(function () { kid.busy = false; });
            });
        }

        // The cork: it flies in a high arc, lands on the heatmap, bounces off it twice and is gone.
        function corkFlight(from, side) {
            var spot = heatSpot(from[0] + side * api.rand(40, 150));
            if (!spot) { return Promise.resolve(); }
            var ms = 1050, lift = api.rand(30, 44);
            warn(from, spot, lift, ms, null);
            var html = '<rect class="ln" style="fill:#d9a066;stroke-width:.9" x="-1.5" y="-2.4" width="3" height="4.8" rx=".7"/>';
            return api.fly({ from: from, to: spot, lift: lift, ms: ms, html: html, spin: side * 900 }).then(function () {
                api.burst(spot[0], spot[1], { n: 7, html: SPARK, angle: [-170, -10], speed: [26, 60], gravity: 110, ms: 640 });
                api.flash(spot[0], spot[1], { color: "#ffc83a", radius: 60, peak: .85, ms: 1100 });
                var hop1 = [spot[0] + side * api.rand(18, 36), spot[1] - api.rand(0, 5)];
                return api.fly({ from: spot, to: hop1, lift: 17, ms: 540, html: html, spin: side * 500 }).then(function () {
                    api.flash(hop1[0], hop1[1], { color: "#dfe6f3", radius: 42, peak: .7, ms: 900 });
                    var hop2 = [hop1[0] + side * api.rand(10, 22), hop1[1] + api.rand(0, 5)];
                    return api.fly({ from: hop1, to: hop2, lift: 8, ms: 380, html: html, spin: side * 300, fadeFrom: .55 });
                });
            });
        }

        // One drop of the spray: it arcs out over the heatmap (or onto a kid) and lights the squares it lands on.
        function drop(from, side, victim, i) {
            var spot, lift, ms, onKid = victim && i % 3 === 0;
            if (onKid) {
                var head = victim.point("head");
                spot = [head.x - side * 3, head.y + 1]; lift = api.rand(4, 9); ms = 380 + Math.abs(head.x - from[0]) * 3;
            } else {
                spot = heatSpot(from[0] + side * api.rand(15, 160)); lift = api.rand(16, 42); ms = api.rand(700, 1300);
                if (!spot) { return Promise.resolve(); }
            }
            return api.fly({ from: from, to: spot, lift: lift, ms: ms, html: droplet(), fadeFrom: .9 }).then(function () {
                if (onKid) {
                    api.burst(spot[0], spot[1], { n: 5, colors: ["#ffffff", "#ffe9a8"], angle: [-170, -10], speed: [18, 40], gravity: 100, ms: 500 });
                } else if (i % 3 === 1) {
                    api.burst(spot[0], spot[1], { n: 2, colors: ["#ffffff", "#ffe9a8"], angle: [-170, -10], speed: [10, 26], gravity: 80, ms: 420 });
                }
                if (!onKid && i % 4 === 0) { api.flash(spot[0], spot[1], { color: api.pick(FOAM), radius: 40, peak: .75, ms: 900 }); }
            });
        }

        // Pop! Cork, foam, the cork bounces on the heatmap and the spray lights it up.
        function uncork(kid, side) {
            var m = partPoint(kid, ".ny-mouth");
            var cork = kid.el.querySelector(".ny-cork");
            if (cork) { cork.style.opacity = "0"; }
            api.puff(m[0], m[1] - 2, { html: POW + POW_LINES, grow: 1.7, ms: 400 });
            api.puff(m[0], m[1], { grow: 2.8, ms: 760 });
            api.burst(m[0], m[1], { n: 10, html: SPARK, angle: [-160, -20], speed: [30, 80], gravity: 130, ms: 800 });
            kid.hop(6, 420);
            react(kid, .55);
            corkFlight([m[0], m[1] - 2], side);
            // the spray: a victim (somebody standing in front of the bottle) gets some of it
            var victim = null;
            if (api.chance(.6)) {
                var near = idle(all).filter(function (other) { return other !== kid && (other.x - kid.x) * side > 16 && (other.x - kid.x) * side < 150; });
                victim = pickFrom(near);
            }
            var jobs = [];
            for (var i = 0; i < 26; i++) {
                (function (i) {
                    jobs.push(api.sleep(i * 38).then(function () {
                        var now = partPoint(kid, ".ny-mouth");
                        if (victim && i === 6) {
                            victim.busy = true;
                            var roll = Math.random();
                            (roll < .4 ? victim.flinch() : roll < .75 ? victim.hop(9, 520) : victim.duck(850)).then(function () { victim.busy = false; });
                        }
                        return drop(now, side, victim, i);
                    }));
                })(i);
            }
            if (!victim && api.chance(.7)) {
                var fan1 = pickFrom(idle(all).filter(function (other) { return other !== kid; }));
                if (fan1) { fan1.busy = true; api.sleep(api.rand(200, 600)).then(function () { return fan1.cheer(1200); }).then(function () { fan1.busy = false; }); }
            }
            return Promise.all(jobs);
        }

        // Shake the bottle, pop it, spray, then fetch a fresh one. opts: side (which way to face), hold (stay busy afterwards), from (arm angle to start from)
        function pop(kid, opts) {
            opts = opts || {};
            kid.busy = true; kid.ready = false;
            var side = opts.side || (api.chance(.5) ? 1 : -1);
            var R = -(142 - rest[kid.id]), total = 2800, popAt = 900;
            return kid.face(side).then(function () {
                var steps = [[240, R]];
                for (var k = 0; k < 8; k++) { steps.push([240 + 82 * (k + 1), R + (k % 2 ? 9 : -9)]); }
                steps.push([popAt + 30, R - 15], [1250, R - 7], [1600, R - 11], [1950, R - 5], [2400, R], [total, 0]);
                var arm = armPose(kid, opts.from || 0, steps, total);
                if (kid._hold) { kid._hold.cancel(); kid._hold = null; }
                // little shake lines around the bottle while it is being shaken
                [300, 520, 740].forEach(function (when) {
                    api.sleep(when).then(function () {
                        var m = partPoint(kid, ".ny-mouth");
                        api.puff(m[0] - side * 3, m[1] + 4, { html: '<g fill="none" stroke="#9fb0c8" stroke-width=".9" stroke-linecap="round"><path d="M-6 -3 L-3.4 -2 M-6.4 1 L-3.6 1 M-6 5 L-3.4 4"/></g>', grow: 1.4, ms: 380 });
                    });
                });
                var sprayed = api.sleep(popAt).then(function () { return uncork(kid, side); });
                return Promise.all([arm, sprayed]);
            }).then(function () {
                kid.hideBall();
                var cork = kid.el.querySelector(".ny-cork");
                if (cork) { cork.style.opacity = ""; }
                return api.sleep(api.rand(120, 320));
            }).then(function () { return kid.scoop(800); })
              .then(function () { kid.ready = true; return opts.hold ? null : kid.face(kid.base); })
              .then(function () { if (!opts.hold) { kid.busy = false; } });
        }

        // The confetti cannon: a bang, a fan of confetti, streamers and a long shower on the heatmap.
        function fire(kid, opts) {
            opts = opts || {};
            kid.busy = true;
            var side = opts.side || (api.chance(.5) ? 1 : -1);
            var R = -(138 - rest[kid.id]), total = 1900, bangAt = 620;
            return kid.face(side).then(function () {
                var arm = armPose(kid, 0, [[260, R], [bangAt - 40, R + 6], [bangAt + 30, R - 16], [900, R - 6], [1500, R], [total, 0]], total);
                var banged = api.sleep(bangAt).then(function () {
                    var m = partPoint(kid, ".ny-mouth");
                    api.puff(m[0], m[1] - 2, { html: POW + POW_LINES, grow: 1.8, ms: 420 });
                    api.puff(m[0], m[1], { grow: 2.6, ms: 700 });
                    fan(m[0], m[1], 24);
                    api.burst(m[0], m[1], { n: 10, html: SPARK, angle: [-165, -15], speed: [40, 100], gravity: 140, ms: 900 });
                    kid.hop(6, 400);
                    react(kid, .6);
                    var cols = ["#f5b930", "#e8409c", "#2684f0", "#2fb5bd"];
                    var ribbons = [0, 1, 2, 3].map(function (n) {
                        return api.sleep(n * 70).then(function () {
                            var spot = heatSpot(m[0] + side * api.rand(30, 140));
                            if (!spot) { return null; }
                            return api.fly({ from: [m[0], m[1] - 2], to: spot, lift: api.rand(26, 44), ms: api.rand(1000, 1500), html: streamer(cols[n]), spin: side * api.rand(200, 520), fadeFrom: .85 }).then(function () {
                                api.flash(spot[0], spot[1], { color: cols[n], radius: 52, peak: .85, ms: 1000 });
                            });
                        });
                    });
                    return Promise.all([shower([m[0], m[1] - 2], 14, 130)].concat(ribbons));
                });
                return Promise.all([arm, banged]);
            }).then(function () { return opts.hold ? null : kid.face(kid.base); }).then(function () { if (!opts.hold) { kid.busy = false; } });
        }

        function discharge(kid, opts) { return kid === D ? fire(kid, opts) : pop(kid, opts); }

        // Two or three kids pop a few hundred milliseconds apart.
        function volley(kids) {
            kids.forEach(function (kid) { kid.busy = true; });
            var run = Promise.resolve(), wait = 0;
            var jobs = kids.map(function (kid, i) {
                wait += i === 0 ? 0 : api.rand(160, 420);
                return api.sleep(wait).then(function () { kid.busy = false; return discharge(kid); });
            });
            return Promise.all(jobs.concat(run));
        }

        // Run a lap with the bottle held high, then pop it at the end of the run and spray.
        function lap(kid) {
            kid.busy = true;
            var span = room[kid.id];
            var dest = kid.x - span[0] > span[1] - kid.x ? span[0] + api.rand(0, 6) : span[1] - api.rand(0, 6);
            var R = -(150 - rest[kid.id]);
            var ms = Math.abs(dest - kid.x) / 100 * 1000 + 80;
            var running = kid.run(dest, { speed: 100 });
            api.sleep(50).then(function () {
                var arm = armOf(kid);
                if (arm) { kid._hold = api.play(arm, [{ transform: "rotate(" + R + "deg)" }, { transform: "rotate(" + R + "deg)" }], { duration: ms + 600, fill: "forwards" }); }
            });
            return running.then(function () {
                return pop(kid, { side: kid.facing, from: R, hold: true });
            }).then(function () { return api.sleep(api.rand(80, 260)); })
              .then(function () { return kid.run(kid.home, { speed: 96 }); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        // Neighbors run at each other, clink, and spray at the same moment.
        function toast(left, right) {
            left.busy = true; right.busy = true;
            var middle = (room[left.id][1] + room[right.id][0]) / 2;
            return Promise.all([left.run(middle - 11, { speed: 100 }), right.run(middle + 11, { speed: 100 })]).then(function () {
                return Promise.all([left.face(1), right.face(-1)]);
            }).then(function () {
                var tip = [middle, 14];
                api.puff(tip[0], tip[1], { html: POW + POW_LINES, grow: 1.5, ms: 380 });
                api.burst(tip[0], tip[1], { n: 12, html: SPARK, angle: [-170, -10], speed: [30, 80], gravity: 120, ms: 800 });
                return Promise.all([discharge(left, { side: 1, hold: true }), discharge(right, { side: -1, hold: true })]);
            }).then(function () { return Promise.all([left.run(left.home, { speed: 96 }), right.run(right.home, { speed: 96 })]); })
              .then(function () { return Promise.all([left.face(left.base), right.face(right.base)]); })
              .then(function () { left.busy = false; right.busy = false; });
        }

        // 3, 2, 1... the clock strikes midnight and everybody who can pops at once.
        function countdown() {
            var kids = idle(all);
            if (kids.length < 3) { return Promise.resolve(); }
            kids.forEach(function (kid) { kid.busy = true; });
            var run = Promise.resolve();
            [3, 2, 1].forEach(function (d) {
                run = run.then(function () {
                    api.puff(CLOCK, 6, { html: '<text class="ny-digit" y="3">' + d + '</text>', grow: 1.9, ms: 900 });
                    kids.forEach(function (kid, i) { api.sleep(i * 70).then(function () { kid.hop(7, 420); }); });
                    return api.sleep(840);
                });
            });
            return run.then(function () {
                api.play(clockRock, [{ transform: "rotate(0deg)" }, { transform: "rotate(-4deg)", offset: .15 }, { transform: "rotate(3.4deg)", offset: .35 }, { transform: "rotate(-2.4deg)", offset: .55 },
                    { transform: "rotate(1.4deg)", offset: .75 }, { transform: "rotate(0deg)" }], { duration: 900, easing: "ease-in-out" });
                api.puff(CLOCK, 10, { html: '<g fill="none" stroke="#f5b930" stroke-width="1.4" stroke-linecap="round"><path d="M0 -14 L0 -9 M-12 -8 L-8 -5 M12 -8 L8 -5 M-16 2 L-10 2 M16 2 L10 2"/></g>', grow: 2.2, ms: 700 });
                fan(CLOCK, 12, 28);
                api.burst(CLOCK, 10, { n: 14, html: SPARK, angle: [-170, -10], speed: [40, 110], gravity: 120, ms: 1000 });
                var rain = shower([CLOCK, 10], 18, 160);
                var pops = kids.map(function (kid, i) {
                    kid.busy = false;
                    if (kid !== D && !kid.ready) { return api.sleep(i * 80).then(function () { return kid.cheer(1400); }); }
                    return api.sleep(160 + i * api.rand(120, 300)).then(function () { return discharge(kid); });
                });
                return Promise.all([rain].concat(pops));
            }).then(function () { kids.forEach(function (kid) { kid.busy = false; }); });
        }

        // Sprint across the kid's patch of ground, cheer on arrival, and run back.
        function dash(kid) {
            var span = room[kid.id];
            kid.busy = true;
            var dest = api.rand(span[0], span[1]);
            if (Math.abs(dest - kid.x) < 20) { dest = kid.x < (span[0] + span[1]) / 2 ? span[1] : span[0]; }
            return kid.run(dest, { speed: 100 }).then(function () {
                var roll = Math.random();
                return roll < .4 ? kid.cheer(1000) : roll < .7 ? kid.hop(9, 500) : roll < .85 ? kid.wave(1100) : kid.dance(1300);
            }).then(function () { return kid.run(kid.home, { speed: 100 }); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        function celebrate(kid) {
            kid.busy = true;
            var roll = Math.random();
            return (roll < .35 ? kid.cheer(1200) : roll < .65 ? kid.hop(10, 520) : roll < .85 ? kid.dance(1800) : kid.wave(1400)).then(function () { kid.busy = false; });
        }

        return api.loop(function () {
            var roll = Math.random(), free = idle(all), ready = readyHolders();
            if (!free.length) { return null; }
            if (roll < .24 && ready.length) {
                return pop(api.pick(ready));
            } else if (roll < .38 && ready.length >= 2) {
                var chosen = ready.slice().sort(function () { return Math.random() - .5; }).slice(0, ready.length >= 3 && api.chance(.5) ? 3 : 2);
                if (!D.busy && api.chance(.4)) { chosen.push(D); }
                return volley(chosen);
            } else if (roll < .5 && ready.length) {
                return lap(api.pick(ready));
            } else if (roll < .62 && !D.busy) {
                return fire(D);
            } else if (roll < .7) {
                var pairs = [[A, B], [C, D]].filter(function (p) { return !p[0].busy && !p[1].busy && (p[0].ready || p[0] === D) && (p[1].ready || p[1] === D); });
                if (pairs.length) { var p = api.pick(pairs); return toast(p[0], p[1]); }
            } else if (roll < .76 && free.length >= 3) {
                return countdown();
            } else if (roll < .9) {
                return dash(api.pick(free));
            } else {
                return celebrate(api.pick(free));
            }
            return null;
        }, [450, 1200]);
    }
});
