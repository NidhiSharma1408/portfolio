// Builds the page sections from data/portfolio.json.
// All values are inserted as text or attributes, never parsed as HTML.

const CONTACT_ICONS = {
	linkedin: "fab fa-linkedin",
	github: "fab fa-github",
	email: "far fa-envelope-open",
};

// el("p", { class: "grade" }, "text", childNode) -> <p class="grade">…</p>
function el(tag, attributes = {}, ...children) {
	const node = document.createElement(tag);
	for (const [name, value] of Object.entries(attributes)) {
		node.setAttribute(name, value);
	}
	node.append(...children.filter(Boolean));
	return node;
}

function icon(classes) {
	return el("i", { class: classes, "aria-hidden": "true" });
}

// The photo, name and tagline are already in index.html; refresh them from the data.
function renderAbout({ name, tagline, photo, photoAlt, about }) {
	const section = document.getElementById("about");
	const image = section.querySelector(".profile-pic");
	image.src = photo;
	image.alt = photoAlt;
	document.getElementById("name").textContent = name;
	section.querySelector(".tagline").textContent = tagline;
	section.append(
		el("div", { class: "card" }, ...about.map((text) => el("p", {}, text))),
	);
}

function educationItem({ title, field, years, grade, school }) {
	const heading = el("h3", {}, title);

	return el(
		"div",
		{ class: "education-item" },
		el(
			"div",
			{ class: "f-row" },
			field
				? el(
						"div",
						{},
						heading,
						el("p", { class: "degree-field" }, field),
					)
				: heading,
			el("div", {}, years),
		),
		el("p", { class: "grade" }, `Grade: ${grade}`),
		el("div", {}, school),
	);
}

function skillGroup({ title, items }) {
	return el(
		"div",
		{},
		el("h3", { class: "skill-title" }, title),
		items,
	);
}

function projectLink(iconClasses, url, text, label) {
	return el(
		"div",
		{ class: "project-view-option" },
		icon(iconClasses),
		el("a", { href: url, "aria-label": label, target: "_blank" }, text),
	);
}

function projectCard({ name, description, image, alt, github, demo }) {
	return el(
		"div",
		{ class: "card project" },
		el(
			"div",
			{ class: "project-image" },
			el("img", { src: image, alt }),
		),
		el(
			"div",
			{ class: "sub-section" },
			el("h3", {}, name),
			el("p", {}, description),
			el(
				"div",
				{ class: "project-view-options" },
				github &&
					projectLink(
						"fab fa-github",
						github,
						"Open in GitHub",
						`Open in GitHub: ${name}`,
					),
				demo &&
					projectLink(
						"fa fa-solid fa-rocket",
						demo,
						"Play",
						`Play ${name}`,
					),
			),
		),
	);
}

function contactLink({ type, label, url }) {
	return el(
		"a",
		{
			href: url,
			"aria-label": label,
			target: "_blank",
			class: "contact-links",
		},
		icon(CONTACT_ICONS[type]),
	);
}

function render(data) {
	renderAbout(data.profile);
	document
		.getElementById("education-list")
		.append(...data.education.map(educationItem));
	document
		.getElementById("skills-list")
		.append(...data.skills.map(skillGroup));
	document
		.getElementById("project-list")
		.append(...data.projects.map(projectCard));
	document
		.getElementById("contact-list")
		.append(...data.contacts.map(contactLink));

	const { quote, quoteAuthor, copyright } = data.footer;
	document.getElementById("quote").textContent =
		`“${quote}” — ${quoteAuthor}`;
	document.getElementById("copyright").textContent = copyright;
}

async function loadPortfolio() {
	try {
		const response = await fetch("./data/portfolio.json");
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`);
		}
		render(await response.json());

		// The browser tried to jump to the #section before it had its content.
		// Wait for the web font first, as it changes the height of the text above.
		if (location.hash) {
			await document.fonts.ready;
			document.getElementById(location.hash.slice(1))?.scrollIntoView();
		}
	} catch (error) {
		console.error("Could not load the portfolio data:", error);
		document.getElementById("load-error").hidden = false;
	}
}

loadPortfolio();
