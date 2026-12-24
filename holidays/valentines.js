/*
  holidays/valentines.js: January 7 to 14.
  Scene: a card-delivery sprint. A pillar mailbox on the left with a bunch of heart balloons, four kids with handmade cards and
  paper hearts, a shy pup carrying a rose, and a rose arch on the right.
  Kids sprint to the mailbox and slip their cards in (hearts pop out of the top, the balloons bounce), swap cards halfway between
  their spots, toss paper hearts at each other (a hit makes the target blush, a miss makes it duck and the heart sails on and lands),
  and lob hearts high so they come down on the heatmap, light the squares around them in pinks and reds and stay for a moment
  like stickers. The pup creeps up to a kid, loses its nerve, looks away, tries again, lays the rose down and bolts home; the kid
  blushes, picks the rose up and a shower of petals lands on the heatmap.
  Nothing repeats on a timer: every action is chosen at random after a short random pause, and actions overlap.
  Background: hearts drifting slowly up and a few rose petals falling.
*/
(function () {
    var NS = "http://www.w3.org/2000/svg";
    var HEART = "M0 3.6 C-1.2 2.6 -4.4 .4 -4.4 -2 C-4.4 -3.8 -3.1 -4.6 -2 -4.6 C-1 -4.6 -.3 -4.1 0 -3.3 C.3 -4.1 1 -4.6 2 -4.6 C3.1 -4.6 4.4 -3.8 4.4 -2 C4.4 .4 1.2 2.6 0 3.6 Z";
    var PINKS = ["#ff4d6d", "#ff8fa3", "#e23246", "#ff6b9a", "#c9184a", "#ffb3c1"];
    var PAPERS = ["#ffffff", "#ffe3ea", "#fff1c9", "#ffd1dc"];
    var PETAL = '<path class="ln-thin" style="fill:#e23246;stroke-width:.6" d="M0 -3.2 C2.8 -1.6 2.8 1.8 0 3.2 C-2.8 1.8 -2.8 -1.6 0 -3.2 Z"/>';
    var POP = '<circle class="ln-thin" style="fill:#ffd1dc;stroke-width:.6" cx="-2.6" cy="1" r="2.3"/>' +
        '<circle class="ln-thin" style="fill:#ffd1dc;stroke-width:.6" cx="2.2" cy="-1.6" r="2.7"/>' +
        '<circle class="ln-thin" style="fill:#ffe3ea;stroke-width:.6" cx=".2" cy="2.3" r="2.1"/>';
    // where the mailbox slot and the top of the mailbox are in the scene
    var SLOT = [48.6, 28.8], MAILTOP = [34, 15];

    // ---- little drawing helpers (used by the scene and by the flying pieces) ----
    // A paper heart centered on 0,0, drawn s times its base size (about 9 wide). sw is the outline width as it looks on screen.
    function heart(fill, s, sw) {
        return '<path class="ln" style="fill:' + fill + ';stroke-width:' + ((sw || .9) / s).toFixed(2) + '" transform="scale(' + s + ')" d="' + HEART + '"/>';
    }
    // A handmade card with a red heart, centered on 0,0.
    function card(paper, s) {
        return '<g transform="scale(' + s + ')"><rect class="ln" style="fill:' + paper + ';stroke-width:.9" x="-4.3" y="-3.2" width="8.6" height="6.4" rx=".8"/>' +
            '<g transform="translate(0 .2)">' + heart("#e23246", .5, .7) + '</g></g>';
    }
    // A rose bloom: a ball of petals with a little swirl.
    function bloom(x, y, r, fill) {
        return '<circle class="ln" style="fill:' + fill + ';stroke-width:.9" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
            '<path class="ln-thin" style="stroke-width:.6" d="M' + (x - r * .5) + ' ' + y + ' Q' + x + ' ' + (y - r * .8) + ' ' + (x + r * .5) + ' ' + y +
            ' Q' + x + ' ' + (y + r * .6) + ' ' + (x - r * .1) + ' ' + (y + r * .1) + '"/>';
    }
    // What a kid holds in the front hand (drawn in the arm's own space: +y runs out along the arm, past the hand).
    function cardItem(paper) { return '<g transform="translate(0 13.4)">' + card(paper, .95) + '</g>'; }
    function heartItem(fill) { return '<g transform="translate(0 13.8)">' + heart(fill, .95, .9) + '</g>'; }
    function hair(color) {
        return '<path class="ln-thin" style="fill:' + color + '" d="M-7.1 14 Q-7.6 7.2 0 7.4 Q7.6 7.2 7.1 14 Q3 10.6 0 11 Q-3 10.6 -7.1 14 Z"/>';
    }
    function bow(fill, x, y) {
        return '<g transform="translate(' + x + ' ' + y + ')"><path class="ln-thin" style="fill:' + fill + ';stroke-width:.8" d="M0 0 L-3.6 -2.4 L-3.6 2.4 Z M0 0 L3.6 -2.4 L3.6 2.4 Z"/>' +
            '<circle class="ln" style="fill:' + fill + ';stroke-width:.7" r="1.1"/></g>';
    }
    function heartBand(color) {
        return '<path class="ln-thin" style="stroke:' + color + ';stroke-width:1.8" d="M-7.2 13 Q0 5.6 7.2 13"/><g transform="translate(0 7.4)">' + heart("#ff4d6d", .62, .8) + '</g>';
    }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    PortfolioHoliday.define("valentines", {
        label: "Valentine's Day",

        cells: ["#ff4d6d", "#e23246", "#ff8fa3", "#ff6b9a", "#c9184a", "#ffb3c1"],
        cellCount: 12,

        // The heatmap itself wears the holiday: blush, pale pink, rose, deep rose, crimson and hot pink.
        heat: {
            light: ["#fbeff2", "#ffc7d4", "#ff7a9c", "#d6336c", "#e32d4b", "#ff4fa0"],
            dark: ["#1b2431", "#5a2038", "#a83a63", "#8f2150", "#cc2a47", "#d63f86"]
        },

        glow: {
            light: ["rgba(232, 72, 107, .085)", "rgba(255, 143, 163, .08)", "rgba(201, 24, 74, .06)", "rgba(255, 107, 154, .075)"],
            dark: ["rgba(240, 74, 110, .15)", "rgba(255, 130, 160, .12)", "rgba(214, 40, 84, .11)", "rgba(255, 100, 150, .12)"]
        },

        // Hearts drift slowly up, a few rose petals tumble down and a few pink specks float. Sparse and faint.
        ambient: {
            count: { divisor: 17000, min: 34, max: 62, mobileMin: 18, mobileMax: 30 },
            wind: .35,
            kinds: [
                { shape: "heart", weight: 6, size: [11, 22], speed: [14, 26], alpha: [.28, .5], sway: [6, 14], motion: "rise", depth: .35, twinkle: .1,
                  colors: { light: ["#ff4d6d", "#ff8fa3", "#e23246", "#ff6b9a"], dark: ["#ff6b8a", "#ffa0b5", "#ff5a78", "#ff8ab0"] } },
                { shape: "petal", weight: 2, size: [11, 18], speed: [18, 30], alpha: [.42, .62], sway: [8, 18], motion: "fall", depth: .7, spin: .9, tumble: true,
                  colors: { light: ["#e23246", "#ff6b8a", "#c9184a"], dark: ["#ff6b8a", "#ff8fa3", "#ff4d6d"] } },
                { shape: "speck", weight: 2, size: [10, 18], speed: [8, 14], alpha: [.4, .65], sway: [5, 10], motion: "drift", depth: .3,
                  colors: { light: ["#ff6b9a", "#ffb3c1", "#e23246"], dark: ["#ff8fb0", "#ffd0dc", "#ff6b8a"] } }
            ]
        },

        css: ".holiday-scene { --hs-wood: #c98c52; --hs-vine: #3fae6a; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-wood: #d89a60; --hs-vine: #3fbf7a; }",

        scene: function (kit) {
            var c = kit.c;

            // A small heart that fades in and out in the background of the scene.
            function floaty(x, y, s, fill, delay) {
                return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="a-spark" style="--d:' + delay + 's">' + heart(fill, 1, .8) + '</g></g>';
            }

            // ---- heart balloons tied to the top of the mailbox (drawn from the knot at 0,0, rising up) ----
            function balloon(fill, dx, len, amp) {
                return '<g class="a-pivot a-sway" style="--amp:' + amp + 'deg">' +
                    '<path class="ln-thin" style="stroke-width:.8" d="M0 0 Q' + (dx * .3) + ' ' + (-len * .5) + ' ' + dx + ' ' + (-len + .6) + '"/>' +
                    '<g transform="translate(' + dx + ' ' + (-len - 4.3) + ')">' + heart(fill, 1.25, 1) + '</g></g>';
            }

            // ---- mailbox (left): a rose-red pillar with a heart on it and a little flap on its right side where the cards go in ----
            var mailbox =
                '<rect class="ln" style="fill:#a3123a" x="-10.4" y="47.6" width="20.8" height="2.6" rx="1"/>' +
                '<rect class="ln" style="fill:#ff5a78" x="-8.6" y="24" width="17.2" height="24.4" rx="2.2"/>' +
                '<path class="ln" style="fill:#c9184a" d="M-10 25.4 Q-10 16.5 0 16.5 Q10 16.5 10 25.4 Z"/>' +
                '<circle class="ln" style="fill:#f5b930;stroke-width:1" cx="0" cy="16" r="1.5"/>' +
                '<rect class="ln-dot" x="-5" y="28" width="10" height="1.7" rx=".85"/>' +
                '<path class="ln-thin" d="M-8.6 35.4 L8.6 35.4"/>' +
                '<g transform="translate(0 41.4)"><g class="v-emblem" style="transform-box:fill-box;transform-origin:center"><g class="a-pulse">' + heart("#ffffff", 1.5, 1) + '</g></g></g>' +
                '<rect class="ln" style="fill:#c9184a" x="8" y="26" width="6.4" height="5.2" rx="1"/>' +
                '<rect class="ln-dot" x="12.6" y="27" width="1.4" height="3.2" rx=".5"/>' +
                '<g transform="translate(14.4 26.6)"><g class="a-pivot v-flap"><rect class="ln" style="fill:#ffd1dc;stroke-width:1" x="-.8" y="0" width="2" height="4.3" rx=".6"/></g></g>' +
                '<g transform="translate(0 16.5)"><g class="a-pivot v-bal">' +
                balloon("#ff4d6d", -9, 10, 4) + balloon("#ff9ebb", 1.5, 12.5, 3) + balloon("#c9184a", 11, 9.5, 5) + '</g></g>';

            // ---- rose arch (right): wooden posts, vines, roses and a little heart that swings ----
            function leaf(x, y, rot) {
                return '<ellipse class="ln" style="fill:var(--hs-vine);stroke-width:.7" cx="' + x + '" cy="' + y + '" rx="2.7" ry="1.3" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
            }
            var archPath = "M-11 50 L-11 25 Q-11 7.5 0 7.5 Q11 7.5 11 25 L11 50";
            var arch =
                '<path class="ln-limb-ink" style="stroke-width:5" d="' + archPath + '"/>' +
                '<path class="ln-limb" style="stroke:var(--hs-wood);stroke-width:3" d="' + archPath + '"/>' +
                leaf(-11.6, 44, -30) + leaf(-10.4, 33, 40) + leaf(-11.5, 22, -50) + leaf(-8.2, 12.6, 30) + leaf(-3.4, 8, -10) + leaf(2.6, 7.8, 15) +
                leaf(7.6, 10.8, -35) + leaf(11.4, 20, 50) + leaf(10.4, 31, -40) + leaf(11.6, 43, 30) +
                bloom(-11, 39, 2.5, "#ff4d6d") + bloom(-10.6, 26, 2.5, "#e23246") + bloom(-7.4, 13.6, 2.5, "#c9184a") + bloom(-2.2, 8.4, 2.4, "#ff8fa3") +
                bloom(3.6, 8.4, 2.5, "#e23246") + bloom(8.8, 13.4, 2.4, "#ff8fa3") + bloom(11, 25, 2.5, "#c9184a") + bloom(11, 38, 2.5, "#ff4d6d") +
                '<g transform="translate(0 9.6)"><g class="a-pivot v-archheart"><g class="a-pivot a-sway" style="--amp:7deg">' +
                '<path class="ln-thin" style="stroke-width:.8" d="M0 0 L0 4.4"/><g transform="translate(0 8.1)">' + heart("#ff4d6d", 1.15, 1) + '</g></g></g></g>';

            // ---- the pup: an original tan pup with a rose in its mouth. Two copies (facing right / left), one hidden at a time ----
            var roseInMouth = '<g class="v-rose"><path class="ln-thin" style="stroke:#2e9e5b;stroke-width:1.5" d="M10.6 32.8 Q16.4 34 22.4 30.8"/>' +
                '<ellipse class="ln-thin" style="fill:#3fae6a;stroke-width:.7" cx="15.6" cy="35" rx="2.8" ry="1.2" transform="rotate(24 15.6 35)"/>' +
                bloom(24.2, 29.6, 3.3, "#e23246") + '</g>';
            var pup =
                '<g class="v-pup"><g class="v-pup-bob" style="transform-box:fill-box;transform-origin:50% 100%">' +
                '<g class="v-pup-r">' + kit.pup(214, { dir: 1, collar: "#ff8fa3", hat: roseInMouth }) + '</g>' +
                '<g class="v-pup-l" style="display:none">' + kit.pup(214, { dir: -1, collar: "#ff8fa3", hat: roseInMouth }) + '</g>' +
                '</g></g>';

            // a few petals lying on the ground
            function petal(x, y, rot) {
                return '<ellipse class="ln-thin" style="fill:#ff6b8a;stroke-width:.6" cx="' + x + '" cy="' + y + '" rx="2.1" ry="1" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
            }
            var strewn = petal(126, 48.8, -12) + petal(184, 48.6, 10) + petal(246, 48.9, -8) + petal(310, 48.6, 14) + petal(368, 48.8, -10);

            var inner =
                floaty(124, 4, .8, "#ff8fa3", 0) + floaty(188, -2, .7, "#ff4d6d", 1.7) + floaty(246, 3, .75, "#ffb3c1", 3.1) +
                floaty(306, 0, .8, "#ff6b9a", 4.4) + floaty(362, 6, .7, "#ff8fa3", 2.3) + floaty(76, -2, .65, "#ff4d6d", 5.2) +
                kit.sparkle(150, 2, .7, 0) + kit.sparkle(330, 4, .6, 2.2) +
                kit.at(34, 1, 1, mailbox) +
                kit.at(396, 1.14, 1, arch) +
                strewn +
                pup +

                // the courier (runs to the mailbox with a card)
                kit.kid(98, { id: "A", dir: 1, coat: "#e23246", pants: "#2f4b8f", skin: c.skin1, hat: hair("#5b3a24") + bow("#ff8fa3", -4.8, 9.6),
                    front: { a: 70, item: cardItem("#ffffff") }, back: { a: 26 }, stance: "wide" }) +

                // the heart tosser
                kit.kid(160, { id: "B", dir: 1, coat: "#ff7fa0", pants: "#5a3d7a", skin: c.skin3, hat: hair("#2b1d1d") + heartBand("#f5b930"), bob: true, bobDelay: 1.2,
                    front: { a: 70, item: heartItem("#ff4d6d") }, back: { a: 24 } }) +

                kit.kid(278, { id: "C", dir: -1, coat: "#7b4fc9", pants: "#2f4b8f", skin: c.skin2, scarf: "#ff8fa3", hat: kit.hats.beanie("#e23246", "#ffffff"),
                    front: { a: 70, item: cardItem("#ffd9e2") }, back: { a: 28 } }) +

                kit.kid(340, { id: "D", dir: -1, coat: "#2684f0", pants: "#6b3f2a", skin: c.skin4, hat: kit.hats.earmuffs("#ff8fa3"), bob: true, bobDelay: .5,
                    front: { a: 70, item: heartItem("#ff8fa3") }, back: { a: 34 }, stance: "wide" });

            return kit.svg(inner);
        },

        // Every action is picked at random after a short random pause, and several run at once.
        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var all = [A, B, C, D];
            all.forEach(function (kid) { kid.ready = true; kid.base = kid.facing; });
            A.proj = "card"; C.proj = "card"; B.proj = "heart"; D.proj = "heart";
            // how far each kid may run from its spot (the mailbox, the pup and the arch stay out of the way)
            var room = { A: [68, 124], B: [142, 180], C: [256, 304], D: [316, 368] };
            // where each pair stands to hand things over, and who is whose neighbor
            var meet = { A: 120, B: 152, C: 292, D: 328 };
            var pairs = { A: B, B: A, C: D, D: C };

            var balloons = scene.querySelector(".v-bal"), flap = scene.querySelector(".v-flap"), emblem = scene.querySelector(".v-emblem");
            var archHeart = scene.querySelector(".v-archheart");
            var pupEl = scene.querySelector(".v-pup"), pupBob = scene.querySelector(".v-pup-bob");
            var pupR = scene.querySelector(".v-pup-r"), pupL = scene.querySelector(".v-pup-l");
            var roses = scene.querySelectorAll(".v-rose");
            var PUP = { home: 214, offset: 0, facing: 1, busy: false, rose: true };
            var stickers = 0, lyingRose = null;

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }

            // Reserve kids for the length of an action; they are released when it ends (even if something goes wrong).
            function occupy(kids, work) {
                kids.forEach(function (kid) { kid.busy = true; });
                function done() { kids.forEach(function (kid) { kid.busy = false; }); }
                var job;
                try { job = work(); } catch (error) { done(); throw error; }
                return job.then(done, function (error) { done(); throw error; });
            }

            function wobble(el, frames, ms) { if (el) { api.play(el, frames, { duration: ms, easing: "ease-out" }); } }
            function shakeBalloons() {
                wobble(balloons, [{ transform: "rotate(0deg)" }, { transform: "rotate(6deg)", offset: .2 }, { transform: "rotate(-5deg)", offset: .45 },
                    { transform: "rotate(3deg)", offset: .7 }, { transform: "rotate(0deg)" }], 1300);
            }
            function swingArchHeart() {
                wobble(archHeart, [{ transform: "rotate(0deg)" }, { transform: "rotate(-16deg)", offset: .22 }, { transform: "rotate(12deg)", offset: .5 },
                    { transform: "rotate(-6deg)", offset: .75 }, { transform: "rotate(0deg)" }], 1400);
            }

            // ---- hearts: pieces that fly, float and stick ----
            function heartHtml(fill, s) { return '<g transform="scale(' + s + ')">' + heart(fill, 1, 1.2) + '</g>'; }
            function heartBurst(x, y, n, o) {
                o = o || {};
                for (var i = 0; i < 3; i++) {
                    api.burst(x, y, { n: Math.max(1, Math.round(n / 3)), html: heartHtml(api.pick(PINKS), .42), speed: o.speed || [20, 54], angle: o.angle,
                        gravity: o.gravity || 90, ms: o.ms || 900 });
                }
            }
            // One heart rises from a point, wobbling, and fades.
            function floatHeart(x, y, fill, size) {
                var g = document.createElementNS(NS, "g");
                g.innerHTML = heart(fill, size || 1, .9);
                api.svg.appendChild(g);
                var dx = api.rand(-6, 6);
                api.animate(g, [
                    { transform: "translate(" + x + "px," + y + "px) scale(.3)", opacity: 0 },
                    { transform: "translate(" + (x + dx * .3) + "px," + (y - 6) + "px) scale(1)", opacity: 1, offset: .2 },
                    { transform: "translate(" + (x + dx) + "px," + (y - 20) + "px) scale(1)", opacity: .9, offset: .7 },
                    { transform: "translate(" + (x + dx * 1.4) + "px," + (y - 30) + "px) scale(.8)", opacity: 0 }
                ], { duration: api.rand(1500, 2100), easing: "ease-out" }).then(function () { if (g.parentNode) { g.parentNode.removeChild(g); } });
            }
            // A kid goes pink: a few hearts rise above the head.
            function blush(kid) {
                var count = api.chance(.5) ? 2 : 3;
                for (var i = 0; i < count; i++) {
                    (function (i) {
                        api.sleep(i * api.rand(110, 240)).then(function () {
                            var p = kid.point("head");
                            floatHeart(p.x + api.rand(-5, 5), p.y - 9, api.pick(PINKS), api.rand(.9, 1.3));
                        });
                    })(i);
                }
            }
            // A heart that lands on the heatmap stays for a moment like a sticker, then fades.
            function sticker(x, y) {
                if (stickers >= 4) { return; }
                stickers++;
                var g = document.createElementNS(NS, "g");
                g.innerHTML = heart(api.pick(PINKS), 1.3, 1);
                api.svg.appendChild(g);
                function at(s) { return "translate(" + x + "px," + y + "px) scale(" + s + ")"; }
                api.animate(g, [
                    { transform: at(.3), opacity: 0 }, { transform: at(1.3), opacity: 1, offset: .12 }, { transform: at(1), opacity: 1, offset: .24 },
                    { transform: at(1.12), opacity: 1, offset: .42 }, { transform: at(1), opacity: 1, offset: .6 }, { transform: at(.9), opacity: 0 }
                ], { duration: api.rand(1800, 2500), easing: "ease-out" }).then(function () {
                    stickers--;
                    if (g.parentNode) { g.parentNode.removeChild(g); }
                });
            }
            // Something came down on the heatmap: a puff, hearts, the squares around it light up in pinks and reds.
            function landOn(x, y, big) {
                api.puff(x, y - 2, { grow: 2.3, html: POP });
                heartBurst(x, y - 2, big ? 11 : 7, { speed: [24, 64], ms: 1000 });
                api.flash(x, y, { color: api.pick(PINKS), radius: big ? 112 : 95, peak: .9, ms: 1300 });
                api.sleep(200).then(function () { api.flash(x, y, { color: api.pick(PINKS), radius: big ? 158 : 130, peak: .55, ms: 1300, spread: 5 }); });
                sticker(x, y);
                if (x > 300) { swingArchHeart(); }
            }

            // What a kid throws: a card or a paper heart, a different color each time.
            function projectile(kid) {
                if (kid.proj === "card") { return card(api.pick(PAPERS), 1.2); }
                return '<g transform="scale(1.1)">' + heart(api.pick(PINKS), 1, 1) + '</g>';
            }

            // ---- what the kids do ----
            // Anyone whose head a flying heart would pass through ducks as it goes by.
            function warn(from, to, lift, ms, except) {
                all.forEach(function (kid) {
                    if (kid === except || kid.busy) { return; }
                    var lo = Math.min(from[0], to[0]), hi = Math.max(from[0], to[0]);
                    if (kid.x < lo + 6 || kid.x > hi - 6) { return; }
                    var u = (kid.x - from[0]) / (to[0] - from[0]);
                    var p = api.arc(from, to, lift, u);
                    if (Math.abs(p.y - kid.point("head").y) < 11) {
                        kid.busy = true;
                        api.sleep(Math.max(0, ms * u - 400)).then(function () { return kid.duck(950); }).then(function () { kid.busy = false; });
                    }
                });
            }
            // The lift an arc needs so that it passes at height atY over x = atX.
            function arcLift(from, to, atX, atY) {
                var u = (atX - from[0]) / (to[0] - from[0]);
                if (!(u > .08 && u < .92)) { return 30; }
                return Math.max(6, Math.min(70, (from[1] + (to[1] - from[1]) * u - atY) / (4 * u * (1 - u))));
            }
            function reload(kid) {
                return api.sleep(api.rand(120, 380)).then(function () { return kid.scoop(820); }).then(function () { kid.ready = true; });
            }
            function homeAgain(kid) {
                return api.sleep(api.rand(80, 480)).then(function () { return kid.run(kid.home, { speed: api.rand(95, 125) }); })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { return kid.ready ? null : reload(kid); });
            }
            // A happy reaction.
            function joy(kid) {
                var roll = Math.random();
                if (roll < .26) { blush(kid); return kid.hop(9, 520); }
                if (roll < .52) { return kid.cheer(1300); }
                if (roll < .72) { return kid.wave(1500); }
                if (roll < .88) { blush(kid); return kid.dance(api.rand(1600, 2600)); }
                return kid.hop(9, 480).then(function () { return kid.hop(9, 480); });
            }
            // Something landed or was delivered: a few of the kids who are free join in.
            function cheerSome(count, except) {
                var free = idle(all).filter(function (kid) { return kid !== except; });
                for (var i = 0; i < count && free.length; i++) {
                    var pick = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                    (function (kid) {
                        api.sleep(api.rand(80, 600)).then(function () { if (!kid.busy) { return occupy([kid], function () { return joy(kid); }); } });
                    })(pick);
                }
            }

            // The card-delivery sprint: the arm reaches out, the card flies into the slot, the flap kicks, hearts pop out of the top.
            function post(kid) {
                kid.ready = false;
                var arm = kid.el.querySelector(".kid-arm-f");
                if (arm) {
                    api.play(arm, [{ transform: "none" }, { transform: "rotate(-20deg)", offset: .38 }, { transform: "rotate(-20deg)", offset: .62 }, { transform: "none" }],
                        { duration: 700, easing: "ease-in-out" });
                }
                return api.sleep(270).then(function () {
                    kid.hideBall();
                    var h = kid.point("hand");
                    return api.fly({ from: [h.x - 1, h.y], to: SLOT, lift: 2, ms: 260, html: card("#ffffff", 1.05), shrink: .3, fadeFrom: .75 });
                }).then(function () {
                    wobble(flap, [{ transform: "rotate(0deg)" }, { transform: "rotate(-62deg)", offset: .25 }, { transform: "rotate(10deg)", offset: .55 },
                        { transform: "rotate(-8deg)", offset: .75 }, { transform: "rotate(0deg)" }], 560);
                    wobble(emblem, [{ transform: "scale(1)" }, { transform: "scale(1.4)", offset: .3 }, { transform: "scale(1)" }], 560);
                    shakeBalloons();
                    heartBurst(MAILTOP[0], MAILTOP[1], 7, { angle: [-125, -55], speed: [24, 54], gravity: 60, ms: 1100 });
                    floatHeart(MAILTOP[0] + api.rand(-4, 4), 10, api.pick(PINKS), 1.2);
                    api.puff(SLOT[0], SLOT[1], { html: POP, grow: 1.6, ms: 480 });
                    if (api.chance(.45)) { cheerSome(1, kid); }
                    return api.sleep(260);
                });
            }

            function mailRun() {
                if (A.busy || !A.ready) { return null; }
                return occupy([A], function () {
                    return A.run(room.A[0] + api.rand(0, 3), { speed: api.rand(105, 135) })
                        .then(function () { return A.face(-1); })
                        .then(function () { return post(A); })
                        .then(function () { return api.chance(.6) ? joy(A) : null; })
                        .then(function () { return api.chance(.3) ? reload(A).then(function () { return post(A); }) : null; })
                        .then(function () { return A.run(A.home, { speed: api.rand(95, 125) }); })
                        .then(function () { return A.face(A.base); })
                        .then(function () { return A.ready ? null : reload(A); });
                });
            }

            // Two neighbors rush to meet halfway and hand over their cards: both ways, or just one (and the other one swoons).
            function give(giver, taker) {
                giver.ready = false;
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = giver.throwBall({ ms: 800, onRelease: release });
                return released.then(function () {
                    var a = giver.point("hand"), b = taker.point("hand");
                    var landed = api.fly({ from: [a.x, a.y], to: [b.x, b.y - 1], lift: api.rand(3, 12), ms: api.rand(480, 640), html: projectile(giver),
                        spin: api.rand(-200, 200), fadeFrom: .85 }).then(function () {
                        heartBurst(b.x, b.y - 2, 6);
                        blush(taker);
                        return taker.hop(8, 460);
                    });
                    return Promise.all([swing, landed]);
                });
            }
            function swap() {
                var pair = api.pick([[A, B], [C, D]]), L = pair[0], R = pair[1];
                if (L.busy || R.busy || !L.ready || !R.ready) { return null; }
                var both = api.chance(.6);
                var order = api.chance(.5) ? [L, R] : [R, L];
                return occupy([L, R], function () {
                    return Promise.all([L.run(meet[L.id], { speed: api.rand(95, 125) }), R.run(meet[R.id], { speed: api.rand(95, 125) })])
                        .then(function () { return Promise.all([L.face(1), R.face(-1)]); })
                        .then(function () {
                            var sends = [give(order[0], order[1])];
                            if (both) { sends.push(api.sleep(api.rand(0, 240)).then(function () { return give(order[1], order[0]); })); }
                            return Promise.all(sends);
                        })
                        .then(function () { return api.sleep(api.rand(100, 300)); })
                        .then(function () { return (!both && order[1].ready && api.chance(.4)) ? lobCore(order[1]) : null; })
                        .then(function () { return Promise.all([homeAgain(L), homeAgain(R)]); });
                });
            }

            // A paper heart at a neighbor: it hits (the target blushes) or the target ducks and the heart sails on and lands on the heatmap.
            function lobHeart(thrower, target) {
                var side = target.x > thrower.x ? 1 : -1;
                thrower.ready = false;
                return thrower.face(side).then(function () {
                    var release;
                    var released = new Promise(function (resolve) { release = resolve; });
                    var swing = thrower.throwBall({ ms: 950, onRelease: release });
                    return released.then(function () {
                        var hand = thrower.point("hand"), head = target.point("head");
                        var from = [hand.x, hand.y];
                        var dx = Math.abs(head.x - hand.x);
                        var spin = api.rand(-240, 240), html = projectile(thrower);
                        var box = api.heat(), sail = false, to = null;
                        if (box && api.chance(.55)) {
                            var lo = Math.max(16, box.left + 12), hi = Math.min(404, box.right - 12);
                            var landX = clamp(head.x + side * api.rand(30, 80), lo, hi);
                            if (side * (landX - head.x) > 16) { sail = true; to = [landX, box.top + api.rand(8, 24)]; }
                        }
                        var flight;
                        if (sail) {
                            var lift = arcLift(from, to, head.x, head.y - 3);
                            var total = 950 + Math.abs(to[0] - from[0]) * 2.2;
                            var u = (head.x - from[0]) / (to[0] - from[0]);
                            warn(from, to, lift, total, target);
                            flight = Promise.all([
                                api.fly({ from: from, to: to, lift: lift, ms: total, html: html, spin: spin }).then(function () { landOn(to[0], to[1], false); }),
                                api.sleep(Math.max(0, total * u - 450)).then(function () { return target.duck(950); })
                            ]);
                        } else {
                            var hit = [head.x - side * 5, head.y + 1];
                            flight = api.fly({ from: from, to: hit, lift: 5 + dx / 30, ms: Math.max(600, Math.min(1000, 460 + dx * 4)), html: html, spin: spin }).then(function () {
                                heartBurst(hit[0], hit[1], 8);
                                api.puff(hit[0], hit[1], { html: POP, grow: 2 });
                                blush(target);
                                var roll = Math.random();
                                return roll < .4 ? target.hop(8, 480) : roll < .75 ? target.flinch() : target.cheer(1000);
                            });
                        }
                        return Promise.all([swing, flight]).then(function () { return !sail; });
                    });
                }).then(function (landedOnTarget) {
                    return (landedOnTarget && api.chance(.6) ? thrower.cheer(1000) : Promise.resolve())
                        .then(function () { return reload(thrower); })
                        .then(function () { return landedOnTarget; });
                });
            }
            function heartAt() {
                var thrower = api.pick(all), target = pairs[thrower.id];
                if (thrower.busy || target.busy || !thrower.ready) { return null; }
                return occupy([thrower, target], function () {
                    var go = (api.chance(.45) && Math.abs(meet[thrower.id] - thrower.x) > 14) ? thrower.run(meet[thrower.id], { speed: api.rand(100, 130) }) : Promise.resolve();
                    return go.then(function () { return lobHeart(thrower, target); })
                        .then(function (hit) {
                            if (target.ready && api.chance(hit ? .5 : .3)) { return api.sleep(api.rand(250, 700)).then(function () { return lobHeart(target, thrower); }); }
                            return null;
                        })
                        .then(function () { return Promise.all([homeAgain(thrower), homeAgain(target)]); });
                });
            }

            // A high lob that comes down on the heatmap: the squares around it light up.
            function lobCore(kid) {
                var box = api.heat();
                if (!box) { return Promise.resolve(); }
                kid.ready = false;
                var lo = Math.max(16, box.left + 12), hi = Math.min(404, box.right - 12);
                var landX = lo + Math.random() * (hi - lo);
                if (Math.abs(landX - kid.x) < 34) { landX = clamp(kid.x + (kid.x < (lo + hi) / 2 ? 1 : -1) * api.rand(40, 120), lo, hi); }
                return kid.face(landX > kid.x ? 1 : -1).then(function () {
                    var release;
                    var released = new Promise(function (resolve) { release = resolve; });
                    var swing = kid.throwBall({ ms: 950, onRelease: release });
                    return released.then(function () {
                        var hand = kid.point("hand");
                        var from = [hand.x, hand.y], to = [landX, box.top + api.rand(8, 24)];
                        var lift = api.rand(48, 64), ms = 1000 + Math.abs(landX - hand.x) * 2.2;
                        warn(from, to, lift, ms, kid);
                        var landed = api.fly({ from: from, to: to, lift: lift, ms: ms, html: projectile(kid), spin: api.rand(-400, 400) }).then(function () {
                            landOn(to[0], to[1], true);
                            cheerSome(api.chance(.55) ? 2 : 1, kid);
                        });
                        return swing.then(function () { return landed; });
                    });
                }).then(function () { return api.chance(.5) ? kid.hop(8, 460) : null; })
                  .then(function () { return reload(kid); });
            }
            function toss() {
                var armed = all.filter(function (kid) { return !kid.busy && kid.ready; });
                if (!armed.length) { return null; }
                var kid = api.pick(armed);
                return occupy([kid], function () { return lobCore(kid); });
            }
            // Two or three kids lob hearts at nearly the same time.
            function volley() {
                var armed = all.filter(function (kid) { return !kid.busy && kid.ready; });
                if (armed.length < 2) { return null; }
                armed.sort(function () { return Math.random() - .5; });
                return Promise.all(armed.slice(0, api.chance(.5) ? 3 : 2).map(function (kid, i) {
                    return occupy([kid], function () { return api.sleep(i * api.rand(120, 420)).then(function () { return lobCore(kid); }); });
                }));
            }

            // A wide sprint to the far end of the kid's room and back, with a flourish at the far end.
            function dash() {
                var free = idle(all);
                if (!free.length) { return null; }
                var kid = api.pick(free), span = room[kid.id];
                return occupy([kid], function () {
                    var far = (kid.x - span[0] > span[1] - kid.x) ? span[0] + api.rand(0, 6) : span[1] - api.rand(0, 6);
                    return kid.run(far, { speed: api.rand(105, 135) }).then(function () {
                        return (kid.ready && api.chance(.5)) ? lobCore(kid) : joy(kid);
                    }).then(function () { return api.sleep(api.rand(100, 320)); })
                      .then(function () { return kid.run(kid.home, { speed: api.rand(100, 130) }); })
                      .then(function () { return kid.face(kid.base); });
                });
            }

            function celebrate() {
                var free = idle(all);
                if (!free.length) { return null; }
                var kid = api.pick(free);
                return occupy([kid], function () { return joy(kid); });
            }

            // ---- the pup ----
            function pupX() { return PUP.home + PUP.offset; }
            function setFacing(side) {
                PUP.facing = side;
                pupR.style.display = side > 0 ? "" : "none";
                pupL.style.display = side > 0 ? "none" : "";
            }
            function setRose(on) { Array.prototype.forEach.call(roses, function (el) { el.style.opacity = on ? "1" : "0"; }); }
            // Trot to x, bouncing, with a little dust.
            function trot(toX, speed) {
                var dx = toX - pupX();
                if (Math.abs(dx) < 2) { return Promise.resolve(); }
                setFacing(dx > 0 ? 1 : -1);
                var ms = Math.max(320, Math.abs(dx) / (speed || 68) * 1000);
                var from = PUP.offset, to = PUP.offset + dx, began = performance.now(), going = true, startX = pupX();
                var bounce = api.play(pupBob, [{ transform: "translateY(0px)" }, { transform: "translateY(-2.4px)" }], { duration: 120, iterations: Infinity, direction: "alternate", easing: "ease-out" });
                (function dust() {
                    if (!going) { return; }
                    var progress = Math.min(1, (performance.now() - began) / ms);
                    api.puff(startX + dx * progress - (dx > 0 ? 1 : -1) * 12, 49.4, { html: '<circle class="hs-dust" r="1.3"/>', ms: 460, grow: 2 });
                    api.sleep(api.rand(120, 190)).then(dust);
                })();
                return new Promise(function (resolve) {
                    var move = api.play(pupEl, [{ transform: "translateX(" + from + "px)" }, { transform: "translateX(" + to + "px)" }],
                        { duration: ms, easing: "cubic-bezier(.35,.05,.6,.95)", fill: "forwards" });
                    move.finished.then(function () {
                        going = false;
                        pupEl.style.transform = "translateX(" + to + "px)";
                        PUP.offset = to;
                        move.cancel(); bounce.cancel();
                        resolve();
                    }, function () { /* stopped */ });
                });
            }
            // The pup ducks its head and wiggles.
            function nod(ms) {
                return api.animate(pupBob, [{ transform: "none" }, { transform: "scale(1.05,.8)", offset: .35 }, { transform: "scale(1.05,.8)", offset: .6 }, { transform: "none" }],
                    { duration: ms || 700, easing: "ease-in-out" });
            }
            function dropRose(x, side) {
                var g = document.createElementNS(NS, "g");
                g.innerHTML = '<g transform="scale(' + side + ' 1)"><path class="ln-thin" style="stroke:#2e9e5b;stroke-width:1.5" d="M-6.6 .8 L2.2 -.3"/>' +
                    '<ellipse class="ln-thin" style="fill:#3fae6a;stroke-width:.7" cx="-2.6" cy="2" rx="2.7" ry="1.1" transform="rotate(20 -2.6 2)"/>' + bloom(4.4, -1.1, 3, "#e23246") + '</g>';
                g.style.transform = "translate(" + x + "px,47.4px)";
                api.svg.appendChild(g);
                lyingRose = g;
                api.animate(g, [{ transform: "translate(" + x + "px,27px) rotate(-50deg)" }, { transform: "translate(" + x + "px,47.4px) rotate(0deg)", offset: .5, easing: "ease-in" },
                    { transform: "translate(" + x + "px,43px) rotate(0deg)", offset: .72 }, { transform: "translate(" + x + "px,47.4px) rotate(0deg)" }], { duration: 700, easing: "ease-out" });
            }
            function liftRose(x) {
                var g = lyingRose;
                lyingRose = null;
                if (!g) { return; }
                api.animate(g, [{ transform: "translate(" + x + "px,47.4px) rotate(0deg)", opacity: 1 }, { transform: "translate(" + x + "px,38px) rotate(-30deg) scale(.7)", opacity: 0 }],
                    { duration: 420, easing: "ease-out" }).then(function () { if (g.parentNode) { g.parentNode.removeChild(g); } });
            }
            // The kid scatters petals up over the heatmap; where they come down the squares glow rose.
            function petalShower(kid) {
                var box = api.heat();
                if (!box) { return; }
                var lo = Math.max(16, box.left + 12), hi = Math.min(404, box.right - 12);
                var hand = kid.point("hand");
                for (var i = 0; i < 5; i++) {
                    (function (i) {
                        api.sleep(i * api.rand(70, 160)).then(function () {
                            var to = [clamp(kid.x + api.rand(-70, 70), lo, hi), box.top + api.rand(6, 24)];
                            return api.fly({ from: [hand.x, hand.y - 4], to: to, lift: api.rand(34, 56), ms: api.rand(950, 1300), html: PETAL, spin: api.rand(-500, 500) }).then(function () {
                                api.puff(to[0], to[1] - 1, { html: POP, grow: 1.7, ms: 520 });
                                heartBurst(to[0], to[1] - 2, 3, { speed: [18, 40], ms: 800 });
                                api.flash(to[0], to[1], { color: api.pick(PINKS), radius: 80, peak: .8, ms: 1200 });
                            });
                        });
                    })(i);
                }
            }

            // The shy pup brings the rose to a kid: creeps closer, loses its nerve, looks away, tries again, lays it down and bolts.
            function pupGift() {
                if (PUP.busy || !PUP.rose) { return null; }
                var near = [B, C].filter(function (kid) { return !kid.busy && Math.abs(kid.x - kid.home) < 6; });
                if (!near.length) { return null; }
                var kid = api.pick(near);
                var side = kid.x > pupX() ? 1 : -1;
                var stop = kid.x - side * 40;
                var start = pupX();
                var spot = kid.x - side * 13;
                PUP.busy = true;
                return occupy([kid], function () {
                    var kidPart;
                    return trot(start + (stop - start) * api.rand(.4, .7), 60).then(function () {
                        if (!api.chance(.6)) { return null; }
                        return api.sleep(api.rand(200, 420)).then(function () { setFacing(-side); return api.sleep(api.rand(450, 900)); })
                            .then(function () { setFacing(side); return nod(650); });
                    }).then(function () { return trot(stop, 58); })
                      .then(function () { return Promise.all([nod(800), kid.hop(7, 440)]); })
                      .then(function () {
                        setRose(false);
                        dropRose(spot, side);
                        PUP.rose = false;
                        kidPart = api.sleep(api.rand(250, 450)).then(function () { blush(kid); return kid.hop(8, 480); })
                            .then(function () { return api.sleep(api.rand(200, 500)); })
                            .then(function () {
                                var pickUp = kid.scoop(900);
                                api.sleep(450).then(function () { liftRose(spot); });
                                return pickUp;
                            })
                            .then(function () { petalShower(kid); return kid.cheer(1200); });
                        return api.sleep(api.rand(150, 300)).then(function () { return trot(start, api.rand(100, 130)); });
                    }).then(function () { return kidPart; });
                }).then(function () {
                    setFacing(1);
                    PUP.busy = false;
                    // a little later it finds another rose
                    api.sleep(api.rand(2600, 4400)).then(function () {
                        setRose(true);
                        PUP.rose = true;
                        heartBurst(pupX() + 24, 30, 4, { speed: [14, 32], ms: 800 });
                    });
                }, function (error) { PUP.busy = false; throw error; });
            }
            // Idle pup business: a hop-hop, a little stroll, or a bow.
            function pupPlay() {
                if (PUP.busy) { return null; }
                PUP.busy = true;
                var roll = Math.random(), job;
                if (roll < .4) {
                    job = api.animate(pupBob, [{ transform: "none" }, { transform: "translateY(-6px)", offset: .25 }, { transform: "none", offset: .5 },
                        { transform: "translateY(-6px)", offset: .75 }, { transform: "none" }], { duration: 760, easing: "ease-out" });
                } else if (roll < .75) {
                    job = trot(api.rand(204, 226), 40).then(function () { return api.chance(.5) ? nod(700) : null; });
                } else {
                    job = nod(900);
                }
                function done() { PUP.busy = false; }
                return job.then(done, function (error) { done(); throw error; });
            }

            // The pick of the next action: weighted at random, and if the chosen one cannot start (its kids are busy), the next one is tried.
            var ACTIONS = [[mailRun, 20], [toss, 17], [swap, 11], [heartAt, 15], [pupGift, 9], [celebrate, 9], [dash, 9], [volley, 5], [pupPlay, 5]];
            return api.loop(function () {
                var pool = ACTIONS.slice(), job = null;
                while (pool.length && !job) {
                    var total = pool.reduce(function (sum, a) { return sum + a[1]; }, 0);
                    var roll = Math.random() * total, index = 0;
                    while (index < pool.length - 1 && roll >= pool[index][1]) { roll -= pool[index][1]; index++; }
                    job = pool.splice(index, 1)[0][0]();
                }
                return job;
            }, [650, 1700]);
        }
    });
})();
