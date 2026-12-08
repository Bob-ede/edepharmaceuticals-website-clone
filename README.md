# EDE Pharmaceuticals website

Static website for EDE Pharmaceuticals, the pharmaceutical division of EDE Research (edepharmaceuticals.com).

Plain HTML, CSS and JavaScript. No server, no framework, no build step. The pages sit at the root of this folder. Links between pages use clean addresses without the `.html` ending (`/pipeline`, `/contact`), so the site has to be served from the root of a domain, which is what Azure does. Double clicking a file on disk will open that page but the links to the other pages will not work; use a small local server for preview if needed.

## Deploying on Azure Static Web Apps

1. Push this folder to a Git repository (GitHub or Azure DevOps).
2. In the Azure portal, create a Static Web App and connect the repository.
3. In the build details use:
   - App location: `/`
   - Api location: leave empty
   - Output location: leave empty
4. Azure adds a workflow file and deploys on every push to the chosen branch.

`staticwebapp.config.json` does three things: it serves each page under its clean address (`/pipeline` serves `pipeline.html`), it redirects the old `.html` addresses to the clean ones with a permanent redirect, and it sets a few security headers and sends unknown URLs to the home page. If a page is added, add one rewrite and one redirect line for it there. Nothing else needs configuring. Add your custom domain (edepharmaceuticals.com) under Custom domains once the first deployment is live; Azure issues the HTTPS certificate.

The company film in `assets/video/` is 29 MB. GitHub accepts files up to 100 MB, so it can be committed as is, but Git LFS is the cleaner choice if the repository will live for years.

## Pages

```
index.html        home: hero, company film, who we are, focus, innovation cycle, E D E, why EDE, pipeline preview, leadership, footprint
pipeline.html     selected programmes with expandable detail, plus preclinical profiles with charts
partnering.html   business models, evaluation workflow, capability, value to partners
events.html       upcoming partnering and scientific events
contact.html      contact form and contact details
privacy.html      privacy policy
terms.html        terms and conditions
assets/css        one stylesheet for the whole site
assets/js         menu, reveal on scroll, company film player, innovation cycle explorer, pipeline table, biographies, contact form
assets/img        WebP images and the EDE logo (SVG)
assets/fonts      Inter, self hosted (OFL licence included)
assets/video      company film (MP4)
```

## Design

The site follows the EDE brand as used on the original edepharmaceuticals.com and in the company profile: navy and the four logo blues, with plum (`#b442ba`) as the single accent for eyebrow labels, primary buttons and highlights, and a navy to plum gradient for feature bands. Type is Inter. The four-blue stripe sits beside each section label. Surfaces are softly rounded with light shadows, and buttons are pills. Colours, radii, shadows and spacing are defined as tokens at the top of `assets/css/style.css`; responsive rules are grouped at the end of that file (breakpoints 1080, 900, 760, 640 and 560px). Plum text on white uses `--plum-ink` so that small labels meet WCAG AA contrast.

## Editing

Text can be edited directly in the HTML files. Keep links between pages in the clean form (`/pipeline`, not `pipeline.html`). Keep these house rules: no em or en dashes in the copy, UK spelling, and the wording "potential first-in-class" rather than claims of approval or efficacy. The header and footer are repeated in every page, so a change there has to be made in all seven files.

## Contact form

The form on `contact.html` posts to Web3Forms using the public access key in the form's hidden `access_key` field. Messages are delivered to the email address registered with that key. A hidden honeypot field drops bots, and the page shows a confirmation or an error without reloading. If the `data-endpoint` attribute on the form is emptied, the form falls back to opening the visitor's email application with the message pre filled.

## Privacy and legal pages

`privacy.html` and `terms.html` are standard templates written for a static site with no cookies, no analytics and no trackers. They name the legal entity, the DIFC address and Web3Forms as the form processor. Have them reviewed by counsel before launch, in particular the entity name, the governing law and the named data protection laws.

## Before going live

- Confirm the legal entity name in the footer and the legal pages against the DIFC licence.
- Send one test message from the live contact form and check that it arrives.
- Serve over HTTPS (Azure does this by default).

## Browser support

Current versions of Chrome, Edge, Safari and Firefox, desktop and mobile. The site works without JavaScript apart from the interactive panels, the biographies and the form submission.
