import "dotenv/config";
import crypto from "crypto";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

async function seed() {
  const adminUrl = process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL;
  if (!adminUrl) throw new Error("DATABASE_ADMIN_URL is required for seeding.");

  const pool = new Pool({ connectionString: adminUrl });
  const db = drizzle(pool, { schema });

  try {
    console.log("Seeding reference countries...");
    const countrySeed = [
      { code: "IN", iso3: "IND", unM49Code: "699", name: "India", slug: "india", region: "South Asia", currencyCode: "INR", isLaunchSupplyMarket: true, isLaunchDemandMarket: false },
      { code: "AE", iso3: "ARE", unM49Code: "784", name: "United Arab Emirates", slug: "uae", region: "Middle East", currencyCode: "AED", isLaunchSupplyMarket: false, isLaunchDemandMarket: true },
      { code: "SA", iso3: "SAU", unM49Code: "682", name: "Saudi Arabia", slug: "saudi-arabia", region: "Middle East", currencyCode: "SAR", isLaunchSupplyMarket: false, isLaunchDemandMarket: true },
      { code: "DE", iso3: "DEU", unM49Code: "276", name: "Germany", slug: "germany", region: "Europe", currencyCode: "EUR", isLaunchSupplyMarket: false, isLaunchDemandMarket: true },
      { code: "NL", iso3: "NLD", unM49Code: "528", name: "Netherlands", slug: "netherlands", region: "Europe", currencyCode: "EUR", isLaunchSupplyMarket: false, isLaunchDemandMarket: true },
      { code: "VN", iso3: "VNM", unM49Code: "704", name: "Vietnam", slug: "vietnam", region: "Southeast Asia", currencyCode: "VND", isLaunchSupplyMarket: false, isLaunchDemandMarket: false },
      { code: "ID", iso3: "IDN", unM49Code: "360", name: "Indonesia", slug: "indonesia", region: "Southeast Asia", currencyCode: "IDR", isLaunchSupplyMarket: false, isLaunchDemandMarket: false },
      { code: "US", iso3: "USA", unM49Code: "842", name: "United States", slug: "united-states", region: "North America", currencyCode: "USD", isLaunchSupplyMarket: false, isLaunchDemandMarket: false },
      { code: "BR", iso3: "BRA", unM49Code: "076", name: "Brazil", slug: "brazil", region: "South America", currencyCode: "BRL", isLaunchSupplyMarket: false, isLaunchDemandMarket: false },
    ];
    for (const c of countrySeed) {
      await db.insert(schema.countries).values(c).onConflictDoNothing();
    }

    console.log("Seeding Indian agricultural regions...");
    const regionSeed = [
      { countryCode: "IN", name: "Kerala", slug: "kerala" },
      { countryCode: "IN", name: "Karnataka", slug: "karnataka" },
      { countryCode: "IN", name: "Andhra Pradesh", slug: "andhra-pradesh" },
      { countryCode: "IN", name: "Tamil Nadu", slug: "tamil-nadu" },
      { countryCode: "IN", name: "Gujarat", slug: "gujarat" },
      { countryCode: "IN", name: "Maharashtra", slug: "maharashtra" },
      { countryCode: "IN", name: "Goa", slug: "goa" },
    ];
    for (const r of regionSeed) {
      await db.insert(schema.regions).values(r).onConflictDoNothing();
    }

    console.log("Seeding agricultural categories, subcategories, and HS codes...");
    const categoriesData = [
      {
        name: "Spices",
        slug: "spices",
        description: "Whole, ground, and oleoresin spices sourced from Indian growing belts including Kerala, Karnataka, Andhra Pradesh, and Gujarat.",
        seoTitle: "Indian Spices Exporters & Wholesale B2B Marketplace",
        seoDescription: "Source bulk Indian black pepper, cardamom, turmeric, ginger, cinnamon, cloves, and chilli directly from verified exporters and FPOs.",
        sortOrder: 1,
        subcategories: [
          { name: "Black Pepper", slug: "black-pepper", defaultHsCode: "090411", description: "Malabar Garbled (MG1), Tellicherry Garbled Extra Bold (TGEB), and steam-sterilized black pepper." },
          { name: "Cardamom", slug: "cardamom", defaultHsCode: "090831", description: "Alleppey Green Extra Bold (AGEB) and 8mm+ Idukki green cardamom." },
          { name: "Turmeric", slug: "turmeric", defaultHsCode: "091030", description: "Alleppey Finger Turmeric (high curcumin), Erode, and Salem turmeric fingers and powder." },
          { name: "Ginger", slug: "ginger", defaultHsCode: "091011", description: "Cochin dry ginger, bleached and unbleached whole roots and slices." },
          { name: "Cinnamon", slug: "cinnamon", defaultHsCode: "090611", description: "Whole cinnamon quills, cassia bark, and ground export grades." },
          { name: "Cloves", slug: "cloves", defaultHsCode: "090710", description: "Hand-picked whole cloves with high eugenol oil content." },
          { name: "Chilli", slug: "chilli", defaultHsCode: "090421", description: "Guntur Sannam S4, Teja S17, and Byadgi chillies (stemless and with stem)." },
          { name: "Other Spices", slug: "other-spices", defaultHsCode: "091099", description: "Cumin, coriander, fennel, nutmeg, mace, and custom spice blends." },
        ],
      },
      {
        name: "Coconut Products",
        slug: "coconut-products",
        description: "Virgin and refined coconut oil, desiccated coconut, milling copra, coconut milk, and spray-dried coconut powder.",
        seoTitle: "Coconut Products Wholesale & Export Suppliers",
        seoDescription: "Connect with Indian coconut oil, copra, desiccated coconut, coconut milk, and powder processors for international B2B trade.",
        sortOrder: 2,
        subcategories: [
          { name: "Coconut Oil", slug: "coconut-oil", defaultHsCode: "151311", description: "Cold-pressed virgin coconut oil (VCO) and refined bleached deodorized (RBD) coconut oil." },
          { name: "Copra", slug: "copra", defaultHsCode: "120300", description: "Sun-dried milling copra and edible ball copra." },
          { name: "Desiccated Coconut", slug: "desiccated-coconut", defaultHsCode: "080111", description: "High-fat (65%+) and low-fat fine and medium grade desiccated coconut." },
          { name: "Coconut Milk", slug: "coconut-milk", defaultHsCode: "210690", description: "Aseptic bulk and canned UHT coconut milk (17%-24% fat)." },
          { name: "Coconut Powder", slug: "coconut-powder", defaultHsCode: "080111", description: "Spray-dried instant coconut milk powder for foodservice and retail." },
          { name: "Other Coconut Products", slug: "other-coconut-products", defaultHsCode: "080119", description: "Coconut water concentrate, coconut sugar, and coconut chips." },
        ],
      },
      {
        name: "Cashew",
        slug: "cashew",
        description: "Raw cashew nuts (RCN) and AFI-graded processed cashew kernels (W180, W210, W240, W320, splits, and pieces).",
        seoTitle: "Indian Cashew Kernels & Raw Cashew Nuts B2B Suppliers",
        seoDescription: "Source W180, W240, W320 processed cashew kernels and cashew-based products from Indian processors and exporters.",
        sortOrder: 3,
        subcategories: [
          { name: "Raw Cashew Nuts", slug: "raw-cashew-nuts", defaultHsCode: "080131", description: "In-shell raw cashew nuts with documented KOR (Kernel Outturn Ratio) and nut count." },
          { name: "Processed Cashew Kernels", slug: "processed-cashew-kernels", defaultHsCode: "080132", description: "Vacuum-packed white wholes (W180, W210, W240, W320, W450) in 10kg/25lb flexi pouches." },
          { name: "Cashew Grades", slug: "cashew-grades", defaultHsCode: "080132", description: "Scorched wholes (SW), splits (S), butts (B), and large white pieces (LWP)." },
          { name: "Cashew-based Products", slug: "cashew-based-products", defaultHsCode: "200819", description: "Roasted salted cashews, cashew butter, and cashew flour." },
        ],
      },
    ];

    const catMap = new Map<string, string>();
    const subMap = new Map<string, string>();

    for (const cat of categoriesData) {
      const existing = await db.query.productCategories.findFirst({
        where: eq(schema.productCategories.slug, cat.slug),
      });
      let catId = existing?.id;
      if (!catId) {
        const [inserted] = await db
          .insert(schema.productCategories)
          .values({
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            seoTitle: cat.seoTitle,
            seoDescription: cat.seoDescription,
            sortOrder: cat.sortOrder,
          })
          .returning();
        catId = inserted.id;
      }
      catMap.set(cat.slug, catId);

      for (let i = 0; i < cat.subcategories.length; i++) {
        const sub = cat.subcategories[i];
        const existingSub = await db.query.productSubcategories.findFirst({
          where: eq(schema.productSubcategories.slug, sub.slug),
        });
        let subId = existingSub?.id;
        if (!subId) {
          const [insSub] = await db
            .insert(schema.productSubcategories)
            .values({
              categoryId: catId,
              name: sub.name,
              slug: sub.slug,
              description: sub.description,
              defaultHsCode: sub.defaultHsCode,
              sortOrder: i + 1,
            })
            .returning();
          subId = insSub.id;
        }
        subMap.set(sub.slug, subId);
      }
    }

    console.log("Seeding official HS codes...");
    const hsSeed = [
      { code: "090411", chapter: "09", heading: "0904", description: "Pepper of the genus Piper, neither crushed nor ground", catSlug: "spices", subSlug: "black-pepper" },
      { code: "090831", chapter: "09", heading: "0908", description: "Cardamoms, neither crushed nor ground", catSlug: "spices", subSlug: "cardamom" },
      { code: "091030", chapter: "09", heading: "0910", description: "Turmeric (curcuma)", catSlug: "spices", subSlug: "turmeric" },
      { code: "091011", chapter: "09", heading: "0910", description: "Ginger, neither crushed nor ground", catSlug: "spices", subSlug: "ginger" },
      { code: "090611", chapter: "09", heading: "0906", description: "Cinnamon (Cinnamomum zeylanicum Blume), neither crushed nor ground", catSlug: "spices", subSlug: "cinnamon" },
      { code: "090710", chapter: "09", heading: "0907", description: "Cloves (whole fruit, cloves and stems), neither crushed nor ground", catSlug: "spices", subSlug: "cloves" },
      { code: "090421", chapter: "09", heading: "0904", description: "Fruits of the genus Capsicum or Pimenta, dried, neither crushed nor ground", catSlug: "spices", subSlug: "chilli" },
      { code: "091099", chapter: "09", heading: "0910", description: "Other spices, n.e.s.", catSlug: "spices", subSlug: "other-spices" },
      { code: "151311", chapter: "15", heading: "1513", description: "Crude coconut (copra) oil", catSlug: "coconut-products", subSlug: "coconut-oil" },
      { code: "120300", chapter: "12", heading: "1203", description: "Copra", catSlug: "coconut-products", subSlug: "copra" },
      { code: "080111", chapter: "08", heading: "0801", description: "Desiccated coconuts", catSlug: "coconut-products", subSlug: "desiccated-coconut" },
      { code: "080119", chapter: "08", heading: "0801", description: "Other coconuts, fresh or dried", catSlug: "coconut-products", subSlug: "other-coconut-products" },
      { code: "210690", chapter: "21", heading: "2106", description: "Food preparations n.e.s. (including coconut milk preparations)", catSlug: "coconut-products", subSlug: "coconut-milk" },
      { code: "080131", chapter: "08", heading: "0801", description: "Cashew nuts, fresh or dried, in shell", catSlug: "cashew", subSlug: "raw-cashew-nuts" },
      { code: "080132", chapter: "08", heading: "0801", description: "Cashew nuts, fresh or dried, shelled", catSlug: "cashew", subSlug: "processed-cashew-kernels" },
      { code: "200819", chapter: "20", heading: "2008", description: "Prepared or preserved nuts (including roasted cashew products)", catSlug: "cashew", subSlug: "cashew-based-products" },
    ];
    for (const h of hsSeed) {
      await db
        .insert(schema.hsCodes)
        .values({
          code: h.code,
          chapter: h.chapter,
          heading: h.heading,
          description: h.description,
          categoryId: catMap.get(h.catSlug) ?? null,
          subcategoryId: subMap.get(h.subSlug) ?? null,
        })
        .onConflictDoNothing();
    }

    console.log("Seeding trade data source metadata...");
    const sourceSeed = [
      {
        code: "un_comtrade",
        name: "UN Comtrade Database",
        websiteUrl: "https://comtradeplus.un.org",
        apiAvailability: "api_key_required",
        licenseNotes: "UN Comtrade v1 API. Public preview endpoint has rate limits; full access requires free/paid subscription key.",
      },
      {
        code: "faostat",
        name: "FAOSTAT (Food and Agriculture Organization)",
        websiteUrl: "https://www.fao.org/faostat",
        apiAvailability: "public_api",
        licenseNotes: "CC BY-NC-SA 3.0 IGO. Bulk CSV downloads and public dataset queries supported.",
      },
      {
        code: "usda_fas",
        name: "USDA Foreign Agricultural Service (PSD / GATS)",
        websiteUrl: "https://apps.fas.usda.gov/opendataweb",
        apiAvailability: "api_key_required",
        licenseNotes: "US Government public domain data. Requires free API key from api.data.gov.",
      },
      {
        code: "eurostat",
        name: "Eurostat Comext International Trade",
        websiteUrl: "https://ec.europa.eu/eurostat",
        apiAvailability: "public_api",
        licenseNotes: "European Commission reuse policy. Public SDMX / JSON-stat REST API.",
      },
      {
        code: "apeda",
        name: "APEDA AgriXchange",
        websiteUrl: "https://agriexchange.apeda.gov.in",
        apiAvailability: "manual_csv",
        licenseNotes: "Government of India APEDA portal. No public REST API; import via official exported CSV files.",
      },
      {
        code: "india_tradestat",
        name: "India TradeStat (Department of Commerce)",
        websiteUrl: "https://tradestat.commerce.gov.in",
        apiAvailability: "manual_csv",
        licenseNotes: "Ministry of Commerce & Industry, India. No public REST API; import via official exported CSV files.",
      },
    ];
    const sourceMap = new Map<string, string>();
    for (const src of sourceSeed) {
      const existing = await db.query.tradeDataSources.findFirst({
        where: eq(schema.tradeDataSources.code, src.code),
      });
      if (existing) {
        sourceMap.set(src.code, existing.id);
      } else {
        const [ins] = await db.insert(schema.tradeDataSources).values(src).returning();
        sourceMap.set(src.code, ins.id);
      }
    }

    console.log("Seeding sample/demo accounts and clearly badged sample records...");
    const demoPassword = hashPasswordSync("DemoPass!2026");

    async function ensureUser(email: string, fullName: string, role: "admin" | "supplier" | "buyer") {
      const existing = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
      if (existing) return existing;
      const [u] = await db
        .insert(schema.users)
        .values({
          email,
          fullName,
          passwordHash: demoPassword,
          primaryRole: role,
          emailVerifiedAt: new Date(),
        })
        .returning();
      await db.insert(schema.userRoles).values({ userId: u.id, role }).onConflictDoNothing();
      return u;
    }

    const adminUser = await ensureUser("admin@wezten.example", "Platform Administrator", "admin");
    const spiceSupplierUser = await ensureUser("supplier.spices@wezten.example", "Rajesh Menon (Sample)", "supplier");
    const cashewSupplierUser = await ensureUser("supplier.cashew@wezten.example", "Ananya Nair (Sample)", "supplier");
    const uaeBuyerUser = await ensureUser("buyer.uae@wezten.example", "Tariq Al-Mansoor (Sample)", "buyer");
    const deBuyerUser = await ensureUser("buyer.germany@wezten.example", "Lukas Weber (Sample)", "buyer");

    async function ensureCompany(data: typeof schema.companies.$inferInsert, ownerUserId: string) {
      const existing = await db.query.companies.findFirst({ where: eq(schema.companies.slug, data.slug) });
      if (existing) return existing;
      const [c] = await db.insert(schema.companies).values(data).returning();
      await db
        .insert(schema.companyMembers)
        .values({ companyId: c.id, userId: ownerUserId, memberRole: "owner" })
        .onConflictDoNothing();
      return c;
    }

    const spiceCompany = await ensureCompany(
      {
        slug: "sample-malabar-spice-exports",
        name: "Malabar Spice Exports [Sample]",
        legalName: "Malabar Spice Exports Pvt. Ltd. (Sample Demo Entity)",
        companyRole: "supplier",
        description:
          "Sample demonstration supplier profile illustrating an Indian spice and coconut processor based in Kochi, Kerala. Not a live commercial entity.",
        countryCode: "IN",
        state: "Kerala",
        city: "Kochi",
        address: "Sample Export Park, Willingdon Island, Kochi, Kerala 682003",
        website: "https://example.com/malabar-spice-sample",
        businessEmail: "supplier.spices@wezten.example",
        phone: "+91-000-000-0001",
        contactPerson: "Rajesh Menon (Sample)",
        yearEstablished: 2014,
        verificationStatus: "verified",
        isPublic: true,
        isSample: true,
      },
      spiceSupplierUser.id
    );

    await db
      .insert(schema.supplierProfiles)
      .values({
        companyId: spiceCompany.id,
        supplierType: "exporter",
        exportExperienceYears: 11,
        primaryCategories: ["Spices", "Coconut Products"],
        certifications: ["FSSAI", "Spices Board India", "ISO 22000", "HACCP"],
        gstin: "32AABCS0000A1Z5",
        iecNumber: "0514000001",
        fssaiLicense: "10014041000001",
        annualExportCapacity: "1,800 MT / year",
        targetMarkets: ["AE", "SA", "DE", "NL"],
      })
      .onConflictDoNothing();

    const cashewCompany = await ensureCompany(
      {
        slug: "sample-kollam-cashew-processors",
        name: "Kollam Cashew Processors [Sample]",
        legalName: "Kollam Cashew Processors LLP (Sample Demo Entity)",
        companyRole: "supplier",
        description:
          "Sample demonstration supplier profile illustrating an Indian cashew kernel grading and vacuum-packing facility in Kollam, Kerala. Not a live commercial entity.",
        countryCode: "IN",
        state: "Kerala",
        city: "Kollam",
        address: "Sample Processing Zone, Kollam, Kerala 691001",
        website: "https://example.com/kollam-cashew-sample",
        businessEmail: "supplier.cashew@wezten.example",
        phone: "+91-000-000-0002",
        contactPerson: "Ananya Nair (Sample)",
        yearEstablished: 2011,
        verificationStatus: "verified",
        isPublic: true,
        isSample: true,
      },
      cashewSupplierUser.id
    );

    await db
      .insert(schema.supplierProfiles)
      .values({
        companyId: cashewCompany.id,
        supplierType: "processor",
        exportExperienceYears: 14,
        primaryCategories: ["Cashew"],
        certifications: ["FSSAI", "BRCGS", "ISO 22000"],
        gstin: "32AABCK0000B1Z2",
        iecNumber: "0511000002",
        fssaiLicense: "10011041000002",
        annualExportCapacity: "1,200 MT / year",
        targetMarkets: ["AE", "SA", "DE", "NL"],
      })
      .onConflictDoNothing();

    const uaeBuyerCompany = await ensureCompany(
      {
        slug: "sample-gulf-agri-foods-trading",
        name: "Gulf Agri Foods Trading [Sample]",
        legalName: "Gulf Agri Foods Trading LLC (Sample Demo Entity)",
        companyRole: "buyer",
        description: "Sample demonstration buyer profile in Dubai, UAE sourcing Indian spices and coconut products.",
        countryCode: "AE",
        state: "Dubai",
        city: "Dubai",
        address: "Sample Logistics District, Jebel Ali, Dubai, UAE",
        website: "https://example.com/gulf-agri-sample",
        businessEmail: "buyer.uae@wezten.example",
        phone: "+971-00-000-0001",
        contactPerson: "Tariq Al-Mansoor (Sample)",
        yearEstablished: 2016,
        verificationStatus: "verified",
        isPublic: false,
        isSample: true,
      },
      uaeBuyerUser.id
    );

    await db
      .insert(schema.buyerProfiles)
      .values({
        companyId: uaeBuyerCompany.id,
        businessType: "Food Importer & Distributor",
        industry: "Wholesale Food & Ingredients",
        sourcingCategories: ["Spices", "Coconut Products", "Cashew"],
        preferredIncoterms: ["CIF", "CFR", "FOB"],
        annualImportVolume: "450 MT / year",
      })
      .onConflictDoNothing();

    const deBuyerCompany = await ensureCompany(
      {
        slug: "sample-hanseatic-spice-imports",
        name: "Hanseatic Spice Imports [Sample]",
        legalName: "Hanseatic Spice Imports GmbH (Sample Demo Entity)",
        companyRole: "buyer",
        description: "Sample demonstration buyer profile in Hamburg, Germany sourcing EU-compliant spices and cashew kernels.",
        countryCode: "DE",
        state: "Hamburg",
        city: "Hamburg",
        address: "Sample Speicherstadt 12, 20457 Hamburg, Germany",
        website: "https://example.com/hanseatic-spice-sample",
        businessEmail: "buyer.germany@wezten.example",
        phone: "+49-40-0000-0001",
        contactPerson: "Lukas Weber (Sample)",
        yearEstablished: 2009,
        verificationStatus: "verified",
        isPublic: false,
        isSample: true,
      },
      deBuyerUser.id
    );

    await db
      .insert(schema.buyerProfiles)
      .values({
        companyId: deBuyerCompany.id,
        businessType: "Industrial Ingredient Importer",
        industry: "Food Manufacturing & Spice Blending",
        sourcingCategories: ["Spices", "Cashew"],
        preferredIncoterms: ["CIF", "FOB"],
        annualImportVolume: "600 MT / year",
      })
      .onConflictDoNothing();

    console.log("Seeding sample public product catalogue...");
    const sampleProducts = [
      {
        companyId: spiceCompany.id,
        name: "Indian Black Pepper (Malabar MG1)",
        slug: "indian-black-pepper",
        categoryId: catMap.get("spices")!,
        subcategoryId: subMap.get("black-pepper")!,
        hsCode: "090411",
        description:
          "Sample listing: Malabar Garbled Grade 1 (MG1) whole black pepper sourced from Kerala. Cleaned, graded, and tested for moisture and piperine content for export to GCC and EU markets.",
        originCountryCode: "IN",
        originRegion: "Kerala",
        grade: "MG1 (550 g/L)",
        qualitySpecs: {
          "Bulk Density": "550–570 g/L",
          Moisture: "Max 11.5%",
          "Foreign Matter": "Max 0.5%",
          "Light Berries": "Max 2.0%",
          "Piperine Content": "4.5%–5.5%",
        },
        availableQuantity: "45",
        moq: "5",
        unit: "MT",
        indicativePrice: null, // Do not fabricate live market prices
        currency: "USD",
        packagingInfo: "25 kg / 50 kg food-grade PP bags with moisture-barrier inner liner",
        shelfLife: "24 months in cool, dry storage",
        productionCapacity: "60 MT / month",
        exportAvailable: true,
        targetCountries: ["AE", "SA", "DE", "NL"],
        status: "published" as const,
        isSample: true,
        certs: ["FSSAI", "Spices Board India", "ISO 22000"],
        avail: { harvestSeason: "December – March", inStock: true, leadTimeDays: 14, portOfLoading: "Cochin Port (INCOK)" },
      },
      {
        companyId: spiceCompany.id,
        name: "Kerala Green Cardamom (8mm Bold AGEB)",
        slug: "kerala-green-cardamom",
        categoryId: catMap.get("spices")!,
        subcategoryId: subMap.get("cardamom")!,
        hsCode: "090831",
        description:
          "Sample listing: Idukki-grown Alleppey Green Extra Bold (AGEB) 8mm+ green cardamom pods with natural green color and high essential oil retention, suitable for Middle Eastern and European buyers.",
        originCountryCode: "IN",
        originRegion: "Kerala (Idukki)",
        grade: "8mm+ AGEB",
        qualitySpecs: {
          "Pod Size": "8 mm and above",
          "Bulk Density": "Min 435 g/L",
          Moisture: "Max 10.5%",
          "Volatile Oil": "Min 4.0%",
        },
        availableQuantity: "12",
        moq: "1",
        unit: "MT",
        indicativePrice: null,
        currency: "USD",
        packagingInfo: "5 kg vacuum-sealed pouches inside 25 kg master corrugated cartons",
        shelfLife: "18 months",
        productionCapacity: "15 MT / month",
        exportAvailable: true,
        targetCountries: ["AE", "SA", "DE", "NL"],
        status: "published" as const,
        isSample: true,
        certs: ["FSSAI", "Spices Board India", "HACCP"],
        avail: { harvestSeason: "August – January", inStock: true, leadTimeDays: 10, portOfLoading: "Cochin Port (INCOK)" },
      },
      {
        companyId: spiceCompany.id,
        name: "Desiccated Coconut (High Fat Fine Grade)",
        slug: "desiccated-coconut",
        categoryId: catMap.get("coconut-products")!,
        subcategoryId: subMap.get("desiccated-coconut")!,
        hsCode: "080111",
        description:
          "Sample listing: Snow-white, sulphite-free high-fat desiccated coconut produced from mature South Indian coconuts for bakery, confectionery, and foodservice processors.",
        originCountryCode: "IN",
        originRegion: "Tamil Nadu / Kerala",
        grade: "High Fat Fine (65% Min Fat)",
        qualitySpecs: {
          "Fat Content": "65% ± 2%",
          Moisture: "Max 3.0%",
          "Free Fatty Acids": "Max 0.3%",
          "SO2 Residual": "Sulphite-free (< 10 ppm)",
        },
        availableQuantity: "60",
        moq: "12",
        unit: "MT",
        indicativePrice: null,
        currency: "USD",
        packagingInfo: "25 kg multi-wall kraft paper bags with polythene inner liner",
        shelfLife: "12 months",
        productionCapacity: "120 MT / month",
        exportAvailable: true,
        targetCountries: ["AE", "SA", "DE", "NL"],
        status: "published" as const,
        isSample: true,
        certs: ["FSSAI", "ISO 22000", "HACCP"],
        avail: { harvestSeason: "Year-round", inStock: true, leadTimeDays: 12, portOfLoading: "Tuticorin / Cochin Port" },
      },
      {
        companyId: cashewCompany.id,
        name: "Indian Cashew Kernels (W320 White Wholes)",
        slug: "indian-cashew-kernels",
        categoryId: catMap.get("cashew")!,
        subcategoryId: subMap.get("processed-cashew-kernels")!,
        hsCode: "080132",
        description:
          "Sample listing: AFI-standard W320 white whole cashew kernels processed in Kollam, nitrogen-flushed and vacuum-packed for export to EU and GCC food distributors.",
        originCountryCode: "IN",
        originRegion: "Kerala (Kollam)",
        grade: "W320 (300–320 kernels/lb)",
        qualitySpecs: {
          "Count per lb": "300–320 kernels",
          Moisture: "Max 5.0%",
          "Broken / Splits": "Max 5.0%",
          "Lower Size Grade": "Max 5.0%",
        },
        availableQuantity: "32",
        moq: "16",
        unit: "MT",
        indicativePrice: null,
        currency: "USD",
        packagingInfo: "10 kg / 22.68 kg (50 lb) nitrogen-flushed vacuum flexi pouches in 5-ply cartons",
        shelfLife: "12 months",
        productionCapacity: "80 MT / month",
        exportAvailable: true,
        targetCountries: ["AE", "SA", "DE", "NL"],
        status: "published" as const,
        isSample: true,
        certs: ["FSSAI", "BRCGS", "ISO 22000"],
        avail: { harvestSeason: "Year-round processing", inStock: true, leadTimeDays: 14, portOfLoading: "Cochin Port (INCOK)" },
      },
    ];

    for (const p of sampleProducts) {
      const existing = await db.query.products.findFirst({ where: eq(schema.products.slug, p.slug) });
      if (!existing) {
        const { certs, avail, ...prodValues } = p;
        const [inserted] = await db
          .insert(schema.products)
          .values({
            ...prodValues,
            qualitySpecs: prodValues.qualitySpecs as unknown as Record<string, string>,
          })
          .returning();
        for (const certName of certs) {
          await db.insert(schema.productCertifications).values({
            productId: inserted.id,
            name: certName,
          });
        }
        await db.insert(schema.productAvailability).values({
          productId: inserted.id,
          ...avail,
        });
      }
    }

    console.log("Seeding sample importer discovery entries (clearly marked sample_demo)...");
    const sampleImporters = [
      {
        slug: "sample-uae-black-pepper-importer",
        companyName: "Sample GCC Spice Distribution Record",
        countryCode: "AE",
        city: "Dubai",
        website: "https://example.com/sample-uae-importer",
        businessType: "Food & Spice Importer",
        industry: "Wholesale Food Distribution",
        publicContactEmail: null,
        publicContactPhone: null,
        sourceName: "Platform Sample Dataset (Replace with verified public registry imports)",
        sourceUrl: null,
        collectedAt: new Date("2026-01-15T00:00:00Z"),
        provenanceType: "sample_demo" as const,
        verificationStatus: "unverified" as const,
        historicalTradeSummary: "Sample placeholder demonstrating provenance tracking for UAE spice importers.",
        lastKnownImportAt: null,
        hasActiveRfq: false,
        isSample: true,
        products: [
          { productName: "Black Pepper", productSlug: "black-pepper-importers", hsCode: "090411", catSlug: "spices" },
          { productName: "Cardamom", productSlug: "cardamom-importers", hsCode: "090831", catSlug: "spices" },
        ],
      },
      {
        slug: "sample-saudi-cardamom-importer",
        companyName: "Sample Riyadh Agricultural Foods Record",
        countryCode: "SA",
        city: "Riyadh",
        website: "https://example.com/sample-saudi-importer",
        businessType: "Importer & Roastery Supplier",
        industry: "Spices & Specialty Foods",
        publicContactEmail: null,
        publicContactPhone: null,
        sourceName: "Platform Sample Dataset (Replace with verified public registry imports)",
        sourceUrl: null,
        collectedAt: new Date("2026-01-15T00:00:00Z"),
        provenanceType: "sample_demo" as const,
        verificationStatus: "unverified" as const,
        historicalTradeSummary: "Sample placeholder demonstrating provenance tracking for Saudi Arabian cardamom & spice importers.",
        lastKnownImportAt: null,
        hasActiveRfq: false,
        isSample: true,
        products: [
          { productName: "Cardamom", productSlug: "cardamom-importers", hsCode: "090831", catSlug: "spices" },
          { productName: "Black Pepper", productSlug: "black-pepper-importers", hsCode: "090411", catSlug: "spices" },
        ],
      },
      {
        slug: "sample-germany-cashew-importer",
        companyName: "Sample Hamburg Nut & Spice Trading Record",
        countryCode: "DE",
        city: "Hamburg",
        website: "https://example.com/sample-germany-importer",
        businessType: "Industrial Ingredient Importer",
        industry: "Nuts, Dried Fruits & Spices",
        publicContactEmail: null,
        publicContactPhone: null,
        sourceName: "Platform Sample Dataset (Replace with verified public registry imports)",
        sourceUrl: null,
        collectedAt: new Date("2026-01-15T00:00:00Z"),
        provenanceType: "sample_demo" as const,
        verificationStatus: "unverified" as const,
        historicalTradeSummary: "Sample placeholder demonstrating provenance tracking for German cashew kernel importers.",
        lastKnownImportAt: null,
        hasActiveRfq: false,
        isSample: true,
        products: [
          { productName: "Cashew Kernels", productSlug: "cashew-importers", hsCode: "080132", catSlug: "cashew" },
          { productName: "Black Pepper", productSlug: "black-pepper-importers", hsCode: "090411", catSlug: "spices" },
        ],
      },
      {
        slug: "sample-netherlands-coconut-importer",
        companyName: "Sample Rotterdam Tropical Ingredients Record",
        countryCode: "NL",
        city: "Rotterdam",
        website: "https://example.com/sample-netherlands-importer",
        businessType: "Bulk Ingredient Distributor",
        industry: "Plant-Based Food Ingredients",
        publicContactEmail: null,
        publicContactPhone: null,
        sourceName: "Platform Sample Dataset (Replace with verified public registry imports)",
        sourceUrl: null,
        collectedAt: new Date("2026-01-15T00:00:00Z"),
        provenanceType: "sample_demo" as const,
        verificationStatus: "unverified" as const,
        historicalTradeSummary: "Sample placeholder demonstrating provenance tracking for Dutch coconut product importers.",
        lastKnownImportAt: null,
        hasActiveRfq: false,
        isSample: true,
        products: [
          { productName: "Coconut Products", productSlug: "coconut-product-importers", hsCode: "080111", catSlug: "coconut-products" },
          { productName: "Coconut Oil", productSlug: "coconut-oil-importers", hsCode: "151311", catSlug: "coconut-products" },
        ],
      },
    ];

    for (const imp of sampleImporters) {
      const existing = await db.query.importers.findFirst({ where: eq(schema.importers.slug, imp.slug) });
      if (!existing) {
        const { products: impProds, ...impValues } = imp;
        const [insImp] = await db.insert(schema.importers).values(impValues).returning();
        for (const ip of impProds) {
          await db.insert(schema.importerProducts).values({
            importerId: insImp.id,
            categoryId: catMap.get(ip.catSlug) ?? null,
            productName: ip.productName,
            productSlug: ip.productSlug,
            hsCode: ip.hsCode,
          });
        }
      }
    }

    // Audit log entry for seed
    await db.insert(schema.auditLogs).values({
      actorUserId: adminUser.id,
      action: "system.seed_completed",
      entityType: "system",
      entityId: "seed",
      metadata: { seededAt: new Date().toISOString() },
    });

    console.log("Seed completed successfully.");
    console.log("Demo accounts (password: DemoPass!2026):");
    console.log("  Admin:    admin@wezten.example");
    console.log("  Supplier: supplier.spices@wezten.example");
    console.log("  Supplier: supplier.cashew@wezten.example");
    console.log("  Buyer:    buyer.uae@wezten.example");
    console.log("  Buyer:    buyer.germany@wezten.example");
  } finally {
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
