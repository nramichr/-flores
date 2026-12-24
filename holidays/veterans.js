/*
  holidays/veterans.js: November 8 to 11.
  Scene: a quiet remembrance. A tall flag waves very gently over a kid who stands at attention and, now and then, slowly
  raises a hand in a salute. Beside a stone there is a basket of poppies, and a second kid carries them over one at a time,
  kneels and sets each one down (a single petal drifts onto the heatmap and the squares glow soft red where it lands).
  A third kid holds a small flag. A bench, a row of little flags and a wreath complete it.
  Everything moves slowly: an action every few seconds, nothing sudden, no throwing, no fireworks.
  Background: a very few red poppies drifting down, far apart.
*/
(function () {
    var NS = "http://www.w3.org/2000/svg";
    var POPPY = "#d6414f";
    var BLUE = "#2f5bbd";

    // A poppy on a stem, planted with its feet on the ground at x. The outer group is placed, the middle one grows in, the inner one sways.
    function poppy(x, h) {
        var top = -(h + 1.2), leafY = -h * .4;
        return '<g class="vet-poppy" data-x="' + x + '" transform="translate(' + x + ' 50)"><g class="vet-grow"><g class="a-sway" style="--o:50% 100%;--amp:4deg">' +
            '<path class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:1.3" d="M0 0 Q.8 ' + (-h / 2).toFixed(1) + ' 0 ' + (-h).toFixed(1) + '"/>' +
            '<path class="ln-thin" style="fill:var(--hs-leaf);stroke-width:.7" d="M0 ' + leafY.toFixed(1) + ' Q3.6 ' + (leafY - 1.6).toFixed(1) + ' 4.2 ' + (leafY - 4.6).toFixed(1) +
            ' Q1 ' + (leafY - 2.6).toFixed(1) + ' 0 ' + leafY.toFixed(1) + ' Z"/>' +
            '<circle class="ln-thin" style="fill:' + POPPY + '" cx="0" cy="' + top.toFixed(1) + '" r="3.1"/>' +
            '<circle class="ln-dot" cx="0" cy="' + top.toFixed(1) + '" r=".95"/>' +
            '</g></g></g>';
    }

    // The tall flag. The cloth is cut into thin upright slices that rise and fall one after another, so it ripples like cloth in a light breeze.
    function bigFlag(px, top) {
        var slices = 8, w = 3.7, h = 16, stripe = h / 7, x0 = px + 1, canton = 12.4, cantonH = stripe * 4, out = "";
        var stars = [];
        for (var row = 0; row < 3; row++) { for (var col = 0; col < 3; col++) { stars.push([x0 + 1.9 + col * 3.8, top + 1.5 + row * 2.6]); } }
        for (var i = 0; i < slices; i++) {
            var sx = x0 + i * w, body = "";
            for (var k = 0; k < 7; k++) {
                body += '<rect x="' + sx.toFixed(2) + '" y="' + (top + k * stripe).toFixed(2) + '" width="' + (w + .08).toFixed(2) + '" height="' + (stripe + .06).toFixed(2) +
                    '" fill="' + (k % 2 === 0 ? POPPY : "#ffffff") + '"/>';
            }
            var cw = Math.min(w + .08, x0 + canton - sx);
            if (cw > 0) { body += '<rect x="' + sx.toFixed(2) + '" y="' + top + '" width="' + cw.toFixed(2) + '" height="' + cantonH.toFixed(2) + '" fill="' + BLUE + '"/>'; }
            stars.forEach(function (s) {
                if (s[0] >= sx && s[0] < sx + w) { body += '<circle cx="' + s[0].toFixed(2) + '" cy="' + s[1].toFixed(2) + '" r=".62" fill="#fff"/>'; }
            });
            body += '<path class="ln-thin" style="stroke-width:.9" d="M' + sx.toFixed(2) + ' ' + top + ' H' + (sx + w).toFixed(2) + ' M' + sx.toFixed(2) + ' ' + (top + h) + ' H' + (sx + w).toFixed(2) +
                (i === slices - 1 ? ' M' + (sx + w).toFixed(2) + ' ' + top + ' V' + (top + h) : '') + '"/>';
            out += '<g transform="translate(0 ' + (i * .24).toFixed(2) + ')"><g class="vet-wave" style="--i:' + i + ';--a:' + (.2 + i * .17).toFixed(2) + 'px">' + body + '</g></g>';
        }
        return out +
            '<rect class="ln" style="fill:#d5dae2" x="' + (px - 1.15) + '" y="' + (top - 3) + '" width="2.3" height="' + (53 - top) + '" rx=".6"/>' +
            '<circle class="ln" style="fill:#f5b930" cx="' + px + '" cy="' + (top - 3.6) + '" r="1.9"/>';
    }

    // A little flag pushed into the ground.
    function smallFlag(x, h, lean) {
        var y = -h, cloth = '';
        for (var i = 0; i < 3; i++) { cloth += '<rect x=".5" y="' + (y + i * 2.2).toFixed(1) + '" width="10" height="2.3" fill="' + (i % 2 === 0 ? POPPY : "#ffffff") + '"/>'; }
        cloth += '<rect x=".5" y="' + y + '" width="4.4" height="3.3" fill="' + BLUE + '"/>' +
            '<rect class="ln-thin" style="stroke-width:.8" x=".5" y="' + y + '" width="10" height="6.6"/>';
        return '<g transform="translate(' + x + ' 50) rotate(' + lean + ')">' +
            '<path class="ln-thin" style="stroke-width:1.4" d="M0 0 L0 ' + y + '"/>' +
            '<g class="a-sway" style="--o:0% 50%;--amp:6deg">' + cloth + '</g></g>';
    }

    window.PortfolioHoliday.define("veterans", {
        label: "Veterans Day",
        tone: "calm",

        // soft red, white and blue
        cells: ["#e5606b", "#ffffff", "#6b97e8"],
        cellCount: 9,

        // The heatmap in muted red, white and blue (quiet day, so the tones are soft): pale gray, pale blue, two blues, a soft red and a red.
        heat: {
            light: ["#eef1f7", "#cdd9f2", "#7f9fdc", "#3d5fb0", "#e48790", "#cc4b59"],
            dark: ["#1b2431", "#223a66", "#3a62b4", "#2a4686", "#b94a58", "#9a3344"]
        },

        glow: {
            light: ["rgba(214, 65, 79, .06)", "rgba(47, 91, 189, .06)", "rgba(214, 65, 79, .045)", "rgba(47, 91, 189, .05)"],
            dark: ["rgba(226, 70, 84, .11)", "rgba(66, 112, 214, .11)", "rgba(226, 70, 84, .08)", "rgba(66, 112, 214, .09)"]
        },

        // A very few poppies, far apart, drifting down slowly.
        ambient: {
            count: { divisor: 90000, min: 8, max: 14, mobileMin: 5, mobileMax: 8 },
            wind: .3,
            kinds: [
                { shape: "poppy", colors: ["#d6414f", "#e2606b"], weight: 1, size: [13, 21], speed: [11, 17], alpha: [.34, .5], sway: [5, 11], spin: .16, depth: .35 }
            ]
        },

        css: ".holiday-scene { --hs-stone: #a7b0bd; --hs-stick: #8a5a35; --hs-wood: #c58e55; --hs-leaf: #4f9a58; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-stone: #8b97aa; --hs-stick: #b17a48; --hs-wood: #d09a62; --hs-leaf: #49a762; }\n" +
            "@keyframes vet-ripple { 0%, 100% { transform: translateY(calc(var(--a) * -1)); } 50% { transform: translateY(var(--a)); } }\n" +
            "@media (prefers-reduced-motion: no-preference) { .vet-wave { animation: vet-ripple 4.6s ease-in-out infinite; animation-delay: calc(var(--i) * -.5s); } }",

        scene: function (kit) {
            var c = kit.c;

            // a plain cap, drawn around the head (brim points the way the kid faces)
            function cap(color) {
                return '<path class="ln" style="fill:' + color + '" d="M-7.7 12.6 Q-8 4.8 0 4.6 Q8 4.8 7.7 12.6 Z"/>' +
                    '<path class="ln" style="fill:' + color + '" d="M4.8 12.2 Q11.6 11.8 12.6 14.4 L5.4 14.2 Z"/>' +
                    '<rect class="ln" style="fill:' + kit.lighten(color, .45) + '" x="-7.9" y="10.8" width="15.8" height="2.2" rx="1"/>';
            }

            // The saluting arm: a short upper arm (the kid's own arm) plus this forearm, which folds up to the cap.
            // Resting pose (what you see with reduced motion) is the salute; run() lowers it, and raises it again now and then.
            function foreArm(coat, skin) {
                return '<g transform="translate(0 6.5)"><g class="vet-fore" style="transform:rotate(-66deg)">' +
                    '<g class="vet-limb" style="transform:scaleY(1)"><path class="ln-limb-ink" d="M0 0 L0 11"/><path class="ln-limb" style="stroke:' + coat + '" d="M0 0 L0 11"/></g>' +
                    '<g class="vet-hand" style="transform:translateY(11px)"><circle class="ln" style="fill:' + skin + '" cx="0" cy="0" r="2.3"/></g></g></g>';
            }

            var heldPoppy = '<path class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:1.3" d="M-1 10.5 L8.4 10.5"/>' +
                '<g transform="translate(10.2 10.5)"><circle class="ln-thin" style="fill:' + POPPY + '" r="3.1"/><circle class="ln-dot" r=".95"/></g>';

            // a small flag held upright (the arm points forward, so "up" in the arm's own frame is +x)
            var heldFlag = '<path class="ln-thin" style="stroke-width:1.4" d="M-1 10.5 L21.5 10.5"/>' +
                '<g class="a-sway" style="--o:50% 0%;--amp:5deg">' +
                '<rect x="12.5" y="10.5" width="2.4" height="10" fill="' + POPPY + '"/><rect x="14.9" y="10.5" width="2.4" height="10" fill="#fff"/>' +
                '<rect x="17.3" y="10.5" width="2.4" height="10" fill="' + POPPY + '"/><rect x="17.3" y="10.5" width="2.4" height="4.4" fill="' + BLUE + '"/>' +
                '<rect class="ln-thin" style="stroke-width:.8" x="12.5" y="10.5" width="7.2" height="10"/></g>';

            // ---- the stone, with its star ----
            var stone =
                '<path class="ln" style="fill:var(--hs-stone)" d="M-10.5 50 L-10.5 26 Q-10.5 17 0 17 Q10.5 17 10.5 26 L10.5 50 Z"/>' +
                '<path class="ln-dot" style="opacity:.7" d="M0 24.2 L1.5 28 L5.5 28.2 L2.4 30.6 L3.5 34.4 L0 32.2 L-3.5 34.4 L-2.4 30.6 L-5.5 28.2 L-1.5 28 Z"/>' +
                '<rect class="ln" style="fill:var(--hs-stone)" x="-13.5" y="45.6" width="27" height="4.6" rx="1"/>';

            // ---- the bench ----
            var bench =
                '<path class="ln-thin" style="stroke-width:1.5" d="M-13 40.4 L-14.4 49.8 M13 40.4 L14.4 49.8"/>' +
                '<path class="ln-thin" style="stroke-width:1.3" d="M-14 31 L-14 38 M14 31 L14 38"/>' +
                '<rect class="ln" style="fill:var(--hs-wood)" x="-17" y="28" width="34" height="3.2" rx="1.2"/>' +
                '<rect class="ln" style="fill:var(--hs-wood)" x="-17.5" y="37.2" width="35" height="3.6" rx="1.2"/>';

            // ---- a basket of poppies ----
            var basket =
                '<g class="a-sway" style="--o:50% 100%;--amp:2deg"><path class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:1.2" d="M-4 40 L-5 32 M0 40 L1 29 M4 40 L5.4 33"/>' +
                '<circle class="ln-thin" style="fill:' + POPPY + '" cx="-5" cy="31" r="2.9"/><circle class="ln-thin" style="fill:' + POPPY + '" cx="1" cy="28" r="3"/>' +
                '<circle class="ln-thin" style="fill:' + POPPY + '" cx="5.4" cy="32" r="2.8"/>' +
                '<circle class="ln-dot" cx="-5" cy="31" r=".85"/><circle class="ln-dot" cx="1" cy="28" r=".85"/><circle class="ln-dot" cx="5.4" cy="32" r=".85"/></g>' +
                '<path class="ln" style="fill:var(--hs-wood)" d="M-8.4 39.6 L8.4 39.6 L6.8 50 L-6.8 50 Z"/>' +
                '<path class="ln-thin" d="M-7.6 44 L7.6 44 M-3 39.6 L-3.6 50 M3 39.6 L3.6 50"/>';

            // ---- a wreath on a stand ----
            var wreath =
                '<path class="ln-thin" style="stroke-width:1.4" d="M-6.5 50 L0 24 L6.5 50 M-3 40 L3 40"/>' +
                '<g class="a-sway" style="--o:50% 50%;--amp:1.2deg">' +
                '<circle class="ln-thin" style="stroke-width:5.4" cx="0" cy="26" r="8"/><circle class="ln-thin" style="stroke:var(--hs-leaf);stroke-width:3.4" cx="0" cy="26" r="8"/>' +
                '<circle class="ln-thin" style="fill:' + POPPY + '" cx="-8" cy="26" r="1.9"/><circle class="ln-thin" style="fill:' + POPPY + '" cx="-3" cy="18.6" r="1.9"/>' +
                '<circle class="ln-thin" style="fill:' + POPPY + '" cx="5.6" cy="20.4" r="1.9"/><circle class="ln-thin" style="fill:' + POPPY + '" cx="7.8" cy="28" r="1.9"/>' +
                '<circle class="ln-thin" style="fill:' + POPPY + '" cx="2" cy="34" r="1.9"/><circle class="ln-thin" style="fill:' + POPPY + '" cx="-6" cy="32.4" r="1.9"/>' +
                '<path class="ln-thin" style="fill:' + BLUE + '" d="M0 34 L-3.2 39 L-.4 38 L0 34 L.4 38 L3.2 39 Z"/></g>';

            var inner =
                bigFlag(22, -1) +
                kit.at(120, 1, 1, bench) +
                smallFlag(158, 17, -3) + smallFlag(170, 15, 2) + smallFlag(182, 17, -2) + smallFlag(194, 15, 3) + smallFlag(206, 17, -1) +
                kit.at(236, 1, 1, basket) +
                kit.at(304, 1.04, 1, stone) +
                poppy(277, 8.5) + poppy(325, 9.5) + poppy(332, 7.5) +
                kit.at(403, 1, 1, wreath) +

                // the kid at attention, facing the big flag
                kit.kid(70, { id: "A", dir: -1, coat: "#3a64c9", pants: "#2a3550", skin: c.skin3, mitt: "#3a64c9", hat: cap("#26407f"),
                    front: { a: 120, len: 6.5, item: foreArm("#3a64c9", c.skin3) }, back: { a: 3 } }) +
                // the kid with the poppies, back by the basket
                kit.kid(254, { id: "B", dir: 1, coat: "#d6475a", pants: "#3b4660", skin: c.skin2, hair: "#3a2a20",
                    front: { a: 70, item: heldPoppy }, back: { a: 10 } }) +
                // the kid with a small flag
                kit.kid(374, { id: "C", dir: -1, coat: "#eef1f6", pants: "#2f5bbd", skin: c.skin4, hair: "#201a18", bob: true, bobDelay: .8,
                    front: { a: 85, item: heldFlag }, back: { a: 8 } });

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C");
            if (!A || !B || !C) { return null; }
            var svg = api.svg;
            // A is scripted by hand (the salute), so it is marked busy for good: the automatic idle fidgets leave A's arm alone.
            A.busy = true;
            var saluting = true;

            // ---------------- the salute ----------------
            var P = {
                arm: A.el.querySelector(".kid-arm-f"), fore: A.el.querySelector(".vet-fore"),
                limb: A.el.querySelector(".vet-limb"), hand: A.el.querySelector(".vet-hand")
            };
            var UP = { arm: "rotate(0deg)", fore: "rotate(-66deg)", limb: "scaleY(1)", hand: "translateY(11px)" };
            var DOWN = { arm: "rotate(117deg)", fore: "rotate(0deg)", limb: "scaleY(.5)", hand: "translateY(5.5px)" };
            function setPose(pose) { Object.keys(P).forEach(function (key) { P[key].style.transform = pose[key]; }); }
            setPose(UP);

            // stops: [{ pose, at }] with at from 0 to 1. Every part gets its own keyframes; all run together.
            function swing(stops, ms) {
                var anims = Object.keys(P).map(function (key) {
                    var frames = stops.map(function (stop) { return { transform: stop.pose[key], offset: stop.at, easing: "ease-in-out" }; });
                    return api.play(P[key], frames, { duration: ms, easing: "linear", fill: "forwards" });
                });
                var last = stops[stops.length - 1].pose;
                return new Promise(function (resolve) {
                    anims[0].finished.then(function () {
                        setPose(last);
                        anims.forEach(function (a) { a.cancel(); });
                        resolve();
                    }, function () { /* the holiday was stopped */ });
                });
            }
            function lower() { return swing([{ pose: UP, at: 0 }, { pose: DOWN, at: 1 }], 2000).then(function () { saluting = false; }); }
            function salute() {
                saluting = true;
                var rise = api.rand(1600, 2100), hold = api.rand(1500, 2800), fall = api.rand(1500, 2000), total = rise + hold + fall;
                return swing([{ pose: DOWN, at: 0 }, { pose: UP, at: rise / total }, { pose: UP, at: (rise + hold) / total }, { pose: DOWN, at: 1 }], total)
                    .then(function () { saluting = false; });
            }
            // The scene opens with the salute held; after a few moments the hand comes down and A stands at attention.
            api.sleep(api.rand(3200, 4200)).then(lower);
            // standing at attention: just the slow breath
            api.play(A.el.querySelector(".kid-squash"), [{ transform: "none" }, { transform: "translateY(-.45px)" }],
                { duration: 3600, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });

            // ---------------- the poppies ----------------
            var poppies = Array.prototype.map.call(scene.querySelectorAll(".vet-poppy"), function (el) {
                return { el: el, x: parseFloat(el.getAttribute("data-x")) };
            });
            var PETAL = '<path class="ln-thin" style="fill:' + POPPY + ';stroke-width:.5" d="M0 -2.6 Q2.4 -.4 0 2.6 Q-2.4 -.4 0 -2.6 Z"/>';

            function fadeOut(entry) {
                var a = api.play(entry.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 1800, easing: "ease-in", fill: "forwards" });
                a.finished.then(function () { if (entry.el.parentNode) { entry.el.parentNode.removeChild(entry.el); } }, function () {});
            }
            function plant(x) {
                var wrap = document.createElementNS(NS, "g");
                wrap.innerHTML = poppy(x, api.rand(7.5, 10));
                var el = wrap.firstChild;
                var sway = el.querySelector(".a-sway");
                var cycle = api.rand(5.5, 8.5);
                sway.style.setProperty("--dur", cycle.toFixed(2) + "s");
                sway.style.setProperty("--d", (-api.rand(0, cycle)).toFixed(2) + "s");
                svg.appendChild(el);
                api.play(el.querySelector(".vet-grow"), [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 1100, easing: "ease-out" });
                poppies.push({ el: el, x: x });
                while (poppies.length > 8) { fadeOut(poppies.shift()); }
            }

            // After a poppy is set down, one petal lets go of it and floats onto the heatmap; the squares there glow softly.
            function dropPetal(x) {
                var box = api.heat();
                if (!box) { return; }
                api.burst(x, 42, { n: 3, html: PETAL, angle: [-125, -55], speed: [5, 12], gravity: 14, ms: 1700 });
                var to = [x + api.rand(-9, 9), box.top + api.rand(5, 15)];
                api.fly({ from: [x, 42], to: to, lift: 4, ms: api.rand(2400, 3000), html: PETAL, spin: api.rand(-170, 170), fadeFrom: .86 }).then(function () {
                    api.flash(to[0], to[1], { color: "#e5606b", radius: 70, peak: .5, ms: 2600, spread: 5 });
                });
            }

            // poppies go on the ground in front of the stone, spread out
            function freeSpot() {
                var lo = 262, hi = 318, best = lo, bestGap = -1;
                for (var i = 0; i < 8; i++) {
                    var x = api.rand(lo, hi), gap = 999;
                    poppies.forEach(function (p) { gap = Math.min(gap, Math.abs(p.x - x)); });
                    if (gap > bestGap) { best = x; bestGap = gap; }
                }
                return best;
            }

            // Walk over, kneel, set the poppy down, walk back to the basket and take another.
            function placePoppy() {
                if (B.busy) { return null; }
                B.busy = true;
                var p = freeSpot(), stand = p - 13;
                return B.run(stand, { speed: 30 })
                    .then(function () { return B.face(1); })
                    .then(function () { return api.sleep(api.rand(500, 900)); })
                    .then(function () {
                        var kneel = B.duck(2000);
                        api.sleep(800).then(function () { B.hideBall(); plant(p); api.sleep(700).then(function () { dropPetal(p); }); });
                        return kneel;
                    })
                    .then(function () { return api.sleep(api.rand(900, 1500)); })
                    .then(function () { return B.run(B.home, { speed: 30 }); })
                    .then(function () { return B.face(-1); })
                    .then(function () {
                        var pickUp = B.duck(1400);
                        api.sleep(560).then(function () { B.showBall(); });
                        return pickUp;
                    })
                    .then(function () { return B.face(1); })
                    .then(function () { B.busy = false; });
            }

            // ---------------- the flag kid ----------------
            // takes a few slow steps along the row, then stands again facing the big flag
            function flagStep() {
                if (C.busy) { return null; }
                C.busy = true;
                var dest = api.rand(364, 382);
                if (Math.abs(dest - C.x) < 8) { dest = C.x < 373 ? 382 : 364; }
                return C.run(dest, { speed: 24 })
                    .then(function () { return C.face(-1); })
                    .then(function () { C.busy = false; });
            }
            // lifts the flag a little higher for a moment
            function flagLift() {
                if (C.busy) { return null; }
                C.busy = true;
                var arm = C.el.querySelector(".kid-arm-f");
                var a = api.play(arm, [{ transform: "rotate(0deg)" }, { transform: "rotate(-15deg)", offset: .35 }, { transform: "rotate(-15deg)", offset: .7 }, { transform: "rotate(0deg)" }],
                    { duration: 3400, easing: "ease-in-out" });
                return new Promise(function (resolve) { a.finished.then(function () { C.busy = false; resolve(); }, function () {}); });
            }

            return api.loop(function () {
                var roll = Math.random();
                if (roll < .3) { return saluting ? null : salute(); }
                if (roll < .66) { return placePoppy(); }
                if (roll < .82) { return flagStep(); }
                if (roll < .94) { return flagLift(); }
                return null;
            }, [3000, 6200]);
        }
    });
})();
