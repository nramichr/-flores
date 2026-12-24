/*
  holidays/presidents.js: the days before Presidents' Day (third Monday of February).
  Scene: a small civic parade. A flagpole with a flag rippling in the breeze, a little reviewing stand with bunting,
  and four kids in paper tricorn hats carrying small flags. They march in step, wave their flags, hop for joy, and now and
  then one tosses a paper star that lands on the heatmap: a little spray of red, white and blue confetti, soft red, white and
  blue squares, a gust in the big flag and the other kids cheering. Calm and festive: no slapstick, no real people, no portraits.
  Nothing repeats on a timer: every action is picked at random.
  Background: a very few slow stars.
*/
(function () {
    var NAVY = "#2c4a96", RED = "#d9384a", GOLD = "#f5b930", BLUE = "#2f66d8";

    // ---- small drawing helpers ----
    function starPath(cx, cy, outer, inner) {
        var pts = [];
        for (var i = 0; i < 10; i++) {
            var r = i % 2 === 0 ? outer : inner;
            var a = -Math.PI / 2 + i * Math.PI / 5;
            pts.push((cx + Math.cos(a) * r).toFixed(2) + " " + (cy + Math.sin(a) * r).toFixed(2));
        }
        return "M" + pts.join(" L") + " Z";
    }
    function star(cx, cy, r, fill, animation) {
        var path = '<path class="ln-thin" style="fill:' + fill + ';stroke-width:.9" d="' + starPath(0, 0, r, r * .45) + '"/>';
        return '<g transform="translate(' + cx + ' ' + cy + ')">' + (animation ? '<g class="' + animation + '">' + path + "</g>" : path) + "</g>";
    }

    // A flag is a set of stripes whose edges follow a gentle wave, so it looks like cloth in a breeze.
    // The canton (the blue corner) shares the same wave. k = how tight the ripples are.
    function ripple(x, amp, k) { return Math.sin(x * k) * amp; }
    function band(x0, x1, y0, y1, amp, k) {
        var top = [], bottom = [], steps = Math.max(4, Math.round((x1 - x0) / 2)), i;
        for (i = 0; i <= steps; i++) { var x = x0 + (x1 - x0) * i / steps; top.push(x.toFixed(1) + " " + (y0 + ripple(x, amp, k)).toFixed(2)); }
        for (i = steps; i >= 0; i--) { var xb = x0 + (x1 - x0) * i / steps; bottom.push(xb.toFixed(1) + " " + (y1 + ripple(xb, amp, k)).toFixed(2)); }
        return "M" + top.join(" L") + " L" + bottom.join(" L") + " Z";
    }
    // w x h flag with 5 stripes and a blue canton (cw x ch) that may hold a few white stars.
    function flagMarkup(w, h, cw, ch, amp, k, line, withStars) {
        var each = h / 5, out = "", i;
        for (i = 0; i < 5; i++) {
            out += '<path style="fill:' + (i % 2 === 0 ? RED : "#fff") + '" d="' + band(0, w, i * each, (i + 1) * each + .15, amp, k) + '"/>';
        }
        out += '<path style="fill:' + NAVY + '" d="' + band(0, cw, 0, ch, amp, k) + '"/>';
        if (withStars) {
            [[2.6, 2.4], [6.2, 2.4], [4.4, 4.7], [8.2, 4.7], [2.6, 7], [6.2, 7]].forEach(function (p) {
                out += '<circle fill="#fff" cx="' + p[0] + '" cy="' + (p[1] + ripple(p[0], amp, k)).toFixed(2) + '" r=".78"/>';
            });
        }
        var edge = [], back = [];
        for (i = 0; i <= 8; i++) { edge.push((w * i / 8).toFixed(1) + " " + ripple(w * i / 8, amp, k).toFixed(2)); }
        for (i = 8; i >= 0; i--) { back.push((w * i / 8).toFixed(1) + " " + (h + ripple(w * i / 8, amp, k)).toFixed(2)); }
        out += '<path class="ln-thin" style="stroke-width:' + line + '" d="M' + edge.join(" L") + " L" + back.join(" L") + ' Z"/>';
        return out;
    }

    // The small flag a kid carries. The item lives in the arm's own frame, so it is turned by the arm angle a to stand upright.
    function handFlag(a) {
        return '<g transform="translate(0 10.5) rotate(' + a + ')">' +
            '<path class="ln-thin" style="stroke:var(--hs-stick);stroke-width:1.2" d="M0 3.4 L0 -15.5"/>' +
            '<g transform="translate(.5 -15.5)"><g class="a-sway" style="--o:0% 50%;--amp:6deg">' + flagMarkup(10, 6.5, 4.4, 3.5, .35, 1.2, .65, false) + "</g></g></g>";
    }
    // A paper star, held between the fingers.
    function handStar() {
        return '<g transform="translate(0 10.5)"><path class="ln-thin" style="fill:' + GOLD + ';stroke-width:.9" d="' + starPath(0, 5, 4.6, 2.1) + '"/></g>';
    }
    // The same star flying through the air (drawn around 0,0).
    function flyingStar() {
        return '<path class="ln-thin" style="fill:' + GOLD + ';stroke-width:.9" d="' + starPath(0, 0, 4.6, 2.1) + '"/>';
    }
    // One tiny confetti star for a burst, in a given color.
    function confettiStar(color) {
        return '<path class="ln-thin" style="fill:' + color + ';stroke-width:.4" d="' + starPath(0, 0, 2.3, 1) + '"/>';
    }

    // A paper tricorn: a small crown behind, and the brim folded up into a triangle that points down over the forehead,
    // with a bright edge and a little cockade.
    function tricorn(fill, trim, cockade) {
        return '<path class="ln" style="fill:' + fill + ';stroke-width:1.3" d="M-5.2 9 Q-5.4 2.6 0 2.2 Q5.4 2.6 5.2 9 Z"/>' +
            '<path class="ln" style="fill:' + fill + ';stroke-width:1.3" d="M-11.2 5.8 Q0 9.6 11.2 5.8 Q10 11.2 0 14 Q-10 11.2 -11.2 5.8 Z"/>' +
            '<path class="ln-thin" style="stroke:' + trim + ';stroke-width:.95" d="M-9.2 7.6 Q-7.6 11 0 12.2 Q7.6 11 9.2 7.6"/>' +
            '<circle class="ln-thin" style="fill:' + cockade + ';stroke-width:.7" cx="-6.2" cy="7.6" r="1.6"/><circle fill="#fff" cx="-6.2" cy="7.6" r=".55"/>';
    }

    PortfolioHoliday.define("presidents", {
        label: "Presidents' Day",
        tone: "calm",

        cells: ["#d9384a", "#bcd4ff", "#2c4a96"],
        cellCount: 9,

        // The heatmap in softened flag colors: paper white, pale blue, two blues, a muted red and a rose.
        heat: {
            light: ["#f2f4f8", "#cddcf2", "#6d89c8", "#34519c", "#d9565f", "#e8a0a8"],
            dark: ["#1b2431", "#25395f", "#4a69b5", "#2a4590", "#c44350", "#8d4a5a"]
        },

        glow: {
            light: ["rgba(217, 56, 74, .07)", "rgba(44, 74, 150, .07)", "rgba(217, 56, 74, .05)", "rgba(44, 74, 150, .06)"],
            dark: ["rgba(226, 64, 84, .12)", "rgba(60, 100, 200, .13)", "rgba(226, 64, 84, .09)", "rgba(60, 100, 200, .11)"]
        },

        // Very few, very slow stars: they fade in and out as they drift, so the page stays calm.
        ambient: {
            count: { divisor: 52000, min: 12, max: 22, mobileMin: 6, mobileMax: 10 },
            wind: .2,
            kinds: [
                { shape: "star", weight: 3, size: [9, 15], speed: [7, 14], alpha: [.3, .5], motion: "drift", depth: .3,
                    colors: { light: [NAVY, RED, "#7d9be0"], dark: ["#8fb0ff", "#ff7b8a", "#ffffff"] } },
                { shape: "star", weight: 2, size: [8, 13], speed: [9, 15], alpha: [.3, .5], sway: [4, 9], spin: .3, motion: "fall", depth: .4,
                    colors: { light: [NAVY, RED, "#7d9be0"], dark: ["#8fb0ff", "#ff7b8a", "#ffffff"] } }
            ]
        },

        css: ".holiday-scene { --hs-stick: #8a5a35; --hs-pole: #d3dae4; --hs-wood: #c98c52; --hs-stone: #b9c2cf; --pd-sky: #2c4a96; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-stick: #c28a56; --hs-pole: #e8edf4; --hs-wood: #d89a60; --hs-stone: #8995a6; --pd-sky: #7ea4f5; }\n" +
            // The big flag ripples: it leans a little up and down and breathes in and out, at its own slow pace.
            "@media (prefers-reduced-motion: no-preference) { .pd-wave { transform-box: view-box; transform-origin: 0 0; animation: pd-wave var(--dur, 5s) ease-in-out infinite; animation-delay: var(--d, 0s); } }\n" +
            "@keyframes pd-wave { 0%, 100% { transform: skewY(-4deg) scaleX(1); } 50% { transform: skewY(4.5deg) scaleX(.94); } }",

        scene: function (kit) {
            var c = kit.c;

            // ---- flagpole (left) with a rippling flag ----
            var pole =
                '<path class="ln-thin" style="stroke-width:2.8" d="M36 49 L36 -2.5"/>' +
                '<path class="ln-thin" style="stroke:var(--hs-pole);stroke-width:1.1" d="M36 49 L36 -2.5"/>' +
                '<circle class="ln" style="fill:' + GOLD + ';stroke-width:1.1" cx="36" cy="-3.7" r="1.7"/>' +
                '<rect class="ln" style="fill:var(--hs-stone);stroke-width:1.2" x="30.5" y="45" width="11" height="5" rx="1.2"/>' +
                '<g transform="translate(37 -.5)"><g class="pd-wave" style="--dur:5.4s;--d:-1.3s">' + flagMarkup(26, 15, 11, 9, 1.05, .42, .9, true) + "</g></g>";

            // ---- reviewing stand (right): striped skirt, posts, bunting, a little lectern ----
            var skirt = "";
            for (var i = 0; i < 7; i++) {
                skirt += '<rect style="fill:' + (i % 2 === 0 ? RED : "#fff") + '" x="' + (338 + i * 10) + '" y="40.5" width="10" height="9.5"/>';
            }
            var bunting = "";
            var colors = [RED, "#fff", NAVY];
            [.09, .22, .35, .5, .65, .78, .91].forEach(function (t, n) {
                var px = (1 - t) * (1 - t) * 346 + 2 * (1 - t) * t * 375 + t * t * 404;
                var py = (1 - t) * (1 - t) * 9 + 2 * (1 - t) * t * 23 + t * t * 9;
                bunting += '<g transform="translate(' + px.toFixed(1) + " " + py.toFixed(1) + ')"><g class="pd-pennant a-sway" style="--o:50% 0%;--amp:6deg">' +
                    '<path class="ln-thin" style="fill:' + colors[n % 3] + ';stroke-width:.85" d="M-3.1 0 L3.1 0 L0 7.6 Z"/></g></g>';
            });
            var stand =
                '<path class="ln-thin" style="stroke-width:3.2" d="M344 38 L344 9 M402 38 L402 9"/>' +
                '<path class="ln-thin" style="stroke:var(--hs-wood);stroke-width:1.5" d="M344 38 L344 9 M402 38 L402 9"/>' +
                '<path class="ln-thin" style="stroke-width:1" d="M344 9 Q373 24 402 9"/>' + bunting +
                star(344, 5.4, 3.5, GOLD, "a-glint") + star(402, 5.4, 3.5, GOLD, "a-glint") +
                '<path class="ln" style="fill:' + NAVY + '" d="M366.5 38 L368.6 28.5 L379.4 28.5 L381.5 38 Z"/>' +
                star(374, 33.4, 2.4, "#fff") +
                skirt + '<rect class="ln-thin" style="stroke-width:1.2" x="338" y="40.5" width="70" height="9.5"/>' +
                '<rect class="ln" style="fill:var(--hs-wood)" x="336" y="36.4" width="74" height="4.4" rx="1"/>';

            // ---- a few stars in the sky ----
            var sky = star(130, 3.2, 3.2, RED, "a-twinkle") + star(212, -1.2, 2.8, "var(--pd-sky)", "a-glint") + star(288, 3.8, 3, GOLD, "a-twinkle") +
                kit.sparkle(176, 1, .7, 1.4) + kit.sparkle(262, 0, .6, 3.2);

            var inner = sky + stand + pole +
                kit.kid(100, { id: "A", dir: 1, skin: c.skin2, coat: RED, pants: NAVY, hat: tricorn(NAVY, GOLD, RED),
                    front: { a: 108, item: handFlag(108) }, back: { a: 22 }, bob: true, bobDelay: .4 }) +
                kit.kid(172, { id: "B", dir: 1, skin: c.skin4, coat: "#3b78e0", pants: "#6b3f2a", hat: tricorn("#f3ead2", RED, NAVY),
                    front: { a: 146, item: handFlag(146) }, back: { a: 34 } }) +
                kit.kid(244, { id: "C", dir: 1, skin: c.skin1, coat: "#fff3d6", pants: "#2f4b8f", scarf: RED, hat: tricorn(RED, "#fff", NAVY),
                    front: { a: 70, item: handStar() }, back: { a: 26 }, bob: true, bobDelay: 1.2 }) +
                kit.kid(302, { id: "D", dir: 1, skin: c.skin3, coat: NAVY, pants: "#5a3d7a", hat: tricorn("#f3ead2", NAVY, RED),
                    front: { a: 70, item: handStar() }, back: { a: 30 }, stance: "wide" });

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var all = [A, B, C, D];
            // how far each kid may walk from its spot (they never reach each other)
            var span = { A: [74, 126], B: [146, 198], C: [218, 270], D: [280, 314] };
            var bigFlag = scene.querySelector(".pd-wave");
            var pennants = Array.prototype.slice.call(scene.querySelectorAll(".pd-pennant"));
            var PATRIOT = [RED, "#ffffff", BLUE];

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function rot(deg) { return { transform: "rotate(" + deg + "deg)" }; }
            function part(kid, selector) { return kid.el.querySelector(selector); }
            function lightTheme() { return document.documentElement.getAttribute("data-theme") !== "dark"; }

            // A slow, upright march: the engine's run gives the travel, and its quick jog is replaced by a calmer stride.
            // (The kid is marked busy by the caller, so the idle fidgets keep out of the way.)
            function march(kid, to) {
                var done = false, extra = [];
                var job = kid.run(to, { speed: api.rand(28, 40) });
                api.sleep(240).then(function () {
                    if (done) { return; }
                    var stride = { duration: api.rand(380, 450), iterations: Infinity, direction: "alternate", easing: "ease-in-out" };
                    extra.push(api.play(part(kid, ".kid-leg-a"), [rot(-24), rot(24)], stride));
                    extra.push(api.play(part(kid, ".kid-leg-b"), [rot(24), rot(-24)], stride));
                    extra.push(api.play(part(kid, ".kid-arm-f"), [rot(-8), rot(8)], stride));
                    extra.push(api.play(part(kid, ".kid-arm-b"), [rot(10), rot(-10)], stride));
                    extra.push(api.play(part(kid, ".kid-lean"), [{ transform: "rotate(1.5deg) translateY(0)" }, { transform: "rotate(1.5deg) translateY(-1.2px)" }],
                        { duration: stride.duration / 2, iterations: Infinity, direction: "alternate", easing: "ease-out" }));
                });
                return job.then(function () { done = true; extra.forEach(function (a) { a.cancel(); }); });
            }

            // A gust lifts the big flag and flutters the bunting for a moment.
            function gust() {
                if (bigFlag) {
                    api.play(bigFlag, [{ transform: "skewY(-4deg) scaleX(1)" }, { transform: "skewY(8deg) scaleX(.88)", offset: .28 }, { transform: "skewY(-6deg) scaleX(.95)", offset: .58 },
                        { transform: "skewY(4deg) scaleX(.97)", offset: .82 }, { transform: "skewY(-4deg) scaleX(1)" }], { duration: 1700, easing: "ease-in-out" });
                }
                pennants.forEach(function (el, i) {
                    api.sleep(i * 70).then(function () {
                        api.play(el, [{ transform: "rotate(0deg)" }, { transform: "rotate(-15deg)", offset: .3 }, { transform: "rotate(9deg)", offset: .62 }, { transform: "rotate(0deg)" }],
                            { duration: 1100, easing: "ease-in-out" });
                    });
                });
            }

            // Some or all of the kids step off together toward one side.
            function parade() {
                var free = idle(all);
                if (free.length < 2) { return null; }
                var side = api.chance(.5) ? 1 : -1;
                free.sort(function (a, b) { return side > 0 ? b.x - a.x : a.x - b.x; });
                free.forEach(function (kid) { kid.busy = true; });
                var lead = free[0];
                return Promise.all(free.map(function (kid, i) {
                    var s = span[kid.id];
                    var dest = side > 0 ? s[1] - api.rand(0, 8) : s[0] + api.rand(0, 8);
                    return api.sleep(i * api.rand(150, 400)).then(function () {
                        return Math.abs(dest - kid.x) < 10 ? kid.face(side) : march(kid, dest);
                    }).then(function () { return kid === lead && api.chance(.5) ? kid.hop(6, 500) : null; })
                      .then(function () { return api.sleep(api.rand(150, 500)); }).then(function () { kid.busy = false; });
                }));
            }

            function march1(kid) {
                var s = span[kid.id];
                kid.busy = true;
                var dest = api.rand(s[0], s[1]);
                if (Math.abs(dest - kid.x) < 14) { dest = kid.x < (s[0] + s[1]) / 2 ? s[1] - 3 : s[0] + 3; }
                return march(kid, dest).then(function () { return api.sleep(api.rand(150, 500)); }).then(function () { kid.busy = false; });
            }

            function waveFlag(kid) {
                kid.busy = true;
                return kid.face(api.chance(.5) ? 1 : -1).then(function () { return kid.wave(api.rand(1700, 2300)); }).then(function () { kid.busy = false; });
            }

            function hopFor(kid) {
                kid.busy = true;
                return kid.hop(6, 520).then(function () { return api.chance(.5) ? kid.hop(6, 460) : null; }).then(function () { kid.busy = false; });
            }

            // Is the star's path through the sky clear of every other kid's head?
            function clear(from, landX, thrower) {
                for (var u = .55; u <= .85; u += .1) {
                    var px = from + u * (landX - from);
                    for (var i = 0; i < all.length; i++) {
                        if (all[i] !== thrower && Math.abs(all[i].x - px) < 17) { return false; }
                    }
                }
                return true;
            }

            // The kids who are free for a moment turn and cheer for the star.
            function applaud() {
                idle(all).forEach(function (kid) {
                    if (!api.chance(.7)) { return; }
                    kid.busy = true;
                    api.sleep(api.rand(0, 500)).then(function () { return api.chance(.5) ? kid.hop(7, 500) : kid.wave(1300); }).then(function () { kid.busy = false; });
                });
            }

            // A paper star arcs over and lands on the heatmap; red, white and blue squares light up softly.
            function toss(kid) {
                var box = api.heat();
                if (!box) { return null; }
                var lo = Math.max(20, box.left + 16), hi = Math.min(402, box.right - 16), land = null, side = 0;
                for (var tries = 0; tries < 12 && land === null; tries++) {
                    var s = api.chance(.5) ? 1 : -1;
                    var x = Math.max(lo, Math.min(hi, kid.x + s * api.rand(46, 130)));
                    if (Math.abs(x - kid.x) > 30 && clear(kid.x, x, kid)) { land = x; side = x > kid.x ? 1 : -1; }
                }
                if (land === null) { return null; }
                kid.busy = true;
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var thrown = kid.face(side).then(function () {
                    var swing = kid.throwBall({ ms: 1200, onRelease: release });
                    return released.then(function () {
                        var hand = kid.point("hand");
                        var to = [land, box.top + api.rand(10, 22)];
                        return api.fly({ from: [hand.x, hand.y], to: to, lift: 50, ms: 1650, html: flyingStar(), spin: 540 * side }).then(function () {
                            api.puff(to[0], to[1] - 2, { grow: 2.4, ms: 900 });
                            api.burst(to[0], to[1] - 2, { n: 12, colors: PATRIOT, speed: [20, 50], size: [1, 1.9], gravity: 90, ms: 1000 });
                            api.burst(to[0], to[1] - 2, { n: 4, html: confettiStar(GOLD), speed: [14, 34], gravity: 50, ms: 1200 });
                            var plain = lightTheme() ? "#c9dcff" : "#ffffff";
                            api.flash(to[0] - 31, to[1], { color: RED, radius: 31, peak: .65, ms: 1900 });
                            api.sleep(200).then(function () { api.flash(to[0], to[1], { color: plain, radius: 31, peak: .8, ms: 1900 }); });
                            api.sleep(400).then(function () { api.flash(to[0] + 31, to[1], { color: BLUE, radius: 31, peak: .65, ms: 1900 }); });
                            gust();
                            applaud();
                        }).then(function () { return swing; });
                    });
                });
                return thrown.then(function () { return api.sleep(api.rand(300, 700)); }).then(function () { return kid.showBall(); })
                    .then(function () { kid.busy = false; });
            }

            return api.loop(function () {
                var roll = Math.random();
                var free = idle(all);
                if (!free.length) { return null; }
                if (roll < .27) { return parade(); }
                if (roll < .39) { return march1(api.pick(free)); }
                if (roll < .55) { return waveFlag(api.pick(free)); }
                if (roll < .77) {
                    var throwers = idle([C, D]);
                    return throwers.length ? toss(api.pick(throwers)) : null;
                }
                if (roll < .9) { return hopFor(api.pick(free)); }
                return null;
            }, [1200, 2700]);
        }
    });
})();
