// Fills the page with data/portfolio.json.
// The HTML of each block is in a <template> in index.html.
// All values are inserted as text or attributes, never parsed as HTML.

const CONTACT_ICONS = {
	linkedin: "fab fa-linkedin",
	github: "fab fa-github",
	email: "far fa-envelope-open",
};

// Copies a template and fills each data-slot element with the value of that name:
//   text                  -> added as text
//   list of elements      -> added inside
//   { href, src, text… }  -> set as attributes ("text" is added as text)
//   true                  -> element kept as it is
//   nothing               -> element removed
function fill(templateId, values) {
	const copy = document.getElementById(templateId).content.cloneNode(true);

	for (const element of copy.querySelectorAll("[data-slot]")) {
		const value = values[element.dataset.slot];
		element.removeAttribute("data-slot");

		if (!value) {
			element.remove();
		} else if (typeof value === "string") {
			element.append(value);
		} else if (Array.isArray(value)) {
			element.append(...value);
		} else if (value !== true) {
			const { text, ...attributes } = value;
			for (const [name, attribute] of Object.entries(attributes)) {
				element.setAttribute(name, attribute);
			}
			element.append(text ?? "");
		}
	}

	return copy;
}

const paragraph = (text) => fill("paragraph-template", { text });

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

// The photo, name and tagline are already in index.html; refresh them from the data.
function renderAbout(profile, contacts) {
	const { name, tagline, subline, photo, photoAlt, about, resume, highlights } =
		profile;
	const section = document.getElementById("about");
	const image = section.querySelector(".profile-pic");
	image.src = photo;
	image.alt = photoAlt;
	document.getElementById("name").textContent = name;
	section.querySelector(".tagline").textContent = tagline;
	section.querySelector(".subline").textContent = subline;

	const link = (type) => {
		const contact = contacts.find((item) => item.type === type);
		return contact && { href: contact.url };
	};
	section.append(
		fill("about-template", {
			about: about.map(paragraph),
			resume: resume && { href: resume },
			linkedin: link("linkedin"),
			github: link("github"),
			highlights: highlights?.map((item) => fill("highlight-template", item)),
		}),
	);
}

function experienceItem({ start, end, logo, company, ...job }) {
	const to = end ? monthLabel(end) : "Present";
	return fill("experience-template", {
		...job,
		period: `${monthLabel(start)} – ${to}`,
		duration: duration(start, end),
		logo: logo && { src: logo },
		initial: !logo && company[0],
		company,
	});
}

function educationItem({ logo, achievement, ...entry }) {
	return fill("education-template", {
		...entry,
		logo: logo && { src: logo },
		noLogo: !logo,
		achievement: Boolean(achievement),
		achievementText: achievement?.text,
		achievementLink: achievement && {
			href: achievement.url,
			text: achievement.linkText,
		},
	});
}

// An icon is either Font Awesome classes or the path of a local .svg file.
// Local files are used as a mask, so they take the text colour like the others.
function chip({ name, icon }) {
	const isFile = icon?.endsWith(".svg");
	const mask = `url("${icon}")`;
	return fill("chip-template", {
		name,
		icon: icon && !isFile && { class: icon },
		svgIcon: isFile && {
			style: `-webkit-mask-image: ${mask}; mask-image: ${mask}`,
		},
	});
}

function skillGroup({ title, items }) {
	return fill("skill-group-template", { title, chips: items.map(chip) });
}

function projectCard({ image, alt, tech, github, demo, ...project }) {
	const { name } = project;
	return fill("project-template", {
		...project,
		image: { src: image, alt },
		tech: tech?.map((item) => chip({ name: item })),
		readMore: { "aria-label": `Read more about ${name}` },
		github: Boolean(github),
		githubLink: github && {
			href: github,
			"aria-label": `Open in GitHub: ${name}`,
		},
		demo: Boolean(demo),
		demoLink: demo && { href: demo, "aria-label": `Play ${name}` },
	});
}

function quoteCard({ text, more, ...quote }) {
	return fill("quote-template", {
		...quote,
		text: text.map(paragraph),
		more: Boolean(more),
		moreText: more?.map(paragraph),
	});
}

function activityCard({ photos, ...activity }) {
	return fill("activity-template", {
		...activity,
		photos: photos?.map((photo) => fill("photo-template", { photo })),
	});
}

function contactLink({ type, label, url }) {
	return fill("contact-template", {
		link: { href: url, "aria-label": label },
		icon: { class: CONTACT_ICONS[type] },
	});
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
		.getElementById("quote-list")
		.append(...data.kindWords.map(quoteCard));
	document
		.getElementById("activity-list")
		.append(...data.activities.map(activityCard));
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
		startTimelineFill();
		startNavHighlight();

		// The browser tried to jump to the #section before it had its content.
		// Wait for the web font first, as it changes the height of the text above.
		if (location.hash) {
			await document.fonts.ready;
			document.getElementById(location.hash.slice(1))?.scrollIntoView();
		}
	} catch (error) {
		console.error("Could not load the portfolio data:", error);
		document.getElementById("load-error").hidden = false;
	} finally {
		document.body.classList.add("ready");
	}
}

loadPortfolio();
