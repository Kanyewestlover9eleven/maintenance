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
  Collapse,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

type AggRow = { label: string; count: number };
type TSRow = { date: string; count: number };

const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#3B82F6", "#14B8A6", "#F472B6"];
const fmt = (n: number) => n.toLocaleString();

const todayStr = new Date().toISOString().slice(0, 10);
const ytdStr = new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10);

export default function ReportsFeaturePage() {
  const qc = useQueryClient();

  // Controls
  const [from, setFrom] = useState<string>(ytdStr);
  const [to, setTo] = useState<string>(todayStr);
  const [groupBy, setGroupBy] = useState<"region" | "industryType" | "gender" | "status" | "ageBand">("region");
  const [chart, setChart] = useState<"bar" | "pie">("bar");
  const [granularity, setGranularity] = useState<"day" | "month" | "year">("month");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Filters
  const [status, setStatus] = useState<string[]>([]);
  const [gender, setGender] = useState<string[]>([]);
  const [region, setRegion] = useState<string[]>([]);
  const [industry, setIndustry] = useState<string[]>([]);
  const [ageMin, setAgeMin] = useState<string>("");
  const [ageMax, setAgeMax] = useState<string>("");

  const qs = useMemo(() => {
    const p = new URLSearchParams();
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    p.set("groupBy", groupBy);
    if (status.length) p.set("status", status.join(","));
    if (gender.length) p.set("gender", gender.join(","));
    if (region.length) p.set("region", region.join(","));
    if (industry.length) p.set("industryType", industry.join(","));
    if (ageMin) p.set("ageMin", ageMin);
    if (ageMax) p.set("ageMax", ageMax);
    return p.toString();
  }, [from, to, groupBy, status, gender, region, industry, ageMin, ageMax]);

  const { data: agg = [], isLoading: aggLoading } = useQuery<AggRow[]>({
    queryKey: ["report-aggregate", qs],
    queryFn: () => fetch(`/api/reports/aggregate?${qs}`).then((r) => r.json()).then((j) => j.data),
  });

  const { data: ts = [], isLoading: tsLoading } = useQuery<TSRow[]>({
    queryKey: ["report-timeseries", from, to, granularity],
    queryFn: () =>
      fetch(`/api/reports/timeseries?from=${from}&to=${to}&granularity=${granularity}`)
        .then((r) => r.json())
        .then((j) => j.data),
  });

  // Derived
  const total = useMemo(() => agg.reduce((s, a) => s + (a?.count ?? 0), 0), [agg]);
  const top = useMemo(() => agg.slice().sort((a, b) => b.count - a.count)[0], [agg]);

  const activeChips = [
    ...status.map((v) => ({ k: "Status", v })),
    ...region.map((v) => ({ k: "Region", v })),
    ...industry.map((v) => ({ k: "Industry", v })),
    ...(showAdvanced ? gender.map((v) => ({ k: "Gender", v })) : []),
    ...(showAdvanced && ageMin ? [{ k: "Age ≥", v: ageMin }] : []),
    ...(showAdvanced && ageMax ? [{ k: "Age ≤", v: ageMax }] : []),
  ];

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["report-aggregate"] });
    qc.invalidateQueries({ queryKey: ["report-timeseries"] });
  };

  return (
    <Box className="space-y-6" sx={{ p: 3 }}>
      {/* Page header */}
      <Box className="flex items-center justify-between py-2">
        <Typography variant="h4" fontWeight="bold">Membership Reports</Typography>
        <div className="flex gap-2">
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setFrom(ytdStr);
              setTo(todayStr);
              setGroupBy("region");
              setChart("bar");
              setGranularity("month");
              setStatus([]);
              setGender([]);
              setRegion([]);
              setIndustry([]);
              setAgeMin("");
              setAgeMax("");
              refresh();
            }}
            sx={{ textTransform: "none" }}
          >
            Reset Filters
          </Button>
          <Button 
            variant="contained" 
            size="small"
            onClick={() => window.open(`/api/reports/export?${qs}`, "_blank")}
            sx={{ 
              textTransform: "none",
              bgcolor: "success.main",
              "&:hover": { bgcolor: "success.dark" }
            }}
          >
            Export CSV
          </Button>
        </div>
      </Box>

      {/* KPI Summary Cards */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, bgcolor: 'background.paper' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Total Members
            </Typography>
            <Typography variant="h3" fontWeight="bold" color="primary.main">
              {fmt(total)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {from || "—"} to {to || "—"}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, bgcolor: 'background.paper' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Top Category
            </Typography>
            <Typography variant="h5" fontWeight="medium">
              {top ? `${top.label}` : "—"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {top ? fmt(top.count) : "No data"}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', boxShadow: 1, bgcolor: 'background.paper' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Grouped By
            </Typography>
            <Typography variant="h5" fontWeight="medium" textTransform="capitalize">
              {groupBy}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {agg.length} categories
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filter Panel */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1, bgcolor: 'background.paper' }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Filter Options
        </Typography>

        <Grid container spacing={3}>
          {/* Date Range */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              label="Start Date"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              label="End Date"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              size="small"
            />
          </Grid>

          {/* Group By */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Group Data By</InputLabel>
              <Select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as any)}
                label="Group Data By"
              >
                <MenuItem value="region">Region</MenuItem>
                <MenuItem value="industryType">Industry</MenuItem>
                <MenuItem value="gender">Gender</MenuItem>
                <MenuItem value="status">Status</MenuItem>
                <MenuItem value="ageBand">Age Group</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Chart Type */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
          </Grid>

          {/* Time Granularity */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
          </Grid>

          {/* Quick Actions */}
          <Grid size={{ xs: 12, sm: 6, md: 9 }} className="flex items-end gap-2">
            <Tooltip title="Show data from the start of this month to today">
              <Button
                size="small"
                variant={from === new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10) ? "contained" : "outlined"}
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
          </Grid>

          {/* Main Filters */}
          <Grid size={{ xs: 12, md: 4 }}>
            <TagInput
              label="Filter by Status"
              value={status}
              onChange={setStatus}
              placeholder="e.g., ACTIVE, INACTIVE"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TagInput
              label="Filter by Region"
              value={region}
              onChange={setRegion}
              placeholder="e.g., Kuching, Miri"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TagInput
              label="Filter by Industry"
              value={industry}
              onChange={setIndustry}
              placeholder="e.g., Construction, Oil & Gas"
            />
          </Grid>

          {/* Advanced Filters Toggle */}
          <Grid size={{ xs: 12 }}>
            <Button
              size="small"
              onClick={() => setShowAdvanced((v) => !v)}
              sx={{ textTransform: 'none', fontWeight: 'medium' }}
            >
              {showAdvanced ? "Hide Advanced Filters" : "Show Advanced Filters"}
            </Button>
          </Grid>

          {/* Advanced Filters */}
          <Collapse in={showAdvanced} unmountOnExit>
            <Grid container spacing={2} sx={{ width: '100%', px: 2, pb: 2 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TagInput
                  label="Filter by Gender"
                  value={gender}
                  onChange={setGender}
                  placeholder="e.g., M, F"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  label="Minimum Age"
                  type="number"
                  value={ageMin}
                  onChange={(e) => setAgeMin(e.target.value)}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  label="Maximum Age"
                  type="number"
                  value={ageMax}
                  onChange={(e) => setAgeMax(e.target.value)}
                  fullWidth
                  size="small"
                />
              </Grid>
            </Grid>
          </Collapse>

          {/* Active Filters */}
          {activeChips.length > 0 && (
            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Active Filters
              </Typography>
              <div className="flex flex-wrap gap-1">
                {activeChips.map((c, i) => (
                  <Chip key={`${c.k}-${c.v}-${i}`} label={`${c.k}: ${c.v}`} size="small" />
                ))}
                <Button
                  size="small"
                  onClick={() => {
                    setStatus([]); setGender([]); setRegion([]); setIndustry([]); setAgeMin(""); setAgeMax("");
                  }}
                  sx={{ textTransform: "none" }}
                >
                  Clear All
                </Button>
              </div>
            </Grid>
          )}
        </Grid>
      </Paper>

      {/* Charts Section */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 6 }}>
          {/* Aggregate Chart */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1, height: '100%', bgcolor: 'background.paper' }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Data Breakdown by {groupBy}
            </Typography>
            {aggLoading ? (
              <Typography>Loading chart data...</Typography>
            ) : agg.length === 0 ? (
              <Typography color="text.secondary">No data matches your current filters.</Typography>
            ) : chart === "bar" ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={agg}>
                  <XAxis dataKey="label" angle={-45} textAnchor="end" height={80} />
                  <YAxis allowDecimals={false} />
                  <ReTooltip />
                  <Bar dataKey="count" name="Count" fill="#6366F1" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie 
                    data={agg} 
                    dataKey="count" 
                    nameKey="label" 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={100} 
                    label
                  >
                    {agg.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <ReTooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          {/* Time Series Chart */}
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, boxShadow: 1, height: '100%', bgcolor: 'background.paper' }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Registration Trends Over Time
            </Typography>
            {tsLoading ? (
              <Typography>Loading time series data...</Typography>
            ) : ts.length === 0 ? (
              <Typography color="text.secondary">No registrations recorded in this period.</Typography>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={ts}>
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <ReTooltip />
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
        </Grid>
      </Grid>
    </Box>
  );
}

/* --- Local TagInput (chips + CSV input) --------------------- */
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