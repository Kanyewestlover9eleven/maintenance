// src/features/reports/page.tsx
"use client";
import { useState, useEffect, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Typography,
  Paper,
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

// Types
type SummaryData = {
  totalMembers: number;
  activeMembers: number;
  avgAge: number;
  topRegion: string;
  topIndustry: string;
};

type BreakdownItem = { label: string; count: number };

export default function ReportsFeaturePage() {
  // Date range (default: last 2 years)
  const today = new Date().toISOString().slice(0, 10);
  const twoYearsAgo = new Date(new Date().setFullYear(new Date().getFullYear() - 2)).toISOString().slice(0, 10);

  const [from, setFrom] = useState<string>(twoYearsAgo);
  const [to, setTo] = useState<string>(today);
  const [region, setRegion] = useState<string>("");
  const [industry, setIndustry] = useState<string>("");

  // Fetch summary (KPIs)
  const { data: summary, isLoading: loadingSummary } = useQuery<SummaryData>({
    queryKey: ["report-summary", from, to, region, industry],
    queryFn: () =>
      fetch(
        `/api/reports/overview?from=${from}&to=${to}${
          region ? `&region=${encodeURIComponent(region)}` : ""
        }${industry ? `&industryType=${encodeURIComponent(industry)}` : ""}`
      )
        .then((r) => r.json())
        .then((j) => j.data),
  });

  // Fetch region breakdown
  const { data: regions = [], isLoading: loadingRegions } = useQuery<BreakdownItem[]>({
    queryKey: ["report-regions", from, to, region, industry],
    queryFn: () =>
      fetch(
        `/api/reports/aggregate?groupBy=region&from=${from}&to=${to}${
          region ? `&region=${encodeURIComponent(region)}` : ""
        }${industry ? `&industryType=${encodeURIComponent(industry)}` : ""}`
      )
        .then((r) => r.json())
        .then((j) => j.data),
  });

  // Fetch industry breakdown
  const { data: industries = [], isLoading: loadingIndustries } = useQuery<BreakdownItem[]>({
    queryKey: ["report-industries", from, to, region, industry],
    queryFn: () =>
      fetch(
        `/api/reports/aggregate?groupBy=industryType&from=${from}&to=${to}${
          region ? `&region=${encodeURIComponent(region)}` : ""
        }${industry ? `&industryType=${encodeURIComponent(industry)}` : ""}`
      )
        .then((r) => r.json())
        .then((j) => j.data),
  });

  const resetFilters = () => {
    setFrom(twoYearsAgo);
    setTo(today);
    setRegion("");
    setIndustry("");
  };

  const isLoading = loadingSummary || loadingRegions || loadingIndustries;

  // Fetch region/industry filters for dropdowns (optional but nice)
  const { data: allRegions = [], isLoading: loadingAllRegions } = useQuery<string[]>({
    queryKey: ["all-regions"],
    queryFn: () =>
      fetch("/api/reports/aggregate?groupBy=region")
        .then((r) => r.json())
        .then((j) => j.data.map((d: any) => d.label)),
  });

  const { data: allIndustries = [], isLoading: loadingAllIndustries } = useQuery<string[]>({
    queryKey: ["all-industries"],
    queryFn: () =>
      fetch("/api/reports/aggregate?groupBy=industryType")
        .then((r) => r.json())
        .then((j) => j.data.map((d: any) => d.label)),
  });

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box className="flex items-center justify-between py-4">
        <Typography variant="h4" fontWeight="bold" color="white">
          Reports
        </Typography>
        <Box display="flex" gap={2}>
          <Button variant="outlined" size="small" onClick={resetFilters}>
            Reset
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={() =>
              window.open(
                `/api/reports/export?from=${from}&to=${to}${
                  region ? `&region=${encodeURIComponent(region)}` : ""
                }${industry ? `&industryType=${encodeURIComponent(industry)}` : ""}`,
                "_blank"
              )
            }
          >
            Export Report
          </Button>
        </Box>
      </Box>

      {/* Filters - Clean, Compact, Properly Aligned */}
<Paper
  variant="outlined"
  sx={{
    p: 2,
    mb: 4,
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.08)",
  }}
>
  <Typography variant="subtitle1" fontWeight="bold" color="text.secondary" gutterBottom>
    Filter Membership Data
  </Typography>

  {/* Date Range Row */}
  <Box
    display="grid"
    gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }}
    gap={2}
    sx={{
      mb: 2,
      pb: 2,
      borderBottom: "1px solid rgba(255,255,255,0.08)",
    }}
  >
    <TextField
      label="From"
      type="date"
      value={from}
      onChange={(e) => setFrom(e.target.value)}
      InputLabelProps={{ shrink: true }}
      size="small"
      sx={{
        input: { color: "white" },
        "& .MuiOutlinedInput-root": {
          "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
          "&:hover fieldset": { borderColor: "rgba(255,255,255,0.4)" },
        },
      }}
    />
    <TextField
      label="To"
      type="date"
      value={to}
      onChange={(e) => setTo(e.target.value)}
      InputLabelProps={{ shrink: true }}
      size="small"
      sx={{
        input: { color: "white" },
        "& .MuiOutlinedInput-root": {
          "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
          "&:hover fieldset": { borderColor: "rgba(255,255,255,0.4)" },
        },
      }}
    />
  </Box>

  {/* Region & Industry Row */}
  <Box
    display="grid"
    gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }}
    gap={2}
    sx={{
      "& .MuiFormControl-root": {
        "& .MuiInputLabel-root": {
          color: "text.secondary",
          fontSize: "0.875rem",
          // 👇 Force shrink when value exists
          transform: "translate(14px, -9px) scale(0.75)",
          "&.Mui-focused": {
            transform: "translate(14px, -9px) scale(0.75)",
          },
          "&.Mui-shrink": {
            transform: "translate(14px, -9px) scale(0.75)",
          },
        },
        "& .MuiSelect-select": {
          color: "white",
          fontSize: "0.875rem",
          py: 0.75,
        },
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: "rgba(255,255,255,0.2)",
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "rgba(255,255,255,0.4)",
        },
      },
    }}
  >
    <FormControl size="small">
      <InputLabel
        htmlFor="region-select"
        sx={{
          // 👇 Always force shrink if value exists
          ...(region && { transform: "translate(14px, -9px) scale(0.75)" }),
        }}
      >
        Region
      </InputLabel>
      <Select
        id="region-select"
        value={region}
        onChange={(e) => setRegion(e.target.value as string)}
        label="Region"
        displayEmpty
        MenuProps={{
          PaperProps: {
            sx: {
              bgcolor: "rgba(30, 30, 50, 0.9)",
              color: "white",
              "& .MuiMenuItem-root": {
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              },
            },
          },
        }}
      >
        <MenuItem value="">All Regions</MenuItem>
        {regions
          .filter((r: BreakdownItem) => r.label && !["Unknown", "Other"].includes(r.label))
          .map((r: BreakdownItem) => (
            <MenuItem key={r.label} value={r.label}>
              {r.label} ({r.count})
            </MenuItem>
          ))}
      </Select>
    </FormControl>

    <FormControl size="small">
      <InputLabel
        htmlFor="industry-select"
        sx={{
          // 👇 Always force shrink if value exists
          ...(industry && { transform: "translate(14px, -9px) scale(0.75)" }),
        }}
      >
        Industry
      </InputLabel>
      <Select
        id="industry-select"
        value={industry}
        onChange={(e) => setIndustry(e.target.value as string)}
        label="Industry"
        displayEmpty
        MenuProps={{
          PaperProps: {
            sx: {
              bgcolor: "rgba(30, 30, 50, 0.9)",
              color: "white",
              "& .MuiMenuItem-root": {
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              },
            },
          },
        }}
      >
        <MenuItem value="">All Industries</MenuItem>
        {industries
          .filter((i: BreakdownItem) => i.label && !["Unknown", "Other"].includes(i.label))
          .slice(0, 10)
          .map((i: BreakdownItem) => (
            <MenuItem key={i.label} value={i.label}>
              {i.label} ({i.count})
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  </Box>
</Paper>

      {/* Key Metrics */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4, background: "rgba(255,255,255,0.02)" }}>
        <Typography variant="h6" fontWeight="bold" color="text.secondary" gutterBottom>
          Overview
        </Typography>
        {isLoading ? (
          <Typography color="text.secondary">Loading...</Typography>
        ) : (
          <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(5, 1fr)" }} gap={2} mt={2}>
            <MetricCard label="Total Members" value={summary?.totalMembers || 0} color="#6366F1" />
            <MetricCard label="Active" value={summary?.activeMembers || 0} color="#10B981" />
            <MetricCard label="Avg Age" value={summary?.avgAge ? summary.avgAge.toFixed(1) : "—"} color="#F59E0B" />
            <MetricCard label="Top Region" value={summary?.topRegion || "—"} color="#EF4444" />
            <MetricCard label="Top Industry" value={summary?.topIndustry || "—"} color="#8B5CF6" />
          </Box>
        )}
      </Paper>

      {/* Charts */}
      <Box display="grid" gridTemplateColumns={{ xs: "1fr", lg: "1fr 1fr" }} gap={4}>
        <Paper variant="outlined" sx={{ p: 3, background: "rgba(255,255,255,0.02)" }}>
          <Typography variant="h6" fontWeight="bold" color="text.secondary" gutterBottom>
            Regions ({regions.reduce((sum: any, r: { count: any; }) => sum + r.count, 0)} members)
          </Typography>
          {isLoading ? (
            <Typography color="text.secondary">Loading...</Typography>
          ) : regions.length === 0 ? (
            <Typography color="text.secondary">No data matches your filters.</Typography>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={regions.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" opacity={0.3} />
                <XAxis dataKey="label" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip cursor={{ fill: "rgba(100,100,255,0.1)" }} />
                <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 3, background: "rgba(255,255,255,0.02)" }}>
          <Typography variant="h6" fontWeight="bold" color="text.secondary" gutterBottom>
            Industries ({industries.reduce((sum: any, i: { count: any; }) => sum + i.count, 0)} members)
          </Typography>
          {isLoading ? (
            <Typography color="text.secondary">Loading...</Typography>
          ) : industries.length === 0 ? (
            <Typography color="text.secondary">No data matches your filters.</Typography>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={industries.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" opacity={0.3} />
                <XAxis dataKey="label" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip cursor={{ fill: "rgba(100,100,255,0.1)" }} />
                <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Paper>
      </Box>
    </Box>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2.5,
        textAlign: "center",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
        {label}
      </Typography>
      <Typography variant="h6" fontWeight="bold" color={color}>
        {value}
      </Typography>
    </Paper>
  );
}