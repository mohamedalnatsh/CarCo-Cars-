[العربية](./README.ar.md)

# CarCo Cars — Dealership Showcase & Ownership Calculator (`CarCo-Cars-`)

![HTML5](https://img.shields.io/badge/HTML5-Semantic%20%26%20Accessible-E34F26?logo=html5&logoColor=fff)
![CSS3](https://img.shields.io/badge/CSS3-Responsive%20%26%20Focus--Visible-1572B6?logo=css3&logoColor=fff)
![Vanilla JS](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=000)
![Zero Network](https://img.shields.io/badge/Backend-None%20%28Client--Side%20Only%29-0D9488)

**Live Demo:** [https://mohamedalnatsh.github.io/CarCo-Cars-/](https://mohamedalnatsh.github.io/CarCo-Cars-/)

**CarCo Cars** is a dealership showcase rebuilt from a ~60-line static HTML/CSS page into a working, dependency-free front-end application using plain HTML5, CSS3, and vanilla JavaScript ES Modules. It centers on two practical tools: a **live car-financing and monthly ownership calculator** and a **client-side test-drive request form** that accepts copied calculator estimates.

---

## Live Financing & Ownership Calculator

`js/finance.js` (pure calculation logic with zero DOM access) and `js/calc.js` (live UI wiring) update results immediately as the visitor types, with consistent two-decimal currency formatting and validation so `NaN` never appears on screen:

- **Inputs:**
  - **Vehicle & Financing:** Car Price (`$`), Down Payment (`$`), Term in Months (`1–120`), and Annual Markup Rate (`%`).
  - **Monthly Running Costs:** Monthly Insurance, Registration, Maintenance, and Fuel (`$`).
- **Outputs:**
  - **Monthly Loan Payment** on the financed principal
  - **Total Monthly Ownership Cost** (monthly loan payment + monthly running costs)
  - **Financed Principal** (`Car Price − Down Payment`)
  - **Total Interest / Markup**
  - **Total Paid Over Term** (total loan payments + running costs over the selected term)
  - **Stacked Breakdown Bar & Legend** showing the percentage split across **Principal**, **Interest**, and **Running Costs**

---

## Copying the Estimate & the Request Form

- **Copy Estimate to Form:** Clicking **Copy Estimate to Request Form** validates the active calculator numbers, formats a concise summary string, writes it into the **read-only** `Copied Financing Estimate` field inside the request form, scrolls smoothly to `#request-section`, and moves focus to the name field.
- **Client-Side Request Form (`js/form.js`):** Collects Full Name, Mobile Number, Car Model, Preferred Date (today or future), Time Window, optional Notes, and the attached read-only estimate. All validation runs locally with inline errors (`aria-invalid` / `aria-describedby`), moves focus to the first invalid input on submit, and displays a local confirmation message. **Nothing is sent to a server or external service.**

---

## What Changed From the Old Static Page

- **Rebuilt Navigation & Buttons:** Plain-text nav items are now real section links (`#home`, `#about`, `#services`, `#calculator`, `#history`, `#request-section`) with `scroll-margin` so the sticky header does not cover section headings. The previously dead **Sign Up** and **Contact** header buttons now jump directly to `#request-section` and focus the form, alongside a responsive mobile nav menu.
- **Markup, Styling & Accessibility Fixes:** Rewrote `Style.css` (removing duplicate selectors and adding `:focus-visible` outlines), enforced a single `<h1>`, added `<meta name="description">`, added explicit image dimensions and `loading="lazy"`, computed the footer year dynamically instead of hardcoding `2025`, and added the root favicon/icon set.

---

## Running It Locally

Because the site loads native ES Modules (`<script type="module">`), serve the directory over HTTP rather than opening `index.html` via `file://`:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000/](http://localhost:8000/) in your browser.

---

## File Map

```text
.
├── index.html              # Dealership layout, live financing calculator, and request form
├── Style.css               # Responsive styles, sticky header scroll-margin, breakdown bar, and focus rings
├── js/
│   ├── finance.js          # Pure financing, ownership cost, and breakdown percentage functions (no DOM)
│   ├── calc.js             # Wires calculator inputs/outputs, invalid states, and Copy Estimate button
│   └── form.js             # Request form validation, Sign Up / Contact wiring, mobile nav, and footer year
├── Photos/
│   ├── BMW_Car.jpg         # Showroom vehicle photograph
│   └── M_STARS.jpg         # Dealership visual asset
├── favicon.svg             # Approved root favicon and app icon files
├── icon-*.png / apple-touch-icon.png
├── README.md               # Project documentation (English)
└── README.ar.md            # Project documentation (Arabic)
```
