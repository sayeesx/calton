export interface ExportGuide {
  slug: string;
  title: string;
  category: string;
  summary: string;
  lastReviewed: string;
  sources: string[];
  sections: Array<{ heading: string; body: string }>;
}

export const EXPORT_GUIDES: ExportGuide[] = [
  {
    slug: "indian-spices-export-documentation-checklist",
    title: "Indian Spices Export Documentation & Spices Board Checklist",
    category: "Export Documentation",
    summary:
      "Core registrations, mandatory certificates, and quality lab testing required to export black pepper, cardamom, turmeric, and chilli from India.",
    lastReviewed: "2026-01-10",
    sources: ["DGFT India", "Spices Board India", "FSSAI"],
    sections: [
      {
        heading: "1. Mandatory Exporter Registrations",
        body: "Indian agricultural exporters require an active Importer-Exporter Code (IEC) from DGFT, GSTIN registration, FSSAI Central Export License, and a Certificate of Registration as Exporter of Spices (CRES) issued by the Spices Board India.",
      },
      {
        heading: "2. Shipment-Level Quality & Phytosanitary Certificates",
        body: "Commercial shipments typically require a Phytosanitary Certificate (NPPO India), Certificate of Origin (preferential or non-preferential depending on the destination trade agreement), Fumigation Certificate, and accredited laboratory reports covering moisture, aflatoxin, pesticide residues, and microbiology.",
      },
      {
        heading: "3. Commercial & Customs Paperwork",
        body: "Standard export sets include Commercial Invoice, Packing List with net/gross weights and batch numbers, Bill of Lading or Airway Bill, Shipping Bill, and Marine Insurance Policy under CIF terms.",
      },
    ],
  },
  {
    slug: "eu-import-requirements-germany-netherlands-spices-cashew",
    title: "EU Agricultural Import Requirements: Germany & Netherlands (Spices & Cashew)",
    category: "Country Import Requirements",
    summary:
      "Maximum Residue Limits (MRLs), mycotoxin thresholds, TRACES NT pre-notification, and labeling standards for shipping Indian spices and cashew kernels into Hamburg and Rotterdam.",
    lastReviewed: "2026-01-10",
    sources: ["European Commission DG SANTE", "EFSA", "CBI Netherlands"],
    sections: [
      {
        heading: "1. Pesticide MRLs & Ethylene Oxide Controls",
        body: "Spices and nuts entering Germany and the Netherlands must comply with EU Regulation (EC) No 396/2005 on Maximum Residue Limits (MRLs) and strict zero-tolerance enforcement for ethylene oxide. Exporters should use ISO/IEC 17025 accredited laboratories prior to stuffing.",
      },
      {
        heading: "2. Mycotoxins & Heavy Metals",
        body: "EU Regulation (EU) 2023/915 establishes maximum levels for aflatoxins (B1 and total) and ochratoxin A in spices and tree nuts. Cashew kernels and dried chillies are routinely sampled at border control posts in Hamburg and Rotterdam.",
      },
      {
        heading: "3. Packaging, Traceability & Food Safety",
        body: "European industrial buyers strongly prefer BRCGS, FSSC 22000, or IFS Food certification alongside full lot traceability, nitrogen-flushed vacuum packing for cashew kernels, and allergen declarations.",
      },
    ],
  },
  {
    slug: "gcc-import-requirements-uae-saudi-arabia",
    title: "GCC Agricultural Import Requirements: UAE & Saudi Arabia",
    category: "Country Import Requirements",
    summary:
      "Compliance overview for exporting Indian cardamom, black pepper, desiccated coconut, and cashew kernels to Jebel Ali (UAE) and Jeddah/Dammam (Saudi Arabia).",
    lastReviewed: "2026-01-10",
    sources: ["UAE MOCCAE", "Saudi Food & Drug Authority (SFDA)", "GSO Standards"],
    sections: [
      {
        heading: "1. Product Registration & SFDA Compliance",
        body: "Exports to Saudi Arabia require importer registration on the SFDA platform and conformity with Gulf Standardization Organization (GSO) food standards. UAE shipments through Dubai Municipality require FIRS product registration by the local importer.",
      },
      {
        heading: "2. Labeling & Shelf-Life Standards",
        body: "Retail and foodservice packs generally require Arabic and English labeling showing production date, expiry date, country of origin, net weight, storage conditions, and importer details. Bulk industrial shipments follow GSO bulk-labeling rules.",
      },
    ],
  },
  {
    slug: "indian-cashew-kernel-afi-grading-standards",
    title: "Cashew Kernel Grading Guide: W180, W240, W320 & AFI Specifications",
    category: "Quality Specifications",
    summary:
      "Reference guide to Association of Food Industries (AFI) and CEPCI cashew kernel count-per-pound grades, moisture ceilings, and export packaging.",
    lastReviewed: "2026-01-10",
    sources: ["CEPCI India", "AFI Cashew Specifications"],
    sections: [
      {
        heading: "1. White Wholes Count-per-Pound Standards",
        body: "W180 (170–180 kernels/lb), W210 (200–210 kernels/lb), W240 (220–240 kernels/lb), W320 (300–320 kernels/lb), and W450 (400–450 kernels/lb). W320 is the benchmark global commercial grade.",
      },
      {
        heading: "2. Moisture & Defect Ceilings",
        body: "Export-grade kernels are dried to a maximum moisture content of 5.0% to prevent rancidity and mold during ocean transit, with lower-size grade and broken tolerances typically capped at 5.0% under AFI First Quality.",
      },
    ],
  },
];
