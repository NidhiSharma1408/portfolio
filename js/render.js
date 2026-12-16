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
function renderAbout(profile, contacts) {
	const { name, tagline, subline, photo, photoAlt, about, resume } = profile;
	const section = document.getElementById("about");
	const image = section.querySelector(".profile-pic");
	image.src = photo;
	image.alt = photoAlt;
	document.getElementById("name").textContent = name;
	section.querySelector(".tagline").textContent = tagline;
	section.querySelector(".subline").textContent = subline;
	section.append(
		el(
			"div",
			{ class: "about-text" },
			...about.map((text) => el("p", {}, text)),
		),
		el(
			"div",
			{ class: "about-actions" },
			resume &&
				el(
					"a",
					{ class: "btn btn-primary", href: resume, target: "_blank" },
					icon("fa-solid fa-file-lines"),
					" Resume",
				),
			profileButton(contacts, "linkedin", "LinkedIn", "btn-outline"),
			profileButton(contacts, "github", "GitHub", "btn-outline"),
		),
	);
}

// A button in the top section for one of the entries in "contacts".
function profileButton(contacts, type, text, style) {
	const contact = contacts.find((item) => item.type === type);
	return (
		contact &&
		el(
			"a",
			{ class: `btn ${style}`, href: contact.url, target: "_blank" },
			icon(CONTACT_ICONS[type]),
			` ${text}`,
		)
	);
}

function educationItem({ title, field, years, grade, school, logo }) {
	return el(
		"li",
		{ class: "timeline-row" },
		el("div", { class: "when" }, el("p", { class: "period" }, years)),
		el(
			"div",
			{ class: "what" },
			el(
				"div",
				{ class: "role-head education-head" },
				// Schools without a logo file get a graduation cap.
				logo
					? el("img", { class: "company-logo", src: logo, alt: "" })
					: el(
							"span",
							{ class: "company-logo", "aria-hidden": "true" },
							icon("fa-solid fa-graduation-cap"),
						),
				el(
					"div",
					{ class: "education-text" },
					el("h3", {}, title),
					field && el("p", { class: "company-name" }, field),
					el("p", {}, school),
				),
				el("span", { class: "grade-chip" }, grade),
			),
		),
	);
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

// Dates are "YYYY-MM" strings. An end of null means the role is current.
function monthLabel(date) {
	const [year, month] = date.split("-");
	return `${MONTHS[month - 1]} ${year}`;
}

// Counts the first and last month, so Jan to May is 5 months.
function duration(start, end) {
	const [startYear, startMonth] = start.split("-").map(Number);
	const now = new Date();
	const [endYear, endMonth] = end
		? end.split("-").map(Number)
		: [now.getFullYear(), now.getMonth() + 1];
	const total = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
	const years = Math.floor(total / 12);
	const months = total % 12;

	return [
		years && `${years} ${years === 1 ? "yr" : "yrs"}`,
		months && `${months} ${months === 1 ? "mo" : "mos"}`,
	]
		.filter(Boolean)
		.join(" ");
}

function period({ start, end }) {
	const to = end ? monthLabel(end) : "Present";
	return el(
		"div",
		{ class: "when" },
		el("p", { class: "period" }, `${monthLabel(start)} – ${to}`),
		el("p", { class: "duration" }, duration(start, end)),
	);
}

// The role is the heading; the company sits under it.
function roleHeader({ title, company, logo, location }) {
	return el(
		"div",
		{ class: "role-head" },
		// Companies without a logo file get their first letter instead.
		logo
			? el("img", { class: "company-logo", src: logo, alt: "" })
			: el(
					"span",
					{ class: "company-logo", "aria-hidden": "true" },
					company[0],
				),
		el(
			"div",
			{},
			el("h3", {}, title),
			el("p", { class: "company-name" }, company),
			el("p", { class: "company-location" }, location),
		),
	);
}

function experienceItem(job) {
	return el(
		"li",
		{ class: "timeline-row" },
		period(job),
		el(
			"div",
			{ class: "what" },
			roleHeader(job),
			el("p", { class: "role-summary" }, job.summary),
			job.about && el("p", { class: "company-about" }, job.about),
		),
	);
}

// An icon is either Font Awesome classes or the path of a local .svg file.
// Local files are used as a mask, so they take the text colour like the others.
function skillIcon(source) {
	if (!source.endsWith(".svg")) {
		return icon(source);
	}
	const mask = `url("${source}")`;
	return el("span", {
		class: "svg-icon",
		"aria-hidden": "true",
		style: `-webkit-mask-image: ${mask}; mask-image: ${mask}`,
	});
}

function skillChip({ name, icon: source }) {
	return el("li", {}, source && skillIcon(source), name);
}

function skillGroup({ title, items }) {
	return el(
		"div",
		{},
		el("h3", { class: "skill-title" }, title),
		el("ul", { class: "chips" }, ...items.map(skillChip)),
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

function projectCard(project) {
	const { name, summary, tech, description, image, alt, github, demo } =
		project;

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
			el("p", {}, summary),
			tech &&
				el(
					"ul",
					{ class: "chips", "aria-label": "Built with" },
					...tech.map((item) => el("li", {}, item)),
				),
			el(
				"details",
				{},
				el("summary", { "aria-label": `Read more about ${name}` }, "Read more"),
				el("p", {}, description),
			),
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
	renderAbout(data.profile, data.contacts);
	document
		.getElementById("experience-list")
		.append(...data.experience.map(experienceItem));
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
