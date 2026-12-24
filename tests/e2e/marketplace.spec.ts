import { test, expect } from "@playwright/test";

test.describe("SEO, Public Pages & Access Control", () => {
  test("renders SSR homepage, product detail with JSON-LD, sitemap index, and robots.txt", async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Be the next");
    await expect(page.locator("video")).toBeVisible();
    await expect(page.locator('video source[src="/videos/wezten-hero-desktop.webm"]')).toHaveCount(1);
    const videoRes = await request.get("/videos/wezten-hero-desktop.webm");
    expect(videoRes.status()).toBe(200);
    expect(videoRes.headers()["cache-control"]).toContain("immutable");
    await expect(page.locator("text=Munnar Spice Estates")).toHaveCount(0);
    await expect(page.locator('button[aria-label="Pause background video"]')).toHaveCount(0);
    await expect(
      page.locator('[aria-label="Live international agricultural market prices"]')
    ).toBeVisible();

    // Verify realtime market prices & trade routes APIs
    const marketRes = await request.get("/api/market-prices");
    expect(marketRes.status()).toBe(200);
    const marketJson = await marketRes.json();
    expect(Array.isArray(marketJson.items) && marketJson.items.length > 0).toBe(true);

    const routesRes = await request.get("/api/trade/routes");
    expect(routesRes.status()).toBe(200);
    const routesJson = await routesRes.json();
    expect(Array.isArray(routesJson.routes) && routesJson.routes.length > 0).toBe(true);

    await expect(page.locator("text=Grow around the world")).toBeVisible();
    await expect(page.locator("text=Rock steady.")).toBeVisible();
    await expect(page.locator('[data-slot="geo-globe"]')).toBeVisible();
    await page.getByRole("button", { name: /Kochi \(IN\)/ }).click();

    // Verify zero horizontal overflow on desktop
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(desktopOverflow).toBe(false);

    // Interactive corridor switcher test (click Germany DE)
    await page.getByRole("button", { name: "Germany", exact: true }).click();
    await expect(page.getByText("CIF Hamburg · EUR / USD")).toBeVisible();

    // Verify redesigned /products catalog grid, custom All Categories dropdown & arrow buttons
    await page.goto("/products");
    await expect(page.locator("h1")).toContainText("Agricultural Products");
    await page.getByRole("combobox", { name: "Filter by product category" }).click();
    await expect(page.getByRole("listbox", { name: "Product categories" })).toBeVisible();
    await page.getByRole("option", { name: "Spices" }).click();
    await expect(page.locator('a[aria-label^="Inspect and enquire about "]').first()).toBeVisible();
    const productsDesktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(productsDesktopOverflow).toBe(false);

    // Verify mobile viewport (390x844) has zero horizontal overflow & working mobile menu
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(false);
    await page.locator('button[aria-label="Open menu"]').click();
    await expect(page.locator('a:has-text("Export Products")').first()).toBeVisible();

    // Reset to desktop for remaining SEO assertions
    await page.setViewportSize({ width: 1280, height: 800 });

    // Product detail page via direct SEO URL (Alibaba-inspired 3-col B2B layout)
    await page.goto("/products/indian-black-pepper");
    await expect(page.locator("h1")).toContainText("Indian Black Pepper");
    await expect(page.getByRole("button", { name: "Wholesale" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Export Specifications" })).toBeVisible();
    await expect(page.locator("text=Key attributes")).toBeVisible();
    await expect(page.locator("text=At a glance")).toBeVisible();
    await expect(page.locator("text=Other recommendations for your business")).toBeVisible();
    const pdpOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(pdpOverflow).toBe(false);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toContain("/products/indian-black-pepper");

    const jsonLdScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLdScripts.some((s) => s.includes('"@type":"Product"'))).toBe(true);
    expect(jsonLdScripts.some((s) => s.includes('"@type":"BreadcrumbList"'))).toBe(true);

    // Supplier profile, Importer discovery, Trade intelligence, Export guides
    await page.goto("/suppliers/sample-malabar-spice-exports");
    await expect(page.locator("h1")).toContainText("Malabar Spice Exports");

    await page.goto("/buyers/uae/black-pepper-importers");
    await expect(page.locator("h1")).toContainText("United Arab Emirates");

    await page.goto("/trade-intelligence");
    await expect(page.locator("h1")).toContainText("Agricultural Trade Intelligence");

    await page.goto("/guides/indian-spices-export-documentation-checklist");
    await expect(page.locator("h1")).toContainText("Indian Spices Export Documentation");

    // robots.txt & sitemap index
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Sitemap:");
    expect(robotsText).toContain("/dashboard/");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/sitemaps/products.xml");

    const prodSitemapRes = await request.get("/sitemaps/products.xml");
    expect(prodSitemapRes.status()).toBe(200);
    expect(await prodSitemapRes.text()).toContain("/products/indian-black-pepper");
  });

  test("prevents unauthenticated access to restricted dashboards and admin APIs", async ({
    page,
    request,
  }) => {
    await page.goto("/dashboard/supplier");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    const auditRes = await request.get("/api/admin/audit-logs");
    expect(auditRes.status()).toBe(401);
  });
});

test.describe("End-to-End B2B Commercial Journey", () => {
  test("Supplier registers, publishes product, Admin verifies, Buyer posts RFQ, Supplier quotes, Buyer accepts & messages", async ({
    browser,
  }) => {
    const ts = Date.now();
    const supplierEmail = `e2e.supplier.${ts}@example.com`;
    const buyerEmail = `e2e.buyer.${ts}@example.com`;
    const supplierCompany = `E2E Malabar Spices ${ts}`;
    const productName = `E2E Tellicherry Pepper ${ts}`;
    const rfqTitle = `E2E 10 MT Black Pepper CIF Dubai ${ts}`;

    // 1. Supplier registers & publishes a product
    const supplierCtx = await browser.newContext();
    const supplierPage = await supplierCtx.newPage();
    await supplierPage.goto("/register?role=supplier");
    await supplierPage.fill("#fullName", "E2E Supplier Rep");
    await supplierPage.fill("#email", supplierEmail);
    await supplierPage.fill("#companyName", supplierCompany);
    await supplierPage.fill("#city", "Kochi");
    await supplierPage.fill("#password", "SecurePass!2026");
    await supplierPage.click('button[type="submit"]');
    await expect(supplierPage).toHaveURL(/\/dashboard\/supplier/);

    // Switch to Products tab & add product
    await supplierPage.locator('main button:has-text("Products (")').click();
    await supplierPage.fill("#p-name", productName);
    await supplierPage.fill("#p-grade", "TGEB 570 g/L");
    await supplierPage.fill(
      "#p-desc",
      "Export quality Tellicherry Garbled Extra Bold black pepper cleaned and graded in Kochi for international shipment."
    );
    await supplierPage.click('button:has-text("Publish Product")');
    await expect(supplierPage.getByRole("link", { name: productName })).toBeVisible({
      timeout: 10000,
    });

    // 2. Admin signs in and approves the new supplier
    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    await adminPage.goto("/login");
    await adminPage.fill("#email", "admin@wezten.example");
    await adminPage.fill("#password", "DemoPass!2026");
    await adminPage.click('button[type="submit"]');
    await expect(adminPage).toHaveURL(/\/admin/);

    const companyRow = adminPage.locator("tr", { hasText: supplierCompany });
    await expect(companyRow).toBeVisible();
    await companyRow.locator('button:has-text("Approve")').click();
    await expect(adminPage.locator("text=Company status updated to verified")).toBeVisible();

    // 3. Buyer registers & publishes an RFQ
    const buyerCtx = await browser.newContext();
    const buyerPage = await buyerCtx.newPage();
    await buyerPage.goto("/register?role=buyer");
    await buyerPage.fill("#fullName", "E2E UAE Buyer");
    await buyerPage.fill("#email", buyerEmail);
    await buyerPage.fill("#companyName", `E2E Dubai Foods ${ts}`);
    await buyerPage.fill("#city", "Dubai");
    await buyerPage.fill("#password", "SecurePass!2026");
    await buyerPage.click('button[type="submit"]');
    await expect(buyerPage).toHaveURL(/\/dashboard\/buyer/);

    await buyerPage.fill("#rfq-title", rfqTitle);
    await buyerPage.fill("#rfq-prod", "Tellicherry Black Pepper");
    await buyerPage.fill("#rfq-qty", "10");
    await buyerPage.click('button:has-text("Publish RFQ")');
    await expect(buyerPage.locator("text=" + rfqTitle)).toBeVisible({ timeout: 10000 });

    // 4. Supplier sees RFQ & submits quotation
    await supplierPage.reload();
    await supplierPage.click('button:has-text("RFQs & Quotations")');
    const rfqCard = supplierPage.locator("div.rounded-lg", { hasText: rfqTitle }).first();
    await expect(rfqCard).toBeVisible();
    await rfqCard.locator('button:has-text("Submit Quotation")').click();
    await rfqCard.locator('button:has-text("Confirm & Send Quotation")').click();
    await expect(supplierPage.locator("text=Quotation submitted successfully")).toBeVisible();

    // 5. Buyer reviews, accepts quotation, and messages supplier
    await buyerPage.reload();
    await expect(buyerPage.locator("text=" + supplierCompany)).toBeVisible();
    await buyerPage.locator('button:has-text("Accept Quote")').first().click();
    await expect(buyerPage.locator("text=Quotation updated: accept")).toBeVisible();

    await buyerPage.locator('button:has-text("Message Supplier")').first().click();
    await expect(buyerPage.getByRole("heading", { name: /Clarification:/ })).toBeVisible();

    // 6. Supplier sees the conversation and replies
    await supplierPage.reload();
    await supplierPage.click('button:has-text("Messages & Enquiries")');
    await expect(supplierPage.getByRole("heading", { name: /Clarification:/ })).toBeVisible({
      timeout: 10000,
    });
    await supplierPage.fill('input[placeholder="Write a secure trade message..."]', "Confirmed — ready for shipment from Cochin Port.");
    await supplierPage.click('button:has-text("Send")');
    await expect(
      supplierPage.locator("text=Confirmed — ready for shipment from Cochin Port.")
    ).toBeVisible();

    await supplierCtx.close();
    await buyerCtx.close();
    await adminCtx.close();
  });
});
