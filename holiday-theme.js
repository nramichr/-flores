/*
  holiday-theme.js: seasonal decorations for the site (the small part every page loads).

  What it does
  - Looks at the visitor's own clock (nothing is sent anywhere, no location is used).
  - If a holiday is in season, it loads holidays/engine.js and that holiday's file (holidays/<id>.js),
    which draw a small scene on top of the home-page heatmap plus, where it fits, a quiet effect in the background.
  - Outside every holiday it does nothing and loads nothing.

  Seeing a holiday out of season (add this to the end of any page address)
    ?holiday=preview        opens a small preview bar at the bottom left: pick any holiday, or step through them
    ?holiday=halloween      shows one holiday (and opens the bar); the id is any id from the table below
    ?holiday=off            no decorations
    ?holiday=auto           back to following the real date (and closes the bar)
  The choice is remembered for the browser tab, so it stays when you click around the site.
  The bar never shows up for normal visitors.
*/
(function () {
    "use strict";

    var previewKey = "portfolio-holiday-preview";
    var pickerKey = "portfolio-holiday-picker";
    var here = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^\/]*$/, "") : "";

    // ---------- Calendar helpers ----------
    function day(year, month, date) { return new Date(year, month, date); }
    function daysBefore(date, count) { return new Date(date.getFullYear(), date.getMonth(), date.getDate() - count); }
    // The n-th given weekday of a month (weekday: 0 = Sunday ... 6 = Saturday).
    function nthWeekday(year, month, weekday, n) {
        var offset = (weekday - new Date(year, month, 1).getDay() + 7) % 7;
        return new Date(year, month, 1 + offset + (n - 1) * 7);
    }
    function lastWeekday(year, month, weekday) {
        var last = new Date(year, month + 1, 0);
        return new Date(year, month, last.getDate() - ((last.getDay() - weekday + 7) % 7));
    }
    // Easter Sunday for a year (the usual "anonymous Gregorian" calculation).
    function easterSunday(year) {
        var a = year % 19, b = Math.floor(year / 100), c = year % 100;
        var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
        var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
        var l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
        var month = Math.floor((h + l - 7 * m + 114) / 31), date = ((h + l - 7 * m + 114) % 31) + 1;
        return new Date(year, month - 1, date);
    }

    // ---------- The holidays, in calendar order ----------
    // range(year) gives the first and last day the decorations show (the lead-up to the day, and the day itself).
    var holidays = [
        { id: "newyear", label: "New Year's", range: function (y) { return [day(y, 11, 29), day(y + 1, 0, 2)]; } },
        { id: "mlk", label: "Martin Luther King Jr. Day", range: function (y) { var d = nthWeekday(y, 0, 1, 3); return [daysBefore(d, 3), d]; } },
        { id: "valentines", label: "Valentine's Day", range: function (y) { return [day(y, 1, 7), day(y, 1, 14)]; } },
        { id: "presidents", label: "Presidents' Day", range: function (y) { var d = nthWeekday(y, 1, 1, 3); return [daysBefore(d, 3), d]; } },
        { id: "stpatricks", label: "St. Patrick's Day", range: function (y) { return [day(y, 2, 10), day(y, 2, 17)]; } },
        { id: "easter", label: "Easter", range: function (y) { var d = easterSunday(y); return [daysBefore(d, 7), d]; } },
        { id: "cinco", label: "Cinco de Mayo", range: function (y) { return [day(y, 4, 1), day(y, 4, 5)]; } },
        { id: "memorial", label: "Memorial Day", range: function (y) { var d = lastWeekday(y, 4, 1); return [daysBefore(d, 3), d]; } },
        { id: "juneteenth", label: "Juneteenth", range: function (y) { return [day(y, 5, 12), day(y, 5, 19)]; } },
        { id: "independence", label: "Independence Day", range: function (y) { return [day(y, 5, 27), day(y, 6, 4)]; } },
        { id: "labor", label: "Labor Day", range: function (y) { var d = nthWeekday(y, 8, 1, 1); return [daysBefore(d, 4), d]; } },
        { id: "hispanic", label: "Hispanic Heritage Month", range: function (y) { return [day(y, 8, 15), day(y, 9, 15)]; } },
        { id: "halloween", label: "Halloween", range: function (y) { return [day(y, 9, 17), day(y, 9, 31)]; } },
        { id: "muertos", label: "Día de los Muertos", range: function (y) { return [day(y, 10, 1), day(y, 10, 2)]; } },
        { id: "veterans", label: "Veterans Day", range: function (y) { return [day(y, 10, 8), day(y, 10, 11)]; } },
        { id: "thanksgiving", label: "Thanksgiving", range: function (y) { var d = nthWeekday(y, 10, 4, 4); return [daysBefore(d, 10), d]; } },
        { id: "christmas", label: "Christmas", range: function (y) { return [day(y, 11, 1), day(y, 11, 25)]; } }
    ];
    var byId = {};
    holidays.forEach(function (h) { byId[h.id] = h; });

    // Which holiday is in season right now (the one that ends soonest wins if two overlap).
    function activeHoliday(now) {
        var best = null, bestEnd = Infinity;
        [now.getFullYear() - 1, now.getFullYear()].forEach(function (year) {
            holidays.forEach(function (h) {
                var span = h.range(year);
                var end = new Date(span[1].getFullYear(), span[1].getMonth(), span[1].getDate() + 1).getTime();
                if (now.getTime() >= span[0].getTime() && now.getTime() < end && end < bestEnd) { best = h.id; bestEnd = end; }
            });
        });
        return best;
    }

    // ---------- Remembering a preview for the tab ----------
    function read(key) { try { return window.sessionStorage.getItem(key); } catch (error) { return null; } }
    function write(key, value) { try { window.sessionStorage.setItem(key, value); } catch (error) { /* blocked storage: the preview lasts one page */ } }
    function clear(key) { try { window.sessionStorage.removeItem(key); } catch (error) { /* ignore */ } }

    function applyQuery() {
        var asked = null;
        try { asked = new URLSearchParams(window.location.search).get("holiday"); } catch (error) { return; }
        if (asked === null) { return; }
        asked = asked.toLowerCase();
        if (asked === "auto" || asked === "date") { clear(previewKey); clear(pickerKey); return; }
        write(pickerKey, "1");
        if (asked === "off" || byId[asked]) { write(previewKey, asked); }
    }

    // ---------- Loading the engine and one holiday ----------
    var loading = {};
    function loadScript(path, done) {
        if (loading[path] === "done") { done(); return; }
        if (Array.isArray(loading[path])) { loading[path].push(done); return; }
        loading[path] = [done];
        var script = document.createElement("script");
        script.src = here + path;
        script.onload = function () { var waiting = loading[path]; loading[path] = "done"; waiting.forEach(function (fn) { fn(); }); };
        script.onerror = function () { console.warn("Holiday file not found: " + path); delete loading[path]; };
        document.head.appendChild(script);
    }

    var shown = null;
    function show(id) {
        shown = id;
        if (!id) { if (window.PortfolioHoliday && window.PortfolioHoliday.stop) { window.PortfolioHoliday.stop(); } return; }
        loadScript("holidays/engine.js", function () {
            var run = function () { if (shown === id) { window.PortfolioHoliday.start(id); } };
            if (window.PortfolioHoliday.defs[id]) { run(); } else { loadScript("holidays/" + id + ".js", run); }
        });
    }

    function chosen() {
        var preview = read(previewKey);
        if (preview === "off") { return null; }
        if (preview && byId[preview]) { return preview; }
        return activeHoliday(new Date());
    }

    // ---------- The preview bar ----------
    function buildPicker() {
        var style = document.createElement("style");
        style.textContent =
            ".holiday-picker { position: fixed; left: max(10px, env(safe-area-inset-left)); bottom: max(10px, env(safe-area-inset-bottom)); z-index: 9999; display: flex; align-items: center; gap: 4px; max-width: calc(100vw - 92px);" +
            " padding: 5px 6px; border: 1px solid rgba(31, 63, 143, .22); border-radius: 999px; background: rgba(255, 255, 255, .86);" +
            " -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 6px 22px rgba(31, 63, 143, .16); font: 600 13px/1.2 \"Outfit\", system-ui, sans-serif; color: #1b1b1b; }" +
            ":root[data-theme=\"dark\"] .holiday-picker { background: rgba(22, 29, 40, .88); border-color: rgba(159, 180, 204, .3); color: #e8ecf1; }" +
            ".holiday-picker button, .holiday-picker select { font: inherit; color: inherit; background: transparent; border: 0; cursor: pointer; }" +
            ".holiday-picker button { width: 32px; height: 32px; border-radius: 50%; font-size: 18px; line-height: 1; }" +
            ".holiday-picker button:hover, .holiday-picker select:hover { background: rgba(68, 192, 201, .22); }" +
            ".holiday-picker select { min-width: 0; max-width: 220px; height: 32px; padding: 0 8px; border-radius: 999px; text-overflow: ellipsis; }" +
            ".holiday-picker select option { color: #1b1b1b; background: #fff; }" +
            ".holiday-picker :focus-visible { outline: 2px solid #44c0c9; outline-offset: 1px; }" +
            ".holiday-picker .hp-home { padding: 0 8px; font-size: 12px; color: #00809a; white-space: nowrap; }" +
            ":root[data-theme=\"dark\"] .holiday-picker .hp-home { color: #7fd9e2; }" +
            "@media (max-width: 520px) { .holiday-picker .hp-home { display: none; } .holiday-picker select { max-width: 150px; } }";
        document.head.appendChild(style);

        var bar = document.createElement("div");
        bar.className = "holiday-picker";
        bar.setAttribute("role", "group");
        bar.setAttribute("aria-label", "Holiday preview (only you see this)");

        var previous = document.createElement("button");
        previous.type = "button"; previous.textContent = "\u2039"; previous.setAttribute("aria-label", "Previous holiday");
        var next = document.createElement("button");
        next.type = "button"; next.textContent = "\u203A"; next.setAttribute("aria-label", "Next holiday");
        var close = document.createElement("button");
        close.type = "button"; close.textContent = "\u00D7"; close.setAttribute("aria-label", "Close the preview bar and follow the real date");

        var select = document.createElement("select");
        select.setAttribute("aria-label", "Holiday to preview");
        var today = activeHoliday(new Date());
        [["auto", "Real date" + (today ? " (now: " + byId[today].label + ")" : " (nothing today)")], ["off", "No decorations"]]
            .concat(holidays.map(function (h) { return [h.id, h.label]; }))
            .forEach(function (pair) {
                var option = document.createElement("option");
                option.value = pair[0]; option.textContent = pair[1];
                select.appendChild(option);
            });

        function sync() { var p = read(previewKey); select.value = p === "off" ? "off" : (p && byId[p] ? p : "auto"); }
        function choose(value) {
            if (value === "auto") { clear(previewKey); } else { write(previewKey, value); }
            sync();
            show(chosen());
        }
        function step(direction) {
            var current = chosen() || today || holidays[0].id;
            var index = holidays.map(function (h) { return h.id; }).indexOf(current);
            choose(holidays[(index + direction + holidays.length) % holidays.length].id);
        }

        select.addEventListener("change", function () { choose(select.value); });
        previous.addEventListener("click", function () { step(-1); });
        next.addEventListener("click", function () { step(1); });
        close.addEventListener("click", function () { clear(previewKey); clear(pickerKey); bar.remove(); style.remove(); show(activeHoliday(new Date())); });

        bar.appendChild(previous); bar.appendChild(select); bar.appendChild(next);
        // The scenes stand on the heatmap, which only the home page has: point there from other pages.
        if (!document.getElementById("heatmap")) {
            var link = document.createElement("a");
            link.className = "hp-home";
            link.href = (document.documentElement.lang === "es" ? "index-es.html" : "index.html");
            link.textContent = "Scene is on the home page \u2192";
            bar.appendChild(link);
        }
        bar.appendChild(close);
        document.body.appendChild(bar);
        sync();
    }

    function init() {
        applyQuery();
        if (read(pickerKey) === "1") { buildPicker(); }
        show(chosen());
    }

    // Handy for testing: portfolioHolidayCalendar(new Date(2027, 9, 28)) tells which holiday is in season that day.
    window.portfolioHolidayCalendar = function (date) { return activeHoliday(date || new Date()); };

    if (document.body) { init(); } else { document.addEventListener("DOMContentLoaded", init); }
})();
