visionary.is — site files (draft, 3 November 2026)
==================================================

Plain static HTML and CSS. No build step, no framework, no server code.
Upload the folder as-is to any static host; index.html is the homepage.

Pages
-----
index.html      Landing page (black theme)
access-x.html   Access-X (red theme)
wealth.html     Visionary Family Offices (white theme)
rcm.html        Visionary RCM (black theme), with a visual "How it works" section
rcm-how-it-works.html  Full RCM walkthrough, diagram by diagram (black theme)
rcm-2027.html   RCM 2027 Introductory Package promotion (Dec & Jan), with interest form (black theme)
media.html      Visionary Media (red theme)
founder.html    Founder, Alex Salzman (black theme)
history.html    History scrapbook: numbered stages, no dates (black theme)
testimonials.html  Testimonials, grouped by type of match with a filter bar (black theme)
survey.html     Access Survey; also the "Join" page (black theme)
RCMPersonalBrandWebsiteTemplate/  Orbits personal brand website template: index.html showcase,
                styles/ three live style previews, site/ the fill-in template (content in site/content.js)

assets/theme-black.css, theme-red.css, theme-white.css   one stylesheet per theme
assets/rcm/             RCM diagrams (JPEG, 1920px), from the Access-X RCM deck (6 Nov 2026)
assets/rcm.js            click-to-enlarge for diagrams; contents highlight
assets/history/          History scrapbook photos and flyers (JPEG, max 1400px)
assets/history.js        click-to-enlarge for the History scrapbook
assets/testimonials/     Testimonial headshots (JPEG), from the Sample Testimonials deck
assets/testimonials.js   category filter on testimonials.html (links like testimonials.html#key-hires)
assets/site-config.js   outbound links to each brand's own site (see below)
assets/visionary-logo.png, alex-salzman.jpg              images

Fonts load from Google Fonts. Nothing else is loaded from outside the site.

Things to set up or finish
--------------------------
1. Brand links: assets/site-config.js holds the "Visit site" URL for each
   brand. A blank value hides that button. RCM, Media and the founder's
   personal site are blank until their domains exist.

2. Access Survey form: survey.html posts to Formspree
   (https://formspree.io/f/xyeeejeo), the same form the Access-X site uses.
   Submissions arrive with the subject "visionary.is Access Survey". To give
   visionary.is its own inbox, create a new Formspree form and swap the
   endpoint in the form's action attribute. Please send one test submission
   after launch. Links can pre-tick a choice with
   survey.html?category=join | wealth | media.

3. Phone menu: below about 920px wide the top menu links are hidden and
   there is no menu button yet. Visitors can only use the footer links.
   This still needs to be built.

4. Placeholders: each footer has a box reading "Placeholder: regulatory
   disclosures". Final text to come from Alex.

5. Contact: the menu's "Contact" link scrolls to the footer, which lists
   alex@visionary.is and LinkedIn.

Please keep page text as written; content changes go through Alex.
