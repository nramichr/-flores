/*
  holidays/mlk.js: the days before the third Monday of January, and the day itself.
  A quiet, warm scene. Four children of different skin tones walk slowly side by side, holding hands, with their joined hands swinging
  a little. A white dove rests on a post, now and then lifts off and glides across to a plain sign with a heart on it (no words), and
  back again, once in a while letting a feather fall softly onto the heatmap. Now and then the children lift their joined hands together
  and a small heart of warm light floats up from them and settles on the heatmap. A sun rises at the edge of the ground and a candle burns
  at the other end. One gentle thing happens every few seconds. No fireworks, nothing thrown, nothing loud.
  Background: a few very slow, warm motes of light.
*/
PortfolioHoliday.define("mlk", {
    label: "Martin Luther King Jr. Day",

    // Quiet day: the automatic fidgets are off (the children keep hold of each other), and the heatmap twinkles are softer and slower.
    tone: "calm",
    fidget: false,

    cells: ["#f2c15a", "#fff0cf", "#5fbfb8", "#ffb36b"],
    cellCount: 9,

    // Soft, muted colors; the heatmap keeps its normal blues and adds the three warm accents in steps 2, 4 and 5: gold, soft orange and rose.
    heat: {
        light: ["#f6f2ea", "#f3e3bc", "#e6b04a", "#3f9a98", "#e8985a", "#d97a84"],
        dark: ["#1b2431", "#5c4d2c", "#b48d3c", "#25666c", "#b07a45", "#b0626e"]
    },

    glow: {
        light: ["rgba(245, 190, 90, .09)", "rgba(255, 179, 107, .06)", "rgba(95, 191, 184, .06)", "rgba(255, 240, 207, .1)"],
        dark: ["rgba(245, 190, 90, .12)", "rgba(255, 179, 107, .09)", "rgba(95, 191, 184, .09)", "rgba(255, 240, 207, .06)"]
    },

    // A few warm motes of light that drift very slowly. Nothing falls, nothing sparkles.
    ambient: {
        count: { divisor: 52000, min: 10, max: 16, mobileMin: 6, mobileMax: 9 },
        wind: .1,
        kinds: [
            { shape: "mote", weight: 1, size: [26, 56], speed: [6, 12], alpha: [.16, .3], motion: "drift", depth: .2, colors: ["#ffcf70", "#ffb36b", "#ffdca0"] }
        ]
    },

    css: ".holiday-scene { --hs-wood: #c98c52; --hs-wood-dark: #a96f3b; }\n" +
        ":root[data-theme=\"dark\"] .holiday-scene { --hs-wood: #d89a60; --hs-wood-dark: #b98048; }\n" +
        "@keyframes mlk-flap { from { transform: scaleY(1); } to { transform: scaleY(-.45); } }\n" +
        "@media (prefers-reduced-motion: no-preference) { .mlk-wing { transform-origin: 0 -1px; animation: mlk-flap .62s ease-in-out infinite alternate; } }",

    scene: function (kit) {
        var c = kit.c;
        var CREAM = "#fff3d6", GOLD = "#f7c85c", AMBER = "#f2a93b";

        // ---- the children (feet on y = 50), holding hands ----
        // Each hand is where the arm ends; neighbors are spaced so that one child's front hand meets the next child's back hand.
        var F = 48, reach = 3.6 + 10.5 * Math.sin(F * Math.PI / 180);
        var scales = [1.12, 1.04, 1.12, 1.0];
        var offsets = [0];
        for (var i = 1; i < scales.length; i++) { offsets.push(offsets[i - 1] + (scales[i - 1] + scales[i]) * reach); }
        var span = offsets[offsets.length - 1];
        var xs = offsets.map(function (o) { return 200 - span / 2 + o; });
        function kid(index, id, o) {
            o.id = id; o.dir = 1; o.scale = scales[index]; o.mitt = o.skin; o.bob = true; o.bobDelay = index * .9;
            o.front = { a: F }; o.back = { a: -F };
            return kit.kid(xs[index], o);
        }

        // ---- the dove: resting (feet at 0,0, facing right), and in flight (body center at 0,0) ----
        function doveSit() {
            return '<path class="ln" d="M-5.4 -6.4 L-13.6 -3.6 L-12.8 -2.2 L-5 -2.4 Z"/>' +
                '<ellipse class="ln" cx="0" cy="-5" rx="7" ry="4.8"/>' +
                '<circle class="ln" cx="5.6" cy="-10.2" r="3.1"/>' +
                '<path class="ln-thin" style="fill:#f0a24a;stroke-width:.7" d="M8.5 -10.4 L11.2 -9.6 L8.6 -8.8 Z"/>' +
                '<circle class="ln-dot" cx="6.5" cy="-10.8" r=".6"/>' +
                '<path class="ln-thin ln-paper" d="M-4.2 -6.6 Q.4 -9.8 4.8 -6 Q.6 -2.4 -4.2 -6.6 Z"/>' +
                '<path class="ln-thin" d="M-1.4 -1 L-1.4 .2 M1.6 -1 L1.6 .2"/>';
        }

        // ---- the sun coming up at the edge of the ground, with slowly breathing rays ----
        var rays = "";
        for (var r = 0; r < 9; r++) {
            var ang = (-170 + r * 20) * Math.PI / 180, r1 = 27, r2 = r % 2 ? 31.5 : 34;
            rays += '<path style="fill:none;stroke:' + AMBER + ';stroke-width:1.6;stroke-linecap:round" d="M' + (Math.cos(ang) * r1).toFixed(2) + ' ' + (Math.sin(ang) * r1).toFixed(2) +
                ' L' + (Math.cos(ang) * r2).toFixed(2) + ' ' + (Math.sin(ang) * r2).toFixed(2) + '"/>';
        }
        var sun =
            '<g transform="translate(334 49.8)">' +
            '<g class="a-pulse" style="--o:50% 100%">' + rays + '</g>' +
            '<path style="fill:' + GOLD + ';stroke:none" d="M-23 0 A23 23 0 0 1 23 0 Z"/>' +
            '<path style="fill:#ffe29a;stroke:none" d="M-14 0 A14 14 0 0 1 14 0 Z"/>' +
            '<path class="ln-thin" style="stroke-width:1.5" d="M-23 0 A23 23 0 0 1 23 0"/>' +
            '</g>';

        // ---- a candle at the far left, with a soft halo ----
        var candle =
            '<circle class="a-pulse" cx="0" cy="33" r="16" fill="url(#mlk-glow)" style="opacity:.75"/>' +
            '<ellipse class="ln" style="fill:#b9a58a" cx="0" cy="49" rx="6.6" ry="2"/>' +
            '<rect class="ln" style="fill:' + CREAM + '" x="-2.9" y="37.4" width="5.8" height="11.8" rx=".9"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-1 37.6 L-1 41 M1.4 37.6 L1.4 43.4"/>' +
            '<path class="ln-thin" style="stroke-width:.9" d="M0 37.4 L0 35.6"/>' +
            '<g transform="translate(0 35.6)"><g class="a-flicker"><path class="ln-thin" style="fill:#ffb347;stroke-width:.9" d="M0 -9 Q4.2 -3.6 0 0 Q-4.2 -3.6 0 -9 Z"/>' +
            '<path style="fill:#fff2b0;stroke:none" d="M0 -5.4 Q1.9 -2.8 0 -.6 Q-1.9 -2.8 0 -5.4 Z"/></g></g>';

        // ---- the post for the dove, and the plain heart sign it flies to ----
        var post =
            '<rect class="ln" style="fill:var(--hs-wood)" x="-2.6" y="29.4" width="5.2" height="20.6" rx=".8"/>' +
            '<rect class="ln" style="fill:var(--hs-wood-dark)" x="-4.4" y="27.8" width="8.8" height="2.8" rx="1.1"/>';
        var sign =
            '<rect class="ln" style="fill:var(--hs-wood)" x="-1.3" y="36" width="2.6" height="14" rx=".6"/>' +
            '<rect class="ln" x="-11.5" y="20.4" width="23" height="17" rx="2.6"/>' +
            '<path class="ln-thin" style="fill:#e8546f;stroke-width:1" d="M0 34.6 C-9.4 28.4 -6 22.4 0 25.6 C6 22.4 9.4 28.4 0 34.6 Z"/>';

        var inner =
            '<defs><radialGradient id="mlk-glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".5" stop-color="#ffd27a" stop-opacity=".3"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>' +
            sun +
            kit.at(26, 1, 1, candle) +
            kit.at(66, 1, 1, post) +
            '<g class="mlk-dove-a" transform="translate(66 28)">' + doveSit() + '</g>' +
            '<g class="mlk-dove-b" style="opacity:0" transform="translate(392 20.4) scale(-1 1)">' + doveSit() + '</g>' +
            kit.at(392, 1, 1, sign) +

            kid(0, "K1", { skin: c.skin1, coat: "#e9954f", pants: "#3b4f7a", scarf: "#fff3d6", hat: kit.hats.beanie("#4aa6a8", "#fff3d6") }) +
            kid(1, "K2", { skin: c.skin4, coat: "#4aa6a8", pants: "#4a3a5e", scarf: "#f2c15a", hat: kit.hats.earmuffs("#f2c15a") }) +
            kid(2, "K3", { skin: c.skin2, coat: "#d96a5a", pants: "#3f5a7a", scarf: "#4aa6a8", hat: kit.hats.beanie("#f2c15a", "#fff") }) +
            kid(3, "K4", { skin: c.skin3, coat: "#5b8fd1", pants: "#3f5a46", scarf: "#e9954f", hat: kit.hats.beanie("#d96a5a", "#fff3d6") });

        return kit.svg(inner);
    },

    run: function (scene, kit, api) {
        var kids = ["K1", "K2", "K3", "K4"].map(function (id) { return api.actor(id); });
        if (kids.some(function (kid) { return !kid; })) { return null; }
        var doveA = scene.querySelector(".mlk-dove-a"), doveB = scene.querySelector(".mlk-dove-b");
        var SPEED = 28, F = 48;   // F: the angle the arms hang at (the same number as in scene())
        var RANGE = [-60, 50];          // how far the group's center may move from where it starts
        var offset = 0;                  // where the group is now
        var groupBusy = false, doveBusy = false, doveAt = 0;
        var PERCH = [[66, 28], [392, 20.4]];

        function rot(deg) { return { transform: "rotate(" + deg + "deg)" }; }
        function armsOf(selector) { return kids.map(function (kid) { return kid.el.querySelector(selector); }); }
        var armF = armsOf(".kid-arm-f"), armB = armsOf(".kid-arm-b");
        var legA = armsOf(".kid-leg-a"), legB = armsOf(".kid-leg-b"), lean = armsOf(".kid-lean");

        // Standing still, the joined hands swing a little, all together (so the hands never come apart).
        var swing = { duration: 1900, iterations: Infinity, direction: "alternate", easing: "ease-in-out" };
        armF.concat(armB).forEach(function (arm) { if (arm) { api.play(arm, [rot(-3.5), rot(3.5)], swing); } });

        // somewhere soft on the top rows of the heatmap
        function heatSpot(x) {
            var box = api.heat();
            if (!box) { return null; }
            var lo = Math.max(14, box.left + 12), hi = Math.min(406, box.right - 12);
            return [Math.max(lo, Math.min(hi, x)), box.top + api.rand(8, 24)];
        }
        function slide(el, from, to, ms) {
            return new Promise(function (resolve) {
                var move = api.play(el, [{ transform: "translateX(" + from + "px)" }, { transform: "translateX(" + to + "px)" }], { duration: ms, easing: "ease-in-out", fill: "forwards" });
                move.finished.then(function () { el.style.transform = "translateX(" + to + "px)"; move.cancel(); resolve(); }, function () {});
            });
        }
        function faceAll(side) { return Promise.all(kids.map(function (kid) { return kid.face(side); })); }

        // ---- walking: slow steps, the joined hands swinging along ----
        function walk() {
            groupBusy = true;
            var target = api.rand(RANGE[0], RANGE[1]);
            if (Math.abs(target - offset) < 26) { target = offset < (RANGE[0] + RANGE[1]) / 2 ? api.rand(offset + 30, RANGE[1]) : api.rand(RANGE[0], offset - 30); }
            target = Math.max(RANGE[0], Math.min(RANGE[1], target));
            var dx = target - offset, ms = Math.abs(dx) / SPEED * 1000;
            return faceAll(dx > 0 ? 1 : -1).then(function () {
                var loops = [];
                kids.forEach(function (kid, i) {
                    var step = { duration: 640, iterations: Infinity, direction: "alternate", easing: "ease-in-out", delay: -api.rand(0, 640) };
                    loops.push(api.play(legA[i], [rot(-20), rot(20)], step));
                    loops.push(api.play(legB[i], [rot(20), rot(-20)], step));
                    loops.push(api.play(lean[i], [{ transform: "translateY(0)" }, { transform: "translateY(-.8px)" }], { duration: 320, iterations: Infinity, direction: "alternate", easing: "ease-out" }));
                });
                // the joined hands swing a bit more while walking (added on top of the standing swing)
                armF.concat(armB).forEach(function (arm) {
                    if (arm) { loops.push(api.play(arm, [rot(-4), rot(4)], { duration: 1280, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add" })); }
                });
                var from = offset;
                return Promise.all(kids.map(function (kid) { return slide(kid.el, from, target, ms); })).then(function () {
                    offset = target;
                    loops.forEach(function (loop) { loop.cancel(); });
                });
            }).then(function () { groupBusy = false; });
        }

        // ---- lifting the joined hands together; a heart of warm light floats up from them and settles on the heatmap ----
        function raiseHands() {
            groupBusy = true;
            var total = 4800;
            function frames(delta) {
                return [{ transform: "rotate(0deg)", offset: 0, easing: "ease-in-out" }, { transform: "rotate(" + delta + "deg)", offset: .24, easing: "linear" },
                    { transform: "rotate(" + delta + "deg)", offset: .8, easing: "ease-in-out" }, { transform: "rotate(0deg)", offset: 1 }];
            }
            var arms = [];
            armF.forEach(function (arm) { if (arm) { arms.push(api.animate(arm, frames(-(180 - 2 * F)), { duration: total })); } });
            armB.forEach(function (arm) { if (arm) { arms.push(api.animate(arm, frames(180 - 2 * F), { duration: total })); } });
            var heart = api.sleep(total * .3).then(function () {
                var hand = kids[1].point("hand");
                var from = [hand.x + 4, hand.y - 3];
                var spot = heatSpot(hand.x + api.rand(-70, 70));
                if (!spot) { return null; }
                var html = '<circle r="15" fill="url(#mlk-glow)"/><path class="ln-thin" style="fill:#ffd166;stroke-width:.7" transform="scale(1.55)" d="M0 3.4 C-5.2 -.6 -3.6 -5 0 -2.4 C3.6 -5 5.2 -.6 0 3.4 Z"/>';
                return api.fly({ from: from, to: spot, lift: 30, ms: 4300, html: html, spin: api.rand(-14, 14), fadeFrom: .9, shrink: .25 }).then(function () {
                    api.puff(spot[0], spot[1] - 2, { html: '<circle r="3" fill="none" stroke="#f2c15a" stroke-width=".8"/><circle r="5.2" fill="none" stroke="#f2c15a" stroke-width=".5" opacity=".6"/>', grow: 3.2, ms: 1600 });
                    api.flash(spot[0], spot[1], { color: "#ffd98a", radius: 72, peak: .5, ms: 2000, spread: 5 });
                    return api.sleep(260).then(function () { api.flash(spot[0], spot[1], { color: "#fff0cf", radius: 110, peak: .3, ms: 2200, spread: 7 }); });
                });
            });
            return Promise.all(arms.concat([heart])).then(function () { groupBusy = false; });
        }

        // ---- a child at the free end of the line waves, slowly, to the dove ----
        function wave() {
            groupBusy = true;
            var kid = kids[0].facing > 0 ? kids[3] : kids[0];
            return kid.wave(2200).then(function () { groupBusy = false; });
        }

        // ---- the dove lifts off, glides to the other perch and settles; sometimes a feather falls ----
        function glide() {
            doveBusy = true;
            var here = doveAt, there = 1 - here;
            var side = there > here ? 1 : -1;
            var from = [PERCH[here][0], PERCH[here][1] - 5], to = [PERCH[there][0], PERCH[there][1] - 5];
            var restHere = here === 0 ? doveA : doveB, restThere = there === 0 ? doveA : doveB;
            var ms = 5600, lift = 34;
            var html = '<g transform="scale(' + (side * 1.1) + ' 1.1)">' + doveFlyHtml + '</g>';
            restHere.style.opacity = "0";
            var flight = api.fly({ from: from, to: to, lift: lift, ms: ms, html: html });
            var feather = null;
            if (api.chance(.55)) {
                var u = api.rand(.3, .6);
                feather = api.sleep(ms * u).then(function () {
                    var p = api.arc(from, to, lift, u);
                    var spot = heatSpot(p.x + api.rand(-18, 18));
                    if (!spot) { return null; }
                    var html2 = '<path class="ln-thin ln-paper" d="M0 -5.6 Q3.6 -1 .4 6 Q-3.6 -1 0 -5.6 Z"/><path class="ln-thin" d="M0 -5 L.4 5.4"/>';
                    return api.fly({ from: [p.x, p.y + 4], to: spot, lift: 7, ms: 4200, html: html2, spin: api.rand(60, 120) * (api.chance(.5) ? 1 : -1), fadeFrom: .92 }).then(function () {
                        api.puff(spot[0], spot[1] - 1, { html: '<circle r="3" fill="none" stroke="#fff0cf" stroke-width=".8"/>', grow: 3, ms: 1300 });
                        api.flash(spot[0], spot[1], { color: "#fff0cf", radius: 62, peak: .5, ms: 1800, spread: 5 });
                    });
                });
            }
            return Promise.all([flight, feather]).then(function () {
                restThere.style.opacity = "1";
                doveAt = there;
                return api.sleep(900);
            }).then(function () { doveBusy = false; });
        }
        // (the flying dove's markup is kept next to the scene, rebuilt here so run() does not depend on scene())
        var doveFlyHtml =
            '<path class="ln" d="M-6 -.4 L-14 -2.6 L-13.2 .4 L-14 3 L-6 1.8 Z"/>' +
            '<g class="mlk-wing"><path class="ln-thin ln-paper" d="M-1 -2 Q-7 -15 4 -18 Q3 -9 3.4 -2 Z"/></g>' +
            '<ellipse class="ln" cx="0" cy="0" rx="7.4" ry="3.8"/>' +
            '<circle class="ln" cx="6.6" cy="-1.9" r="3"/>' +
            '<path class="ln-thin" style="fill:#f0a24a;stroke-width:.7" d="M9.3 -2.2 L11.9 -1.4 L9.3 -.6 Z"/>' +
            '<circle class="ln-dot" cx="7.6" cy="-2.5" r=".6"/>' +
            '<g class="mlk-wing"><path class="ln-thin ln-paper" d="M-3 -1.2 Q-11 -13 2 -16 Q.8 -7.4 2.4 -1.2 Z"/></g>';

        return api.loop(function () {
            var roll = Math.random();
            if (roll < .22 && !doveBusy) { return glide(); }
            if (groupBusy) { return null; }
            if (roll < .62) { return walk(); }
            if (roll < .8) { return raiseHands(); }
            if (roll < .9 && doveBusy) { return wave(); }
            return null;
        }, [3000, 5600]);
    }
});
