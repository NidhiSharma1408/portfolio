// Small extras that are not part of the content.

// The dots and line of each timeline light up as you scroll down to them.
// render.js calls this once the rows are on the page.
function startTimelineFill() {
	// Without "animate" the timeline is simply shown fully lit.
	if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

	const rows = document.querySelectorAll(".timeline-row");
	for (const timeline of document.querySelectorAll(".timeline")) {
		timeline.classList.add("animate");
	}

	const update = () => {
		for (const row of rows) {
			if (row.getBoundingClientRect().top < window.innerHeight * 0.75) {
				row.classList.add("reached");
			}
		}
	};
	addEventListener("scroll", update, { passive: true });
	addEventListener("resize", update);
	update();
}

// Highlights the navbar link of the section you are reading.
// render.js calls this once the sections have their content.
function startNavHighlight() {
	const sections = document.querySelectorAll("main .section");
	const links = document.querySelectorAll('.navbar a[href^="#"]');

	const update = () => {
		// The last section whose top has passed just below the navbar. A click on
		// a link leaves the section 80px from the top, so this is a bit more.
		let current;
		for (const section of sections) {
			if (section.getBoundingClientRect().top <= 150) current = section;
		}

		// Sections with no link of their own leave nothing highlighted.
		for (const link of links) {
			const active = link.hash === `#${current?.id}`;
			link.classList.toggle("active", active);
			if (active) link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
		}
	};
	addEventListener("scroll", update, { passive: true });
	addEventListener("resize", update);
	update();
}

// The sun / moon button. The starting theme is set by the script in <head>.
const themeToggle = document.getElementById("theme-toggle");
const showThemeState = () =>
	themeToggle.setAttribute(
		"aria-pressed",
		document.documentElement.dataset.theme === "dark",
	);
themeToggle.addEventListener("click", () => {
	const root = document.documentElement;
	root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
	showThemeState();
	try {
		localStorage.setItem("theme", root.dataset.theme);
	} catch {
		// private windows may refuse; the button still works for this visit
	}
});
showThemeState();

// For anyone who opens the browser tools.
console.log(
	"%cHi there! 👋",
	"font-size: 1.5rem; font-weight: bold; color: #7f634c",
	"\nCurious how this page is built? https://github.com/NidhiSharma1408/portfolio",
);
