/*
  holidays/hispanic.js: September 15 to October 15 (Hispanic Heritage Month).
  Scene: a little music circle on a woven rug under a string of papel picado. Marigold pots stand at both ends.
  A kid shakes maracas, a kid strums a guitar, a kid in a swirling skirt dances and twirls, and a kid tosses marigolds
  and now and then a little papel picado banner. Kids sprint in to join the circle, spin, hop and cheer.
  What they toss (marigolds, petals, confetti, music notes, the banner) comes down ON the heatmap and lights the squares
  in marigold, magenta, teal and yellow. The paper flags ripple whenever something lands.
  Nothing repeats on a timer: every action is picked at random after a short random pause, and several run at once.
  Background: marigold petals and bits of colored paper drifting down, slowly.
  Nothing here is a flag or a national symbol: only generic paper, flowers, instruments and kids.
*/
(function () {
    "use strict";

    var ORANGE = "#ff9a1f", MAGENTA = "#e8387a", TEAL = "#18b5a6", YELLOW = "#ffd23f", PURPLE = "#8a5ad6", CORAL = "#ff6a3d";
    var WARM = [ORANGE, MAGENTA, TEAL, YELLOW];
    var PAPER = [MAGENTA, ORANGE, TEAL, YELLOW, PURPLE, CORAL];
    var DEEP = "#c25a00";

    // ---- small drawings, all centered on 0,0 (the engine can fly or puff any of them) ----
    function bloom(color, heart) {
        var petals = "";
        for (var i = 0; i < 8; i++) { petals += '<ellipse cx="0" cy="-2.6" rx="1.5" ry="2.3" transform="rotate(' + (i * 45) + ')"/>'; }
        return '<g class="ln-thin" style="fill:' + color + ';stroke-width:.45">' + petals + '</g>' +
            '<circle class="ln-thin" style="fill:' + heart + ';stroke-width:.4" r="1.5"/>';
    }
    function petal(color) { return '<ellipse class="ln-thin" style="fill:' + color + ';stroke-width:.4" rx="1.1" ry="2.1"/>'; }
    function confetti(color) { return '<rect class="ln-thin" style="fill:' + color + ';stroke-width:.35" x="-1.5" y="-.8" width="3" height="1.6" rx=".3"/>'; }
    function note(color) {
        return '<g style="fill:' + color + ';stroke:' + color + '"><ellipse rx="2.4" ry="1.7" transform="rotate(-22)" stroke-width="0"/>' +
            '<path d="M2.1 -.6 L2.1 -8 Q5.2 -7 5 -3.4" fill="none" stroke-width="1.15" stroke-linecap="round"/></g>';
    }
    function dots(color) {
        return '<circle class="ln-thin" style="fill:' + color + ';stroke-width:.4" cx="-2.4" cy=".9" r="1.7"/>' +
            '<circle class="ln-thin" style="fill:' + YELLOW + ';stroke-width:.4" cx="2.3" cy="-1.2" r="1.9"/>' +
            '<circle class="ln-thin" style="fill:' + MAGENTA + ';stroke-width:.4" cx=".2" cy="2.1" r="1.4"/>';
    }

    // One papel picado flag: a paper rectangle with a scalloped edge and cut-out diamonds (the holes are real holes).
    var PANEL = "M-6 0 L6 0 L6 6.4 Q4.5 8.4 3 6.6 Q1.5 8.6 0 6.6 Q-1.5 8.6 -3 6.6 Q-4.5 8.4 -6 6.4 Z " +
        "M0 1.7 L2 3.6 L0 5.5 L-2 3.6 Z M-4 1.5 L-3.1 2.4 L-4 3.3 L-4.9 2.4 Z M4 1.5 L4.9 2.4 L4 3.3 L3.1 2.4 Z";
    function panelShape(color) {
        return '<path class="ln-thin" style="fill:' + color + ';stroke-width:.6;fill-rule:evenodd" d="' + PANEL + '"/>';
    }
    // A short banner of those flags on a string (what the kid tosses onto the heatmap).
    function banner() {
        var out = '<path class="ln-thin" style="stroke-width:.7" d="M-10 -1.4 Q0 1.6 10 -1.4"/>';
        for (var i = 0; i < 4; i++) {
            var x = -8.2 + i * 5.5;
            out += '<g transform="translate(' + x + ' ' + (i === 1 || i === 2 ? .6 : -.5) + ') scale(.45)">' + panelShape(PAPER[i]) + "</g>";
        }
        return out;
    }

    PortfolioHoliday.define("hispanic", {
        label: "Hispanic Heritage Month",

        cells: [ORANGE, MAGENTA, TEAL, YELLOW, ORANGE, MAGENTA],
        cellCount: 14,

        // The heatmap's holiday colors: the engine uses steps 2, 4 and 5 as the three bold accents (marigold, magenta, sunny yellow),
        // which stand out clearly against the page's own blues.
        heat: {
            light: ["#fdf3e2", "#ffd9a3", "#ff9a1f", "#18b5a6", "#e8387a", "#ffd23f"],
            dark: ["#1b2431", "#5e3b14", "#d97a12", "#12877c", "#c22a64", "#d9aa1f"]
        },

        glow: {
            light: ["rgba(255, 154, 31, .09)", "rgba(232, 56, 122, .07)", "rgba(24, 181, 166, .07)", "rgba(255, 210, 63, .08)"],
            dark: ["rgba(255, 154, 31, .15)", "rgba(232, 56, 122, .13)", "rgba(24, 181, 166, .12)", "rgba(255, 210, 63, .11)"]
        },

        // Marigold petals and bits of colored paper, slow and fairly faint.
        ambient: {
            count: { divisor: 16000, min: 40, max: 64, mobileMin: 20, mobileMax: 32 },
            wind: .4,
            kinds: [
                { shape: "petal", weight: 5, size: [9, 15], speed: [17, 29], alpha: [.5, .72], sway: [6, 14], spin: 1.1, tumble: true, depth: .45,
                  colors: [ORANGE, "#ffb938", MAGENTA, CORAL] },
                { shape: "marigold", weight: 3, size: [12, 19], speed: [15, 25], alpha: [.55, .75], sway: [6, 13], spin: .5, depth: .6,
                  colors: [ORANGE, "#ffb11c", "#ff7a1a"] },
                { shape: "flag", weight: 2, size: [11, 16], speed: [15, 24], alpha: [.5, .7], sway: [7, 14], spin: .7, tumble: true, depth: .7,
                  colors: [MAGENTA, TEAL, YELLOW, ORANGE, PURPLE] },
                { shape: "confetti", weight: 2, size: [7, 11], speed: [18, 30], alpha: [.55, .75], sway: [5, 12], spin: 1.4, tumble: true, depth: .5,
                  colors: [MAGENTA, TEAL, YELLOW, ORANGE] }
            ]
        },

        css: ".holiday-scene { --hs-pot: #d9733a; --hs-leaf: #3fae62; --hs-wood: #9b6a3f; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-pot: #e58a4f; --hs-leaf: #49c274; --hs-wood: #bf8a58; }\n" +
            ".hp-pv { transform-box: view-box; transform-origin: 0 0; }\n" +
            ".hp-plant { transform-box: view-box; transform-origin: 0 50px; }",

        scene: function (kit) {
            var c = kit.c;

            // ---- papel picado strung between two poles ----
            var strand = '<path class="ln-thin" style="stroke-width:.9" d="M14 -5 Q210 3 406 -5"/>';
            var count = 14;
            for (var i = 0; i < count; i++) {
                var t = (i + .5) / count, m = 1 - t;
                var px = 14 + 392 * t, py = -5 * m * m + 6 * m * t - 5 * t * t;
                strand += '<g transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')">' +
                    '<g class="a-sway hp-p" data-px="' + px.toFixed(1) + '" style="--amp:' + (4 + (i % 3) * 1.6) + 'deg;--o:50% 0%">' + panelShape(PAPER[(i * 5 + 1) % PAPER.length]) + "</g></g>";
            }

            // ---- a pole standing in a pot of marigolds (drawn around x = 0, feet on y = 50) ----
            function plant() {
                function flowerAt(x, y, color, heart) { return '<g transform="translate(' + x + ' ' + y + ')"><g class="a-twinkle">' + bloom(color, heart) + "</g></g>"; }
                function leaf(x, y, turn) {
                    return '<ellipse class="ln-thin" style="fill:var(--hs-leaf);stroke-width:.6" cx="' + x + '" cy="' + y + '" rx="1.2" ry="3" transform="rotate(' + turn + ' ' + x + ' ' + y + ')"/>';
                }
                return '<path class="ln-thin" style="stroke:var(--hs-wood);stroke-width:1.5" d="M0 41 L0 -5"/>' +
                    '<circle class="ln" style="fill:' + YELLOW + ';stroke-width:.9" cx="0" cy="-5.8" r="1.5"/>' +
                    '<g class="hp-plant"><g class="a-sway" style="--amp:2.2deg;--o:50% 100%">' +
                    '<path class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:1.2" d="M0 41 Q-3 37 -5.4 32.4 M0 41 Q4 35 5.2 29.4 M0 41 Q-2 33 -1 24.6"/>' +
                    leaf(-3.2, 36.4, -50) + leaf(3.4, 36, 48) + leaf(-1.6, 31, -20) +
                    flowerAt(-5.4, 31, ORANGE, DEEP) + flowerAt(5.2, 28, "#ffb11c", DEEP) + flowerAt(-1, 23.5, ORANGE, DEEP) +
                    "</g></g>" +
                    '<rect class="ln" style="fill:var(--hs-pot)" x="-7.4" y="39.4" width="14.8" height="3.2" rx="1"/>' +
                    '<path class="ln" style="fill:var(--hs-pot)" d="M-6.2 42.4 L6.2 42.4 L4.8 50 L-4.8 50 Z"/>' +
                    '<path class="ln-thin" style="stroke:' + MAGENTA + '" d="M-5.4 45.4 L5.4 45.4"/>';
            }

            // ---- the woven rug in the middle ----
            var rug = "";
            var stripes = [MAGENTA, YELLOW, TEAL, ORANGE, PURPLE];
            for (var s = 0; s < 10; s++) {
                var u0 = s / 10, u1 = (s + 1) / 10;
                rug += '<path class="ln-thin" style="fill:' + stripes[s % stripes.length] + ';stroke-width:.5" d="M' + (212 + 76 * u0).toFixed(1) + ' 50 L' + (212 + 76 * u1).toFixed(1) + ' 50 L' +
                    (216 + 68 * u1).toFixed(1) + ' 47.2 L' + (216 + 68 * u0).toFixed(1) + ' 47.2 Z"/>';
            }

            // ---- what the kids hold and wear ----
            // A maraca, drawn from the hand outward and turned by tilt so it points up. The class "maraca" is what the shake animates.
            function maraca(head, spot, tilt) {
                return '<g transform="translate(0 10.5) rotate(' + tilt + ')"><g class="hp-pv maraca">' +
                    '<path class="ln-thin" style="stroke:#7a4a2a;stroke-width:1.6" d="M0 0 L0 5"/>' +
                    '<ellipse class="ln mh" style="fill:' + head + '" cx="0" cy="8.4" rx="3.3" ry="4.2"/>' +
                    '<circle style="fill:' + spot + '" cx="-1.1" cy="6.9" r=".7"/><circle style="fill:' + spot + '" cx="1.2" cy="8.6" r=".7"/><circle style="fill:' + spot + '" cx="-.5" cy="10.4" r=".65"/>' +
                    "</g></g>";
            }
            var flowerHeld = '<g transform="translate(0 14.6) scale(.9)">' + bloom(ORANGE, DEEP) + "</g>";

            var hairA =
                '<path class="ln-thin" style="fill:#2b1d1d" d="M-6.9 14 Q-12 17 -10.4 25 Q-8.4 25.2 -7.6 23 Q-8.6 19 -5.4 15.4 Z"/>' +
                '<path class="ln-thin" style="fill:#2b1d1d" d="M-7.5 14.6 Q-8.2 6.6 0 6.8 Q8.2 6.6 7.5 13.4 Q3.6 9.8 0 10.2 Q-3.4 9.8 -7.5 14.6 Z"/>' +
                '<g transform="translate(-2.4 8.2) scale(.62)">' + bloom(ORANGE, DEEP) + "</g>";
            var hairB =
                '<path class="ln-thin" style="fill:#6b3f26" d="M-7.5 14.6 Q-8.2 5.8 0 6 Q8.2 5.8 7.5 13.2 Q3.6 9.6 0 10 Q-3.4 9.6 -7.5 14.6 Z"/>' +
                '<path class="ln-thin" style="fill:' + YELLOW + '" d="M-7.5 11.6 Q0 8.2 7.5 11.4 L7.4 13.6 Q0 10.4 -7.5 13.8 Z"/>' +
                '<path class="ln-thin" style="fill:' + YELLOW + '" d="M-7.2 12 L-11.6 9.6 L-10.6 14.6 Z"/>' +
                '<circle style="fill:' + MAGENTA + '" cx="-3.4" cy="11" r=".6"/><circle style="fill:' + MAGENTA + '" cx="0" cy="10.4" r=".6"/><circle style="fill:' + MAGENTA + '" cx="3.4" cy="10.9" r=".6"/>';
            var hairC =
                '<circle class="ln" style="fill:#1f1414;stroke-width:1.1" cx="-2.6" cy="6.2" r="3.2"/>' +
                '<path class="ln-thin" style="fill:#1f1414" d="M-7.5 14.4 Q-8.2 7.2 0 7.4 Q8.2 7.2 7.5 13.2 Q3.6 9.8 0 10.2 Q-3.4 9.8 -7.5 14.4 Z"/>' +
                '<g transform="translate(1.6 7.6) scale(.55)">' + bloom(MAGENTA, YELLOW) + "</g>";
            var hairD =
                '<path class="ln-thin" style="fill:#5a3320" d="M-8.2 15 Q-10.8 8 -5 4.8 Q0 2.4 5.2 5 Q9.6 8 7.8 13.2 Q3.8 9.6 0 10.2 Q-3.6 9.6 -8.2 15 Z"/>' +
                '<path class="ln-thin" style="fill:' + MAGENTA + '" d="M-7.6 10.6 Q0 8.4 7.6 10.8 L7.5 12.6 Q0 10.4 -7.6 12.8 Z"/>' +
                '<circle style="fill:' + YELLOW + '" cx="-3.2" cy="10.4" r=".6"/><circle style="fill:' + YELLOW + '" cx=".4" cy="9.9" r=".6"/><circle style="fill:' + YELLOW + '" cx="3.8" cy="10.5" r=".6"/>';

            // The dancer's swirling skirt: three bands that flare out from the waist (it sways a little all the time).
            var skirt = '<g class="a-sway" style="--amp:2.4deg;--o:50% 0%">' +
                '<path class="ln" style="fill:' + MAGENTA + '" d="M-6.8 35.2 L6.8 35.2 L11.5 45.6 Q7.7 47.4 3.9 45.8 Q0 47.6 -3.9 45.8 Q-7.7 47.4 -11.5 45.6 Z"/>' +
                '<path class="ln-thin" style="fill:' + ORANGE + '" d="M-8.3 38.6 L8.3 38.6 L9.6 41.4 L-9.6 41.4 Z"/>' +
                '<path class="ln-thin" style="fill:' + TEAL + '" d="M-10.5 43.4 L10.5 43.4 L11.4 45.5 Q7.7 47.3 3.9 45.8 Q0 47.5 -3.9 45.8 Q-7.7 47.3 -11.4 45.5 Z"/>' +
                '<circle style="fill:' + YELLOW + '" cx="-3.2" cy="36.8" r=".6"/><circle style="fill:' + YELLOW + '" cx="1.6" cy="37" r=".6"/><circle style="fill:' + YELLOW + '" cx="4.6" cy="36.6" r=".5"/>' +
                "</g>";

            // The guitar lies across the guitarist (it is part of the kid, so it goes wherever the kid goes). Drawn around its own center.
            var guitar = '<g transform="translate(3 33.5)"><g class="hp-pv hp-guitar"><g transform="rotate(-26)">' +
                '<rect class="ln-thin" style="fill:#8a5a35;stroke-width:.8" x="4" y="-1.3" width="18" height="2.6"/>' +
                '<rect class="ln" style="fill:#5a3a22;stroke-width:.9" x="21.4" y="-2.2" width="5.2" height="4.4" rx="1"/>' +
                '<ellipse class="ln" style="fill:#f2a82e;stroke-width:1.1" cx="3.6" cy="0" rx="4.4" ry="4.3"/>' +
                '<ellipse class="ln" style="fill:#f2a82e;stroke-width:1.1" cx="-3" cy="0" rx="6.2" ry="5.3"/>' +
                '<ellipse style="fill:#f2a82e" cx="1.2" cy="0" rx="2.5" ry="2.9"/>' +
                '<circle class="ln-dot hp-hole" cx="-.6" cy="0" r="1.6"/>' +
                '<path class="ln-thin" style="stroke-width:.8" d="M-6.4 -1.9 L-6.4 1.9"/>' +
                "</g></g></g>";

            var inner =
                '<g class="hp-strand">' + strand + "</g>" +
                rug +
                kit.at(14, 1, 1, plant()) + kit.at(406, 1, -1, plant()) +
                kit.sparkle(128, 12, .7, 0) + kit.sparkle(300, 10, .6, 2.3) + kit.sparkle(338, 18, .7, 4) + kit.sparkle(84, 22, .55, 1.4) +

                // the maraca kid (far left, faces the circle)
                kit.kid(48, { id: "A", dir: 1, coat: MAGENTA, pants: "#2f4b8f", skin: c.skin3, mitt: c.skin3, hat: hairA, bob: true, bobDelay: .6,
                    front: { a: 98, item: maraca(ORANGE, "#fff3c4", -55) }, back: { a: 62, item: maraca(TEAL, "#ffffff", -88) } }) +

                // the guitarist: the back arm holds the neck, the front arm strums
                kit.kid(170, { id: "B", dir: 1, coat: TEAL, pants: "#6b3f2a", skin: c.skin2, mitt: c.skin2, hat: hairB + guitar,
                    front: { a: 14, len: 9.6 }, back: { a: 75, len: 13.4 } }) +

                // the dancer on the rug
                kit.kid(252, { id: "C", dir: -1, coat: "#ffc83a", pants: "#7b4fc9", skin: c.skin4, mitt: c.skin4, hat: hairC + skirt, bob: true, bobDelay: 1.3,
                    front: { a: 96 }, back: { a: 74 } }) +

                // the one who tosses marigolds and banners (far right)
                kit.kid(364, { id: "D", dir: -1, coat: PURPLE, pants: "#2f6fe0", skin: c.skin1, mitt: c.skin1, hat: hairD, stance: "wide",
                    front: { a: 104, item: flowerHeld }, back: { a: 30 } });

            return kit.svg(inner);
        },

        // Every action is chosen at random after a short random pause, and several run at once, so it never settles into a loop.
        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var all = [A, B, C, D];
            all.forEach(function (kid) { kid.base = kid.facing; });
            // how far each kid may run from its spot (the rooms never overlap, so nobody ever runs into anybody)
            var room = { A: [38, 112], B: [150, 176], C: [230, 264], D: [312, 380] };
            var panels = scene.querySelectorAll(".hp-p"), plants = scene.querySelectorAll(".hp-plant");

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }

            // Mark kids busy while a job runs (and always free them again, even if the job fails).
            function busyWhile(kids, job) {
                kids.forEach(function (kid) { kid.busy = true; });
                function free() { kids.forEach(function (kid) { kid.busy = false; }); }
                var work;
                try { work = job(); } catch (error) { free(); throw error; }
                return Promise.resolve(work).then(free, function (error) { free(); throw error; });
            }

            // Where something thrown may come down: on the heatmap, in the open stretch beside this kid, so it never passes through anybody.
            function pickLanding(kid, box, prefer) {
                var lo = Math.max(14, box.left + 12), hi = Math.min(406, box.right - 12);
                var left = lo, right = hi;
                all.forEach(function (other) {
                    if (other === kid) { return; }
                    if (other.x < kid.x) { left = Math.max(left, other.x + 18); } else { right = Math.min(right, other.x - 18); }
                });
                var spans = [];
                if (kid.x - 14 - left >= 14) { spans.push([left, kid.x - 14]); }
                if (right - (kid.x + 14) >= 14) { spans.push([kid.x + 14, right]); }
                if (!spans.length) { return kid.x + api.rand(-8, 8); }
                var span;
                if (spans.length === 1) { span = spans[0]; }
                else if (api.chance(.7)) { span = prefer > 0 ? spans[1] : spans[0]; }
                else { span = prefer > 0 ? spans[0] : spans[1]; }
                return api.rand(span[0] + 3, Math.max(span[0] + 4, span[1] - 3));
            }

            // The burst of color where something comes down on the heatmap.
            function landing(x, y, o) {
                o = o || {};
                var color = o.color || api.pick(WARM), radius = o.radius || 62;
                api.puff(x, y - 2, { grow: o.big ? 2.4 : 1.8, html: dots(color) });
                api.burst(x, y - 2, { n: o.n || 7, colors: WARM, speed: [24, o.big ? 70 : 52], gravity: 110, ms: 800, size: [.8, 1.5] });
                api.flash(x, y, { color: color, radius: radius, peak: o.peak || .8, ms: 1250 });
                if (o.big) { api.sleep(200).then(function () { api.flash(x, y, { color: api.pick(WARM), radius: radius * 1.5, peak: .5, ms: 1300, spread: 5 }); }); }
            }

            // A little spray of petals thrown up from a point (they fall back near it).
            function petalBurst(x, y, n) {
                [ORANGE, YELLOW, MAGENTA].forEach(function (color) {
                    api.burst(x, y, { n: Math.max(2, Math.round(n / 3)), html: petal(color), speed: [24, 62], gravity: 90, ms: 950, angle: [-165, -15] });
                });
            }

            // The strand of papel picado ripples outward from where something just happened, and the marigolds shiver.
            function shake(x, power) {
                var k = power || 1;
                Array.prototype.forEach.call(panels, function (panel) {
                    var px = parseFloat(panel.getAttribute("data-px")) || 0;
                    var side = (api.chance(.5) ? 1 : -1) * api.rand(9, 17) * k;
                    api.play(panel, [{ transform: "rotate(" + side + "deg)", offset: .25 }, { transform: "rotate(" + (-side * .7) + "deg)", offset: .5 },
                        { transform: "rotate(" + (side * .4) + "deg)", offset: .75 }], { duration: 1300, delay: Math.min(900, Math.abs(px - x) * 3.2), easing: "ease-in-out" });
                });
                Array.prototype.forEach.call(plants, function (plant) {
                    api.play(plant, [{ transform: "rotate(" + (3.4 * k) + "deg)", offset: .25 }, { transform: "rotate(" + (-2.6 * k) + "deg)", offset: .55 }, { transform: "rotate(" + (1.2 * k) + "deg)", offset: .8 }],
                        { duration: 1100, easing: "ease-in-out" });
                });
            }

            // Someone who is free joins in with a hop or a cheer.
            function cheerSome(count, except) {
                var free = idle(all).filter(function (kid) { return kid !== except; });
                for (var i = 0; i < count && free.length; i++) {
                    var kid = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                    (function (k) { api.sleep(api.rand(60, 500)).then(function () { if (!k.busy) { return celebrate(k); } }); })(kid);
                }
            }

            // A kid spins on the spot (an even number of turns, so it ends facing the way it started).
            function twirl(kid, flips) {
                var chain = Promise.resolve();
                for (var i = 0; i < flips; i++) { chain = chain.then(function () { return kid.face(-kid.facing); }); }
                return chain;
            }

            // ---- confetti, petals and flowers tossed up so that they come down on the heatmap ----
            function shower(kid, n) {
                var box = api.heat();
                if (!box) { return Promise.resolve(); }
                var jobs = [];
                for (var i = 0; i < n; i++) {
                    jobs.push(api.sleep(i * api.rand(50, 110)).then(function () {
                        var from = kid.point("hand");
                        var x = pickLanding(kid, box, kid.facing);
                        var to = [x, box.top + api.rand(4, 26)];
                        var color = api.pick(PAPER), roll = Math.random();
                        var html = roll < .45 ? confetti(color) : roll < .85 ? petal(api.pick([ORANGE, YELLOW, MAGENTA, CORAL])) : bloom(ORANGE, DEEP);
                        return api.fly({ from: [from.x, from.y - 3], to: to, lift: api.rand(20, 40), ms: api.rand(850, 1450), html: html, spin: api.rand(-600, 600) }).then(function () {
                            landing(to[0], to[1], { color: roll < .45 ? color : ORANGE, n: 3, radius: 52, peak: .8 });
                        });
                    }));
                }
                return Promise.all(jobs);
            }

            // ---- the maracas ----
            function rattle(kid, ms) {
                Array.prototype.forEach.call(kid.el.querySelectorAll(".maraca"), function (maraca) {
                    var beat = api.rand(120, 170), swing = api.rand(24, 34);
                    api.play(maraca, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + (-swing) + "deg)", offset: .3 }, { transform: "rotate(" + swing + "deg)", offset: .7 }, { transform: "rotate(0deg)" }],
                        { duration: beat, iterations: Math.max(2, Math.round(ms / beat)), easing: "ease-in-out" });
                });
            }
            // Little bits of confetti shake out of the maracas.
            function sparks(kid, ms) {
                var until = performance.now() + ms;
                (function tick() {
                    if (performance.now() > until) { return; }
                    var heads = kid.el.querySelectorAll(".mh");
                    if (heads.length) {
                        var r = heads[Math.floor(Math.random() * heads.length)].getBoundingClientRect();
                        var p = api.toScene(r.left + r.width / 2, r.top + r.height / 2);
                        api.burst(p.x, p.y, { n: 3, colors: WARM, speed: [14, 40], gravity: 70, ms: 620, size: [.7, 1.2] });
                    }
                    api.sleep(api.rand(120, 220)).then(tick);
                })();
            }
            function playMaracas(kid) {
                var ms = api.rand(1500, 2600);
                var party = kid.dance(ms);
                rattle(kid, ms);
                sparks(kid, ms);
                return party.then(function () {
                    if (api.chance(.7)) {
                        shake(kid.x, .8);
                        return shower(kid, Math.round(api.rand(4, 7))).then(function () { cheerSome(1, kid); });
                    }
                    return kid.hop(9, 480);
                });
            }

            // ---- the guitar: the front arm strums, the guitar rocks, and music notes float out and come down on the heatmap ----
            function noteFly(kid) {
                var box = api.heat(), hole = kid.el.querySelector(".hp-hole");
                if (!box || !hole) { return Promise.resolve(); }
                var r = hole.getBoundingClientRect(), from = api.toScene(r.left + r.width / 2, r.top + r.height / 2);
                var to = [pickLanding(kid, box, kid.facing), box.top + api.rand(6, 24)];
                var color = api.pick(WARM);
                return api.fly({ from: [from.x, from.y - 2], to: to, lift: api.rand(30, 46), ms: api.rand(1000, 1500), html: note(color), spin: api.rand(-50, 50) }).then(function () {
                    landing(to[0], to[1], { color: color, n: 4, radius: 56, peak: .85 });
                });
            }
            function playGuitar(kid) {
                var arm = kid.el.querySelector(".kid-arm-f"), guitar = kid.el.querySelector(".hp-guitar"), squash = kid.el.querySelector(".kid-squash");
                var beats = Math.round(api.rand(5, 10)), beat = api.rand(250, 360), total = beats * beat;
                var swing = api.rand(13, 20);
                api.play(arm, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + (-swing) + "deg)", offset: .3 }, { transform: "rotate(" + (swing * .8) + "deg)", offset: .7 }, { transform: "rotate(0deg)" }],
                    { duration: beat, iterations: beats, easing: "ease-in-out" });
                api.play(guitar, [{ transform: "rotate(0deg)" }, { transform: "rotate(-3deg)", offset: .35 }, { transform: "rotate(2.4deg)", offset: .75 }, { transform: "rotate(0deg)" }],
                    { duration: beat * 2, iterations: Math.ceil(beats / 2), easing: "ease-in-out" });
                api.play(squash, [{ transform: "none" }, { transform: "translateY(-1.5px)", offset: .5 }, { transform: "none" }], { duration: beat, iterations: beats, easing: "ease-out" });
                var notes = Math.round(api.rand(2, 4)), jobs = [];
                for (var i = 0; i < notes; i++) { jobs.push(api.sleep(api.rand(beat, Math.max(beat + 100, total - 200))).then(function () { return noteFly(kid); })); }
                return api.sleep(total).then(function () { return Promise.all(jobs); }).then(function () { if (api.chance(.35)) { shake(kid.x, .6); } });
            }

            // ---- the dancer: glides along the rug, dances, twirls, and throws a handful of petals and confetti ----
            function danceOnRug(kid) {
                var span = room.C, dest = api.rand(span[0], span[1]);
                var glide = Math.abs(dest - kid.x) > 14 ? kid.run(dest, { speed: api.rand(50, 80) }) : Promise.resolve();
                return glide.then(function () {
                    var ms = api.rand(1900, 3200);
                    var party = kid.dance(ms);
                    var spin = api.sleep(api.rand(300, ms - 1000)).then(function () { return twirl(kid, api.chance(.5) ? 4 : 6); });
                    return Promise.all([party, spin]);
                }).then(function () {
                    if (api.chance(.8)) {
                        shake(kid.x, 1);
                        petalBurst(kid.x, 34, 9);
                        return shower(kid, Math.round(api.rand(5, 8))).then(function () { cheerSome(api.chance(.5) ? 2 : 1, kid); });
                    }
                    return kid.hop(9, 480);
                }).then(function () { return kid.face(kid.base); });
            }

            // ---- the tosser: a marigold, or now and then a little papel picado banner, flies up and lands on the heatmap ----
            function tossThing(kid, kind) {
                var box = api.heat();
                if (!box) { return Promise.resolve(); }
                var x = pickLanding(kid, box, kid.facing);
                return kid.face(x > kid.x ? 1 : -1).then(function () {
                    var release;
                    var released = new Promise(function (resolve) { release = resolve; });
                    var swing = kid.throwBall({ ms: 950, onRelease: release });
                    return released.then(function () {
                        var hand = kid.point("hand");
                        var to = [x, box.top + api.rand(6, 24)];
                        var flag = kind === "banner";
                        var flight = api.fly({ from: [hand.x, hand.y], to: to, lift: api.rand(28, 40), ms: 950 + Math.abs(x - hand.x) * 2.2,
                            html: flag ? banner() : bloom(ORANGE, DEEP), spin: flag ? api.rand(-70, 70) : api.rand(360, 720) }).then(function () {
                            if (flag) {
                                api.puff(to[0], to[1] - 3, { html: banner(), grow: 1.5, ms: 1800 });
                                [MAGENTA, ORANGE, TEAL].forEach(function (color, i) {
                                    api.sleep(i * 120).then(function () { api.flash(to[0] + (i - 1) * 14, to[1], { color: color, radius: 72, peak: .9, ms: 1300 }); });
                                });
                                api.burst(to[0], to[1] - 2, { n: 12, colors: PAPER, speed: [30, 74], gravity: 110, ms: 900, size: [.9, 1.6] });
                            } else {
                                landing(to[0], to[1], { color: ORANGE, big: true, radius: 100, peak: .9, n: 12 });
                                petalBurst(to[0], to[1] - 2, 9);
                            }
                            shake(to[0], flag ? 1.3 : 1);
                            cheerSome(api.chance(.5) ? 2 : 1, kid);
                        });
                        return swing.then(function () { return flight; });
                    });
                }).then(function () { return api.chance(.6) ? kid.hop(8, 460) : null; })
                  .then(function () { return api.sleep(api.rand(100, 320)); })
                  .then(function () { return kid.scoop(800); })
                  .then(function () { return kid.face(kid.base); });
            }

            // ---- actions ----
            function celebrate(kid) {
                return busyWhile([kid], function () {
                    var roll = Math.random();
                    if (kid === B) { return kid.hop(9, 520).then(function () { return api.chance(.5) ? kid.hop(9, 520) : null; }); }
                    if (kid === A) { rattle(kid, 1100); }
                    return roll < .4 ? kid.hop(9, 520) : roll < .8 ? kid.cheer(1200) : kid.wave(1500);
                });
            }
            function maracaParty(kid) { return busyWhile([kid], function () { return playMaracas(kid); }); }
            function strum(kid) { return busyWhile([kid], function () { return playGuitar(kid); }); }
            function rugDance(kid) { return busyWhile([kid], function () { return danceOnRug(kid); }); }
            function toss(kid, kind) { return busyWhile([kid], function () { return tossThing(kid, kind); }); }

            // A kid sprints in to join the circle, joins in, and (sometimes after a dash to the far end) runs home.
            function join(kid) {
                var span = room[kid.id];
                return busyWhile([kid], function () {
                    var inward = kid.base > 0 ? span[1] : span[0], outward = kid.base > 0 ? span[0] : span[1];
                    var speed = function () { return api.rand(95, 125); };
                    return kid.run(inward - kid.base * api.rand(0, 8), { speed: speed() }).then(function () {
                        if (kid === A) { return playMaracas(kid); }
                        return api.chance(.65) ? tossThing(kid, api.chance(.3) ? "banner" : "flower") : kid.cheer(1200);
                    }).then(function () { return api.sleep(api.rand(80, 300)); })
                      .then(function () { return api.chance(.35) ? kid.run(outward + kid.base * api.rand(0, 8), { speed: speed() }) : null; })
                      .then(function () { return kid.run(kid.home, { speed: speed() }); })
                      .then(function () { return kid.face(kid.base); });
                });
            }

            // A spin that kicks up petals, and a handful of them rain down on the heatmap.
            function spinAction() {
                var kids = idle([A, C, D]);
                if (!kids.length) { return null; }
                var kid = api.pick(kids);
                return busyWhile([kid], function () {
                    var turns = twirl(kid, api.chance(.5) ? 4 : 6);
                    var jump = kid.hop(10, 700);
                    petalBurst(kid.x, 36, 9);
                    return Promise.all([turns, jump]).then(function () {
                        shake(kid.x, .7);
                        return shower(kid, Math.round(api.rand(3, 6)));
                    }).then(function () { return kid.face(kid.base); });
                });
            }

            // A single marigold petal drifts down from the paper flags, slowly, and lights a square or two where it lands.
            function drift() {
                var box = api.heat();
                if (!box) { return null; }
                var lo = Math.max(24, box.left + 14), hi = Math.min(400, box.right - 14);
                function clearOf(px) {
                    return all.every(function (kid) { return !(px > kid.x - 20 && px < kid.x + (kid === B ? 42 : 20)); });
                }
                for (var tries = 0; tries < 10; tries++) {
                    var x = api.rand(lo, hi), end = x + api.rand(-30, 30);
                    if (!clearOf(x) || !clearOf(end) || !clearOf((x + end) / 2)) { continue; }
                    var color = api.pick([ORANGE, YELLOW, MAGENTA, CORAL]);
                    var to = [end, box.top + api.rand(4, 24)];
                    var count = api.chance(.35) ? 2 : 1;
                    for (var n = 0; n < count; n++) {
                        (function (delay, dx) {
                            api.sleep(delay).then(function () {
                                var target = [to[0] + dx, to[1]];
                                return api.fly({ from: [x + dx, -3], to: target, lift: 2, ms: api.rand(2600, 4200), html: petal(color), spin: api.rand(-500, 500) }).then(function () {
                                    landing(target[0], target[1], { color: color, n: 2, radius: 46, peak: .6 });
                                });
                            });
                        })(n * 420, n * api.rand(8, 14));
                    }
                    return Promise.resolve(true);
                }
                return null;
            }

            // Everybody at once: the whole circle plays, dances and tosses together.
            function finale() {
                if (idle(all).length < 3) { return null; }
                shake(210, 1.4);
                [[A, maracaParty], [B, strum], [C, rugDance], [D, function (kid) { return toss(kid, api.chance(.4) ? "banner" : "flower"); }]].forEach(function (pair) {
                    api.sleep(api.rand(0, 600)).then(function () { if (!pair[0].busy) { return pair[1](pair[0]); } });
                });
                return Promise.resolve(true);
            }

            var actions = [
                { w: 14, go: function () { return A.busy ? null : maracaParty(A); } },
                { w: 14, go: function () { return B.busy ? null : strum(B); } },
                { w: 14, go: function () { return C.busy ? null : rugDance(C); } },
                { w: 13, go: function () { return D.busy ? null : toss(D, api.chance(.28) ? "banner" : "flower"); } },
                { w: 15, go: function () { var runners = idle([A, D]); return runners.length ? join(api.pick(runners)) : null; } },
                { w: 8, go: spinAction },
                { w: 10, go: function () { var free = idle(all); return free.length ? celebrate(api.pick(free)) : null; } },
                { w: 14, go: drift },
                { w: 4, go: finale }
            ];

            // Pick an action by weight; if it cannot start right now (its kid is busy), try the next one.
            function choose() {
                var pool = actions.slice();
                while (pool.length) {
                    var total = pool.reduce(function (sum, action) { return sum + action.w; }, 0), roll = Math.random() * total, index = 0;
                    while (index < pool.length - 1 && roll >= pool[index].w) { roll -= pool[index].w; index++; }
                    var result = pool.splice(index, 1)[0].go();
                    if (result) { return result; }
                }
                return null;
            }

            return api.loop(choose, [650, 1700]);
        }
    });
})();
