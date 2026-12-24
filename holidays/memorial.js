/*
  holidays/memorial.js: the days leading up to Memorial Day (last Monday of May).
  Scene (quiet): a flag on a pole that ripples very gently and flies at half-staff; a granite memorial with a star carved into it;
  small flags planted in a row and a few poppies. Three kids stand quietly. Now and then one of them walks slowly to the stone and
  lays a red poppy (or plants a small flag) at its foot, bows their head, and walks back; a soft red glow passes over the heatmap
  squares below. Very rarely the big flag is raised to the top of its pole and lowered again to half-staff.
  Background: a handful of very slow, faint red poppies. One action every 4 to 8 seconds; nothing is thrown, nothing is loud.
*/
(function () {
    "use strict";

    var RED = "#dc4a58", WHITE = "#f7f9fc", BLUE = "#3b63b8";
    var POPPY = "#e5505e";
    var STONE_X = 234;
    var HALF = 18;   // how far below the top of the pole a flag at half-staff hangs

    function num(v) { return Math.round(v * 100) / 100; }

    // ---------------------------------------------------------------- drawing

    // The big flag: six vertical strips that each move up and down a tiny bit, a little later than the one before,
    // so a soft ripple runs along the cloth. Drawn from the pole outward, top-left at (0,0).
    function bigFlag() {
        var sw = 4.5, h = 16.5, band = h / 7, cantonW = 11, cantonH = band * 4;
        var cols = [1.6, 4.1, 6.6, 9.1], rows = [1.6, 4.7, 7.8];
        var out = "";
        for (var i = 0; i < 6; i++) {
            var x0 = i * sw, g = "", j;
            for (j = 0; j < 7; j++) {
                g += '<rect x="' + num(x0) + '" y="' + num(j * band) + '" width="' + (sw + .3) + '" height="' + num(band + .15) + '" fill="' + (j % 2 ? WHITE : RED) + '"/>';
            }
            if (x0 < cantonW) {
                g += '<rect x="' + num(x0) + '" y="0" width="' + num(Math.min(sw + .3, cantonW - x0)) + '" height="' + num(cantonH) + '" fill="' + BLUE + '"/>';
                cols.forEach(function (cx) {
                    if (Math.floor(cx / sw) !== i) { return; }
                    rows.forEach(function (cy) { g += '<circle cx="' + cx + '" cy="' + cy + '" r=".55" fill="#fff"/>'; });
                });
            }
            g += '<path class="ln-thin" style="stroke-width:.9" d="M' + num(x0) + " 0 L" + num(x0 + sw) + " 0 M" + num(x0) + " " + h + " L" + num(x0 + sw) + " " + h +
                (i === 5 ? " M" + num(x0 + sw) + " 0 L" + num(x0 + sw) + " " + h : "") + '"/>';
            out += '<g class="mem-strip" style="--r:' + num(.2 + i * .34) + ';animation-delay:' + num(-i * .62) + 's">' + g + "</g>";
        }
        return out;
    }

    function flagPole() {
        return '<rect class="ln" style="fill:#e4e9f0" x="-1.2" y="-4.6" width="2.4" height="54.6" rx="1"/>' +
            '<circle class="ln" style="fill:#f5b930;stroke-width:1.1" cx="0" cy="-6" r="2.1"/>' +
            '<path class="ln-thin" style="stroke-width:1.1" d="M-4.2 50 Q0 47.6 4.2 50"/>';
    }

    // A small flag on a stick, standing upright with its foot at (0,0).
    function miniFlag(h, sway) {
        var cloth = '<rect x=".6" y="0" width="8" height="1.9" fill="' + RED + '"/><rect x=".6" y="1.8" width="8" height="1.9" fill="' + WHITE + '"/>' +
            '<rect x=".6" y="3.6" width="8" height="1.9" fill="' + RED + '"/><rect x=".6" y="0" width="3.4" height="3.2" fill="' + BLUE + '"/>' +
            '<rect class="ln-thin" style="stroke-width:.7" x=".6" y="0" width="8" height="5.5"/>';
        return '<path class="ln-thin" style="stroke-width:1.2" d="M0 0 L0 ' + (-h) + '"/><circle cx="0" cy="' + (-h - .6) + '" r=".9" fill="#f5b930"/>' +
            '<g transform="translate(0 ' + (-h) + ')">' + (sway ? '<g class="a-pivot a-sway" style="--amp:5deg">' + cloth + "</g>" : cloth) + "</g>";
    }

    // A poppy standing upright with its foot at (0,0): a stem, a leaf and a red bloom.
    function poppy(h) {
        return '<path class="ln-thin" style="stroke:#3f8f55;stroke-width:1.1" d="M0 0 L0 ' + (-h) + '"/>' +
            '<path class="ln-thin" style="fill:#3f8f55;stroke-width:.5" d="M0 ' + num(-h * .4) + " q3.2 -1.8 4.8 -.6 q-2.2 2.4 -4.8 .6" + '"/>' +
            '<circle class="ln-thin" style="fill:' + POPPY + ';stroke-width:.8" cx="0" cy="' + num(-h - 1.2) + '" r="3"/>' +
            '<circle class="ln-dot" cx="0" cy="' + num(-h - 1.2) + '" r=".9"/>';
    }
    // Something a kid carries: it stays upright whatever angle the arm is held at (a is the arm angle).
    function held(a, inner) { return '<g transform="translate(0 10.5) rotate(' + a + ')">' + inner + "</g>"; }

    // The granite memorial: a low step, an arched stone, and a star cut into it. No words, just the star and two lines.
    function stone() {
        return '<path class="ln" style="fill:var(--hs-stone)" d="M-17 50 L-17 45 L17 45 L17 50 Z"/>' +
            '<path class="ln" style="fill:var(--hs-stone)" d="M-13 45 L-13 29.5 Q-13 23 -7 23 L7 23 Q13 23 13 29.5 L13 45 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.9;opacity:.8" d="M0 28.2 L1.5 31.6 L5.2 31.9 L2.4 34.2 L3.3 37.8 L0 35.8 L-3.3 37.8 L-2.4 34.2 L-5.2 31.9 L-1.5 31.6 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.8;opacity:.6" d="M-7 41 L7 41 M-4.6 43.2 L4.6 43.2"/>';
    }

    // A ring of leaves and poppies leaning at the foot of the stone.
    function wreath() {
        var dots = "";
        for (var i = 0; i < 7; i++) {
            var a = i * Math.PI * 2 / 7 + .4;
            dots += '<circle class="ln-thin" style="fill:' + POPPY + ';stroke-width:.6" cx="' + num(Math.cos(a) * 5.2) + '" cy="' + num(Math.sin(a) * 5.2) + '" r="1.5"/>';
        }
        return '<circle class="ln-thin" style="stroke:#3f8f55;stroke-width:2.4" r="5.2"/>' + dots +
            '<path class="ln-thin" style="fill:#f4f6fa;stroke-width:.7" d="M-1.4 5.4 L-3.4 9 L-.4 8.2 L.4 9.4 L1.4 5.6 Z"/>';
    }

    function hairCap(color) {
        return '<path class="ln-thin" style="fill:' + color + '" d="M-7.1 14 Q-7.6 7.4 0 7.6 Q7.6 7.4 7.1 14 Q3 10.4 0 10.8 Q-3 10.4 -7.1 14 Z"/>';
    }

    // Things that float (drawn around 0,0).
    var PETAL = '<path class="ln-thin" style="fill:' + POPPY + ';stroke-width:.5" d="M0 -2.8 Q2.8 -.6 0 2.8 Q-2.8 -.6 0 -2.8 Z"/>';

    // ---------------------------------------------------------------- the holiday

    PortfolioHoliday.define("memorial", {
        label: "Memorial Day",
        tone: "calm",

        cells: ["#e5707a", "#ffffff", "#6fa0e8"],
        cellCount: 9,

        // The heatmap keeps its blues and adds soft poppy reds (steps 2, 4 and 5): calm and a little muted, never loud.
        heat: {
            light: ["#f3f5f9", "#d9e4f5", "#e58a93", "#5f86cb", "#d9606a", "#b84a58"],
            dark: ["#1b2431", "#27406b", "#b04856", "#2f4f8c", "#c05060", "#8f3846"]
        },

        glow: {
            light: ["rgba(214, 70, 84, .05)", "rgba(70, 120, 210, .05)", "rgba(214, 70, 84, .04)", "rgba(70, 120, 210, .045)"],
            dark: ["rgba(220, 80, 96, .1)", "rgba(80, 130, 220, .1)", "rgba(220, 80, 96, .08)", "rgba(80, 130, 220, .09)"]
        },

        // A handful of poppies, very slowly, very faint.
        ambient: {
            count: { divisor: 90000, min: 6, max: 10, mobileMin: 3, mobileMax: 5 },
            wind: .2,
            pointer: false,
            kinds: [
                { shape: "poppy", colors: ["#e5707a", "#d9606a"], size: [14, 22], speed: [6, 11], alpha: [.26, .4], sway: [4, 9], depth: .3, spin: .18 }
            ]
        },

        css: ".holiday-scene { --hs-stone: #c3cad4; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-stone: #8e9aad; }\n" +
            "@keyframes mem-ripple { 0%, 100% { transform: translateY(calc(var(--r, 1) * -1px)); } 50% { transform: translateY(calc(var(--r, 1) * 1px)); } }\n" +
            ".mem-strip { animation: mem-ripple 5.4s ease-in-out infinite; }",

        scene: function (kit) {
            var c = kit.c;

            // the planted small flags and a few poppies, each with its own gentle sway
            var planted = "";
            [334, 350, 366, 382, 398].forEach(function (x, i) {
                planted += '<g transform="translate(' + x + ' 50)"><g class="mem-gust"><g class="a-pivot a-sway" style="--amp:2.4deg">' + miniFlag(17 + (i % 2), true) + "</g></g></g>";
            });
            [70, 122, 184, 320, 342, 374, 406].forEach(function (x, i) {
                planted += '<g transform="translate(' + x + ' 50)"><g class="mem-gust"><g class="a-pivot a-sway" style="--amp:' + (5 + (i % 3)) + 'deg">' + poppy(6 + (i % 3)) + "</g></g></g>";
            });

            // places at the foot of the stone where flowers and flags are laid (left side poppies, right side flags)
            var slots = "";
            [["L0", 195, "p"], ["L1", 202, "p"], ["L2", 209, "p"], ["R0", 259, "f"], ["R1", 266, "f"], ["R2", 273, "f"]].forEach(function (s) {
                var shown = s[0] === "L1" || s[0] === "R0";
                slots += '<g class="mem-slot" data-slot="' + s[0] + '" data-x="' + s[1] + '" style="opacity:' + (shown ? 1 : 0) + ';transition:opacity 1.6s ease"><g transform="translate(' + s[1] + ' 49.6)">' +
                    (s[2] === "p" ? '<g class="a-pivot a-sway" style="--amp:4deg">' + poppy(7) + "</g>" : miniFlag(13, true)) + "</g></g>";
            });

            var inner =
                // the big flag, at half-staff
                '<g transform="translate(40 0)">' + flagPole() +
                '<g transform="translate(1.2 -4)"><g class="mem-lift" style="transform:translateY(' + HALF + 'px)">' + bigFlag() + "</g></g></g>" +
                planted +
                kit.at(STONE_X, 1.36, 1, stone()) +
                '<g transform="translate(' + STONE_X + ' 39.5) scale(1.12)">' + wreath() + "</g>" +
                slots +

                // A and C face the stone and flag; B carries a poppy to lay; C carries a small flag to plant.
                kit.kid(94, { id: "A", dir: -1, skin: c.skin3, coat: BLUE, pants: "#2f3d66", bob: true, bobDelay: .8,
                    hat: hairCap("#241818"), front: { a: 6 }, back: { a: 4 } }) +
                kit.kid(150, { id: "B", dir: 1, skin: c.skin2, coat: "#d9606a", pants: "#3a4a7a",
                    hat: hairCap("#5a3a24"), front: { a: 62, item: held(62, '<g transform="translate(0 4)">' + poppy(9) + "</g>") }, back: { a: 5 } }) +
                kit.kid(308, { id: "C", dir: -1, skin: c.skin1, coat: "#f1f4fa", pants: "#3b4f86", bob: true, bobDelay: 2.1,
                    hat: hairCap("#8a5a35"), front: { a: 62, item: held(62, '<g transform="translate(0 6)">' + miniFlag(15, false) + "</g>") }, back: { a: 5 } });

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C");
            var lift = scene.querySelector(".mem-lift");
            if (!A || !B || !C || !lift) { return null; }
            var kids = [A, B, C];
            kids.forEach(function (kid) { kid.base = kid.facing; kid.off = 0; });
            var busyFlag = false, laying = false;

            var slots = { left: [], right: [] };
            Array.prototype.forEach.call(scene.querySelectorAll(".mem-slot"), function (el) {
                var name = el.getAttribute("data-slot");
                var slot = { el: el, x: parseFloat(el.getAttribute("data-x")) || 0,
                    shown: el.style.opacity === "1", at: el.style.opacity === "1" ? Math.random() : -1 };
                (name.charAt(0) === "L" ? slots.left : slots.right).push(slot);
            });
            var gusts = Array.prototype.slice.call(scene.querySelectorAll(".mem-gust"));
            gusts.forEach(function (g) { g.style.transformBox = "view-box"; g.style.transformOrigin = "0 0"; });

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function turn(deg, at, easing) { var f = { transform: "rotate(" + deg + "deg)" }; if (at !== undefined) { f.offset = at; } if (easing) { f.easing = easing; } return f; }
            function box() { return api.heat() || { left: 8, right: 412, top: 58, bottom: 160 }; }
            function glowAt(x, peak) { api.flash(x, box().top + 6, { color: "#e5707a", radius: 50, peak: peak || .36, ms: 2600, spread: 5 }); }

            // A slow walk: the legs swing gently and the whole child glides at a steady, unhurried pace.
            function walk(kid, toX) {
                var to = toX - kid.home, dist = to - kid.off;
                if (Math.abs(dist) < 1.5) { return Promise.resolve(); }
                var ms = Math.abs(dist) / 15 * 1000;
                return kid.face(dist > 0 ? 1 : -1).then(function () {
                    var stride = { duration: 380, iterations: Infinity, direction: "alternate", easing: "ease-in-out" };
                    var loops = [api.play(kid.el.querySelector(".kid-leg-a"), [turn(-15), turn(15)], stride), api.play(kid.el.querySelector(".kid-leg-b"), [turn(15), turn(-15)], stride)];
                    var move = api.play(kid.el, [{ transform: "translateX(" + kid.off + "px)" }, { transform: "translateX(" + to + "px)" }], { duration: ms, easing: "ease-in-out", fill: "forwards" });
                    return new Promise(function (resolve) {
                        move.finished.then(function () {
                            kid.off = to;
                            kid.el.style.transform = "translateX(" + to + "px)";
                            move.cancel();
                            loops.forEach(function (l) { l.cancel(); });
                            resolve();
                        }, function () { /* stopped */ });
                    });
                });
            }
            function bow(kid, ms) {
                return api.animate(kid.el.querySelector(".kid-lean"), [turn(0, 0), turn(7, .22), turn(7, .8), turn(0, 1)], { duration: ms || 3000, easing: "ease-in-out" });
            }

            // Choose a spot at the foot of the stone on this child's side; when all are taken the oldest one is taken away first.
            function chooseSlot(side) {
                var pool = side > 0 ? slots.left : slots.right;
                var free = pool.filter(function (s) { return !s.shown; });
                if (free.length) { return api.pick(free); }
                var oldest = pool.slice().sort(function (a, b) { return a.at - b.at; })[0];
                oldest.el.style.opacity = "0"; oldest.shown = false;
                return oldest;
            }

            // Walk to the stone, kneel, lay the flower (or plant the flag), bow the head, and walk back with a new one.
            function lay(kid) {
                var side = kid.home < STONE_X ? 1 : -1;
                var slot = chooseSlot(side);
                laying = true;
                var stand = slot.x - side * 12;
                var squash = kid.el.querySelector(".kid-squash"), arm = kid.el.querySelector(".kid-arm-f");
                kid.busy = true;
                return walk(kid, stand).then(function () { return api.sleep(api.rand(800, 1400)); }).then(function () {
                    var crouch = "scale(1.05,.76)";
                    api.play(arm, [turn(0, 0), turn(-24, .3), turn(-24, .6), turn(0, 1)], { duration: 2000, easing: "ease-in-out" });
                    api.play(squash, [{ transform: "none" }, { transform: crouch, offset: .3 }, { transform: crouch, offset: .72 }, { transform: "none" }], { duration: 2000, easing: "ease-in-out" });
                    return api.sleep(1050).then(function () {
                        var hand = kid.point("hand");
                        kid.hideBall();
                        var isPoppy = side > 0;
                        var done = api.fly({ from: [hand.x, hand.y], to: [slot.x, 46], lift: 3, ms: 520, html: isPoppy ? '<g transform="translate(0 4)">' + poppy(6) + "</g>" : '<g transform="translate(0 6)">' + miniFlag(12, false) + "</g>" });
                        return done.then(function () {
                            slot.el.style.opacity = "1"; slot.shown = true; slot.at = Date.now();
                            glowAt(slot.x, .4);
                            if (isPoppy) {
                                var p = box();
                                api.fly({ from: [slot.x, 40], to: [slot.x + api.rand(-10, 10), p.top + 10], lift: -4, ms: 4200, html: PETAL, spin: 160, fadeFrom: .7, shrink: .25 })
                                    .then(function () { glowAt(slot.x + api.rand(-10, 10), .26); });
                            }
                        });
                    }).then(function () { return api.sleep(1000); });
                }).then(function () { return bow(kid, 3200); })
                  .then(function () { return api.sleep(api.rand(400, 900)); })
                  .then(function () { return walk(kid, kid.home); })
                  .then(function () { return kid.face(kid.base); })
                  .then(function () { return kid.showBall(); })
                  .then(function () { kid.busy = false; laying = false; });
            }

            function stand(kid) {
                kid.busy = true;
                return bow(kid, api.rand(2800, 3800)).then(function () { kid.busy = false; });
            }

            // A petal drifts down onto the heatmap and the squares glow, very softly.
            function petal() {
                var p = box(), x = api.rand(150, 300);
                return api.fly({ from: [x, -8], to: [x + api.rand(-18, 18), p.top + api.rand(8, 22)], lift: 0, ms: 5200, html: PETAL, spin: api.rand(-200, 200), fadeFrom: .82, shrink: .2 })
                    .then(function () { glowAt(x, .3); });
            }

            // A light breeze: the small flags and poppies lean over, one after another.
            function breeze() {
                var dir = api.chance(.5) ? 1 : -1;
                gusts.forEach(function (g, i) {
                    var delay = (dir > 0 ? i : gusts.length - i) * 140;
                    api.play(g, [turn(0, 0), turn(7, .4), turn(-2.5, .75), turn(0, 1)], { duration: 3200, delay: delay, easing: "ease-in-out" });
                });
                return api.sleep(4200);
            }

            // Once in a long while the flag is raised to the top of the pole, held there, and lowered again to half-staff.
            function raiseFlag() {
                busyFlag = true;
                return api.animate(lift, [
                    { transform: "translateY(" + HALF + "px)", offset: 0, easing: "ease-in-out" },
                    { transform: "translateY(0px)", offset: .34, easing: "linear" },
                    { transform: "translateY(0px)", offset: .5, easing: "ease-in-out" },
                    { transform: "translateY(" + HALF + "px)", offset: 1 }
                ], { duration: 16000 }).then(function () { busyFlag = false; });
            }

            return api.loop(function () {
                if (busyFlag) { return null; }
                var roll = Math.random();
                if (roll < .4) {
                    var layers = idle([B, C]);
                    if (layers.length && !laying) { return lay(api.pick(layers)); }
                } else if (roll < .6) {
                    var still = idle(kids);
                    if (still.length) { return stand(api.pick(still)); }
                } else if (roll < .74) {
                    return petal();
                } else if (roll < .87) {
                    return breeze();
                } else if (roll < .93 && !kids.some(function (kid) { return kid.busy; })) {
                    return raiseFlag();
                }
                return null;
            }, [4000, 8000]);
        }
    });
})();
