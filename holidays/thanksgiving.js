/*
  holidays/thanksgiving.js: the ten days up to the fourth Thursday of November.
  Scene: a cozy harvest yard. A corn stalk, a rake and pumpkins on the left, a big pile of leaves in the middle, a friendly turkey on
  the right. Three kids (one in a paper turkey hat, one in a paper pilgrim hat) sprint across the yard and leap into the leaf pile in
  a burst of leaves, scoop up handfuls and toss them so they land on the heatmap and light squares orange, red and gold, cheer, and
  now and then the turkey wanders over, flaps, and a kid ducks (or gets chased, or runs after it). Every action is picked at random
  with short random gaps and several things overlap, so it never settles into a visible loop.
  Background: slow falling autumn leaves.
*/
(function () {
    var LEAVES = ["#f28c28", "#e0452f", "#f5b930", "#b5632a", "#d9772b"];
    var MAPLE = [[0, -28], [6, -14], [17, -19], [14, -4], [27, -2], [16, 9], [20, 20], [5, 15], [0, 28], [-5, 15], [-20, 20], [-16, 9], [-27, -2], [-14, -4], [-17, -19], [-6, -14]];

    function f(n) { return Math.round(n * 100) / 100; }
    function lcg(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    function mapleD(s) {
        return "M" + MAPLE.map(function (p) { return f(p[0] * s) + " " + f(p[1] * s); }).join(" L") + " Z";
    }
    // One leaf drawn around 0,0: kind 0 = oval leaf with a vein, 1 = maple. s = size factor, rot = turn in degrees.
    function leafHtml(color, kind, s, rot) {
        s = s || 1;
        var d = kind === 1 ? mapleD(.165 * s) : "M0 " + f(-4.6 * s) + " Q" + f(3.4 * s) + " 0 0 " + f(4.6 * s) + " Q" + f(-3.4 * s) + " 0 0 " + f(-4.6 * s) + " Z";
        var vein = kind === 1 ? "" : '<path class="ln-thin" style="stroke-width:.45" d="M0 ' + f(-3.4 * s) + ' L0 ' + f(5.2 * s) + '"/>';
        return '<g transform="rotate(' + Math.round(rot || 0) + ')"><path class="ln-thin" style="fill:' + color + ';stroke-width:.65" d="' + d + '"/>' + vein + "</g>";
    }

    // A paper turkey hat: a headband with a fan of feathers.
    function turkeyHat() {
        var cols = ["#d9462f", "#f28c28", "#f5b930", "#b5632a", "#d9462f"], angles = [-50, -25, 0, 25, 50], out = "";
        angles.forEach(function (a, i) {
            out += '<g transform="translate(0 10.6) rotate(' + a + ')"><path class="ln-thin" style="fill:' + cols[i] + '" d="M0 0 Q-2.6 -3.4 -1.7 -7.2 Q0 -8.8 1.7 -7.2 Q2.6 -3.4 0 0 Z"/></g>';
        });
        return out + '<rect class="ln" style="fill:#f5c542" x="-7.9" y="9.6" width="15.8" height="3.2" rx="1"/>' +
            '<circle class="ln-dot" cx="1.2" cy="11.2" r=".7"/><circle class="ln-dot" cx="-2.4" cy="11.2" r=".7"/>';
    }
    // A paper pilgrim hat: tall dark crown, a band and a gold buckle.
    function pilgrimHat() {
        return '<path class="ln-hat" d="M-5 9.2 L-4.2 2.2 Q0 .8 4.2 2.2 L5 9.2 Z"/>' +
            '<rect x="-4.7" y="6" width="9.4" height="2.1" fill="#8a93a8"/>' +
            '<ellipse class="ln-hat" cx="0" cy="9.4" rx="9.4" ry="1.9"/>' +
            '<rect class="ln" style="fill:#f5c542" x="-1.7" y="5.5" width="3.4" height="3" rx=".5"/>' +
            '<rect x="-.8" y="6.4" width="1.6" height="1.2" fill="#8a93a8"/>';
    }

    window.PortfolioHoliday.define("thanksgiving", {
        label: "Thanksgiving",

        cells: ["#f28c28", "#e0452f", "#f5b930", "#a5622f"],
        cellCount: 12,

        // The heatmap itself wears the harvest: cream, pale apricot, orange, brown, red and gold.
        heat: {
            light: ["#f7f0e4", "#f8d9a8", "#f2a037", "#b5632a", "#e0452f", "#f5b930"],
            dark: ["#221b17", "#5a3a1c", "#d9812a", "#8f4f22", "#c93d29", "#d9a012"]
        },

        glow: {
            light: ["rgba(242, 140, 40, .08)", "rgba(224, 69, 47, .06)", "rgba(245, 185, 48, .07)", "rgba(165, 98, 47, .06)"],
            dark: ["rgba(242, 140, 40, .13)", "rgba(224, 69, 47, .11)", "rgba(245, 185, 48, .1)", "rgba(190, 112, 56, .1)"]
        },

        // Autumn leaves: few, slow, turning as they fall.
        ambient: {
            count: { divisor: 17000, min: 28, max: 48, mobileMin: 14, mobileMax: 22 },
            wind: .55,
            kinds: [
                { shape: "maple", colors: ["#e8602a", "#d63a2f", "#f0a21c", "#c27228"], weight: 5, size: [15, 25], speed: [19, 31], alpha: [.5, .78], sway: [10, 22], spin: .9, tumble: true, depth: .7 },
                { shape: "leaf", colors: ["#e8602a", "#d63a2f", "#f0a21c", "#c27228", "#a5622f"], weight: 6, size: [13, 21], speed: [17, 29], alpha: [.5, .78], sway: [10, 22], spin: .8, tumble: true, depth: .65 }
            ]
        },

        css: ".holiday-scene { --hs-stick: #7b4f2b; --hs-wood: #c98c52; --hs-corn: #5fae4e; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-stick: #b17a48; --hs-wood: #d89a60; --hs-corn: #62bb52; }\n" +
            ".tg-pile { transform-box: fill-box; transform-origin: 50% 100%; }\n" +
            "@keyframes tk-peck { 0%, 84%, 100% { transform: none; } 88% { transform: translate(1.4px, 2.2px) rotate(12deg); } 92% { transform: none; } 95% { transform: translate(1px, 1.6px) rotate(9deg); } }\n" +
            "@media (prefers-reduced-motion: no-preference) { .tk-peck { transform-origin: 7px 33px; animation: tk-peck 5.4s ease-in-out infinite; } }",

        scene: function (kit) {
            var c = kit.c;

            // ---- corn stalk ----
            function cornLeaf(y, side, k) {
                var d = "M0 " + y + " Q" + f(side * 7 * k) + " " + f(y - 12 * k) + " " + f(side * 17 * k) + " " + f(y - 5 * k) + " Q" + f(side * 8 * k) + " " + f(y - 5 * k) + " 0 " + f(y + 3 * k) + " Z";
                return '<g class="a-sway" style="--o:' + (side < 0 ? "100%" : "0%") + ' 100%;--amp:2.6deg"><path class="ln-thin" style="fill:var(--hs-corn)" d="' + d + '"/></g>';
            }
            function ear(x, y, a) {
                return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' +
                    '<path class="ln-thin" style="fill:#f5c542" d="M0 0 Q4.4 -5 3 -13 Q0 -16 -3 -13 Q-4.4 -5 0 0 Z"/>' +
                    '<path class="ln-thin" style="stroke-width:.5" d="M-2.2 -4 L2.2 -4 M-2.8 -7.5 L2.8 -7.5 M-2.2 -11 L2.2 -11"/>' +
                    '<path class="ln-thin" style="fill:#6fb85a" d="M0 0 Q-6 -3 -4.6 -10 Q-1.2 -5.4 0 -6.4 Q1.2 -5.4 4.6 -10 Q6 -3 0 0 Z"/></g>';
            }
            var corn =
                '<path class="ln-limb-ink" style="stroke-width:4" d="M0 50 L0 5"/><path class="ln-limb" style="stroke:var(--hs-corn);stroke-width:2.2" d="M0 50 L0 5"/>' +
                cornLeaf(45, -1, 1) + cornLeaf(43, 1, .9) + cornLeaf(32, -1, .85) + cornLeaf(30, 1, 1) + cornLeaf(19, -1, .7) + cornLeaf(17, 1, .65) +
                ear(1.2, 28, 22) + ear(-1.2, 18, -24) +
                '<path class="ln-thin" style="stroke:#c9a032" d="M0 7 L-3.4 .4 M0 7 L0 -1.4 M0 7 L3.4 .4"/>';

            // ---- rake, leaning on the corn ----
            var rake =
                '<path class="ln-limb-ink" style="stroke-width:3.4" d="M39 45.6 L20 8"/><path class="ln-limb" style="stroke:var(--hs-stick);stroke-width:1.8" d="M39 45.6 L20 8"/>' +
                '<rect class="ln" style="fill:#9aa3b0" x="31" y="44.6" width="16" height="2.4" rx=".8"/>' +
                '<path class="ln-thin" style="stroke-width:1.1" d="M32.2 47 L31.6 50.4 M35.8 47 L35.5 50.6 M39.4 47 L39.4 50.7 M43 47 L43.3 50.6 M46.2 47 L46.8 50.4"/>';

            // ---- pumpkins ----
            function pumpkin(rx, ry) {
                var cy = 50 - ry;
                return '<ellipse class="ln" style="fill:#f28c28" cx="0" cy="' + f(cy) + '" rx="' + rx + '" ry="' + ry + '"/>' +
                    '<path class="ln-thin" d="M' + f(-rx * .38) + ' ' + f(cy - ry * .96) + ' Q' + f(-rx * .82) + ' ' + f(cy) + ' ' + f(-rx * .38) + ' ' + f(cy + ry * .96) +
                    ' M' + f(rx * .38) + ' ' + f(cy - ry * .96) + ' Q' + f(rx * .82) + ' ' + f(cy) + ' ' + f(rx * .38) + ' ' + f(cy + ry * .96) + '"/>' +
                    '<path class="ln" style="fill:#7a8f3a" d="M-1.2 ' + f(cy - ry + .4) + ' Q-1.4 ' + f(cy - ry - 4) + ' 1.8 ' + f(cy - ry - 5.4) + ' L3.2 ' + f(cy - ry - 4) + ' Q1.5 ' + f(cy - ry - 2.4) + ' 1.7 ' + f(cy - ry + .4) + ' Z"/>' +
                    '<path class="ln-thin" style="stroke:#4c7b2b" d="M2 ' + f(cy - ry - .4) + ' Q6 ' + f(cy - ry - 3) + ' 8 ' + f(cy - ry - 1) + '"/>';
            }

            // ---- the pile of leaves: a back mound (behind the kids) and a lower front mound (in front, so a kid in the pile is waist-deep) ----
            var rnd = lcg(11);
            function top(x, h, w) { var u = (x - 160) / w; return 50 - h * Math.pow(Math.max(0, 1 - u * u), .6); }
            function scatter(count, x0, x1, h, w, yMax) {
                var out = "";
                for (var i = 0; i < count; i++) {
                    var x = x0 + rnd() * (x1 - x0), ymin = top(x, h, w) + 2.4;
                    if (ymin > yMax - 1) { continue; }
                    var y = ymin + rnd() * (yMax - ymin);
                    out += '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(.85 + rnd() * .5) + ')">' +
                        leafHtml(LEAVES[Math.floor(rnd() * LEAVES.length)], rnd() < .28 ? 1 : 0, 1, rnd() * 360) + "</g>";
                }
                return out;
            }
            var backPts = [], x;
            for (x = 126; x <= 194; x += 4) { backPts.push(x + " " + f(top(x, 27, 34) + (rnd() - .5) * 1.3)); }
            var frontPts = [];
            for (x = 134; x <= 188; x += 3) { frontPts.push(x + " " + f(top(x, 13, 27) + (rnd() - .5) * .9)); }
            var pileBack = '<g class="tg-pile tg-pile-back"><path class="ln" style="fill:#d4902f" d="M126 50 L' + backPts.join(" L") + ' L194 50 Z"/>' + scatter(26, 129, 191, 27, 34, 48) + "</g>";
            var pileFront = '<g class="tg-pile tg-pile-front"><path style="fill:#c47a28" d="M134 50 L' + frontPts.join(" L") + ' L188 50 Z"/>' +
                '<path class="ln-thin" style="stroke-width:1.3" d="M134 50 L' + frontPts.join(" L") + ' L188 50"/>' + scatter(18, 137, 185, 13, 27, 49) + "</g>";

            // ---- the turkey: friendly, round, with a big fan of colored feathers ----
            var feathers = "", fcols = ["#c9432f", "#f28c28", "#f5b930", "#a8602b", "#e0702b", "#f5b930"], fangles = [-95, -72, -49, -26, -3, 18];
            fangles.forEach(function (a, i) {
                feathers += '<g transform="rotate(' + a + ')"><path class="ln-thin" style="fill:' + fcols[i] + '" d="M0 0 Q-5.4 -9 -3.6 -19 Q0 -23.5 3.6 -19 Q5.4 -9 0 0 Z"/>' +
                    '<ellipse cx="0" cy="-16.5" rx="1.9" ry="3.2" fill="' + kit.lighten(fcols[i], .45) + '"/></g>';
            });
            var turkeyLeg = '<path class="ln-limb-ink" style="stroke-width:3.2" d="M0 0 L0 3.2"/><path class="ln-limb" style="stroke:#f28c28;stroke-width:1.6" d="M0 0 L0 3.2"/>' +
                '<path class="ln" style="fill:#f28c28;stroke-width:1" d="M-2.8 3.2 L2.6 3.2 L3.4 4.6 L-3.2 4.6 Z"/>';
            var turkey =
                '<g class="tk-flip" style="transform-origin:0 0;transform:scaleX(1)"><g class="tk-hop">' +
                '<g transform="translate(-2.6 46.4)"><g class="tk-leg-a">' + turkeyLeg + '</g></g>' +
                '<g transform="translate(3.6 46.4)"><g class="tk-leg-b">' + turkeyLeg + '</g></g>' +
                '<g class="tk-body" style="transform-origin:0 50px">' +
                '<g transform="translate(-7.5 37)"><g class="tk-fan"><g class="a-pivot a-sway" style="--amp:3.5deg">' + feathers + '</g></g></g>' +
                '<ellipse class="ln" style="fill:#a8683a" cx="0" cy="38.6" rx="10.8" ry="9"/>' +
                '<ellipse class="ln-thin" style="fill:#c98f58" cx="3.6" cy="41" rx="5.6" ry="5.4"/>' +
                '<g transform="translate(-1.5 36)"><g class="tk-wing"><path class="ln-thin" style="fill:#7d4a28" d="M0 0 Q-9.5 .5 -10 8.5 Q-4.5 11.5 3.2 6.2 Q4.2 1 0 0 Z"/>' +
                '<path class="ln-thin" style="stroke-width:.6" d="M-3 3.6 Q-5.5 5 -6 7.6 M-.5 4 Q-2 6 -2 8"/></g></g>' +
                '<g class="tk-head"><g class="tk-peck">' +
                '<path class="ln-limb-ink" style="stroke-width:6" d="M6.6 36 Q10.5 32 11.6 27"/><path class="ln-limb" style="stroke:#c98f58;stroke-width:4.2" d="M6.6 36 Q10.5 32 11.6 27"/>' +
                '<circle class="ln" style="fill:#d9a268" cx="12.4" cy="25" r="4.5"/>' +
                '<path class="ln-thin" style="fill:#e0452f" d="M10.4 21.2 Q9.4 18.6 11.4 18.4 Q13 18.8 12.4 21.4 Z"/>' +
                '<path class="ln-thin" style="fill:#f5b930" d="M16.2 24 L21 25.6 L16.2 27.2 Z"/>' +
                '<path class="ln-thin" style="fill:#e0452f" d="M16.2 27.4 Q17.6 31.6 14.6 30.8 Q13.8 28.8 14.4 27.8 Z"/>' +
                '<circle class="ln" style="fill:#fff" cx="13.8" cy="23.6" r="1.8"/><circle class="ln-dot" cx="14.3" cy="23.7" r=".9"/>' +
                '</g></g></g></g></g>';

            // little leaf in the hand of every kid, drawn at the hand (arm-local coordinates)
            function handLeaves(c1, c2) {
                return '<g transform="translate(0 12.8)">' + leafHtml(c1, 0, 1.15, -25) + '<g transform="translate(1.2 -1)">' + leafHtml(c2, 1, 1, 20) + "</g></g>";
            }

            var inner =
                kit.at(16, 1, 1, corn) +
                rake +
                kit.at(60, 1, 1, pumpkin(11.5, 9.5)) + kit.at(79, 1, 1, pumpkin(7.4, 6.2)) +
                pileBack +

                // A: paper turkey hat, runs and leaps in from the left
                kit.kid(108, { id: "A", dir: 1, coat: "#4fa36a", pants: "#7a5232", skin: c.skin1, hat: turkeyHat(),
                    front: { a: 70, item: handLeaves("#f28c28", "#e0452f") }, back: { a: 26 }, stance: "wide" }) +
                // B: paper pilgrim hat and a white collar, leaps in from the right
                kit.kid(214, { id: "B", dir: -1, coat: "#a0643a", pants: "#2f3a55", skin: c.skin3, scarf: "#ffffff", hat: pilgrimHat(),
                    front: { a: 70, item: handLeaves("#f5b930", "#d9772b") }, back: { a: 24 } }) +
                // C: knit cap, runs after the turkey, ducks when it flaps
                kit.kid(368, { id: "C", dir: -1, coat: "#f2a22e", pants: "#3a5ea8", skin: c.skin4, scarf: "#44c0c9", hat: kit.hats.beanie("#b8501f", "#f5c542"),
                    front: { a: 70, item: handLeaves("#e0452f", "#f5b930") }, back: { a: 28 }, stance: "wide" }) +

                '<g class="tk-mv">' + kit.at(292, 1.05, 1, turkey) + "</g>" +
                pileFront +
                kit.at(406, 1, 1, pumpkin(6.6, 5.6));

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C");
            if (!A || !B || !C) { return null; }
            var kids = [A, B, C];
            kids.forEach(function (kid) { kid.ready = true; kid.base = kid.facing; });
            var PILE = 160;
            // how far each kid may roam from home, and where the turkey may roam (kept apart so nobody walks through anybody)
            var span = { A: [90, 128], B: [196, 236], C: [348, 388] };
            var TR = [268, 326];
            var pileBusy = false;
            var wobbleParts = [scene.querySelector(".tg-pile-back"), scene.querySelector(".tg-pile-front")];

            // ---------------- helpers ----------------
            function pickN(list, n) {
                var copy = list.slice(), out = [];
                while (out.length < n && copy.length) { out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]); }
                return out;
            }
            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            // a spray of leaves of several colors
            function leafBurst(x, y, n, o) {
                o = o || {};
                var pieces = Math.max(3, Math.round(n / 2));
                for (var i = 0; i < pieces; i++) {
                    api.burst(x, y, {
                        n: 2, html: leafHtml(api.pick(LEAVES), api.chance(.3) ? 1 : 0, api.rand(.85, 1.2), api.rand(0, 360)),
                        angle: o.angle || [-165, -15], speed: o.speed || [34, 82], gravity: o.gravity || 150, ms: o.ms || api.rand(850, 1150)
                    });
                }
            }
            function wobblePile() {
                wobbleParts.forEach(function (el, i) {
                    if (!el) { return; }
                    api.play(el, [{ transform: "none" }, { transform: "scale(1.06,.92)", offset: .22 }, { transform: "scale(.98,1.04)", offset: .55 }, { transform: "none" }],
                        { duration: 760 + i * 80, easing: "ease-out" });
                });
            }
            function reload(kid) {
                return api.sleep(api.rand(120, 350)).then(function () { return kid.scoop(750); }).then(function () { kid.ready = true; });
            }

            // ---------------- the leaf toss: three leaves arc up and come down on the heatmap, each lighting squares in its own color ----------------
            function tossLeaves(kid) {
                var box = api.heat();
                if (!box) { return Promise.resolve(); }
                kid.ready = false;
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = kid.throwBall({ ms: 900, onRelease: release });
                return released.then(function () {
                    var hand = kid.point("hand");
                    var base = clamp(kid.x + kid.facing * api.rand(40, 170), box.left + 20, box.right - 20);
                    var colors = pickN(LEAVES, 3);
                    var flights = colors.map(function (color, i) {
                        return api.sleep(i * 120).then(function () {
                            var to = [clamp(base + api.rand(-28, 28), box.left + 10, box.right - 10), box.top + api.rand(6, 26)];
                            return api.fly({
                                from: [hand.x, hand.y], to: to, lift: api.rand(22, 36), ms: api.rand(950, 1300),
                                html: leafHtml(color, i === 1 ? 1 : 0, 1.35, 0), spin: api.rand(-620, 620)
                            }).then(function () {
                                api.puff(to[0], to[1] - 1, { html: leafHtml(color, 0, 1.3, api.rand(0, 360)), grow: 2.4, ms: 600 });
                                api.burst(to[0], to[1] - 2, { n: 4, html: leafHtml(color, i === 1 ? 1 : 0, .8, api.rand(0, 360)), speed: [16, 42], gravity: 80, ms: 760 });
                                api.flash(to[0], to[1], { color: color, radius: 92, peak: .92, ms: 1300 });
                            });
                        });
                    });
                    return Promise.all([swing, Promise.all(flights)]);
                }).then(function () { return api.chance(.55) ? kid.hop(9, 460) : null; }).then(function () { return reload(kid); });
            }
            function toss(kid) {
                kid.busy = true;
                return tossLeaves(kid).then(function () { kid.busy = false; });
            }

            // ---------------- the leap: sprint, jump, land in the pile in a burst of leaves, cheer, sometimes toss some leaves, jump out ----------------
            function leap(kid) {
                if (pileBusy || kid.busy) { return null; }
                pileBusy = true; kid.busy = true;
                var side = kid.base;
                var wind = clamp(kid.x - side * api.rand(8, 18), span[kid.id][0], span[kid.id][1]);
                return kid.run(wind, { speed: 62 })
                    .then(function () { return kid.run(PILE - side * 38, { speed: api.rand(96, 118) }); })
                    .then(function () {
                        var landX = PILE + api.rand(-8, 8), ms = 640;
                        var jump = kid.hop(18, ms);
                        var fly = kid.run(landX, { speed: Math.max(20, Math.abs(landX - kid.x) / (ms / 1000)), dust: false });
                        return Promise.all([jump, fly]);
                    })
                    .then(function () {
                        wobblePile();
                        api.puff(kid.x, 31, { html: leafHtml("#f5b930", 1, 1.6, 0) + leafHtml("#e0452f", 0, 1.5, 70), grow: 2.4, ms: 800 });
                        leafBurst(kid.x, 32, 16);
                        api.sleep(420).then(function () { leafBurst(kid.x + api.rand(-7, 7), 30, 9, { speed: [28, 64] }); });
                        return kid.cheer(1300);
                    })
                    .then(function () {
                        if (api.chance(.6)) { return kid.scoop(700).then(function () { kid.ready = true; return tossLeaves(kid); }); }
                        return null;
                    })
                    .then(function () {
                        var out = kid.hop(13, 560), run = kid.run(kid.home, { speed: api.rand(70, 95) });
                        api.sleep(120).then(function () { leafBurst(kid.x, 40, 6, { speed: [20, 46] }); });
                        return Promise.all([out, run]);
                    })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { pileBusy = false; kid.busy = false; });
            }

            // ---------------- sprint out and back ----------------
            function dash(kid) {
                if (kid.busy) { return null; }
                kid.busy = true;
                var s = span[kid.id], dest = api.rand(s[0], s[1]);
                if (Math.abs(dest - kid.x) < 20) { dest = kid.x - s[0] > s[1] - kid.x ? s[0] : s[1]; }
                return kid.run(dest, { speed: api.rand(72, 100) }).then(function () {
                    var roll = Math.random();
                    if (roll < .4 && kid.ready) { return tossLeaves(kid); }
                    if (roll < .75) {
                        return kid.scoop(700).then(function () {
                            kid.ready = true;
                            leafBurst(kid.x + kid.facing * 10, 46, 6, { speed: [14, 40], gravity: 110 });
                        });
                    }
                    return kid.hop(11, 520);
                }).then(function () { return api.sleep(api.rand(60, 260)); })
                  .then(function () { return kid.run(kid.home, { speed: api.rand(66, 95) }); })
                  .then(function () { return kid.face(kid.base); })
                  .then(function () { kid.busy = false; });
            }

            function celebrate(kid) {
                if (kid.busy) { return null; }
                kid.busy = true;
                var roll = Math.random();
                var act = roll < .3 ? kid.hop(11, 540) : roll < .6 ? kid.cheer(1300) : roll < .82 ? kid.dance(1900) : kid.wave(1400);
                return act.then(function () { kid.busy = false; });
            }

            // ---------------- the turkey ----------------
            var T = {
                el: scene.querySelector(".tk-mv"), flip: scene.querySelector(".tk-flip"), hop: scene.querySelector(".tk-hop"), body: scene.querySelector(".tk-body"),
                legA: scene.querySelector(".tk-leg-a"), legB: scene.querySelector(".tk-leg-b"), wing: scene.querySelector(".tk-wing"), head: scene.querySelector(".tk-head"),
                fan: scene.querySelector(".tk-fan"), home: 292, off: 0, dir: 1, busy: false
            };
            Object.defineProperty(T, "x", { get: function () { return T.home + T.off; } });
            function rot(deg) { return { transform: "rotate(" + deg + "deg)" }; }

            function tFace(side) {
                if (side === T.dir) { return Promise.resolve(); }
                var from = T.dir;
                T.dir = side;
                return new Promise(function (resolve) {
                    var a = api.play(T.flip, [{ transform: "scaleX(" + from + ")" }, { transform: "scaleX(.1)", offset: .5 }, { transform: "scaleX(" + side + ")" }], { duration: 190, fill: "forwards" });
                    a.finished.then(function () { T.flip.style.transform = "scaleX(" + side + ")"; a.cancel(); resolve(); }, function () {});
                });
            }
            // A waddle: the body rocks, the legs swap, the head nods with every step.
            function tWalk(toX, speed) {
                var dx = toX - T.x;
                if (Math.abs(dx) < 2) { return Promise.resolve(); }
                return tFace(dx > 0 ? 1 : -1).then(function () {
                    var from = T.off, to = T.off + dx, ms = Math.abs(dx) / speed * 1000;
                    var step = { duration: speed > 50 ? 150 : 270, iterations: Infinity, direction: "alternate", easing: "ease-in-out" };
                    var loops = [
                        api.play(T.body, [rot(-5), rot(5)], step),
                        api.play(T.legA, [rot(-32), rot(32)], step), api.play(T.legB, [rot(32), rot(-32)], step),
                        api.play(T.head, [{ transform: "translateX(-1px)" }, { transform: "translateX(1.6px)" }], step)
                    ];
                    var move = api.play(T.el, [{ transform: "translateX(" + from + "px)" }, { transform: "translateX(" + to + "px)" }], { duration: ms, easing: "linear", fill: "forwards" });
                    return new Promise(function (resolve) {
                        move.finished.then(function () {
                            T.off = to; T.el.style.transform = "translateX(" + to + "px)"; move.cancel();
                            loops.forEach(function (l) { l.cancel(); });
                            resolve();
                        }, function () {});
                    });
                });
            }
            // Wings out, a hop, the tail fan flares.
            function tFlap(ms) {
                api.play(T.wing, [rot(0), { transform: "rotate(62deg)", offset: .14 }, { transform: "rotate(6deg)", offset: .28 }, { transform: "rotate(62deg)", offset: .42 },
                    { transform: "rotate(6deg)", offset: .56 }, { transform: "rotate(62deg)", offset: .7 }, { transform: "rotate(0deg)", offset: .9 }, rot(0)], { duration: ms, easing: "ease-in-out" });
                api.play(T.hop, [{ transform: "none" }, { transform: "translateY(-6px)", offset: .26, easing: "ease-in" }, { transform: "none", offset: .5 },
                    { transform: "translateY(-3.5px)", offset: .72, easing: "ease-in" }, { transform: "none" }], { duration: ms, easing: "ease-out" });
                api.play(T.fan, [{ transform: "scale(1)" }, { transform: "scale(1.13)", offset: .3 }, { transform: "scale(1.06)", offset: .7 }, { transform: "scale(1)" }], { duration: ms, easing: "ease-in-out" });
                return api.sleep(ms);
            }
            function gobble() {
                api.play(T.head, [{ transform: "translateX(0)" }, { transform: "translateX(2.6px)", offset: .2 }, { transform: "translateX(-.6px)", offset: .4 },
                    { transform: "translateX(2.4px)", offset: .6 }, { transform: "translateX(0)" }], { duration: 700, easing: "ease-in-out" });
                api.play(T.hop, [{ transform: "none" }, { transform: "translateY(-2.4px)", offset: .3 }, { transform: "none", offset: .55 }, { transform: "translateY(-2px)", offset: .8 }, { transform: "none" }], { duration: 700 });
                return api.sleep(700);
            }

            function wander() {
                if (T.busy) { return null; }
                T.busy = true;
                var dest = api.rand(TR[0], TR[1]);
                if (Math.abs(dest - T.x) < 18) { dest = T.x < 297 ? TR[1] : TR[0]; }
                return tWalk(dest, api.rand(26, 38)).then(function () {
                    return api.chance(.55) ? gobble() : api.sleep(api.rand(250, 700));
                }).then(function () { T.busy = false; });
            }

            // The turkey waddles up to a kid and flaps: the kid ducks (or hops back, or sits down in surprise).
            function startle(kid) {
                if (T.busy || kid.busy) { return null; }
                var side = T.x > kid.x ? 1 : -1;
                var tx = clamp(kid.x + side * 34, TR[0], TR[1]);
                if (Math.abs(tx - kid.x) < 26 || Math.abs(tx - kid.x) > 46) { return null; }
                T.busy = true; kid.busy = true;
                return tWalk(tx, api.rand(44, 56))
                    .then(function () { return Promise.all([tFace(-side), kid.face(side)]); })
                    .then(function () { return api.sleep(api.rand(120, 350)); })
                    .then(function () {
                        leafBurst(T.x, 46, 7, { speed: [22, 56], gravity: 120 });
                        var roll = Math.random();
                        var react = api.sleep(180).then(function () { return roll < .55 ? kid.duck(1000) : roll < .8 ? kid.hop(10, 520) : kid.fall(1500); });
                        return Promise.all([tFlap(950), react]);
                    })
                    .then(function () { return api.chance(.6) ? Promise.all([gobble(), kid.cheer(1000)]) : null; })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { T.busy = false; kid.busy = false; });
            }

            // A kid runs after the turkey; the turkey trots away, stops, turns and gobbles, and the kid pulls up short.
            function chase(kid) {
                if (T.busy || kid.busy) { return null; }
                var side = T.x > kid.x ? 1 : -1;
                if (Math.abs(T.x - kid.x) < 38) { return null; }
                var flee = clamp(T.x + side * api.rand(50, 90), TR[0], TR[1]);
                if (Math.abs(flee - T.x) < 28) { return null; }
                var stopAt = flee - side * 46;
                stopAt = side > 0 ? Math.max(stopAt, kid.x + 10) : Math.min(stopAt, kid.x - 10);
                T.busy = true; kid.busy = true;
                return Promise.all([tWalk(flee, 70), kid.run(stopAt, { speed: 58 })])
                    .then(function () { return Promise.all([tFace(-side), kid.face(side)]); })
                    .then(function () { return Promise.all([gobble(), api.sleep(260).then(function () { return api.chance(.5) ? kid.duck(900) : kid.hop(9, 480); })]); })
                    .then(function () { return kid.run(kid.home, { speed: api.rand(60, 85) }); })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { T.busy = false; kid.busy = false; });
            }

            // ---------------- the loop ----------------
            // Each action is tried in a random weighted order until one can run (somebody busy means it returns null), so the scene is never idle.
            var table = [
                [22, function () { var list = idle([A, B]); return list.length ? leap(api.pick(list)) : null; }],
                [20, function () { var list = idle(kids).filter(function (kid) { return kid.ready; }); return list.length ? toss(api.pick(list)) : null; }],
                [13, function () { var list = idle(kids); return list.length ? dash(api.pick(list)) : null; }],
                [13, function () { var list = idle([B, C]); return list.length ? startle(api.pick(list)) : null; }],
                [8, function () { var list = idle([B, C]); return list.length ? chase(api.pick(list)) : null; }],
                [12, function () { return wander(); }],
                [12, function () { var list = idle(kids); return list.length ? celebrate(api.pick(list)) : null; }]
            ];
            function choose() {
                var rest = table.slice();
                while (rest.length) {
                    var total = rest.reduce(function (sum, row) { return sum + row[0]; }, 0), roll = Math.random() * total, i = 0;
                    while (i < rest.length - 1 && roll > rest[i][0]) { roll -= rest[i][0]; i++; }
                    var result = rest.splice(i, 1)[0][1]();
                    if (result) { return result; }
                }
                return null;
            }
            // two things at once now and then
            var stopLoop = api.loop(choose, [650, 1700]);
            var stopSecond = api.loop(function () { return api.chance(.35) ? choose() : null; }, [1500, 3200]);
            return function () { stopLoop(); stopSecond(); };
        }
    });
})();
