# Playwright QA Portfolio

![Playwright Tests](https://github.com/GITHUB_USER/playwright-qa-portfolio/actions/workflows/playwright.yml/badge.svg)

A production-style test automation framework built with **Playwright + TypeScript**. It covers UI, API and accessibility testing, runs across browsers and a mobile viewport, and publishes an HTML report from CI on every push.

**Latest test report:** https://GITHUB_USER.github.io/playwright-qa-portfolio/

| Layer | Target app | What's covered |
|---|---|---|
| UI | [Sauce Demo](https://www.saucedemo.com) (e-commerce) | Login (positive + negative, data-driven), product sorting, cart, full checkout, price/tax math, form validation |
| API | [Restful Booker](https://restful-booker.herokuapp.com/apidoc/) | Full CRUD lifecycle, schema validation with Zod, auth (403 on missing/invalid token), filtering, 404s |
| Accessibility | Sauce Demo | WCAG 2.1 AA scan with axe-core, results attached to the report |

## Highlights

- **Page Object Model with fixtures:** page objects are injected into tests, so specs read like user stories (`await inventoryPage.addToCart(...)`).
- **Log in once, reuse the session:** a `setup` project authenticates and saves the session, so UI tests skip the login screen and run faster.
- **Stable locators:** `data-test` attributes, no brittle CSS or XPath.
- **Data-driven tests:** negative login and checkout-validation cases are generated from data tables.
- **Typed API client and schema checks:** `BookingClient` wraps the API, and Zod schemas catch contract changes, not just status codes.
- **Parallel-safe test data:** every API test creates its own booking with a unique name, so runs never collide on the shared public API.
- **Cross-browser:** Chromium, Firefox, WebKit, plus a Pixel 7 mobile viewport for `@smoke` tests.
- **CI on GitHub Actions:** a matrix job per browser, typecheck gate, retries and traces on failure, a merged HTML report published to GitHub Pages, and a nightly scheduled run.

## Project structure

```
├── playwright.config.ts      # projects: setup, chromium, firefox, webkit, mobile-chrome, api
├── src/
│   ├── pages/                # Page Objects (BasePage, Login, Inventory, Cart, Checkout)
│   ├── fixtures/test.ts      # custom test with page-object fixtures
│   ├── api/                  # typed BookingClient + Zod schemas
│   └── data/                 # users, products, booking factory
├── tests/
│   ├── auth.setup.ts         # logs in once, saves storage state
│   ├── ui/                   # login, inventory, checkout, accessibility
│   └── api/                  # booking API tests
└── .github/workflows/playwright.yml
```

## Run it locally

```bash
npm ci
npx playwright install
npm test                 # everything
npm run test:api         # API only
npm run test:smoke       # @smoke tagged tests
npm run test:headed      # watch Chromium run
npm run report           # open the last HTML report
```

Override targets with `UI_BASE_URL` / `API_BASE_URL` to point the same suite at another environment.

## On failure

Each failed test keeps a **trace** (DOM snapshots, network, console), a **screenshot** and a **video**. Open them from the HTML report, or run `npx playwright show-trace <trace.zip>`.

## About me

Senior QA Automation Engineer with 11+ years across web, mobile, API and SDK testing (Playwright, Selenium, Appium, REST Assured).
I build automation frameworks like this one for startups and product teams. You can find me on Upwork.
