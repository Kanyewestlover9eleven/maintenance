// src/features/reports/page.tsx
"use client";
export const dynamic = "force-dynamic";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Typography,
  Paper,
  Box,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  Divider,
  Tooltip,
  Stack,
} from "@mui/material";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip, // Renamed import to avoid conflict with MUI Tooltip
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  RadarChart,
  Radar,
  PolarAngleAxis,
  PolarGrid,
} from "recharts";

// Define types for API responses
type AggRow = {
  label: string;
  count: number;
  totalAge?: number; // For calculating average age per group
};
type TSRow = { date: string; count: number };
type OverviewData = {
  totalMembers: number;
  newRegistrations: number;
  activeCount: number;
  inactiveCount: number;
  deceasedCount: number;
  avgAge: number;
  topRegion: string;
  topIndustry: string;
};

const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#3B82F6", "#14B8A6", "#F472B6"];
const fmt = (n: number) => n.toLocaleString();
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const todayStr = new Date().toISOString().slice(0, 10);
const ytdStr = new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10);

export default function ReportsFeaturePage() {
  const qc = useQueryClient();

  // Controls
  const [from, setFrom] = useState<string>(ytdStr);
  const [to, setTo] = useState<string>(todayStr);
  const [groupBy, setGroupBy] = useState<"region" | "industryType" | "gender" | "status">("region");
  const [chart, setChart] = useState<"bar" | "pie">("bar");
  const [granularity, setGranularity] = useState<"day" | "month" | "year">("month");

  // Filters
  const [status, setStatus] = useState<string[]>([]);
  const [gender, setGender] = useState<string[]>([]);
  const [region, setRegion] = useState<string[]>([]);
  const [industry, setIndustry] = useState<string[]>([]);

  const qs = useMemo(() => {
    const p = new URLSearchParams();
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    p.set("groupBy", groupBy);
    if (status.length) p.set("status", status.join(","));
    if (gender.length) p.set("gender", gender.join(","));
    if (region.length) p.set("region", region.join(","));
    if (industry.length) p.set("industryType", industry.join(","));
    return p.toString();
  }, [from, to, groupBy, status, gender, region, industry]);

  // Fetch enhanced overview data
  const { data: overview, isLoading: overviewLoading } = useQuery<OverviewData>({
    queryKey: ["report-overview", from, to],
    queryFn: () =>
      fetch(`/api/reports/overview?from=${from}&to=${to}`).then((r) => r.json()).then((j) => j.data),
  });

  // Fetch detailed aggregate data
  const { data: agg = [], isLoading: aggLoading } = useQuery<AggRow[]>({
    queryKey: ["report-aggregate", qs],
    queryFn: () =>
      fetch(`/api/reports/aggregate?${qs}`).then((r) => r.json()).then((j) => j.data),
  });

  // Fetch time series data
  const { data: ts = [], isLoading: tsLoading } = useQuery<TSRow[]>({
    queryKey: ["report-timeseries", from, to, granularity],
    queryFn: () =>
      fetch(
        `/api/reports/timeseries?from=${from}&to=${to}&granularity=${granularity}`
      )
        .then((r) => r.json())
        .then((j) => j.data),
  });

  // Derived Metrics
  const total = useMemo(() => agg.reduce((s, a) => s + (a?.count ?? 0), 0), [agg]);
  const top = useMemo(() => agg.slice().sort((a, b) => b.count - a.count)[0], [agg]);

  // Calculate average age per group
  const withAvgAge = useMemo(() => {
    return agg.map((item) => ({
      ...item,
      avgAge: item.totalAge && item.count ? (item.totalAge / item.count).toFixed(1) : "N/A",
    }));
  }, [agg]);

  // Refresh function
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["report-overview"] });
    qc.invalidateQueries({ queryKey: ["report-aggregate"] });
    qc.invalidateQueries({ queryKey: ["report-timeseries"] });
  };

  // Reset filters
  const resetFilters = () => {
    setFrom(ytdStr);
    setTo(todayStr);
    setGroupBy("region");
    setChart("bar");
    setGranularity("month");
    setStatus([]);
    setGender([]);
    setRegion([]);
    setIndustry([]);
    refresh();
  };

  return (
    <Box className="space-y-6" sx={{ p: 3 }}>
      {/* Page Header */}
      <Box className="flex items-center justify-between py-2">
        <Typography variant="h4" fontWeight="bold">
          Membership Analytics Dashboard
        </Typography>
        <div className="flex gap-2">
          <Button
            variant="outlined"
            size="small"
            onClick={resetFilters}
            sx={{ textTransform: "none" }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={() => window.open(`/api/reports/export-raw?${qs}`, "_blank")}
            sx={{
              textTransform: "none",
              bgcolor: "success.main",
              "&:hover": { bgcolor: "success.dark" },
            }}
          >
            Export Full Report
          </Button>
        </div>
      </Box>

      {/* KPI Summary Cards - Now More Informative */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, flex: 1 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Total Members
          </Typography>
          <Typography variant="h3" fontWeight="bold" color="primary.main">
            {fmt(overview?.totalMembers || 0)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {overview?.newRegistrations || 0} new this period
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, flex: 1 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Active Members
          </Typography>
          <Typography variant="h3" fontWeight="bold" color="success.main">
            {fmt(overview?.activeCount || 0)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {pct((overview?.activeCount || 0) / (overview?.totalMembers || 1))} of total
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, flex: 1 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Average Age
          </Typography>
          <Typography variant="h3" fontWeight="bold" color="warning.main">
            {overview?.avgAge?.toFixed(1) || "—"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Across all members
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, flex: 1 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Top Region
          </Typography>
          <Typography variant="h4" fontWeight="bold">
            {overview?.topRegion || "—"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {overview?.topIndustry || "—"} is top industry
          </Typography>
        </Paper>
      </Stack>

      {/* Filter Panel */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Filter Options
        </Typography>
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <TextField
              label="Start Date"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              size="small"
            />
            <TextField
              label="End Date"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              size="small"
            />
            <FormControl fullWidth size="small">
              <InputLabel>Group By</InputLabel>
              <Select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as any)}
                label="Group By"
              >
                <MenuItem value="region">Region</MenuItem>
                <MenuItem value="industryType">Industry</MenuItem>
                <MenuItem value="gender">Gender</MenuItem>
                <MenuItem value="status">Status</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Display As</InputLabel>
              <Select
                value={chart}
                onChange={(e) => setChart(e.target.value as any)}
                label="Display As"
              >
                <MenuItem value="bar">Bar Chart</MenuItem>
                <MenuItem value="pie">Pie Chart</MenuItem>
              </Select>
            </FormControl>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="end">
            <FormControl fullWidth size="small">
              <InputLabel>Time Interval</InputLabel>
              <Select
                value={granularity}
                onChange={(e) => setGranularity(e.target.value as any)}
                label="Time Interval"
              >
                <MenuItem value="day">Daily</MenuItem>
                <MenuItem value="month">Monthly</MenuItem>
                <MenuItem value="year">Yearly</MenuItem>
              </Select>
            </FormControl>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Tooltip title="Show data from the start of this month to today">
                <Button
                  size="small"
                  variant={
                    from === new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10)
                      ? "contained"
                      : "outlined"
                  }
                  onClick={() => {
                    const d = new Date();
                    const mStart = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
                    setFrom(mStart);
                    setTo(todayStr);
                  }}
                  sx={{ textTransform: "none" }}
                >
                  This Month
                </Button>
              </Tooltip>
              <Tooltip title="Show data from January 1st to today">
                <Button
                  size="small"
                  variant={from === ytdStr && to === todayStr ? "contained" : "outlined"}
                  onClick={() => { setFrom(ytdStr); setTo(todayStr); }}
                  sx={{ textTransform: "none" }}
                >
                  Year to Date
                </Button>
              </Tooltip>
              <Tooltip title="Show all available data">
                <Button
                  size="small"
                  variant={!from && !to ? "contained" : "outlined"}
                  onClick={() => { setFrom(""); setTo(""); }}
                  sx={{ textTransform: "none" }}
                >
                  All Time
                </Button>
              </Tooltip>
              <Button size="small" variant="outlined" onClick={refresh} sx={{ textTransform: "none" }}>
                Refresh
              </Button>
            </Stack>
          </Stack>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            <TagInput
              label="Filter by Status"
              value={status}
              onChange={setStatus}
              placeholder="e.g., ACTIVE, INACTIVE"
            />
            <TagInput
              label="Filter by Region"
              value={region}
              onChange={setRegion}
              placeholder="e.g., Kuching, Miri"
            />
            <TagInput
              label="Filter by Industry"
              value={industry}
              onChange={setIndustry}
              placeholder="e.g., Construction, Oil & Gas"
            />
          </Stack>
        </Stack>
      </Paper>

      {/* Charts Section */}
      <Stack spacing={3}>
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} height={{ lg: 480 }}>
          {/* Aggregate Chart */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1, flex: 1 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Data Breakdown by {groupBy.charAt(0).toUpperCase() + groupBy.slice(1)}
            </Typography>
            {aggLoading ? (
              <Typography>Loading chart data...</Typography>
            ) : agg.length === 0 ? (
              <Typography color="text.secondary">No data matches your current filters.</Typography>
            ) : chart === "bar" ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={withAvgAge} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" angle={-45} textAnchor="end" height={80} />
                  <YAxis yAxisId="left" orientation="left" stroke="#6366F1" label={{ value: 'Count', position: 'insideLeft', angle: -90, offset: 10 }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#F59E0B" label={{ value: 'Avg Age', position: 'insideRight', angle: 90, offset: 10 }} />
                  <RechartsTooltip formatter={(value, name) => name === 'avgAge' ? `${value} years` : fmt(value as number)} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" name="Count" fill="#6366F1" />
                  <Line yAxisId="right" type="monotone" dataKey="avgAge" name="Average Age" stroke="#F59E0B" strokeWidth={2} dot={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={agg}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    // --- CORRECTED LABEL FUNCTION ---
                    label={(entry) => `${entry.label} (${pct(entry.percent ?? 0)})`}
                    // --- END CORRECTED LABEL FUNCTION ---
                  >
                    {agg.map((_, i) => (
                      <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value) => fmt(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Paper>
          {/* Time Series Chart */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1, flex: 1 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Registration Trends
            </Typography>
            {tsLoading ? (
              <Typography>Loading trend data...</Typography>
            ) : ts.length === 0 ? (
              <Typography color="text.secondary">No registrations recorded in this period.</Typography>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <RechartsTooltip formatter={(value) => `${fmt(value as number)} registrations`} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name="Registrations"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Stack>

        {/* Additional Insightful Charts */}
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} height={{ lg: 480 }}>
          {/* Top Regions Table */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1, flex: 1 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Top 10 Categories by Member Count
            </Typography>
            <Stack spacing={1} divider={<Divider flexItem />}>
              {withAvgAge.slice(0, 10).map((item) => (
                <Box key={item.label} display="flex" justifyContent="space-between" alignItems="center">
                  <Typography>{item.label}</Typography>
                  <Stack direction="row" spacing={2}>
                    <Typography variant="body2" color="text.secondary">{fmt(item.count)} members</Typography>
                    <Typography variant="body2" color="text.secondary">Avg Age: {item.avgAge}</Typography>
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Stack>
      </Stack>
    </Box>
  );
}

function TagInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [raw, setRaw] = useState(value.join(", "));
  return (
    <div>
      <TextField
        label={label}
        value={raw}
        onChange={(e) => {
          const v = e.target.value;
          setRaw(v);
          const parts = v
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          onChange(parts);
        }}
        placeholder={placeholder}
        fullWidth
        size="small"
      />
      {value.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {value.map((v) => (
            <Chip key={`${label}-${v}`} label={v} size="small" />
          ))}
        </div>
      )}
    </div>
  );
}