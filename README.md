# Modern Tiling — moderntiling.construction

Static one-page site for Modern Tiling (custom tile installation, SW Michigan & N Indiana).
Plain HTML/CSS/JS, no build step. Hosted on GitHub Pages.

## Preview
Settings → Pages → Source: "Deploy from a branch" → `main` / `/ (root)`.
The preview lives at https://gebsierra.github.io/modern-tiling/

## Before launch (checklist)
- [ ] Email is temporarily `dellink2016@outlook.com` (index.html + `assets/js/main.js`); swap if he gets a domain email
- [ ] Confirm the "Free estimates" and "Reply within 1 business day" claims (NOT insured, so never claim insurance)
- [ ] Confirm the list of towns in "Areas served"
- [ ] Replace stock photos with Lincon's own work. Real photos live in `assets/img/work/`; stock filler lives in `assets/img/stock-examples/` and must keep its "Example" tag (`is-example` / `data-example`) while shown
- [ ] Add real Google reviews (Reviews section is a placeholder)
- [ ] Facebook / Instagram links in the footer
- [ ] Quote form: create a free Formspree form and paste its URL into `formEndpoint` in `assets/js/main.js`.
      Until then the form opens the visitor's email app with the request pre-written.

## Custom domain
When DNS for moderntiling.construction is ready, add a file named `CNAME` containing
`moderntiling.construction`, and point the domain's DNS at GitHub Pages
(A records 185.199.108.153 / .109.153 / .110.153 / .111.153, or a CNAME for `www` → `gebsierra.github.io`).
Don't add the CNAME file before DNS is set up, or the github.io preview link will redirect to a domain that doesn't resolve yet.

## Photo credits
Photos in `assets/img/stock-examples/` are from Pexels (free to use) and only illustrate the kind of work Modern Tiling does.
Photos in `assets/img/work/` are Modern Tiling's own jobs.
