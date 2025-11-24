// src/app/api/reports/export/route.ts
import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";
import ExcelJS from "exceljs";

export const runtime = "nodejs";
const prisma = new PrismaClient();

const toInt = (v: any) => (v === "" || v == null ? undefined : parseInt(String(v), 10));
const parseDate = (s?: string | null) => {
  if (!s) return undefined;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

async function fetchMembersForExport(searchParams: URLSearchParams) {
  const from = parseDate(searchParams.get("from"));
  const to = parseDate(searchParams.get("to"));

  const status = searchParams.get("status")?.split(",").filter(Boolean);
  const gender = searchParams.get("gender")?.split(",").filter(Boolean);
  const region = searchParams.get("region")?.split(",").filter(Boolean);
  const industryType = searchParams.get("industryType")?.split(",").filter(Boolean);

  const ageMin = toInt(searchParams.get("ageMin"));
  const ageMax = toInt(searchParams.get("ageMax"));

  const where: Prisma.ContractorWhereInput = {
    ...(from && to ? { membershipDate: { gte: from, lte: to } } : {}),
    ...(status?.length ? { status: { in: status as any } } : {}),
    ...(gender?.length ? { gender: { in: gender } } : {}),
    ...(region?.length ? { region: { in: region } } : {}),
    ...(industryType?.length ? { industryType: { in: industryType } } : {}),
    ...(ageMin != null || ageMax != null
      ? {
          age: {
            ...(ageMin != null ? { gte: ageMin } : {}),
            ...(ageMax != null ? { lte: ageMax } : {}),
          },
        }
      : {}),
  };

  const members = await prisma.contractor.findMany({
    where,
    select: {
      id: true,
      name: true,
      gender: true,
      age: true,
      nationalId: true,
      membershipDate: true,
      companyRegNo: true,
      businessAddress: true,
      postalAddress: true,
      email: true,
      officePhone: true,
      mobilePhone: true,
      fax: true,
      website: true,
      companyLicense: true,
      region: true,
      coreBusiness: true,
      industryType: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return members;
}

function calculateSummary(members: any[]) {
  const total = members.length;
  const active = members.filter((m) => m.status === "ACTIVE").length;
  const inactive = members.filter((m) => m.status === "INACTIVE").length;
  const deceased = members.filter((m) => m.status === "DECEASED").length;
  const avgAge = members.reduce((sum, m) => sum + (m.age || 0), 0) / total;

  // Group by region
  const regionCounts: Record<string, number> = {};
  members.forEach((m) => {
    regionCounts[m.region] = (regionCounts[m.region] || 0) + 1;
  });
  const topRegion = Object.entries(regionCounts).reduce(
    (a, b) => (b[1] > a[1] ? b : a),
    ["", 0]
  )[0];

  // Group by industry
  const industryCounts: Record<string, number> = {};
  members.forEach((m) => {
    industryCounts[m.industryType] = (industryCounts[m.industryType] || 0) + 1;
  });
  const topIndustry = Object.entries(industryCounts).reduce(
    (a, b) => (b[1] > a[1] ? b : a),
    ["", 0]
  )[0];

  return {
    total,
    active,
    inactive,
    deceased,
    avgAge: avgAge.toFixed(1),
    topRegion,
    topIndustry,
    regionCounts,
    industryCounts,
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  try {
    const members = await fetchMembersForExport(searchParams);
    const summary = calculateSummary(members);

    const workbook = new ExcelJS.Workbook();
    
    // --- FIX: Proper way to set document properties ---
    Object.assign(workbook.properties, {
      title: "DCCI Membership Report",
      subject: "Membership Analytics",
      creator: "DCCI Admin System",
      created: new Date(),
      modified: new Date(),
    });
    // --- END FIX ---

    // Set column widths for layout
    const summarySheet = workbook.addWorksheet("Summary");
    summarySheet.columns = [
      { width: 35 }, // A
      { width: 25 }, // B
      { width: 35 }, // C
      { width: 25 }, // D
      { width: 35 }, // E
      { width: 25 }, // F
    ];

    // Title Row (merged)
    summarySheet.mergeCells("A1:F1");
    const titleCell = summarySheet.getCell("A1");
    titleCell.value = "DCCI Membership Report";
    titleCell.font = { size: 24, bold: true, color: { argb: "FF000080" } }; // Dark blue
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F2FF" } }; // Light blue
    titleCell.border = { bottom: { style: "thin" } };

    // Subtitle row
    summarySheet.mergeCells("A2:F2");
    const subtitleCell = summarySheet.getCell("A2");
    subtitleCell.value = `Generated on ${new Date().toLocaleString()} | Filtered from ${searchParams.get("from") || "All"} to ${searchParams.get("to") || "All"}`;
    subtitleCell.font = { size: 10, italic: true };
    subtitleCell.alignment = { horizontal: "center" };

    // Filters row
    summarySheet.mergeCells("A3:F3");
    const filtersCell = summarySheet.getCell("A3");
    filtersCell.value = `Filters Applied: Status=${searchParams.get("status") || "None"}, Region=${searchParams.get("region") || "None"}, Industry=${searchParams.get("industryType") || "None"}`;
    filtersCell.font = { size: 10, bold: true, color: { argb: "FF000000" } };
    filtersCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFE0B2" } }; // Light orange
    filtersCell.alignment = { wrapText: true };

    // Add KPI Grid (2x3 layout) - Properly labeled
    // Row 5: Headers
    summarySheet.getCell("A5").value = "Metric";
    summarySheet.getCell("B5").value = "Value";
    summarySheet.getCell("C5").value = "Metric";
    summarySheet.getCell("D5").value = "Value";
    summarySheet.getCell("E5").value = "Metric";
    summarySheet.getCell("F5").value = "Value";

    // Style headers
    for (let col of ["A5", "B5", "C5", "D5", "E5", "F5"]) {
      const cell = summarySheet.getCell(col);
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0070C0" } }; // Blue header
      cell.border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
      cell.alignment = { horizontal: "center" };
    }

    // Row 6: Data
    summarySheet.getCell("A6").value = "Total Members";
    summarySheet.getCell("B6").value = summary.total;
    summarySheet.getCell("C6").value = "Active Members";
    summarySheet.getCell("D6").value = summary.active;
    summarySheet.getCell("E6").value = "Average Age";
    summarySheet.getCell("F6").value = summary.avgAge;

    summarySheet.getCell("A7").value = "Inactive Members";
    summarySheet.getCell("B7").value = summary.inactive;
    summarySheet.getCell("C7").value = "Deceased Members";
    summarySheet.getCell("D7").value = summary.deceased;
    summarySheet.getCell("E7").value = "Top Region";
    summarySheet.getCell("F7").value = summary.topRegion;

    summarySheet.getCell("A8").value = "Top Industry";
    summarySheet.getCell("B8").value = summary.topIndustry;

    // Style data cells
    for (let row = 6; row <= 8; row++) {
      for (let col of ["A", "B", "C", "D", "E", "F"]) {
        const cell = summarySheet.getCell(`${col}${row}`);
        if (cell.value !== undefined) {
          cell.font = { size: 12 };
          cell.alignment = { horizontal: "center" };
          cell.border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
          if (col === "B" || col === "D" || col === "F") {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } }; // Light gray for values
          }
        }
      }
    }

    // Add Top Regions Table
    const regionData = Object.entries(summary.regionCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10); // Top 10 regions

    if (regionData.length > 0) {
      const regionStartRow = 10;
      summarySheet.mergeCells(`A${regionStartRow}:F${regionStartRow}`);
      const regionTitleCell = summarySheet.getCell(`A${regionStartRow}`);
      regionTitleCell.value = "Top 10 Regions by Member Count";
      regionTitleCell.font = { bold: true, size: 14 };
      regionTitleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9E1F2" } }; // Light blue
      regionTitleCell.border = { bottom: { style: "thin" } };

      summarySheet.getCell(`A${regionStartRow + 1}`).value = "Region";
      summarySheet.getCell(`B${regionStartRow + 1}`).value = "Count";
      summarySheet.getCell(`A${regionStartRow + 1}`).font = { bold: true };
      summarySheet.getCell(`B${regionStartRow + 1}`).font = { bold: true };

      regionData.forEach((d, i) => {
        const row = regionStartRow + 2 + i;
        summarySheet.getCell(`A${row}`).value = d[0];
        summarySheet.getCell(`B${row}`).value = d[1];
        summarySheet.getCell(`A${row}`).border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
        summarySheet.getCell(`B${row}`).border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
      });
    }

    // Add Top Industries Table
    const industryData = Object.entries(summary.industryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10); // Top 10 industries

    if (industryData.length > 0) {
      const industryStartRow = regionData.length > 0 ? 10 + 2 + regionData.length + 2 : 10;
      summarySheet.mergeCells(`A${industryStartRow}:F${industryStartRow}`);
      const industryTitleCell = summarySheet.getCell(`A${industryStartRow}`);
      industryTitleCell.value = "Top 10 Industries by Member Count";
      industryTitleCell.font = { bold: true, size: 14 };
      industryTitleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9E1F2" } }; // Light blue
      industryTitleCell.border = { bottom: { style: "thin" } };

      summarySheet.getCell(`A${industryStartRow + 1}`).value = "Industry";
      summarySheet.getCell(`B${industryStartRow + 1}`).value = "Count";
      summarySheet.getCell(`A${industryStartRow + 1}`).font = { bold: true };
      summarySheet.getCell(`B${industryStartRow + 1}`).font = { bold: true };

      industryData.forEach((d, i) => {
        const row = industryStartRow + 2 + i;
        summarySheet.getCell(`A${row}`).value = d[0];
        summarySheet.getCell(`B${row}`).value = d[1];
        summarySheet.getCell(`A${row}`).border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
        summarySheet.getCell(`B${row}`).border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
      });
    }

    // Add separator before data sheet
    const separatorRow = Math.max(
      10 + 2 + regionData.length + 2,
      10 + 2 + industryData.length + 2,
      12 // minimum
    );
    summarySheet.mergeCells(`A${separatorRow}:F${separatorRow}`);
    const separatorCell = summarySheet.getCell(`A${separatorRow}`);
    separatorCell.value = "--- DATA SHEET BELOW ---";
    separatorCell.font = { bold: true, italic: true, color: { argb: "FF808080" } };
    separatorCell.alignment = { horizontal: "center" };
    separatorCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } };
    separatorCell.border = { top: { style: "thin" }, bottom: { style: "thin" } };

    // --- SHEET 2: DATA ---
    const dataSheet = workbook.addWorksheet("Member Data");

    dataSheet.columns = [
      { header: "ID", key: "id", width: 10 },
      { header: "Name", key: "name", width: 25 },
      { header: "Gender", key: "gender", width: 12 },
      { header: "Age", key: "age", width: 8 },
      { header: "National ID", key: "nationalId", width: 20 },
      { header: "Membership Date", key: "membershipDate", width: 18 },
      { header: "Company Reg No.", key: "companyRegNo", width: 20 },
      { header: "Business Address", key: "businessAddress", width: 35 },
      { header: "Postal Address", key: "postalAddress", width: 35 },
      { header: "Email", key: "email", width: 25 },
      { header: "Office Phone", key: "officePhone", width: 18 },
      { header: "Mobile Phone", key: "mobilePhone", width: 18 },
      { header: "Fax", key: "fax", width: 15 },
      { header: "Website", key: "website", width: 25 },
      { header: "Company License", key: "companyLicense", width: 20 },
      { header: "Region", key: "region", width: 15 },
      { header: "Core Business", key: "coreBusiness", width: 30 },
      { header: "Industry Type", key: "industryType", width: 20 },
      { header: "Status", key: "status", width: 12 },
      { header: "Created At", key: "createdAt", width: 20 },
      { header: "Updated At", key: "updatedAt", width: 20 },
    ];

    dataSheet.addRows(
      members.map((m) => ({
        ...m,
        membershipDate: m.membershipDate ? new Date(m.membershipDate).toLocaleDateString() : "",
        createdAt: m.createdAt ? new Date(m.createdAt).toLocaleString() : "",
        updatedAt: m.updatedAt ? new Date(m.updatedAt).toLocaleString() : "",
      }))
    );

    dataSheet.autoFilter = { from: 'A1', to: `U${dataSheet.rowCount}` };
    dataSheet.views = [{ state: 'frozen', ySplit: 1 }];

    // Write to buffer
    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="dcci-members-report-${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    });
  } catch (error: any) {
    console.error("Export error:", error);
    return new NextResponse(`Failed to generate export: ${error.message || 'Unknown error'}`, { status: 500 });
  }
}