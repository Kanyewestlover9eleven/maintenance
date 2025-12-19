// src/lib/cleanData.ts

// Normalize and standardize REGION
export function cleanRegion(region: string | null): string {
  if (!region) return "Other";
  const r = region.trim().toUpperCase();
  const map: Record<string, string> = {
    "KUCHING": "KUCHING",
    "SRI AMAN": "SRI AMAN",
    "KAPIT": "KAPIT",
    "SARIKEI": "SARIKEI",
    "MIRI": "MIRI",
    "BINTULU": "BINTULU",
    "LIMBANG": "LIMBANG",
    "LAWAS": "LAWAS",
    "SARATOK": "SARATOK",
    "KUALA LUMPUR": "KUALA LUMPUR",
    "NETHERLANDS": "NETHERLANDS",
    "SERIAN": "SRI AMAN", // common alias
    "BAU": "KUCHING",
    "LUNDU": "KUCHING",
    "SELANGAU": "SIBU",
    "JULAU": "SARIKEI",
    "KANOWIT": "SARIKEI",
    "SONG": "KAPIT",
    "BELAGA": "KAPIT",
    "TATAU": "BINTULU",
    "MARUDI": "MIRI",
    "NIH": "MIRI",
  };
  return map[r] || r;
}

// Normalize and standardize INDUSTRY TYPE
export function cleanIndustry(industry: string | null): string {
  if (!industry) return "Other";
  const i = industry.toLowerCase().trim();
  
  if (i.includes("oil") && i.includes("gas")) return "Oil & Gas";
  if (i.includes("contractor") || i.includes("construct") || i.includes("building") || i.includes("civil")) return "General Contractor";
  if (i.includes("lecturer") || i.includes("lecturer") || i.includes("university") || i.includes("lecturer")) return "Lecturer";
  if (i.includes("lawyer") || i.includes("solicitor") || i.includes("advocate")) return "Lawyer";
  if (i.includes("tourism") || i.includes("homestay") || i.includes("hotel")) return "Tourism";
  if (i.includes("retail") || i.includes("supplier") || i.includes("trading") || i.includes("stationery")) return "Retailer/Supplier";
  if (i.includes("agro") || i.includes("farming") || i.includes("palm") || i.includes("plantation")) return "Agro Business";
  if (i.includes("medical") || i.includes("clinic") || i.includes("doctor")) return "Medical";
  if (i.includes("property") || i.includes("developer")) return "Property Development";
  if (i.includes("engineering")) return "Engineering";
  if (i.includes("managerial") || i.includes("manager")) return "Managerial";
  if (i.includes("teacher")) return "Teacher";
  if (i.includes("tailor") || i.includes("boutique")) return "Tailoring";
  if (i.includes("food") || i.includes("beverage") || i.includes("cafe") || i.includes("nasi")) return "Food & Beverages";
  if (i.includes("journalism") || i.includes("press")) return "Journalism";
  if (i.includes("insurance")) return "Insurance";
  if (i.includes("it") || i.includes("software") || i.includes("digital") || i.includes("technology")) return "IT Services";
  if (i.includes("consult")) return "Consultancy";
  if (i.includes("transport")) return "Transportation";
  if (i.includes("bank") || i.includes("officer")) return "Banking";
  if (i.includes("m&e") || i.includes("electrical")) return "M&E Contractor";
  if (i.includes("printing")) return "Printing";
  if (i.includes("secretarial")) return "Secretarial";
  if (i.includes("wealth") || i.includes("financial")) return "Wealth Planner";
  
  return "Other";
}