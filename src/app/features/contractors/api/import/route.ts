// app/api/contractors/import/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// ----- helpers -----
const emptyToUndef = (v: any) =>
  v === null || v === undefined || (typeof v === "string" && v.trim() === "")
    ? undefined
    : v;

const toText = (v: any): string | undefined => {
  const x = emptyToUndef(v);
  return x === undefined ? undefined : String(x).trim();
};

const toStatus = (v: any): "ACTIVE" | "INACTIVE" | "DECEASED" | undefined => {
  const s = String(v || "").toLowerCase();
  if (!s) return undefined;
  if (/deceas|passed|late|rip/.test(s)) return "DECEASED";
  if (/inactive|resign|expired|terminate|suspend/.test(s)) return "INACTIVE";
  if (/active/.test(s)) return "ACTIVE";
  return undefined;
};

const toInt = (v: any): number | undefined => {
  const s = toText(v);
  if (!s) return undefined;
  const n = parseInt(s.match(/\d+/)?.[0] ?? "", 10);
  return Number.isNaN(n) ? undefined : n;
};

const parseMaybeDate = (v: any): Date | undefined => {
  if (v == null || v === "" || v === "-" || v?.toString().trim().toLowerCase().includes("no form")) {
    return undefined;
  }

  // Handle Excel serial date (number)
  if (typeof v === "number") {
    const epoch = new Date(Date.UTC(1899, 11, 30));
    const date = new Date(epoch.getTime() + v * 86400000);
    return isNaN(date.getTime()) ? undefined : date;
  }

  // Convert to string and clean up
  let str = String(v).trim();

  // Remove leading membership numbers (digits + optional space)
  // e.g., "638 25/02/2015" → "25/02/2015"
  str = str.replace(/^\d+\s*/, "");

  // Remove trailing non-date garbage: e.g., "(COPY CERT - 512)" → keep only date part
  str = str.split(/\s|\(|\)/)[0].trim();

  // Handle year-only: e.g., "2015" → Jan 1, 2015
  if (/^\d{4}$/.test(str)) {
    const year = parseInt(str, 10);
    if (year >= 1900 && year <= 2100) {
      return new Date(year, 0, 1);
    }
  }

  // Try common date patterns
  const patterns = [
    /^(\d{1,2})[/\-](\d{1,2})[/\-](\d{2})$/,     // DD/MM/YY or MM/DD/YY
    /^(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})$/,    // DD/MM/YYYY
    /^(\d{4})[/\-](\d{1,2})[/\-](\d{1,2})$/,    // YYYY-MM-DD
  ];

  for (const regex of patterns) {
    const match = str.match(regex);
    if (match) {
      let [, a, b, c] = match;
      let year, month, day;

      // Heuristic: if year is 2-digit, assume DD/MM/YY (common in MY)
      if (c.length === 2) {
        day = parseInt(a, 10);
        month = parseInt(b, 10) - 1;
        year = parseInt(c, 10);
        if (year < 30) year += 2000;
        else if (year < 100) year += 1900;
      } else {
        // Assume DD/MM/YYYY for 4-digit year in Sarawak context
        day = parseInt(a, 10);
        month = parseInt(b, 10) - 1;
        year = parseInt(c, 10);
      }

      const date = new Date(year, month, day);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
  }

  return undefined;
};

const isAllEmpty = (o: Record<string, any>) =>
  Object.values(o).every((v) => v === undefined);

const norm = (s: any) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

// Map header labels -> fields in your Prisma model
const targets: Record<string, string[]> = {
  name: ["name", "membername", "applicantname", "fullname"],
  gender: ["gender", "sex"],
  nationalId: [
    "id",
    "idno",
    "nric",
    "ic",
    "icno",
    "icnumber",
    "identitycard",
    "identificationno",
    "nationalid",
  ],
  age: ["age"],
  membershipDate: [
    "dateofmembership",
    "membershipdate",
    "datejoined",
    "joineddate",
    "memberfrom",
    "membernodateofmembership",
    "memberno/dateofmembership",
  ],
  companyLicenseNo: [
    "companylicenseno",
    "companylicense",
    "companyno",
    "license",
    "licence",
    "company license no",
    "companylicence",
    "companylicenseno.",
  ],
  companyName: [
    "companyname",
    "company name",
  ],
  businessAddress: [
    "address (business)",
    "businessaddress",
    "addressbusiness",
    "registeredaddress",
  ],
  postalAddress: [
    "address (postal)",
    "postaladdress",
    "correspondenceaddress",
  ],
  officePhone: [
    "contact no: office",
    "contactnooffice",
    "homeoffice",
    "officephone",
    "contactoffice",
    "telephone",
    "phone",
  ],
  mobilePhone: [
    "contact no: hp",
    "contactnohp",
    "hp",
    "mobile",
    "mobilephone",
    "contacthp",
  ],
  fax: [
    "fax no",
    "faxno",
    "fax",
    "contactfax",
  ],
  email: [
    "email",
    "emailaddress",
    "contactemail",
  ],
  website: [
    "official website",
    "officialwebsite",
    "website",
    "companywebsite",
  ],
  region: [
    "region",
    "area",
    "state",
    "division",
    "hometown",
    "district",
  ],
  coreBusiness: [
    "core business (category)",
    "corebusiness",
    "corebusinesscategory",
    "natureofbusiness",
    "businessnature",
    "business",
    "mainindustry",
    "subindustry",
  ],
  industryType: [
    "type of industry",
    "typeofindustry",
    "industrytype",
    "industry",
    "mainindustry",
    "subindustry",
  ],
  status: [
    "status",
    "memberstatus",
    "remarks",
    "note",
    "membership status",
  ],
};

