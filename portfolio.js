// Most of this is from Hugo Repository as it's open source and you're able to leverage it.
// ScrollCue was also used from the scrollcue repository as it's open source and you're able to leverage it.
// Although the Marquee and Heatmap aren't my own code or from the Hugo Repo, I did modify it to fit my needs.
// Leveraged online research for creating both functions.
// I'm more familiar with Python so understanding js was kinda easy but still a challenge.

let menuButton = document.getElementById("menuButton");
let siteNav = document.querySelector("nav");
if (menuButton && siteNav) {
    menuButton.onclick = function() {
        siteNav.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", siteNav.classList.contains("open"));
    };
}


let page = location.pathname.split("/").pop() || "index.html";
if (page === "tableau.html" || page === "python.html") { page = "projects.html"; }
document.querySelectorAll("nav ul a").forEach(function(link) {
    if (link.getAttribute("href") === page) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    }
});


let year = document.getElementById("year");
if (year) { year.textContent = new Date().getFullYear(); }

let heatmap = document.getElementById("heatmap");
if (heatmap) {
    let colors = ["#F2F2F2", "#C9EEF0", "#8FDCE2", "#44C0C9", "#00A6D6", "#1F3F8F"];
    let squares = [];
    for (let i = 0; i < 84; i++) {
        let sq = document.createElement("span");
        heatmap.appendChild(sq);
        squares.push(sq);
    }
    function paint() {
        squares.forEach(function(sq) {
            sq.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        });
    }
    paint();
    let calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) {
        setInterval(function() {
            // repaint a handful of squares at a time
            for (let i = 0; i < 10; i++) {
                let sq = squares[Math.floor(Math.random() * squares.length)];
                sq.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            }
        }, 700);
    }
}

let marquees = document.querySelectorAll(".marquee");
let pixelsPerSecond = 35;

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    marquees.forEach(function(marquee) {
        let track = marquee.querySelector(".track");

        track.querySelectorAll("img").forEach(function(img) {
            let copy = img.cloneNode();
            copy.alt = "";
            copy.setAttribute("aria-hidden", "true");
            track.appendChild(copy);
        });

        let duration = track.scrollWidth / 2 / pixelsPerSecond;
        track.style.animationDuration = duration + "s";
        marquee.classList.add("moving");
    });
}

let fadeItems = document.querySelectorAll(".fade");
if ("IntersectionObserver" in window) {
    let watcher = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                watcher.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    fadeItems.forEach(function(item) { watcher.observe(item); });
} else {
    fadeItems.forEach(function(item) { item.classList.add("show"); });
}


let skillFilter = document.getElementById("skillFilter");
if (skillFilter) {
    skillFilter.oninput = function() {
        let search = skillFilter.value.toLowerCase();
        document.querySelectorAll("#skillsTable tbody tr").forEach(function(row) {
            row.style.display = row.textContent.toLowerCase().includes(search) ? "" : "none";
        });
    };
}

let contactForm = document.getElementById("contactForm");
if (contactForm) {
    contactForm.onsubmit = function(event) {
        event.preventDefault();
        let name = document.getElementById("myName").value.trim();
        let email = document.getElementById("myEmail").value.trim();
        let message = document.getElementById("myMessage").value.trim();
        let ok = true;

        document.getElementById("nameError").textContent = "";
        document.getElementById("emailError").textContent = "";
        document.getElementById("messageError").textContent = "";

        if (name === "") {
            document.getElementById("nameError").textContent = "Please enter your name.";
            ok = false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            document.getElementById("emailError").textContent = "Please enter a valid email.";
            ok = false;
        }
        if (message.length < 10) {
            document.getElementById("messageError").textContent = "Message should be at least 10 characters.";
            ok = false;
        }

        if (ok) {
            document.getElementById("formMessage").textContent =
                `Thanks, ${name}! Your message is ready. I'll get back to you at ${email}.`;
            contactForm.reset();
        }
    };
}
