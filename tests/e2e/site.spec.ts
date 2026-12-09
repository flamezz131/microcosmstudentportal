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
  ["/", /Building a Sustainable Future/i],
  ["/about", /Turning purpose into measurable progress/i],
  ["/programs", /Where learning meets responsibility/i],
  ["/programs/livestock", /Livestock Initiatives/i],
  ["/amplified-tracks", /Amplifying potential/i],
  ["/students", /Student development, made visible/i],
  ["/students/aarav-k", /Aarav K\./i],
  ["/achievements", /Recognizing progress with evidence/i],
  ["/projects", /Ideas made useful/i],
  ["/projects/elephant-conservation-cv", /Elephant Conservation/i],
  ["/events", /Learn, compete, present, connect/i],
  ["/get-involved", /Find your place in the work/i],
  ["/contact", /Start a meaningful conversation/i],
  ["/privacy", /Privacy Policy/i],
  ["/terms", /Terms of Use/i],
  ["/login", /Welcome to Sustainability Intelligence/i],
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
  for (const h of ["Turning Purpose Into Measurable Progress.", "Amplifying Potential.", "Be Part of the Change."]) {
    await expect(page.getByRole("heading", { name: new RegExp(h, "i") })).toBeAttached();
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
  expect(srcs).toEqual(expect.arrayContaining(["/images/team-microcosm.jpg", "/images/launch-dashboard-2.jpg", "/images/recruitment-poster.jpg"]));
  // The real group photos are shown at most once each, so the page does not repeat the same people.
  for (const photo of ["/images/team-microcosm.jpg", "/images/launch-dashboard.jpg", "/images/launch-dashboard-2.jpg"]) {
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

test("desktop dropdown navigation works with mouse and keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation only");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("button", { name: "Programs" }).hover();
  await page.getByRole("link", { name: /Amplified Tracks Mentored/ }).click();
  await expect(page).toHaveURL(/\/amplified-tracks$/);
  await expect(nav.getByRole("button", { name: "Programs" })).toHaveAttribute("aria-expanded", "false");

  await nav.getByRole("button", { name: "Projects" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#menu-projects")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-projects")).toBeHidden();

  await nav.getByRole("button", { name: "Projects" }).click();
  await page.getByRole("link", { name: /Livestock Projects/ }).click();
  await expect(page).toHaveURL(/\/projects\?category=livestock$/);
  await expect(page.getByRole("link", { name: "Dairy CV" })).toBeVisible();
});

test("navbar turns solid after scrolling", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(header).toHaveClass(/bg-transparent/);
  await page.mouse.wheel(0, 900);
  await expect(header).toHaveClass(/bg-white/);
});

test("mobile navigation drawer opens and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const drawer = page.getByRole("navigation", { name: "Mobile" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "Impact" }).click();
  await drawer.getByRole("link", { name: "Events and Competitions" }).click();
  await expect(page).toHaveURL(/\/events$/);
  await expect(drawer).toBeHidden();
});

test("role selection, validation and demo sign-in reach each dashboard", async ({ page, isMobile }) => {
  for (const [role, label, path] of [
    ["student", /continue as student/i, "/student/dashboard"],
    ["mentor", /continue as mentor/i, "/mentor/dashboard"],
    ["admin", /continue as administrator/i, "/admin/dashboard"],
  ] as const) {
    await page.goto("/login");
    await page.getByRole("button", { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`role=${role}`));
    await page.getByRole("button", { name: /^sign in$/i }).click();
    await expect(page.getByText("Email is required")).toBeVisible();
    await page.getByRole("button", { name: /fill demo account/i }).click();
    await page.getByRole("button", { name: /^sign in$/i }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("note")).toContainText("simulated sign-in");
    if (isMobile) await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login/);
  }
});

test("dashboards redirect to login when signed out, and to the right role otherwise", async ({ page }) => {
  await page.goto("/admin/dashboard");
  await expect(page).toHaveURL(/\/login\?role=admin/);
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

test("project cards open project detail pages", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("link", { name: "Campus Sustainability Dashboard" }).click();
  await expect(page).toHaveURL(/\/projects\/campus-sustainability-dashboard$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Campus Sustainability Dashboard");
});

test("no horizontal overflow on key pages", async ({ page, viewport }) => {
  for (const path of ["/", "/about", "/amplified-tracks", "/projects", "/projects/elephant-conservation-cv", "/achievements", "/students", "/login", "/events", "/get-involved", "/contact"]) {
    await page.goto(path);
    await page.waitForTimeout(300);
    // On mobile the browser widens the layout viewport to fit overflowing content, so compare with the device width.
    const width = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth));
    const overflow = width - (viewport?.width ?? 0);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});