// find header row index in AoA by matching at least 3 target columns
function findHeaderRowIndex(rows: any[][]): number {
  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    const row = rows[i] || [];
    const hits = new Set<string>();
    for (let c = 0; c < row.length; c++) {
      const label = norm(row[c]);
      if (!label) continue;
      for (const [field, variants] of Object.entries(targets)) {
        if (variants.includes(label)) hits.add(field);
      }
    }
    if (hits.size >= 3) return i;
  }
  return -1;
}

// build column index -> field mapping from header row
function buildColMap(header: any[]): Record<number, keyof typeof targets> {
  const map: Record<number, keyof typeof targets> = {};
  for (let c = 0; c < header.length; c++) {
    const label = norm(header[c]);
    for (const [field, variants] of Object.entries(targets)) {
      if (variants.includes(label)) {
        map[c] = field as keyof typeof targets;
        break;
      }
    }
  }
  return map;
}

// NEW: Function to parse a single address cell that might contain both business and postal addresses
function parseCombinedAddress(addressText: string): { business?: string; postal?: string } {
  if (!addressText) return {};

  // Normalize line breaks and split into lines
  const lines = addressText.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '');
  
  let businessLines: string[] = [];
  let postalLines: string[] = [];
  let currentSection: 'business' | 'postal' | null = null;

  // Check if the text has explicit labels like "ADDRESS :" or "POSTAL ADDRESS :"
  const hasExplicitLabels = lines.some(line => 
    line.toLowerCase().includes('address') || 
    line.toLowerCase().includes('postal')
  );

  if (hasExplicitLabels) {
    // Parse based on explicit section headers
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      
      if (lowerLine.includes('address') && lowerLine.includes('business')) {
        currentSection = 'business';
        // Extract the actual address part after the label
        const cleanLine = line.replace(/^[^\w]*(?:business\s*)?address\s*[:\-\s]*/i, '').trim();
        if (cleanLine) businessLines.push(cleanLine);
      } else if (lowerLine.includes('postal') && lowerLine.includes('address')) {
        currentSection = 'postal';
        // Extract the actual address part after the label
        const cleanLine = line.replace(/^[^\w]*postal\s*address\s*[:\-\s]*/i, '').trim();
        if (cleanLine) postalLines.push(cleanLine);
      } else if (currentSection === 'business') {
        businessLines.push(line);
      } else if (currentSection === 'postal') {
        postalLines.push(line);
      } else {
        // If no section is defined yet, assume it's business
        businessLines.push(line);
      }
    }
  } else {
    // No explicit labels, try to infer
    // Often the first part is business, second is postal, or they are separated by blank lines
    let foundBlankLine = false;
    
    for (const line of lines) {
      if (line === '') {
        foundBlankLine = true;
        continue;
      }
      
      if (!foundBlankLine) {
        businessLines.push(line);
      } else {
        postalLines.push(line);
      }
    }
    
    // If no blank line was found, assign all to business
    if (postalLines.length === 0 && businessLines.length > 0) {
      postalLines = [...businessLines];
    }
  }

  return {
    business: businessLines.length > 0 ? businessLines.join('\n') : undefined,
    postal: postalLines.length > 0 ? postalLines.join('\n') : undefined
  };
}

