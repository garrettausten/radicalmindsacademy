# Radical Minds Academy website — house rules

This repository is the public website for Radical Minds Academy (RadAcad), radicalmindsacademy.org.
Staff edit it by asking Claude. Read this whole file before changing anything.

## How the site works

- It is a Jekyll site. GitHub Pages builds and publishes it automatically a minute or two after a change is pushed to `main`.
- `_config.yml` holds the address, phone, email, hours, and booking links. Change them there, never inside a page.
- `_data/nav.yml` is the main menu.
- `_includes/header.html` and `_includes/footer.html` appear on every page.
- Each page is one `.html` file in the top folder. The file name is the page's address (`daytime-spring.html` is `/daytime-spring`).
- Blog posts live in `_posts/`, named `YYYY-MM-DD-title.html`. A new post shows up on `/blog` automatically.
- `assets/css/style.css` holds all styles. Brand colors are at the top.

## Rules

1. Never rename a page file or change a `permalink`. Old addresses are indexed by Google and shared by parents.
2. Every page needs a `title` and a `description` in its front matter. The description is the blurb Google shows. Keep it under 160 characters.
3. Links between pages start with `{{ site.baseurl }}/`, like `{{ site.baseurl }}/education-plans`.
4. Every image needs `alt` text that describes it.
5. Keep custom code blocks (`<div class="custom-code">`) intact unless the request is about them.
6. Change only what was asked. Don't restyle or rewrite other sections.
7. Spring classes are members-only. They have no online enroll buttons.
8. Club and class sign-ups go through LogPose, not Teachworks. Each club's button links to its page at `https://app.logpose.live/enroll/teton-tutors/<club-name>`. If a club has no LogPose page yet, link to `https://app.logpose.live/enroll/teton-tutors`.
9. Tutor bios live on tetontutors.org, not here. Link to `https://www.tetontutors.org/<first-name>`.

## Voice

The site should sound like Garrett wrote it. A parent should believe he did.

- Use short sentences, short paragraphs, and plain language.
- Use complete sentences with correct grammar. Never use sentence fragments, even in headings meant to be catchy.
- Don't use corporate words (leverage, synergize, facilitate, stakeholders, scalable) or hype (amazing, incredible, life-changing, revolutionary, transformative).
- Never call RadAcad a "microschool." It is a student co-working and learning community.
- Format times the same way everywhere: `8:30 am – 10:00 am`.
- The main contact email is garrett.austen@radicalmindsacademy.org.

## Plan builder and forms

- The plan builder on Education Plans lives in `assets/plan-builder/`. It is a copy of Hannah's builder (github.com/garrettausten/radacad-plan-builder), which still runs the live Squarespace site. Never change Hannah's repository from here.
- Prices, plans, classes, and subjects for the builder are all in `assets/plan-builder/plans.json`.
- The plan builder and the homepage contact form both send to the Google Apps Script in `apps-script/`. Setup steps are in `apps-script/README.md`. Until its address is filled in (`google_script_url` in `_config.yml` and `"endpoint"` in `plans.json`), both forms run in preview mode and send nothing.

## The current project (December 2026)

This site is being built in parallel with the live Squarespace site and will replace it over winter break. Until then:

- The live site at radicalmindsacademy.org stays on Squarespace and must not be changed from here.
- The preview is at https://garrettausten.github.io/radicalmindsacademy/.
- The job right now is to make this site match the live site page by page, except for fixes Garrett has asked for on purpose: the Daytime Spring fixes, no Laurel Springs, no old monthly prices on Partnerships, no scrolling partner logo banner, LogPose sign-up links, and the radicalmindsacademy.org email.
- When someone reports a difference, compare the same page on both sites, fix only that difference, and say what changed.

## Brand

- Colors: purple `#a160a8`, teal `#23978d`, bright green `#12e012`, dark footer green `#03332f`.
- Fonts: Zilla Slab for headings and Poppins for body text. (The Squarespace site uses Mokoko for headings, an Adobe font that only loads on Squarespace. Zilla Slab is the free stand-in.)

## Before you finish

- Check that the page still has its title, description, header, and footer.
- Tell the person which page changed and what changed, in one or two sentences.
