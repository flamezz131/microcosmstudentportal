import { expect, test, type Page } from "@playwright/test";

/** Collect console errors and uncaught exceptions for a page. */
function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    // Remote placeholder photos may be blocked offline; SafeImage handles that, so ignore image fetch failures.
    if (m.type() === "error" && !/images\.unsplash\.com|Failed to load resource/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

const routes: [string, RegExp][] = [
  ["/", /Tech and Research Team/i],
  ["/students", /Student development, made visible/i],
  ["/achievements", /Recognizing progress with evidence/i],
  ["/projects", /Small ideas, amplified/i],
  ["/events", /Learn, compete, present, connect/i],
  ["/get-involved", /Find your place in the work/i],
  ["/contact", /Start a meaningful conversation/i],
  ["/privacy", /Privacy Policy/i],
  ["/terms", /Terms of Use/i],
  ["/login", /Student portal/i],
  ["/does-not-exist", /could not be found/i],
];

for (const [path, heading] of routes) {
  test(`route ${path} renders without console errors`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("home page shows the organization photos and all sections", async ({ page }) => {
  await page.goto("/");
  for (const h of ["Tech and Research Team", "Be Part of the Change."]) {
    // "Tech and Research Team" is both the hero title and a section title.
    await expect(page.getByRole("heading", { name: new RegExp(h, "i") }).first()).toBeAttached();
  }
  // Every local organization photo used on the page actually loads.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  const broken = await page.$$eval("img[src^='/images/']", (imgs) => (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  expect(broken).toEqual([]);
  const srcs = await page.$$eval("img[src^='/images/']", (imgs) => (imgs as HTMLImageElement[]).map((i) => i.getAttribute("src") ?? ""));
  // The recruitment poster is on the Events page; the home page no longer has an events section.
  expect(srcs).toEqual(expect.arrayContaining(["/images/team-gallery-01-mentors.jpg", "/images/launch-dashboard-2.jpg"]));
  // The real group photos are shown at most once each, so the page does not repeat the same people.
  for (const photo of ["/images/team-microcosm.jpg", "/images/launch-dashboard.jpg", "/images/launch-dashboard-2.jpg", "/images/team-gallery-01-mentors.jpg", "/images/team-gallery-02-launch-group.jpg"]) {
    expect(srcs.filter((s) => s === photo).length, photo).toBeLessThanOrEqual(1);
  }
});

test("page change plays the curtain and lands at the top of the new page", async ({ page }) => {
  await page.goto("/");
  const footerContact = page.getByRole("contentinfo").getByRole("link", { name: "Contact", exact: true }).first();
  await footerContact.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await footerContact.click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole("heading", { level: 1, name: /Start a meaningful conversation/i })).toBeVisible();
  // Once the curtain has lifted, the page sits at the top.
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("desktop navigation: plain tabs, no dropdowns", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation only");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  // Home, Results and Projects only; The Institution and Capabilities are gone, and nothing opens a menu.
  await expect(nav.getByRole("link")).toHaveText(["Home", "Results", "Projects"]);
  await expect(nav.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("banner").getByRole("link", { name: "Join Us" })).toHaveAttribute("href", "/get-involved");

  await nav.getByRole("link", { name: "Results" }).hover();
  await expect(page.locator("#menu-results")).toHaveCount(0);
  await nav.getByRole("link", { name: "Results" }).click();
  await expect(page).toHaveURL(/\/achievements$/);

  // The Projects page itself is divided into Amplified 1.0 and 2.0.
  await nav.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole("button", { name: "Amplified 1.0" }).click();
  await expect(page).toHaveURL(/\/projects\?category=amplified-1$/);
  // Only the 1.0 group is shown (the dairy project has the same name in both editions, so scope to the group).
  await expect(page.locator("#edition-amplified-2")).toHaveCount(0);
  await expect(page.getByRole("region", { name: /Amplified 1\.0/ }).getByRole("button", { name: "Dairy Animal Behaviour & Health Intelligence" })).toBeVisible();
});

test("removed institution and capabilities pages are not found", async ({ page }) => {
  for (const path of ["/about", "/programs", "/programs/livestock", "/amplified-tracks"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: /could not be found/i })).toBeVisible();
  }
});

test("navbar is visible at the top and turns tinted after scrolling", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(header).toBeInViewport();
  await expect(header).toHaveClass(/bg-transparent/);
  await page.mouse.wheel(0, 900);
  await expect(header).toHaveClass(/bg-navy/);
});

test("mobile navigation drawer opens and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const drawer = page.getByRole("navigation", { name: "Mobile" });
  await expect(drawer).toBeVisible();
  // Plain tabs only: Home, Results and Projects, plus Join Us and Login.
  await expect(drawer.getByRole("button", { name: /Results|Institution|Capabilities/ })).toHaveCount(0);
  await expect(drawer.getByRole("link", { name: "Join Us" })).toBeVisible();
  await drawer.getByRole("link", { name: "Results" }).click();
  await expect(page).toHaveURL(/\/achievements$/);
  await expect(drawer).toBeHidden();
});

test("demo sign-in opens the student portal with its six tabs", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page.getByText("Email is required")).toBeVisible();
  await page.getByRole("button", { name: /fill student/i }).click();
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/\/student\/dashboard$/);
  await expect(page.getByRole("note")).toContainText("simulated sign-in");
  await expect(page.getByRole("navigation", { name: "Portal" }).getByRole("link")).toHaveCount(6);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("portal pages redirect to login when signed out, and other portals are not found here", async ({ page }) => {
  await page.goto("/student/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  for (const path of ["/admin/dashboard", "/mentor/dashboard"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: /could not be found/i })).toBeVisible();
  }
});

test("contact form validates input", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.getByText("Please enter your name")).toBeVisible();
  await page.getByLabel("Name").fill("Asha");
  await page.getByLabel("Email").fill("asha@example.org");
  await page.getByLabel("Message").fill("I would like to join the Amplified Track this semester.");
  await page.getByLabel(/agree to be contacted/i).check();
  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.getByText(/your enquiry was validated but not sent/i)).toBeVisible();
});

test("event details open in a modal and close with Escape", async ({ page }) => {
  await page.goto("/events");
  await page.getByRole("button", { name: /view details: environmental data workshop/i }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Environmental Data Workshop");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("project cards open their details in a popup, not a new page", async ({ page }) => {
  await page.goto("/projects");
  // The dashboard appears in both editions under the same name; the first card is the Amplified 1.0 one.
  await page.getByRole("button", { name: "Sustainability Intelligence Dashboard", exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Sustainability Intelligence Dashboard" })).toBeVisible();
  await expect(page).toHaveURL(/\/projects\?project=campus-sustainability-dashboard$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/projects$/);
  // Old project-page addresses open the popup on the Projects page.
  await page.goto("/projects/elephant-conservation-cv");
  await expect(page).toHaveURL(/\/projects\?project=elephant-conservation-cv$/);
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Elephant Conservation & Conflict Mitigation" })).toBeVisible();
});

test("no horizontal overflow on key pages", async ({ page, viewport }) => {
  for (const path of ["/", "/projects", "/projects?project=elephant-conservation-cv", "/achievements", "/students", "/login", "/events", "/get-involved", "/contact"]) {
    await page.goto(path);
    await page.waitForTimeout(300);
    // On mobile the browser widens the layout viewport to fit overflowing content, so compare with the device width.
    const width = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth));
    const overflow = width - (viewport?.width ?? 0);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});
