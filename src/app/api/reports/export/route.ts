// src/app/api/reports/export/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import ExcelJS from "exceljs";
import { cleanRegion, cleanIndustry } from "@/lib/cleanData";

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
  const rawRegion = searchParams.get("region");
  const rawIndustry = searchParams.get("industryType");

  const ageMin = toInt(searchParams.get("ageMin"));
  const ageMax = toInt(searchParams.get("ageMax"));

  // Fetch all members in date range first
  const whereDate = from && to
    ? { membershipDate: { gte: from, lte: to } }
    : {};

  let members = await prisma.contractor.findMany({
    where: whereDate,
    select: {
      id: true,
      name: true,
      gender: true,
      age: true,
      nationalId: true,
      membershipDate: true,
      businessAddress: true,
      postalAddress: true,
      email: true,
      officePhone: true,
      mobilePhone: true,
      fax: true,
      website: true,
      companyLicenseNo: true,
      companyName: true,
      region: true,
      coreBusiness: true,
      industryType: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Apply filters in JavaScript using cleaned values
  if (status?.length) {
    members = members.filter(m => status.includes(m.status));
  }
  if (gender?.length) {
    members = members.filter(m => m.gender != null && gender.includes(m.gender));
  }
  if (rawRegion) {
    members = members.filter(m => cleanRegion(m.region) === cleanRegion(rawRegion));
  }
  if (rawIndustry) {
    members = members.filter(m => cleanIndustry(m.industryType) === cleanIndustry(rawIndustry));
  }
  if (ageMin != null) {
    members = members.filter(m => m.age != null && m.age >= ageMin);
  }
  if (ageMax != null) {
    members = members.filter(m => m.age != null && m.age <= ageMax);
  }

  return members;
}

function calculateSummary(members: any[]) {
  const total = members.length;
  const active = members.filter((m) => m.status === "ACTIVE").length;
  const inactive = members.filter((m) => m.status === "INACTIVE").length;
  const deceased = members.filter((m) => m.status === "DECEASED").length;
  const avgAge = total > 0 ? members.reduce((sum, m) => sum + (m.age || 0), 0) / total : 0;

  // Group by cleaned region
  const regionCounts: Record<string, number> = {};
  members.forEach((m) => {
    const r = cleanRegion(m.region);
    regionCounts[r] = (regionCounts[r] || 0) + 1;
  });
  const topRegion = total > 0 ? Object.entries(regionCounts).reduce(
    (a, b) => (b[1] > a[1] ? b : a),
    ["", 0]
  )[0] : "—";

  // Group by cleaned industry
  const industryCounts: Record<string, number> = {};
  members.forEach((m) => {
    const i = cleanIndustry(m.industryType);
    industryCounts[i] = (industryCounts[i] || 0) + 1;
  });
  const topIndustry = total > 0 ? Object.entries(industryCounts).reduce(
    (a, b) => (b[1] > a[1] ? b : a),
    ["", 0]
  )[0] : "—";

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
    workbook.creator = "DCCI Admin System";
    workbook.title = "DCCI Membership Report";
    workbook.subject = "Membership Analytics";
    
    // Summary Sheet
    const summarySheet = workbook.addWorksheet("Summary");
    summarySheet.columns = [
      { width: 35 }, { width: 25 }, { width: 35 }, { width: 25 }, { width: 35 }, { width: 25 },
    ];

    // Title
    summarySheet.mergeCells("A1:F1");
    const titleCell = summarySheet.getCell("A1");
    titleCell.value = "DCCI Membership Report";
    titleCell.font = { size: 24, bold: true, color: { argb: "FF000080" } };
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F2FF" } };
    titleCell.border = { bottom: { style: "thin" } };

    // Subtitle
    summarySheet.mergeCells("A2:F2");
    const subtitleCell = summarySheet.getCell("A2");
    subtitleCell.value = `Generated on ${new Date().toLocaleString()} | Filtered from ${searchParams.get("from") || "All"} to ${searchParams.get("to") || "All"}`;
    subtitleCell.font = { size: 10, italic: true };
    subtitleCell.alignment = { horizontal: "center" };

    // Filters
    summarySheet.mergeCells("A3:F3");
    const filtersCell = summarySheet.getCell("A3");
    filtersCell.value = `Filters: Region=${searchParams.get("region") || "All"}, Industry=${searchParams.get("industryType") || "All"}`;
    filtersCell.font = { size: 10, bold: true };
    filtersCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFE0B2" } };
    filtersCell.alignment = { wrapText: true };

    // KPI Headers
    const headers = ["Metric", "Value", "Metric", "Value", "Metric", "Value"];
    for (let i = 0; i < headers.length; i++) {
      const cell = summarySheet.getCell(5, i + 1);
      cell.value = headers[i];
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0070C0" } };
      cell.border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
      cell.alignment = { horizontal: "center" };
    }

    // KPI Data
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
      for (let col = 0; col < 6; col++) {
        const cell = summarySheet.getCell(row, col + 1);
        if (cell.value !== undefined) {
          cell.font = { size: 12 };
          cell.alignment = { horizontal: "center" };
          cell.border = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
          if (col % 2 === 1) {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } };
          }
        }
      }
    }

    // Top Regions Table
    const regionData = Object.entries(summary.regionCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    if (regionData.length > 0) {
      const regionStartRow = 10;
      summarySheet.mergeCells(`A${regionStartRow}:F${regionStartRow}`);
      summarySheet.getCell(`A${regionStartRow}`).value = "Top 10 Regions";
      summarySheet.getCell(`A${regionStartRow}`).font = { bold: true, size: 14 };
      summarySheet.getCell(`A${regionStartRow}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9E1F2" } };
      summarySheet.getCell(`A${regionStartRow}`).border = { bottom: { style: "thin" } };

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

    // Top Industries Table
    const industryData = Object.entries(summary.industryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    if (industryData.length > 0) {
      const industryStartRow = regionData.length > 0 ? 10 + 2 + regionData.length + 2 : 10;
      summarySheet.mergeCells(`A${industryStartRow}:F${industryStartRow}`);
      summarySheet.getCell(`A${industryStartRow}`).value = "Top 10 Industries";
      summarySheet.getCell(`A${industryStartRow}`).font = { bold: true, size: 14 };
      summarySheet.getCell(`A${industryStartRow}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9E1F2" } };
      summarySheet.getCell(`A${industryStartRow}`).border = { bottom: { style: "thin" } };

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

    // Member Data Sheet
    const dataSheet = workbook.addWorksheet("Member Data");
    dataSheet.columns = [
      { header: "ID", key: "id", width: 10 },
      { header: "Name", key: "name", width: 25 },
      { header: "Gender", key: "gender", width: 12 },
      { header: "Age", key: "age", width: 8 },
      { header: "National ID", key: "nationalId", width: 20 },
      { header: "Membership Date", key: "membershipDate", width: 18 },
      { header: "Company License No.", key: "companyLicenseNo", width: 20 },
      { header: "Business Address", key: "businessAddress", width: 35 },
      { header: "Postal Address", key: "postalAddress", width: 35 },
      { header: "Email", key: "email", width: 25 },
      { header: "Office Phone", key: "officePhone", width: 18 },
      { header: "Mobile Phone", key: "mobilePhone", width: 18 },
      { header: "Fax", key: "fax", width: 15 },
      { header: "Website", key: "website", width: 25 },
      { header: "Company License", key: "companyLicenseNo", width: 20 },
      { header: "Company Name", key: "companyName", width: 25 },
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

    dataSheet.autoFilter = { from: 'A1', to: 'V1' };
    dataSheet.views = [{ state: 'frozen', ySplit: 1 }];

    // Generate buffer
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
    return new NextResponse(`Export failed: ${error.message || 'Unknown error'}`, { status: 500 });
  }
}