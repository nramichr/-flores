/*
  holidays/easter.js: the weeks around Easter.
  Scene: a bright spring garden egg hunt. A blossom tree on the left, a hedge in the middle, a big basket of eggs on the right,
  four kids (two carry baskets, two hold an egg) and a lilac bunny that hops across the whole garden behind them.
  The bunny lays eggs as it hops, slips behind the hedge and lobs one out, and now and then sits up and kicks one high so it lands
  on the heatmap, bounces and lights the squares around it. The kids sprint (often two at once, and only one gets the egg),
  toss eggs into each other's baskets (and sometimes fumble them), lob eggs onto the heatmap or into the big basket, shake the tree
  so petals and an egg fall down, hop and cheer.
  Nothing repeats on a timer: every action is picked at random after a short random pause, and several happen at once.
  Background: soft pastel petals drifting down, with a few little eggs.
*/
(function () {
    var SVGNS = "http://www.w3.org/2000/svg";
    var EGGS = ["#ff8fb8", "#ffd24a", "#63d7a8", "#6cc1ff", "#b095ff", "#ff9f6b"];
    var EGG_PATH = "M0 -4.3 C2.7 -4.3 3.5 .4 3.3 1.9 C3.1 3.7 1.7 4.5 0 4.5 C-1.7 4.5 -3.1 3.7 -3.3 1.9 C-3.5 .4 -2.7 -4.3 0 -4.3 Z";
    var EGG_Y = 45.8;                       // an egg lying on the grass
    var TREE_X = 27, HEDGE_X = 218, BIG_X = 395;
    var HELD = { B: EGGS[0], D: EGGS[3] };  // the eggs the two tossers start with
    var PETAL = '<g transform="rotate(25)"><ellipse rx="1.7" ry="1" style="fill:#ffb7d1;stroke:var(--hs-ink);stroke-width:.4"/></g>';

    // One painted egg drawn around 0,0 (about 7 wide, 9 tall). deco: 0 zigzag, 1 dots, 2 band. cls lets the caller recolor it later.
    function egg(color, deco, cls) {
        var d = (deco || 0) % 3;
        var art = d === 0 ? '<path style="fill:none;stroke:#fff;stroke-width:.95;stroke-linecap:round;stroke-linejoin:round" d="M-2.6 .6 L-1.3 -.8 L0 .6 L1.3 -.8 L2.6 .6"/>'
            : d === 1 ? '<circle cx="-1.2" cy="-1.7" r=".62" fill="#fff"/><circle cx="1.4" cy="-.3" r=".62" fill="#fff"/><circle cx="-.8" cy="2.1" r=".62" fill="#fff"/><circle cx="1.5" cy="2.7" r=".5" fill="#fff"/>'
            : '<path style="fill:none;stroke:#fff;stroke-width:1.1" d="M-2.8 1.1 Q0 2.3 2.8 1.1"/>';
        return '<path class="ln' + (cls ? " " + cls : "") + '" style="fill:' + color + ';stroke-width:1.1" d="' + EGG_PATH + '"/>' + art +
            '<ellipse cx="-1.3" cy="-2.1" rx=".7" ry="1.2" fill="#fff" opacity=".55" transform="rotate(18 -1.3 -2.1)"/>';
    }
    // The egg as it flies or lies about: a little larger so it reads at a glance.
    function eggHtml(color, deco) {
        return '<g transform="scale(1.14)">' + egg(color, deco === undefined ? Math.floor(Math.random() * 3) : deco) + "</g>";
    }

    PortfolioHoliday.define("easter", {
        label: "Easter",

        cells: EGGS,
        cellCount: 13,

        // The heatmap itself wears the holiday: pale lilac, pale sky, mint, violet, bright pink and sunny yellow.
        heat: {
            light: ["#f4f0fa", "#cfe9ff", "#6fd6ad", "#9a7df0", "#ff6fa5", "#ffc61f"],
            dark: ["#1b2431", "#2a4a6e", "#2fa383", "#6b57cf", "#d4527f", "#d9a012"]
        },

        glow: {
            light: ["rgba(255, 120, 170, .08)", "rgba(110, 190, 255, .07)", "rgba(255, 210, 74, .07)", "rgba(176, 149, 255, .07)"],
            dark: ["rgba(255, 120, 170, .13)", "rgba(110, 190, 255, .12)", "rgba(255, 210, 74, .1)", "rgba(176, 149, 255, .12)"]
        },

        // Quiet pastel petals, and a few little painted eggs drifting down with them.
        ambient: {
            count: { divisor: 17000, min: 40, max: 70, mobileMin: 20, mobileMax: 32 },
            wind: .45,
            kinds: [
                { shape: "petal", weight: 8, size: [11, 19], speed: [16, 28], alpha: [.55, .8], sway: [8, 18], spin: .9, tumble: true, depth: .55,
                  colors: { light: ["#ff8fb8", "#ffb3cf", "#ffc83a", "#b095ff", "#6fd9ae"], dark: ["#ff9ec3", "#ffc8dc", "#ffe27a", "#c4b0ff", "#aef0d2"] } },
                { shape: "egg", weight: 1, size: [13, 18], speed: [20, 30], alpha: [.7, .85], sway: [6, 12], spin: .5, depth: .7, colors: EGGS }
            ]
        },

        css: ".bunny-mv, .bunny-sq { transform-origin: 0 0; }",

        scene: function (kit) {
            var c = kit.c;
            var FUR = "#e8defc", PINK = "#ff8fb3", WICKER = "#e3a862";

            // ---- hats and what the kids hold ----
            var hairDark = '<path class="ln-thin" style="fill:#3b2a22" d="M-7.3 15 Q-8.2 6.6 0 6.8 Q8.2 6.6 7.3 15 Q4 10.2 0 10.6 Q-4 10.2 -7.3 15 Z"/>';
            var earsHat = hairDark +
                '<g transform="rotate(-9 -3.8 9)"><g class="a-tip" style="--o:50% 100%"><ellipse class="ln" style="fill:#fff" cx="-3.8" cy="5" rx="2.4" ry="4.2"/><ellipse style="fill:#ffb3cf" cx="-3.8" cy="5.4" rx="1.1" ry="2.8"/></g></g>' +
                '<g transform="rotate(46 4.4 9)"><ellipse class="ln" style="fill:#fff" cx="4.2" cy="5.4" rx="2.4" ry="4.2"/><ellipse style="fill:#ffb3cf" cx="4.2" cy="5.8" rx="1.1" ry="2.8"/></g>' +
                '<path class="ln-thin" style="stroke:' + PINK + ';stroke-width:1.8" d="M-6.9 11.6 Q0 7.6 6.9 11.6"/>';

            var bucketHat = '<path class="ln" style="fill:#6cc1ff" d="M-6.6 12 L-5.8 5.6 Q0 3.8 5.8 5.6 L6.6 12 Z"/>' +
                '<rect x="-6.3" y="9" width="12.6" height="2.4" fill="#fff"/>' +
                '<path class="ln" style="fill:#6cc1ff" d="M-9.6 12.6 Q0 9.6 9.6 12.6 Q9.2 14.8 0 15 Q-9.2 14.8 -9.6 12.6 Z"/>';

            var hairBob = '<path class="ln-thin" style="fill:#5a3a24" d="M-7.2 14.5 Q-8 6.6 0 6.8 Q8 6.6 7.2 14.5 Q3.4 10.2 0 10.6 Q-3.4 10.2 -7.2 14.5 Z"/>';
            function bloom(x, y, color) {
                return '<circle class="ln" style="fill:' + color + ';stroke-width:.7" cx="' + x + '" cy="' + y + '" r="1.9"/><circle cx="' + x + '" cy="' + y + '" r=".65" fill="#ffd24a"/>';
            }
            var crown = hairBob + bloom(-6.6, 12.3, "#ff8fb3") + bloom(-3.9, 9.2, "#ffd24a") + bloom(0, 8.2, "#fff") + bloom(3.9, 9.2, "#b095ff") + bloom(6.6, 12.3, "#ff8fb3");

            var strawHat = '<path class="ln" style="fill:#f3d06a" d="M-6 12 Q-6.4 5.4 0 5 Q6.4 5.4 6 12 Z"/>' +
                '<path class="ln-thin" style="fill:#ff8fb3" d="M-6.1 10 Q0 8.4 6.1 10 L6.2 11.8 Q0 10.2 -6.2 11.8 Z"/>' +
                '<ellipse class="ln" style="fill:#f3d06a" cx="0" cy="12.5" rx="11" ry="2.4"/>' + bloom(4.4, 9.6, "#fff");

            // the basket a kid carries (drawn in the arm's own space, turned so it stays upright). e holds the colors of the eggs on top.
            function basketItem(a, e) {
                return '<g transform="translate(0 10.6) rotate(' + a + ')">' +
                    '<path class="ln-thin" style="stroke:#b87a3a;stroke-width:1.3" d="M-4 2 Q0 -5 4 2"/>' +
                    '<ellipse class="ln bk-egg" style="fill:' + e[0] + ';stroke-width:.9" cx="-2.5" cy="1.5" rx="2" ry="2.5"/>' +
                    '<ellipse class="ln bk-egg" style="fill:' + e[1] + ';stroke-width:.9" cx=".6" cy=".5" rx="2" ry="2.5"/>' +
                    '<ellipse class="ln bk-egg" style="fill:' + e[2] + ';stroke-width:.9" cx="3" cy="1.6" rx="1.9" ry="2.4"/>' +
                    '<path class="ln" style="fill:' + WICKER + '" d="M-5.2 2.4 L5.2 2.4 L3.8 8.2 Q0 9.2 -3.8 8.2 Z"/>' +
                    '<path class="ln-thin" d="M-4.5 4.6 L4.5 4.6 M-3.9 6.5 L3.9 6.5 M-1.3 2.6 L-1.8 8.4 M1.3 2.6 L1.8 8.4"/></g>';
            }
            function heldEgg(color) { return '<g transform="translate(0 13.6)">' + egg(color, 0, "he-body") + "</g>"; }

            // ---- blossom tree (far left) ----
            function dots(list) {
                var out = "";
                list.forEach(function (p, i) { out += '<circle class="' + (i % 3 === 0 ? "a-glint" : "") + '" cx="' + p[0] + '" cy="' + p[1] + '" r="1.25" fill="#fff"/>'; });
                return out;
            }
            var tree =
                '<rect class="ln" style="fill:#b98a5e" x="-2.4" y="27" width="4.8" height="23" rx=".8"/>' +
                '<path class="ln-thin" d="M0 39 L-5.2 32 M0 42 L5.2 35"/>' +
                '<g class="tree-wob" style="transform-box:fill-box;transform-origin:50% 100%"><g class="a-sway" style="--amp:1.2deg;--o:50% 100%">' +
                '<circle class="ln" style="fill:#ffb3cf" cx="-9.2" cy="20" r="9"/><circle class="ln" style="fill:#ffb3cf" cx="9.4" cy="20.4" r="8.6"/>' +
                '<circle class="ln" style="fill:#ffc9dd" cx="0" cy="11.4" r="11"/>' +
                dots([[-5, 9], [3, 6.5], [7, 13], [-10, 20], [-2, 16], [11, 21], [5, 22], [-6, 25]]) +
                "</g></g>";

            // ---- hedge in the middle, in bloom ----
            var hedge =
                '<path class="ln" style="fill:#59c47f" d="M-22 50 L-22 41 Q-24 34 -17 32.5 Q-15 26.5 -7 27.5 Q-1 23 7 27 Q15 25.5 17 32 Q24 34.5 22 41 L22 50 Z"/>' +
                '<path class="ln-thin" style="stroke:#2f8a55" d="M-15 39 Q-12 36 -9 39 M-2 34 Q1 31 4 34 M9 43 Q12 40 15 43 M-13 46.5 Q-10 43.5 -7 46.5 M1 47 Q4 44 7 47"/>' +
                '<circle cx="-15" cy="34" r="1.3" fill="#ffb3cf"/><circle cx="-4" cy="31" r="1.3" fill="#fff"/><circle cx="8" cy="30" r="1.3" fill="#ffd24a"/>' +
                '<circle cx="14" cy="37" r="1.3" fill="#ffb3cf"/><circle cx="-8" cy="43" r="1.3" fill="#ffd24a"/><circle cx="5" cy="40" r="1.3" fill="#fff"/><circle cx="18" cy="44" r="1.2" fill="#fff"/>';

            // ---- the big basket of eggs (far right) ----
            function heap(x, y, rot, i) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(1.3)">' + egg(EGGS[i], i) + "</g>"; }
            var big =
                '<g class="big-wob" style="transform-box:fill-box;transform-origin:50% 100%">' +
                '<path class="ln-thin" style="stroke:#b87a3a;stroke-width:1.9" d="M-11.5 37 Q0 12 11.5 37"/>' +
                heap(-8.5, 34.6, -20, 0) + heap(-2.4, 32.4, 8, 1) + heap(4, 33.2, -10, 2) + heap(9.5, 35, 24, 3) + heap(-4, 36.4, 12, 4) + heap(3, 36.6, -16, 5) +
                '<path class="ln" style="fill:' + WICKER + '" d="M-14 35.8 L14 35.8 L11.4 50 L-11.4 50 Z"/>' +
                '<path class="ln-thin" d="M-13 40.4 L13 40.4 M-12.2 45 L12.2 45 M-5 36.6 L-4 49.6 M5 36.6 L4 49.6 M0 36.6 L0 49.6"/>' +
                '<rect class="ln" style="fill:#d1914a" x="-15.2" y="34.4" width="30.4" height="3.2" rx="1.4"/>' +
                '<g transform="translate(0 42.4)"><path class="ln-thin" style="fill:' + PINK + '" d="M0 0 L-6 -3.6 L-6 3.6 Z M0 0 L6 -3.6 L6 3.6 Z"/><circle class="ln" style="fill:' + PINK + ';stroke-width:.9" r="1.8"/></g>' +
                "</g>";

            // ---- flowers in the grass ----
            function tulip(x, color, h) {
                return '<g transform="translate(' + x + ' 50)">' +
                    '<path class="ln-thin" style="stroke:#3d9a5a;stroke-width:1.1" d="M0 0 L0 ' + (-h) + '"/>' +
                    '<path class="ln-thin" style="stroke:#3d9a5a;stroke-width:.9;fill:#6fd08c" d="M0 -1 Q-3.6 -3.4 -3.2 ' + (-h * .62).toFixed(1) + ' Q-.6 -3.8 0 -1 Z"/>' +
                    '<g transform="translate(0 ' + (-h) + ')"><g class="a-sway" style="--amp:4deg;--o:50% 100%">' +
                    '<path class="ln-thin" style="fill:' + color + '" d="M-2.8 -3.4 L-1.4 -2 L0 -4 L1.4 -2 L2.8 -3.4 Q3.2 1.6 0 2 Q-3.2 1.6 -2.8 -3.4 Z"/></g></g></g>';
            }
            function daisy(x, h) {
                var petals = "";
                for (var i = 0; i < 6; i++) {
                    var an = i * Math.PI / 3;
                    petals += '<circle class="ln-thin" style="fill:#fff;stroke-width:.5" cx="' + (Math.cos(an) * 2.1).toFixed(2) + '" cy="' + (Math.sin(an) * 2.1).toFixed(2) + '" r="1.4"/>';
                }
                return '<g transform="translate(' + x + ' 50)"><path class="ln-thin" style="stroke:#3d9a5a;stroke-width:1.1" d="M0 0 L0 ' + (-h) + '"/>' +
                    '<g transform="translate(0 ' + (-h) + ')"><g class="a-sway" style="--amp:5deg;--o:50% 100%">' + petals +
                    '<circle class="ln-thin" style="fill:#ffd24a;stroke-width:.5" r="1.3"/></g></g></g>';
            }
            var flowers = tulip(98, EGGS[0], 9) + daisy(114, 7) + tulip(166, EGGS[1], 8) + daisy(176, 6.4) + tulip(260, EGGS[4], 9) + daisy(272, 7) +
                tulip(316, EGGS[3], 8.4) + daisy(334, 6.4) + tulip(374, EGGS[0], 8.6) + tulip(56, EGGS[1], 7.6);

            // ---- the bunny (feet at 0,0, faces right). Its group is moved by the run code. ----
            var bunnyArt =
                '<ellipse class="ln" style="fill:#fff" cx="-9.8" cy="-7.6" rx="2.9" ry="2.7"/>' +
                '<g class="a-tip" style="--o:50% 100%"><ellipse class="ln" style="fill:' + FUR + '" cx="4.1" cy="-24.2" rx="2.1" ry="6.3" transform="rotate(-11 4.1 -18)"/>' +
                '<ellipse style="fill:#ffb3cf" cx="4.1" cy="-24" rx="1" ry="4.3" transform="rotate(-11 4.1 -18)"/></g>' +
                '<g class="a-tip" style="--o:50% 100%"><ellipse class="ln" style="fill:' + FUR + '" cx="8.8" cy="-23.6" rx="2.1" ry="6" transform="rotate(13 8.8 -18)"/>' +
                '<ellipse style="fill:#ffb3cf" cx="8.8" cy="-23.4" rx="1" ry="4.1" transform="rotate(13 8.8 -18)"/></g>' +
                '<ellipse class="ln" style="fill:' + FUR + '" cx="-.8" cy="-8.8" rx="8" ry="6.2"/>' +
                '<ellipse class="ln" style="fill:' + FUR + '" cx="-4.6" cy="-4.4" rx="5.6" ry="4.4"/>' +
                '<ellipse class="ln" style="fill:' + FUR + '" cx="-2" cy="-1.1" rx="5.4" ry="1.5"/>' +
                '<ellipse class="ln" style="fill:' + FUR + '" cx="4.8" cy="-1.9" rx="2.4" ry="1.4"/>' +
                '<circle class="ln" style="fill:' + FUR + '" cx="6.4" cy="-14.2" r="5"/>' +
                '<circle class="ln-dot" cx="8.5" cy="-15.2" r=".95"/>' +
                '<circle cx="11.2" cy="-13.4" r="1.15" fill="#ff7fa8"/>' +
                '<circle cx="7.4" cy="-12.2" r="1.3" fill="#ff8fb3" opacity=".5"/>' +
                '<path class="ln-thin" style="stroke-width:.6" d="M10.4 -12.8 L14.2 -13.6 M10.4 -12.2 L14.2 -11.6"/>' +
                '<path class="ln-thin" style="fill:' + PINK + ';stroke-width:.8" d="M3.4 -9.4 L.8 -11.6 L.8 -7.2 Z M3.4 -9.4 L6 -11.6 L6 -7.2 Z"/><circle class="ln" style="fill:' + PINK + ';stroke-width:.7" cx="3.4" cy="-9.4" r="1"/>';
            var bunny = '<g transform="translate(0 48)"><g class="bunny-mv" style="transform:translate(178px,0px) scale(1,1)"><g class="bunny-sq"><g transform="scale(1.1)">' + bunnyArt + "</g></g></g></g>";

            function preEgg(x, color, deco, tilt) {
                return '<g class="pre-egg" data-x="' + x + '" data-color="' + color + '" style="transform:translate(' + x + 'px,' + EGG_Y + 'px)"><g transform="rotate(' + tilt + ')">' + eggHtml(color, deco) + "</g></g>";
            }

            var inner =
                kit.sparkle(118, -3, .7, 0) + kit.sparkle(206, 0, .6, 2.2) + kit.sparkle(264, -3, .6, 3.2) + kit.sparkle(340, 3, .55, 1.4) + kit.sparkle(66, 0, .5, 4.4) +
                flowers +
                bunny +
                kit.at(HEDGE_X, 1, 1, hedge) +
                kit.at(TREE_X, 1, 1, tree) +
                kit.at(BIG_X, 1, 1, big) +

                // two basket kids (A, C) and two kids holding an egg (B, D)
                kit.kid(76, { id: "A", dir: 1, coat: "#a98bf0", pants: "#4f6ec7", skin: c.skin3, hat: earsHat,
                    front: { a: 62, item: basketItem(62, [EGGS[1], EGGS[2], EGGS[4]]) }, back: { a: 24 } }) +
                kit.kid(140, { id: "B", dir: 1, coat: "#4fd1a5", pants: "#c9a96b", skin: c.skin1, hat: bucketHat, bob: true, bobDelay: 1.4,
                    front: { a: 70, item: heldEgg(HELD.B) }, back: { a: 26 }, stance: "wide" }) +
                kit.kid(284, { id: "C", dir: -1, coat: "#ff8fb3", pants: "#7a8fe0", skin: c.skin4, hat: crown, bob: true, bobDelay: .7,
                    front: { a: 62, item: basketItem(62, [EGGS[3], EGGS[0], EGGS[1]]) }, back: { a: 26 } }) +
                kit.kid(352, { id: "D", dir: -1, coat: "#ffcf40", pants: "#2f4b8f", skin: c.skin2, hat: strawHat,
                    front: { a: 70, item: heldEgg(HELD.D) }, back: { a: 30 }, stance: "wide" }) +

                // two eggs already lying in the grass: the first things the kids go after
                preEgg(108, EGGS[2], 0, -10) + preEgg(322, EGGS[4], 1, 12);

            return kit.svg(inner);
        },

        // Every action is chosen at random after a short random pause, and several run at once: the bunny hops and lays eggs while
        // the kids race for the last one, toss eggs at each other's baskets, and lob eggs onto the heatmap.
        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var all = [A, B, C, D], tossers = [B, D], keepers = [A, C];
            var X_MIN = 50, X_MAX = 372, GAP = 27;        // how far the kids may run, and the least space between two kids
            var eggs = [];                                 // eggs lying in the grass, waiting to be found
            var treeWob = scene.querySelector(".tree-wob"), bigWob = scene.querySelector(".big-wob");

            all.forEach(function (kid) { kid.base = kid.facing; kid.span = [kid.x, kid.x]; kid.eggColor = HELD[kid.id]; });

            // ---------- small helpers ----------
            function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function isTosser(kid) { return tossers.indexOf(kid) !== -1; }
            function remove(el) { if (el && el.parentNode) { el.parentNode.removeChild(el); } }
            function T(x, y, rotation, scale) {
                return "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px)" + (rotation ? " rotate(" + rotation.toFixed(1) + "deg)" : "") + (scale !== undefined ? " scale(" + scale + ")" : "");
            }
            // Animate an element along frames, then leave it where it ended (the end transform becomes its own).
            function moveTo(el, frames, ms, endTransform, easing) {
                return new Promise(function (resolve) {
                    var a;
                    try { a = api.play(el, frames, { duration: ms, easing: easing || "linear", fill: "forwards" }); } catch (error) { resolve(); return; }
                    a.finished.then(function () { el.style.transform = endTransform; a.cancel(); resolve(); }, function () {});
                });
            }
            function makeEggEl(color, x, y, tilt) {
                var g = document.createElementNS(SVGNS, "g");
                g.style.transform = T(x, y, tilt || 0);
                g.innerHTML = eggHtml(color);
                api.svg.appendChild(g);
                return g;
            }
            function heatBox() {
                var b = api.heat();
                return b ? { lo: Math.max(18, b.left + 14), hi: Math.min(402, b.right - 14), top: b.top } : null;
            }

            // ---------- where kids may run: nobody ever runs into somebody else ----------
            // Every kid reserves the stretch it is about to run over (span); another kid stops short of it.
            function plan(kid, dest) {
                var dir = dest > kid.x ? 1 : -1, limit = clamp(dest, X_MIN, X_MAX);
                all.forEach(function (other) {
                    if (other === kid) { return; }
                    var s = other.span || [other.x, other.x];
                    if (dir > 0 && other.x > kid.x) { limit = Math.min(limit, s[0] - GAP); }
                    if (dir < 0 && other.x < kid.x) { limit = Math.max(limit, s[1] + GAP); }
                });
                return (limit - kid.x) * dir < 10 ? null : limit;
            }
            function go(kid, dest, speed) {
                var to = plan(kid, dest);
                if (to === null) { return Promise.resolve(false); }
                kid.span = [Math.min(kid.x, to), Math.max(kid.x, to)];
                return kid.run(to, { speed: speed || api.rand(95, 130) }).then(function () { kid.span = [kid.x, kid.x]; return true; });
            }
            function goHome(kid) {
                return go(kid, kid.home + api.rand(-6, 6), api.rand(95, 125)).then(function () { return kid.face(kid.base); });
            }

            // ---------- eggs in the grass ----------
            function blocked(x) {
                var bad = false;
                all.forEach(function (kid) { var s = kid.span || [kid.x, kid.x]; if (x > s[0] - 20 && x < s[1] + 20) { bad = true; } });
                eggs.forEach(function (e) { if (Math.abs(e.x - x) < 15) { bad = true; } });
                return bad;
            }
            function spotNear(x) {
                var tries = [0, 22, -22, 44, -44, 66, -66, 88, -88, 110, -110];
                for (var i = 0; i < tries.length; i++) {
                    var candidate = clamp(x + tries[i], 56, 372);
                    if (!blocked(candidate)) { return candidate; }
                }
                return clamp(x, 56, 372);
            }
            function forget(egg) { var i = eggs.indexOf(egg); if (i !== -1) { eggs.splice(i, 1); } }
            // An egg nobody found fades away after a while.
            function watch(egg, low, high) { api.sleep(api.rand(low, high)).then(function () { vanish(egg); }); }
            function vanish(egg) {
                if (egg.taken || egg.gone) { return; }
                egg.gone = true; forget(egg);
                api.animate(egg.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" }).then(function () { remove(egg.el); });
            }

            // An egg arcs from `from`, lands on the grass at x, hops and rolls a little, and then the kids go for it.
            function dropEgg(from, x, color, lift, ms) {
                var dir = x >= from[0] ? 1 : -1;
                return api.fly({ from: from, to: [x, EGG_Y], lift: lift, ms: ms, html: eggHtml(color), spin: dir * api.rand(200, 420) }).then(function () {
                    var tilt = api.rand(-12, 12);
                    var egg = { x: x, y: EGG_Y, color: color, tilt: tilt, taken: false, gone: false, hunts: 0 };
                    egg.el = makeEggEl(color, x, EGG_Y, 0);
                    eggs.push(egg);
                    api.burst(x, EGG_Y + 2, { n: 5, colors: [color, "#ffffff"], speed: [14, 34], gravity: 90, ms: 560, size: [.8, 1.4] });
                    var roll = (api.chance(.5) ? 1 : -1) * api.rand(4, 11);
                    var nx = clamp(x + roll, 54, 374);
                    egg.x = nx;
                    watch(egg, 9000, 13000);
                    moveTo(egg.el, [{ transform: T(x, EGG_Y, 0) }, { transform: T((x + nx) / 2, EGG_Y - 3.4, roll * 6), offset: .45 }, { transform: T(nx, EGG_Y, tilt) }],
                        420, T(nx, EGG_Y, tilt), "ease-out").then(function () { return api.sleep(api.rand(100, 500)); }).then(function () { hunt(egg); });
                    return egg;
                });
            }

            // ---------- the kids ----------
            function celebrate(kid) {
                kid.busy = true;
                var pick = Math.random(), job;
                if (pick < .34) { job = kid.hop(9, 520); }
                else if (pick < .62) { job = kid.cheer(1300); }
                else if (pick < .82) { job = kid.dance(api.rand(1500, 2300)); }
                else { job = isTosser(kid) ? kid.wave(1500) : kid.hop(9, 520); }
                return job.then(function () { kid.busy = false; });
            }
            // Something landed or flew: a few free kids join in with a hop or a cheer.
            function cheerSome(count, except) {
                var free = idle(all).filter(function (kid) { return kid !== except; });
                for (var i = 0; i < count && free.length; i++) {
                    var kid = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                    (function (k) { api.sleep(api.rand(60, 520)).then(function () { if (!k.busy) { return celebrate(k); } }); })(kid);
                }
            }
            // The basket kids crouch (they cannot use the scoop: it would pop the basket in and out of view).
            function crouchPick(kid, ms) {
                var squash = kid.el.querySelector(".kid-squash");
                return api.animate(squash, [{ transform: "none" }, { transform: "scale(1.08,.62)", offset: .3 }, { transform: "scale(1.08,.62)", offset: .58 }, { transform: "none" }],
                    { duration: ms || 780, easing: "ease-in-out" });
            }
            function setHeld(kid, color) {
                kid.eggColor = color;
                var body = kid.el.querySelector(".he-body");
                if (body) { body.style.fill = color; }
            }
            function fillBasket(kid, color) {
                var tops = kid.el.querySelectorAll(".bk-egg");
                if (tops.length) { tops[Math.floor(Math.random() * tops.length)].style.fill = color; }
                var held = kid.el.querySelector(".kid-held");
                if (held) { api.play(held, [{ transform: "scale(1)" }, { transform: "scale(1.25)", offset: .35 }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" }); }
            }
            // A new egg appears in the hand of a kid who threw one.
            function reload(kid) {
                setHeld(kid, api.pick(EGGS));
                return api.sleep(api.rand(120, 380)).then(function () { return kid.scoop(820); });
            }
            // The kid crouches, and the egg slips into the hand or the basket.
            function collect(kid, egg) {
                egg.taken = true; forget(egg);
                var toss = isTosser(kid);
                var crouch = toss ? kid.scoop(840) : crouchPick(kid, 780);
                if (toss) { setHeld(kid, egg.color); }
                api.sleep(250).then(function () {
                    var hand = kid.point("hand");
                    if (!toss) { fillBasket(kid, egg.color); }
                    return moveTo(egg.el, [{ transform: T(egg.x, egg.y, egg.tilt, 1), opacity: 1 }, { transform: T(hand.x, hand.y + 1, 0, .45), opacity: .9, offset: .85 }, { transform: T(hand.x, hand.y + 1, 0, .3), opacity: 0 }],
                        300, T(hand.x, hand.y, 0, .3), "ease-in").then(function () { remove(egg.el); });
                });
                return crouch;
            }
            function sulk(kid) {
                var r = Math.random();
                if (r < .35) { return kid.flinch(); }
                if (r < .62) { return kid.hop(6, 420); }
                if (r < .76) { return kid.fall(1500); }
                return api.sleep(api.rand(200, 500));
            }

            // The kids nearest to an egg run for it (often one from each side). Whoever gets there first picks it up; the other stops short.
            function hunt(egg) {
                if (egg.taken || egg.gone) { return; }
                egg.hunts++;
                var free = idle(all);
                if (!free.length) {
                    if (egg.hunts < 12) { api.sleep(450).then(function () { hunt(egg); }); }
                    return;
                }
                free.sort(function (p, q) { return Math.abs(p.x - egg.x) - Math.abs(q.x - egg.x); });
                var first = free[0], chasers = [first];
                var other = free.filter(function (kid) { return kid !== first && (kid.x < egg.x) !== (first.x < egg.x); })[0];
                if (other && api.chance(.72)) { chasers.push(other); }
                else if (free.length > 1 && api.chance(.2)) { chasers.push(free[1]); }
                chasers.forEach(function (kid) { kid.busy = true; });
                if (chasers.length > 1 && api.chance(.3)) { chasers.reverse(); }     // now and then the farther one gets there first
                chasers.forEach(function (kid) {
                    go(kid, egg.x, api.rand(100, 140)).then(function () {
                        if (Math.abs(kid.x - egg.x) < 10 && !egg.taken && !egg.gone) {
                            egg.taken = true;
                            return kid.face(egg.x > kid.x ? 1 : -1).then(function () { return collect(kid, egg); }).then(function () {
                                var r = Math.random();
                                return r < .3 ? kid.hop(9, 500) : r < .55 ? kid.cheer(1150) : null;
                            });
                        }
                        return egg.taken ? sulk(kid) : (api.chance(.4) ? kid.hop(6, 420) : null);
                    }).then(function () { return api.sleep(api.rand(80, 360)); })
                      .then(function () { return goHome(kid); })
                      .then(function () { kid.busy = false; });
                });
                if (!egg.taken) { api.sleep(api.rand(1500, 2400)).then(function () { if (!egg.taken && !egg.gone && egg.hunts < 4) { hunt(egg); } }); }
            }

            // ---------- eggs flying onto the heatmap ----------
            function puffHtml(color) {
                return '<circle class="ln-thin" style="fill:' + color + ';opacity:.85" cx="-2.6" cy="1" r="2.3"/><circle class="ln-thin" style="fill:#fff;opacity:.85" cx="2.2" cy="-1.6" r="2.6"/>' +
                    '<circle class="ln-thin" style="fill:' + color + ';opacity:.85" cx=".2" cy="2.3" r="2"/>';
            }
            // Color splash where an egg lands on the heatmap: big the first time, small on the bounces.
            function splash(x, y, color, big) {
                api.burst(x, y - 1, { n: big ? 13 : 6, colors: [color, "#ffffff", api.pick(EGGS)], speed: big ? [30, 72] : [18, 44], gravity: 110, ms: big ? 900 : 640, size: [.9, 1.7] });
                if (big) {
                    api.burst(x, y - 2, { n: 5, html: PETAL, angle: [-150, -30], speed: [18, 42], gravity: 50, ms: 1100 });
                    api.puff(x, y - 2, { grow: 2.3, html: puffHtml(color) });
                }
                api.flash(x, y, { color: color, radius: big ? 105 : 70, peak: big ? .9 : .65, ms: big ? 1300 : 1000 });
                if (big) { api.sleep(200).then(function () { api.flash(x, y, { color: api.pick(EGGS), radius: 150, peak: .55, ms: 1300, spread: 5 }); }); }
            }
            // The egg stays a moment where it stopped, wobbles, and fades.
            function linger(at, color) {
                var g = makeEggEl(color, at[0], at[1], 0);
                return api.animate(g, [
                    { transform: T(at[0], at[1], 0), opacity: 1 }, { transform: T(at[0], at[1], -12), opacity: 1, offset: .18 }, { transform: T(at[0], at[1], 9), opacity: 1, offset: .36 },
                    { transform: T(at[0], at[1], -5), opacity: 1, offset: .52 }, { transform: T(at[0], at[1], 0), opacity: 1, offset: .68 }, { transform: T(at[0], at[1], 0), opacity: 0 }
                ], { duration: 1500, easing: "ease-out", fill: "forwards" }).then(function () { remove(g); });
            }
            function bounceOn(from, color, dir, hops) {
                var h = heatBox();
                var next = [clamp(from[0] + dir * api.rand(9, 20), h ? h.lo : 18, h ? h.hi : 402), from[1] + api.rand(-2, 3)];
                return api.fly({ from: from, to: next, lift: api.rand(6, 10), ms: api.rand(320, 420), html: eggHtml(color), spin: dir * 260 }).then(function () {
                    splash(next[0], next[1], color, false);
                    return hops > 1 ? bounceOn(next, color, dir, hops - 1) : linger(next, color);
                });
            }
            // An egg arcs from `from` and comes down on the heatmap: color splash, light ripple, one or two small bounces, then it fades.
            //   opts: x (where it should land), lift, ms, onLand (called at the first impact)
            function toHeat(from, color, opts) {
                var h = heatBox();
                if (!h) { return Promise.resolve(); }
                opts = opts || {};
                var tx = opts.x !== undefined ? clamp(opts.x, h.lo, h.hi) : api.rand(h.lo, h.hi);
                var to = [tx, h.top + api.rand(8, 26)];
                var dir = to[0] >= from[0] ? 1 : -1;
                return api.fly({ from: from, to: to, lift: opts.lift || api.rand(30, 42), ms: opts.ms || (950 + Math.abs(tx - from[0]) * 2.2), html: eggHtml(color), spin: dir * api.rand(360, 720) }).then(function () {
                    splash(to[0], to[1], color, true);
                    if (opts.onLand) { opts.onLand(to); }
                    return bounceOn(to, color, dir, api.chance(.4) ? 2 : 1);
                });
            }

            // ---------- throwing ----------
            // The kid winds up; at the release fn(hand, eggColor) starts the flight. Resolves at the release with { swing, flight }.
            function throwEgg(kid, fn) {
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = kid.throwBall({ ms: 950, onRelease: release });
                return released.then(function () { return { swing: swing, flight: fn(kid.point("hand"), kid.eggColor) }; });
            }

            // A kid with an egg lobs it up onto the heatmap.
            function tossHeat(kid) {
                var h = heatBox();
                if (!h || kid.busy) { return null; }
                kid.busy = true;
                var side = api.chance(.7) ? kid.base : -kid.base;
                var landX = clamp(kid.x + side * api.rand(40, 200), h.lo, h.hi);
                return kid.face(landX > kid.x ? 1 : -1).then(function () {
                    return throwEgg(kid, function (hand, color) {
                        return toHeat([hand.x, hand.y], color, { x: landX, onLand: function () { cheerSome(api.chance(.5) ? 2 : 1, kid); } });
                    });
                }).then(function (t) { return t.swing; })
                  .then(function () { return api.chance(.55) ? kid.hop(8, 460) : null; })
                  .then(function () { return reload(kid); })
                  .then(function () { return kid.face(kid.base); })
                  .then(function () { kid.busy = false; });
            }

            // Basket catch: a kid tosses an egg into another kid's basket. Mostly it drops in; sometimes it bounces out and rolls away.
            function catchToss(thrower, catcher) {
                thrower.busy = true; catcher.busy = true;
                var side = catcher.x > thrower.x ? 1 : -1;
                var fumble = api.chance(.28);
                return Promise.all([thrower.face(side), catcher.face(-side)]).then(function () {
                    return throwEgg(thrower, function (hand, color) {
                        var rim = catcher.point("hand");
                        var to = [rim.x, rim.y + 1];
                        var dx = Math.abs(to[0] - hand.x);
                        return api.fly({ from: [hand.x, hand.y], to: to, lift: 8 + dx / 30, ms: clamp(520 + dx * 3.4, 560, 1500), html: eggHtml(color), spin: side * 420 }).then(function () {
                            api.burst(to[0], to[1] - 2, { n: 6, colors: [color, "#ffffff"], speed: [18, 42], gravity: 100, ms: 600 });
                            if (fumble) {
                                dropEgg(to, spotNear(catcher.x - side * api.rand(22, 40)), color, 14, 520);
                                return catcher.flinch().then(function () { return "fumble"; });
                            }
                            fillBasket(catcher, color);
                            var r = Math.random();
                            var cheer = r < .55 ? catcher.hop(8, 460) : r < .8 ? catcher.cheer(1100) : Promise.resolve();
                            return cheer.then(function () { return "caught"; });
                        });
                    });
                }).then(function (t) { return Promise.all([t.swing, t.flight]); })
                  .then(function (done) {
                    var out = done[1];
                    var again = out === "caught" && api.chance(.55) ? thrower.cheer(1000) : api.chance(.35) ? thrower.hop(7, 440) : null;
                    return Promise.all([again, out === "fumble" ? api.sleep(api.rand(200, 500)) : null]);
                }).then(function () { return reload(thrower); })
                  .then(function () { return Promise.all([thrower.face(thrower.base), catcher.face(catcher.base)]); })
                  .then(function () { thrower.busy = false; catcher.busy = false; });
            }

            // A kid lobs an egg at the big basket on the right. In: the basket wobbles and the squares under it glow. Out: it bounces off the rim.
            function bigBasket(kid) {
                kid.busy = true;
                return kid.face(1).then(function () {
                    return throwEgg(kid, function (hand, color) {
                        var dx = BIG_X - hand.x, goesIn = api.chance(.72);
                        var to = goesIn ? [BIG_X + api.rand(-3, 3), 31.5] : [BIG_X - 10, 33];
                        return api.fly({ from: [hand.x, hand.y], to: to, lift: 14 + dx / 14, ms: clamp(700 + dx * 2.2, 760, 1700), html: eggHtml(color), spin: 540 }).then(function () {
                            api.burst(to[0], to[1], { n: 9, colors: [color, "#ffffff", api.pick(EGGS)], speed: [24, 56], gravity: 110, ms: 760 });
                            if (bigWob) {
                                api.play(bigWob, [{ transform: "none" }, { transform: "rotate(-5deg) scaleY(.94)", offset: .2 }, { transform: "rotate(4deg)", offset: .45 },
                                    { transform: "rotate(-2deg)", offset: .7 }, { transform: "none" }], { duration: 950, easing: "ease-out" });
                            }
                            if (goesIn) {
                                var h = heatBox();
                                if (h) { api.flash(BIG_X, h.top + 6, { color: color, radius: 95, peak: .75, ms: 1200 }); }
                                cheerSome(api.chance(.5) ? 2 : 1, kid);
                            } else {
                                dropEgg(to, spotNear(BIG_X - api.rand(34, 70)), color, 14, 560);
                            }
                        });
                    });
                }).then(function (t) { return t.swing; })
                  .then(function () { return api.chance(.6) ? kid.hop(8, 460) : null; })
                  .then(function () { return reload(kid); })
                  .then(function () { return kid.face(kid.base); })
                  .then(function () { kid.busy = false; });
            }

            // A wide sprint across the garden, a quick search in the grass, and back.
            function sprint(kid) {
                kid.busy = true;
                var far = kid.x < 211 ? api.rand(240, 366) : api.rand(60, 180);
                return go(kid, far, api.rand(110, 145)).then(function () {
                    var r = Math.random();
                    if (r < .4) { return isTosser(kid) ? kid.scoop(760) : crouchPick(kid, 760); }
                    if (r < .68) { return kid.hop(9, 480); }
                    if (r < .86) { return kid.cheer(1000); }
                    return isTosser(kid) ? kid.wave(1200) : kid.hop(9, 480);
                }).then(function () { return api.sleep(api.rand(100, 420)); })
                  .then(function () { return goHome(kid); })
                  .then(function () { kid.busy = false; });
            }

            // A kid dashes to the tree and jumps: petals rain down and an egg drops out of the branches.
            function treeShake() {
                var kid = !A.busy ? A : (!B.busy ? B : null);
                if (!kid) { return null; }
                kid.busy = true;
                return go(kid, TREE_X + 34 + api.rand(0, 14), api.rand(115, 140)).then(function () { return kid.face(-1); })
                  .then(function () { return kid.hop(10, 520); })
                  .then(function () {
                    if (treeWob) {
                        api.play(treeWob, [{ transform: "none" }, { transform: "rotate(-4deg)", offset: .15 }, { transform: "rotate(3.4deg)", offset: .35 }, { transform: "rotate(-2.2deg)", offset: .55 },
                            { transform: "rotate(1.2deg)", offset: .78 }, { transform: "none" }], { duration: 1300, easing: "ease-out" });
                    }
                    api.burst(TREE_X + api.rand(-6, 6), 16, { n: 10, html: PETAL, angle: [55, 125], speed: [4, 26], gravity: 28, ms: 2000 });
                    if (eggs.length < 4 && api.chance(.85)) { dropEgg([TREE_X + 4, 18], spotNear(TREE_X + 36 + api.rand(8, 60)), api.pick(EGGS), 8, 700); }
                    return api.sleep(api.rand(300, 700));
                  }).then(function () { return api.chance(.6) ? kid.cheer(1000) : null; })
                  .then(function () { return goHome(kid); })
                  .then(function () { kid.busy = false; });
            }

            // ---------- the bunny ----------
            var bunny = { x: 178, dir: 1, busy: false, el: scene.querySelector(".bunny-mv"), sq: scene.querySelector(".bunny-sq") };
            if (!bunny.el || !bunny.sq) { return null; }
            function bunnyT(x, dir) { return "translate(" + x + "px,0px) scale(" + dir + ",1)"; }
            function bunnyTurn(dir) { bunny.dir = dir; bunny.el.style.transform = bunnyT(bunny.x, dir); }

            // One hop to toX, h high, taking ms: squashes down, stretches in the air, squashes again on landing.
            function bunnyHop(toX, h, ms) {
                var from = bunny.x, dir = toX > from ? 1 : toX < from ? -1 : bunny.dir, frames = [], i, u;
                for (i = 0; i <= 12; i++) {
                    u = i / 12;
                    frames.push({ transform: "translate(" + (from + (toX - from) * u).toFixed(2) + "px," + (-4 * h * u * (1 - u)).toFixed(2) + "px) scale(" + dir + ",1)", offset: u });
                }
                bunny.dir = dir;
                api.play(bunny.sq, [{ transform: "scale(1.12,.84)" }, { transform: "scale(.9,1.14)", offset: .2 }, { transform: "scale(.94,1.08)", offset: .68 },
                    { transform: "scale(1.12,.84)", offset: .95 }, { transform: "none" }], { duration: ms, easing: "ease-in-out" });
                return moveTo(bunny.el, frames, ms, bunnyT(toX, dir), "linear").then(function () { bunny.x = toX; });
            }
            // It lays an egg behind it as it goes.
            function bunnyLay() {
                if (eggs.length >= 4) { return; }
                var dir = bunny.dir;
                dropEgg([bunny.x - dir * 9, 39], spotNear(bunny.x - dir * api.rand(18, 32)), api.pick(EGGS), api.rand(8, 13), 440);
            }
            // Hop to dest in short hops, laying up to `lay` eggs on the way.
            function bunnyTravel(dest, lay) {
                return new Promise(function (resolve) {
                    var laid = 0;
                    function step() {
                        var dist = dest - bunny.x;
                        if (Math.abs(dist) < 6) { resolve(); return; }
                        var dir = dist > 0 ? 1 : -1;
                        bunnyHop(bunny.x + dir * Math.min(Math.abs(dist), api.rand(15, 26)), api.rand(6, 11), api.rand(330, 440)).then(function () {
                            if (lay && laid < lay && api.chance(.38)) { laid++; bunnyLay(); }
                            api.sleep(api.rand(40, 190)).then(step);
                        });
                    }
                    step();
                });
            }

            // The bunny crosses the garden, laying one or two eggs.
            function bunnyDrop() {
                bunny.busy = true;
                var dest = api.rand(64, 366);
                if (Math.abs(dest - bunny.x) < 70) { dest = clamp(bunny.x + (bunny.x > 215 ? -1 : 1) * api.rand(90, 190), 64, 366); }
                return bunnyTravel(dest, api.chance(.4) ? 2 : 1).then(function () { bunny.busy = false; });
            }
            // The bunny sits up, rears back and kicks an egg high: it comes down on the heatmap, bounces and glows.
            function bunnyLaunch() {
                var h = heatBox();
                if (!h || bunny.busy) { return null; }
                bunny.busy = true;
                return bunnyTravel(clamp(bunny.x + api.rand(-70, 70), 64, 366), 0).then(function () {
                    var target = api.rand(h.lo, h.hi);
                    var dir = target >= bunny.x ? 1 : -1;
                    bunnyTurn(dir);
                    var windup = api.animate(bunny.sq, [{ transform: "none" }, { transform: "scale(1.15,.7)", offset: .35 }, { transform: "scale(.86,1.22)", offset: .58 }, { transform: "none" }],
                        { duration: 760, easing: "ease-in-out" });
                    return api.sleep(440).then(function () {
                        toHeat([bunny.x + dir * 6, 36], api.pick(EGGS), { x: target, onLand: function () { cheerSome(api.chance(.6) ? 2 : 1); } });
                        return windup;
                    });
                }).then(function () { return api.chance(.7) ? bunnyHop(bunny.x, 6, 360) : null; })
                  .then(function () { return api.chance(.4) ? bunnyHop(bunny.x, 5, 320) : null; })
                  .then(function () { bunny.busy = false; });
            }
            // The bunny slips behind the hedge (only its ears show), lobs an egg out over the top, then hops out the other side.
            function bunnyHedge() {
                bunny.busy = true;
                var side = api.chance(.5) ? 1 : -1;
                return bunnyTravel(HEDGE_X + api.rand(-6, 6), 0).then(function () { return api.sleep(api.rand(600, 1300)); })
                  .then(function () {
                    if (eggs.length < 4) { dropEgg([HEDGE_X, 24], spotNear(HEDGE_X + side * api.rand(46, 120)), api.pick(EGGS), 18, 640); }
                    return api.sleep(api.rand(250, 600));
                  }).then(function () { return bunnyTravel(HEDGE_X - side * 42, 0); })
                  .then(function () { bunny.busy = false; });
            }
            // Little bunny habits so it is never frozen: a tiny hop in place, a turn, or a short hop somewhere.
            function bunnyIdle() {
                if (bunny.busy || !api.chance(.75)) { return null; }
                bunny.busy = true;
                var r = Math.random(), job;
                if (r < .38) { job = bunnyHop(bunny.x, 4, 300); }
                else if (r < .58) { bunnyTurn(-bunny.dir); job = api.sleep(300); }
                else { job = bunnyHop(clamp(bunny.x + (api.chance(.5) ? 1 : -1) * api.rand(16, 42), 60, 366), api.rand(5, 8), api.rand(340, 420)); }
                return job.then(function () { bunny.busy = false; });
            }

            // ---------- the eggs already lying in the grass: the kids go after them right away ----------
            Array.prototype.forEach.call(scene.querySelectorAll(".pre-egg"), function (el, i) {
                var egg = { x: parseFloat(el.getAttribute("data-x")), y: EGG_Y, color: el.getAttribute("data-color"), tilt: 0, el: el, taken: false, gone: false, hunts: 0 };
                eggs.push(egg);
                watch(egg, 22000, 30000);
                api.sleep(api.rand(700, 1500) + i * 700).then(function () { hunt(egg); });
            });

            // ---------- the random schedule ----------
            var stops = [
                api.loop(function () {
                    var roll = Math.random();
                    if (roll < .15) {
                        if (!bunny.busy && eggs.length < 4) { return bunnyDrop(); }
                    } else if (roll < .30) {
                        var free = idle(tossers);
                        if (free.length) { return tossHeat(api.pick(free)); }
                    } else if (roll < .40) {
                        if (!bunny.busy) { return bunnyLaunch(); }
                    } else if (roll < .53) {
                        var throwers = idle(tossers), catchers = idle(keepers);
                        if (throwers.length && catchers.length) { return catchToss(api.pick(throwers), api.pick(catchers)); }
                    } else if (roll < .61) {
                        var shooters = idle(tossers);
                        if (shooters.length) { return bigBasket(api.pick(shooters)); }
                    } else if (roll < .71) {
                        var runners = idle(all);
                        if (runners.length) { return sprint(api.pick(runners)); }
                    } else if (roll < .77) {
                        return treeShake();
                    } else if (roll < .84) {
                        if (!bunny.busy) { return bunnyHedge(); }
                    } else if (roll < .94) {
                        var rest = idle(all);
                        if (rest.length) { return celebrate(api.pick(rest)); }
                    }
                    return null;
                }, [650, 1700]),
                api.loop(bunnyIdle, [1200, 3000])
            ];
            return function () { stops.forEach(function (stop) { stop(); }); };
        }
    });
})();