export async function POST(req: Request) {
  const body = await req.json();

  // Accept: AoA directly OR { data: array } OR array of objects (fallback)
  let rows: any = Array.isArray(body) ? body : body?.data;
  if (!Array.isArray(rows)) {
    return NextResponse.json(
      { error: "Expected array or { data: array }" },
      { status: 400 }
    );
  }

  // -------- Array-of-arrays path (preferred) --------
  if (Array.isArray(rows[0])) {
    const aoa = rows as any[][];
    const headerIdx = findHeaderRowIndex(aoa);
    if (headerIdx === -1) {
      return NextResponse.json(
        { imported: 0, note: "No header row detected in first 30 rows" },
        { status: 200 }
      );
    }

    const header = aoa[headerIdx] || [];
    const colMap = buildColMap(header);
    console.log("IMPORT header row index:", headerIdx);
    console.log("IMPORT mapped columns:", colMap);

    const mapped: any[] = [];
    for (let r = headerIdx + 1; r < aoa.length; r++) {
      const row = aoa[r] || [];
      const obj: Record<string, any> = {};
      for (const [colStr, field] of Object.entries(colMap)) {
        const col = Number(colStr);
        const val = row[col];
        
        switch (field) {
          case "membershipDate":
            obj.membershipDate = parseMaybeDate(val);
            break;
          case "age":
            obj.age = toInt(val);
            break;
          case "status":
            obj.status = toStatus(val);
            break;
          // Handle the combined address field
          default:
            obj[field] = toText(val);
        }
      }
      if (!isAllEmpty(obj)) {
        if (!obj.name) obj.name = "Unknown";
        mapped.push(obj);
      }
    }

    if (mapped.length === 0) {
      return NextResponse.json(
        { imported: 0, note: "No usable rows after header" },
        { status: 200 }
      );
    }

    const result = await prisma.contractor.createMany({
      data: mapped,
      skipDuplicates: false,
    });
    return NextResponse.json({ imported: result.count }, { status: 201 });
  }

  // -------- Fallback: array of objects with headers --------
  const objRows = rows as Array<Record<string, any>>;
  const firstKeys = Object.keys(objRows[0] || {});
  const emptyKeyRatio =
    firstKeys.filter((k) => k.startsWith("__EMPTY")).length /
    Math.max(firstKeys.length, 1);
  if (emptyKeyRatio > 0.5) {
    return NextResponse.json(
      {
        imported: 0,
        note:
          "Detected placeholder headers (__EMPTY...). Re-import using AoA (client header:1).",
      },
      { status: 200 }
    );
  }

  const normRow = (r: Record<string, any>) => {
    const o: Record<string, any> = {};
    for (const [k, v] of Object.entries(r)) o[norm(k)] = v;
    return o;
  };
  const pick = (nr: Record<string, any>, keys: string[]) => {
    for (const k of keys) {
      const v = nr[k];
      if (v !== undefined && v !== "") return v;
    }
    return undefined;
  };

  const mapped = objRows
  .map((r) => {
    const nr = normRow(r);
    const obj = {
      name: toText(pick(nr, targets.name)),
      gender: toText(pick(nr, targets.gender)),
      age: toInt(pick(nr, targets.age)),
      nationalId: toText(pick(nr, targets.nationalId)),
      membershipDate: parseMaybeDate(pick(nr, targets.membershipDate)),
      companyName: toText(pick(nr, targets.companyName)), // ✅ ADD THIS LINE
      companyLicense: toText(pick(nr, targets.companyLicense)),
      region: toText(pick(nr, targets.region)),
      coreBusiness: toText(pick(nr, targets.coreBusiness)),
      industryType: toText(pick(nr, targets.industryType)),
      status: toStatus(pick(nr, targets.status)) ?? "ACTIVE",
    } as any;

      // Handle combined address in object format
      const addressText = pick(nr, ["addressbusinesspostal", "address", "businessaddress", "postaladdress"]);
      if (addressText) {
        const parsedAddresses = parseCombinedAddress(String(addressText));
        obj.businessAddress = obj.businessAddress || parsedAddresses.business;
        obj.postalAddress = obj.postalAddress || parsedAddresses.postal;
        
        // Ensure at least one is set
        if (!obj.businessAddress && obj.postalAddress) {
          obj.businessAddress = obj.postalAddress;
        }
        if (!obj.postalAddress && obj.businessAddress) {
          obj.postalAddress = obj.businessAddress;
        }
      }

      if (!obj.name && !isAllEmpty(obj)) obj.name = "Unknown";
      return obj;
    })
    .filter((o) => !isAllEmpty(o));

  if (mapped.length === 0) {
    return NextResponse.json(
      { imported: 0, note: "No usable fields matched your headers" },
      { status: 200 }
    );
  }

  const result = await prisma.contractor.createMany({
    data: mapped,
    skipDuplicates: false,
  });
  return NextResponse.json({ imported: result.count }, { status: 201 });
}