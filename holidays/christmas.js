/*
  holidays/christmas.js: December 1 to 25.
  Scene: a snowball fight. Two kids on the left, two on the right (one behind a snow fort), a snowman, a sled and a tree.
  Kids sprint out and back, throw, duck, get hit and sit down in the snow, scoop up more snow, cheer, hit the snowman's
  hat clean off, and now and then lob one high so it lands on the heatmap and the squares around it light up.
  Nothing repeats on a timer: every action is picked at random, and several things happen at once.
  Background: gentle snow.
*/
PortfolioHoliday.define("christmas", {
    label: "Christmas",

    cells: ["#e8374c", "#2fb36d", "#ffb81c", "#7cc8ff"],

    // The heatmap itself wears the holiday: snow, mint, two greens, red and gold.
    heat: {
        light: ["#f1f5f2", "#a9e3bd", "#2fb36d", "#16895a", "#e8374c", "#ffb81c"],
        dark: ["#1b2431", "#1f5238", "#2fa96a", "#17794e", "#d62f46", "#d9a012"]
    },

    glow: {
        light: ["rgba(214, 48, 67, .08)", "rgba(38, 168, 98, .07)", "rgba(255, 184, 28, .07)", "rgba(38, 132, 240, .065)"],
        dark: ["rgba(226, 50, 70, .14)", "rgba(38, 168, 98, .12)", "rgba(255, 184, 28, .1)", "rgba(38, 132, 240, .12)"]
    },

    // Snow: few flakes, slow and fairly faint, so they never compete with the page.
    ambient: {
        count: { divisor: 15000, min: 45, max: 80, mobileMin: 22, mobileMax: 36 },
        wind: .5,
        kinds: [
            { shape: "snow-dot", weight: 56, size: [4.8, 8.4], speed: [17, 28], alpha: [.42, .58], sway: [5, 12], depth: .25, twinkle: .08 },
            { shape: "snow-dot", weight: 34, size: [8.8, 15.2], speed: [28, 44], alpha: [.62, .62], sway: [8, 18], depth: .6, twinkle: .08 },
            { shape: "snow-blur", weight: 4, size: [18, 34], speed: [52, 76], alpha: [.2, .2], sway: [12, 24], depth: 1 },
            { shape: "snow-crystal", weight: 6, size: [17, 26], speed: [32, 48], alpha: [.72, .72], sway: [10, 22], depth: .85, spin: .3, spriteSize: 96 }
        ]
    },

    css: ".holiday-scene { --hs-stick: #7b4f2b; --hs-tree: #4cb877; --hs-trunk: #b9814f; --hs-wood: #c98c52; }\n" +
        ":root[data-theme=\"dark\"] .holiday-scene { --hs-stick: #b17a48; --hs-tree: #3fbf7a; --hs-trunk: #c28a56; --hs-wood: #d89a60; }",

    scene: function (kit) {
        var c = kit.c;
        var ball = '<circle class="ln" style="fill:#fff" cx="0" cy="12.9" r="3"/>';

        // ---- snowman (far left) ----
        var snowman =
            '<g class="snow-wobble" style="transform-origin:0 50px">' +
            '<path class="ln-thin" style="stroke:var(--hs-stick);stroke-width:1.7" d="M-7.5 25 L-17 19 M-17 19 L-19.5 14.5 M-17 19 L-20 21.5"/>' +
            '<g transform="translate(7.5 25)"><g class="a-pivot a-wave"><path class="ln-thin" style="stroke:var(--hs-stick);stroke-width:1.7" d="M0 0 L9.5 -6.5 M9.5 -6.5 L12 -11 M9.5 -6.5 L13 -4.2"/></g></g>' +
            '<circle class="ln" cx="0" cy="40" r="10"/><circle class="ln" cx="0" cy="26" r="7.6"/><circle class="ln" cx="0" cy="14" r="6"/>' +
            '<circle class="ln-dot" cx="-2.2" cy="13" r=".95"/><circle class="ln-dot" cx="2.2" cy="13" r=".95"/>' +
            '<path class="ln-thin" style="fill:#f28c28" d="M0 14.2 L8.4 15.6 L0 16.7 Z"/>' +
            '<circle class="ln-dot" cx="0" cy="28.2" r="1"/><circle class="ln-dot" cx="0" cy="33" r="1"/><circle class="ln-dot" cx="0" cy="40" r="1"/>' +
            '<path class="ln-thin" style="fill:#e23246" d="M-6.4 19.4 Q0 24 6.4 19.4 L6 22.6 Q0 27 -6 22.6 Z"/>' +
            '<g transform="translate(2.4 23.2)"><g class="a-pivot a-sway" style="--amp:6deg"><path class="ln-thin" style="fill:#c21f36" d="M0 0 L3.2 -.6 L4.8 7.6 L1.6 8.2 Z"/></g></g>' +
            '<g class="snow-hat" style="transform-box:fill-box;transform-origin:center"><g class="a-tip" style="--o:50% 100%"><rect class="ln-hat" x="-4.8" y=".6" width="9.6" height="8" rx="1"/><rect x="-4.2" y="5" width="8.4" height="2.2" fill="#e23246"/>' +
            '<ellipse class="ln-hat" cx="0" cy="8.8" rx="8.2" ry="1.8"/></g></g></g>';

        // ---- tree (far right) ----
        function bulb(x, y, color) {
            return '<circle class="ln-thin a-glint" style="fill:' + color + ';stroke-width:.6" cx="' + x + '" cy="' + y + '" r="1.7"/>';
        }
        var tree =
            '<rect class="ln" style="fill:var(--hs-trunk)" x="-2.6" y="44" width="5.2" height="6.4" rx=".6"/>' +
            '<path class="ln" style="fill:var(--hs-tree)" d="M0 24 L15 46 Q0 49 -15 46 Z"/>' +
            '<path class="ln" style="fill:var(--hs-tree)" d="M0 14 L11.5 35 Q0 38 -11.5 35 Z"/>' +
            '<path class="ln" style="fill:var(--hs-tree)" d="M0 6.5 L8 24 Q0 27 -8 24 Z"/>' +
            bulb(-5.5, 41, "#ff4a5f") + bulb(5.5, 42, "#ffc83a") + bulb(0, 34, "#4aa3ff") +
            bulb(-4.5, 29, "#ffc83a") + bulb(4.2, 27.5, "#ff4a5f") + bulb(-1, 20, "#ff4a5f") + bulb(2.4, 16.5, "#ffc83a") +
            '<g transform="translate(0 4.5) scale(.25)"><g class="a-twinkle"><path class="ln" style="fill:#ffd24a;stroke-width:3.2" d="M0 -12.5 L3.06 -4.21 L11.89 -3.86 L4.95 1.61 L7.35 10.11 L0 5.2 L-7.35 10.11 L-4.95 1.61 L-11.89 -3.86 L-3.06 -4.21 Z"/></g></g>';

        // ---- sled ----
        var sled =
            '<path class="ln-thin" style="stroke-width:1.5" d="M-16 49.4 L13 49.4 Q19 49.4 19 43.4"/>' +
            '<path class="ln-thin" style="stroke-width:1.2" d="M-9 49.4 L-9 44 M8 49.4 L8 44"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-14" y="41.2" width="30" height="3.6" rx="1.2"/>' +
            '<path class="ln-thin" d="M-5 41.2 L-5 44.8 M3 41.2 L3 44.8"/>';

        // ---- snow fort ----
        var fort =
            '<path class="ln" d="M-27 50 L-27 40.5 Q-27 35.5 -22 35.5 L22 35.5 Q27 35.5 27 40.5 L27 50 Z"/>' +
            '<path class="ln-thin" d="M-27 43 L27 43 M-10 35.5 L-10 43 M10 35.5 L10 43 M-18 43 L-18 50 M1 43 L1 50 M19 43 L19 50"/>';

        var inner =
            kit.sparkle(150, 8, .8, 0) + kit.sparkle(238, 4, .7, 2.2) + kit.sparkle(190, 22, .6, 4) +
            kit.at(190, 1.14, 1, sled) +
            kit.at(26, 1.14, 1, snowman) +

            // left team (faces right)
            kit.kid(78, { id: "A", dir: 1, coat: c.red, pants: "#2f4b8f", skin: c.skin1, scarf: "#fff", hat: kit.hats.beanie(c.green, "#fff"),
                front: { a: 70, item: ball }, back: { a: 28 }, stance: "wide" }) +
            kit.kid(128, { id: "B", dir: 1, coat: c.gold, pants: "#5a3d7a", skin: c.skin3, hat: kit.hats.earmuffs(c.teal), bob: true, bobDelay: 1.5,
                front: { a: 70, item: ball }, back: { a: 24 } }) +

            // tree and presents
            kit.gift(358, 42, 8.5, 8, "#e23246") + kit.gift(367, 38, 7.5, 12, "#f5b930") +
            kit.at(398, 1.14, 1, tree) +

            // right team (faces left); one of them hides behind the fort
            kit.kid(306, { id: "D", dir: -1, coat: c.blue, pants: "#2f4b8f", skin: c.skin4, hat: kit.hats.beanie(c.red, c.gold), bob: true,
                front: { a: 70, item: ball }, back: { a: 40 } }) +
            kit.at(306, 1.14, 1, fort) +
            kit.kid(254, { id: "C", dir: -1, coat: c.green, pants: "#6b3f2a", skin: c.skin2, scarf: c.gold, hat: kit.hats.santa(),
                front: { a: 70, item: ball }, back: { a: 28 }, stance: "wide" });

        return kit.svg(inner);
    },

    // The game. Every action is chosen at random, the gaps are short and random, and several things overlap, so it never settles into a visible loop.
    run: function (scene, kit, api) {
        var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
        if (!A || !B || !C || !D) { return null; }
        var left = [A, B], right = [C, D], all = [A, B, C, D];
        all.forEach(function (kid) { kid.ready = true; kid.base = kid.facing; });
        // how far each kid may run from its spot (the sled and the fort stay in the way of nobody: kids run past them)
        var room = { A: [50, 104], B: [112, 196], C: [222, 270] };
        var snowHat = scene.querySelector(".snow-hat"), snowWobble = scene.querySelector(".snow-wobble");
        var SNOW = ["#ffffff", "#e3f3ff", "#cfe6ff"];

        function teamOf(kid) { return left.indexOf(kid) !== -1 ? left : right; }
        function foesOf(kid) { return teamOf(kid) === left ? right : left; }
        function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
        function splat(x, y) { api.puff(x, y); api.burst(x, y, { n: 11, colors: SNOW }); }

        // Anyone whose head the ball would pass through ducks as it goes by.
        function warn(from, to, lift, ms, except) {
            all.forEach(function (kid) {
                if (kid === except || kid.busy) { return; }
                var lo = Math.min(from[0], to[0]), hi = Math.max(from[0], to[0]);
                if (kid.x < lo + 6 || kid.x > hi - 6) { return; }
                var u = (kid.x - from[0]) / (to[0] - from[0]);
                var p = api.arc(from, to, lift, u);
                if (Math.abs(p.y - kid.point("head").y) < 11) {
                    kid.busy = true;
                    api.sleep(Math.max(0, ms * u - 380)).then(function () { return kid.duck(950); }).then(function () { kid.busy = false; });
                }
            });
        }

        function reload(kid) {
            return api.sleep(api.rand(150, 450)).then(function () { return kid.scoop(850); }).then(function () { kid.ready = true; });
        }

        // The ball leaves the hand: it hits (resolves true) or the target ducks and it sails over (resolves false).
        function throwAt(thrower, target) {
            var hand = thrower.point("hand"), head = target.point("head");
            var side = target.x > thrower.x ? 1 : -1;
            var dx = Math.abs(head.x - hand.x);
            var ms = Math.max(520, Math.min(1400, 430 + dx * 3.5));
            var lift = 7 + dx / 40;
            var duckIt = api.chance(.42);
            var hit = [head.x - side * 5, head.y + 4];
            var end = duckIt ? [hit[0] + side * 34, hit[1] + 8] : hit;
            var u = duckIt ? (hit[0] - hand.x) / (end[0] - hand.x) : 1;
            var total = ms / u;
            var from = [hand.x, hand.y];
            warn(from, end, lift, total, target);
            var flight = api.fly({ from: from, to: end, lift: lift, ms: total, fadeFrom: duckIt ? u + .03 : undefined, shrink: duckIt ? .35 : 0 });
            if (duckIt) {
                return Promise.all([flight, api.sleep(Math.max(0, total * u - 380)).then(function () { return target.duck(950); })]).then(function () { return false; });
            }
            return flight.then(function () {
                splat(hit[0], hit[1]);
                var roll = Math.random();
                if (roll < .28) {
                    var stars = target.point("head");
                    api.burst(stars.x, stars.y - 9, { n: 5, html: '<path class="hs-spark" d="M0 -2.4 L.7 -.7 L2.4 0 L.7 .7 L0 2.4 L-.7 .7 L-2.4 0 L-.7 -.7 Z"/>', speed: [10, 26], gravity: 30, ms: 1100 });
                    return target.fall(1900).then(function () { return true; });
                }
                return (roll < .85 ? target.flinch() : target.hop(7, 460)).then(function () { return true; });
            });
        }

        // Face the target, wind up, throw, cheer if it hit, and scoop up a new ball.
        function fire(thrower, target) {
            thrower.ready = false;
            return thrower.face(target.x > thrower.x ? 1 : -1).then(function () {
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = thrower.throwBall({ ms: 1000, onRelease: release });
                return released.then(function () {
                    var landed = throwAt(thrower, target);
                    return swing.then(function () { return landed; });
                });
            }).then(function (didHit) {
                return (didHit && api.chance(.7) ? thrower.cheer(1000) : Promise.resolve()).then(function () { return reload(thrower); });
            });
        }

        function volley(thrower, target) {
            thrower.busy = true; target.busy = true;
            return fire(thrower, target).then(function () { thrower.busy = false; target.busy = false; });
        }

        // A high lob that comes down on the heatmap: the squares around it light up.
        function lob(thrower) {
            var box = api.heat();
            if (!box) { return Promise.resolve(); }
            thrower.busy = true; thrower.ready = false;
            var release;
            var released = new Promise(function (resolve) { release = resolve; });
            var swing = thrower.throwBall({ ms: 1000, onRelease: release });
            return released.then(function () {
                var hand = thrower.point("hand");
                var lo = Math.max(14, box.left + 12), hi = Math.min(406, box.right - 12);
                var landX = Math.max(lo, Math.min(hi, thrower.x + thrower.facing * api.rand(50, 170)));
                var to = [landX, box.top + api.rand(8, 26)];
                var from = [hand.x, hand.y];
                warn(from, to, 26, 1250, null);
                var landed = api.fly({ from: from, to: to, lift: 26, ms: 1250 }).then(function () {
                    api.puff(to[0], to[1] - 2, { grow: 2.4 });
                    api.burst(to[0], to[1] - 2, { n: 12, colors: SNOW, speed: [30, 64] });
                    var colors = ["#ff5a6e", "#3ddc84", "#ffc83a", "#5aa9ff"];
                    api.flash(to[0], to[1], { color: api.pick(colors), radius: 105, peak: .9, ms: 1300 });
                    api.sleep(220).then(function () { api.flash(to[0], to[1], { color: api.pick(colors), radius: 150, peak: .55, ms: 1300, spread: 5 }); });
                });
                return swing.then(function () { return landed; }).then(function () { return api.chance(.6) ? thrower.hop(8, 480) : null; }).then(function () { return reload(thrower); });
            }).then(function () { thrower.busy = false; });
        }

        // A throw at the snowman: the hat flies off, he wobbles, everybody cheers.
        function snowmanShot(thrower) {
            if (!snowHat || !snowWobble) { return Promise.resolve(); }
            thrower.busy = true; thrower.ready = false;
            return thrower.face(-1).then(function () {
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = thrower.throwBall({ ms: 1000, onRelease: release });
                return released.then(function () {
                    var hand = thrower.point("hand");
                    var from = [hand.x, hand.y], to = [34, 17];
                    var ms = Math.max(600, 430 + Math.abs(hand.x - to[0]) * 3.2);
                    warn(from, to, 10, ms, null);
                    var landed = api.fly({ from: from, to: to, lift: 10, ms: ms }).then(function () {
                        splat(to[0], to[1]);
                        api.play(snowHat, [{ transform: "none" }, { transform: "translateY(-17px) rotate(40deg)", offset: .35, easing: "ease-in" },
                            { transform: "translateY(1px) rotate(-10deg)", offset: .72 }, { transform: "translateY(-2px) rotate(4deg)", offset: .86 }, { transform: "none" }], { duration: 1250, easing: "ease-out" });
                        api.play(snowWobble, [{ transform: "none" }, { transform: "rotate(-6deg)", offset: .2 }, { transform: "rotate(4.5deg)", offset: .42 },
                            { transform: "rotate(-2.5deg)", offset: .64 }, { transform: "rotate(1deg)", offset: .82 }, { transform: "none" }], { duration: 1000, easing: "ease-in-out" });
                    });
                    return swing.then(function () { return landed; });
                });
            }).then(function () { return thrower.cheer(1100); }).then(function () { return reload(thrower); })
              .then(function () { return thrower.face(thrower.base); })
              .then(function () { thrower.busy = false; });
        }

        // Sprint out toward the other team (or just a short dash), maybe throw from there, then run home.
        function dash(kid) {
            var span = room[kid.id];
            if (!span) { return Promise.resolve(); }
            kid.busy = true;
            var forward = kid.base;
            var far = span[forward > 0 ? 1 : 0], near = kid.home;
            var dest = api.chance(.55) ? far - forward * api.rand(0, 8) : near + forward * api.rand(18, 34);
            if (Math.abs(dest - kid.x) < 14) { dest = far; }
            return kid.run(dest).then(function () {
                var foes = idle(foesOf(kid));
                if (kid.ready && foes.length && api.chance(.7)) {
                    var target = api.pick(foes);
                    target.busy = true;
                    return fire(kid, target).then(function () { target.busy = false; });
                }
                return kid.scoop(750).then(function () { kid.ready = true; });
            }).then(function () { return api.sleep(api.rand(100, 350)); })
              .then(function () { return kid.run(kid.home); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        function celebrate(kid) {
            kid.busy = true;
            var pick = Math.random();
            return (pick < .4 ? kid.hop(9, 520) : pick < .75 ? kid.cheer(1200) : kid.wave(1500)).then(function () { kid.busy = false; });
        }

        return api.loop(function () {
            var roll = Math.random();
            var armed = all.filter(function (kid) { return !kid.busy && kid.ready; });
            if (roll < .36 && armed.length) {
                var thrower = api.pick(armed);
                var foes = idle(foesOf(thrower));
                if (foes.length) { return volley(thrower, api.pick(foes)); }
            } else if (roll < .60) {
                var runners = idle([A, B, C]);
                if (runners.length) { return dash(api.pick(runners)); }
            } else if (roll < .74 && armed.length) {
                return lob(api.pick(armed));
            } else if (roll < .82) {
                var shooters = armed.filter(function (kid) { return kid === A || kid === B; });
                if (shooters.length) { return snowmanShot(api.pick(shooters)); }
            } else if (roll < .93) {
                var rest = idle(all);
                if (rest.length) { return celebrate(api.pick(rest)); }
            }
            return null;
        }, [650, 1700]);
    }
});
