// src/app/features/blast/page.tsx
"use client";
import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Snackbar,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Checkbox,
  FormHelperText,
  Skeleton,
} from "@mui/material";

export default function BlastPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("Hi {name},\n\n");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  
  const [regions, setRegions] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [genders, setGenders] = useState<string[]>([]);
  
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  // Fetch dynamic options
  const [regionOptions, setRegionOptions] = useState<string[]>([]);
  const [industryOptions, setIndustryOptions] = useState<string[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [regionRes, industryRes] = await Promise.all([
          fetch("/api/reports/aggregate?groupBy=region"),
          fetch("/api/reports/aggregate?groupBy=industryType")
        ]);

        const regionData = await regionRes.json();
        const industryData = await industryRes.json();

        const regions = regionData.data
          .map((r: any) => r.label)
          .filter((label: string) => label && !["Unknown", "Other"].includes(label))
          .sort();

        const industries = industryData.data
          .map((i: any) => i.label)
          .filter((label: string) => label && !["Unknown", "Other"].includes(label))
          .sort();

        setRegionOptions(regions);
        setIndustryOptions(industries);
      } catch (err) {
        console.error("Failed to fetch filter options", err);
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  // Fetch preview count
  useEffect(() => {
    const updatePreview = async () => {
      // If no filters, show total active members
      const hasFilters = regions.length > 0 || industries.length > 0 || genders.length > 0;

      setIsPreviewLoading(true);
      try {
        const payload = hasFilters ? { regions, industries, genders } : {};
        const res = await fetch("/api/blast/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        setPreviewCount(data.count || 0);
      } catch (err) {
        console.error("Preview error:", err);
        setPreviewCount(0);
      } finally {
        setIsPreviewLoading(false);
      }
    };

    updatePreview();
  }, [regions, industries, genders]);

  const send = async () => {
    try {
      if (!subject.trim()) throw new Error("Subject is required");
      if (!body.trim()) throw new Error("Message body is required");

      setLoading(true);

      const hasFilters = regions.length > 0 || industries.length > 0 || genders.length > 0;
      const payload = {
        subject,
        body,
        ...(hasFilters ? { regions, industries, genders } : {}),
      };

      const res = await fetch("/api/blast/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Send failed");

      setToast({
        type: "success",
        msg: `Email blast sent! ${result.processed ? `(${result.processed} recipients)` : ""}`,
      });
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Failed to send" });
    } finally {
      setLoading(false);
    }
  };

  const renderMultiSelect = (
    label: string,
    value: string[],
    onChange: (value: string[]) => void,
    options: string[],
    loading: boolean = false
  ) => (
    <FormControl fullWidth margin="normal">
      <InputLabel>{label}</InputLabel>
      {loading ? (
        <Skeleton height={56} />
      ) : (
        <Select
          multiple
          value={value}
          onChange={(e) => onChange(e.target.value as string[])}
          renderValue={(selected) => 
            selected.length === 0 ? `Select ${label}` : `${selected.length} selected`
          }
          MenuProps={{
            PaperProps: {
              style: { maxHeight: 300 },
            },
          }}
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              <Checkbox checked={value.indexOf(option) > -1} />
              {option}
            </MenuItem>
          ))}
        </Select>
      )}
      {!loading && value.length > 0 && (
        <FormHelperText>{value.join(', ')}</FormHelperText>
      )}
    </FormControl>
  );

  const hasFilters = regions.length > 0 || industries.length > 0 || genders.length > 0;

  return (
    <Box className="max-w-4xl mx-auto p-6 space-y-6">
      <Typography variant="h4" fontWeight="bold">Email Campaign Manager</Typography>

      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight="medium" gutterBottom>
          Recipient Selection
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {hasFilters 
            ? "Email will be sent to members matching the selected filters below." 
            : "No filters applied – email will be sent to all active members with email addresses."}
        </Typography>

        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderMultiSelect("Regions", regions, setRegions, regionOptions, loadingOptions)}
          {renderMultiSelect("Industries", industries, setIndustries, industryOptions, loadingOptions)}
          {renderMultiSelect("Gender", genders, setGenders, ["M", "F"])}
        </Box>

        <Typography variant="body2" color="text.secondary" mt={2}>
          Preview: {isPreviewLoading 
            ? 'Calculating...' 
            : `${previewCount || 0} members will receive this email`}
        </Typography>
      </Paper>

      {/* Email Content */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight="medium" gutterBottom>
          Email Content
        </Typography>
        <TextField
          label="Email Subject"
          fullWidth
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          margin="normal"
          required
        />
        <TextField
          label="Email Body"
          fullWidth
          multiline
          minRows={10}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          margin="normal"
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Typography variant="caption" color="text.secondary">
                  Use {"{name}"} to personalize
                </Typography>
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Box className="flex flex-wrap gap-3">
        <Button
          variant="contained"
          onClick={send}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} /> : undefined}
          size="large"
        >
          {loading ? "Sending..." : "Send Email Campaign"}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            setSubject("");
            setBody("Hi {name},\n\n");
            setRegions([]);
            setIndustries([]);
            setGenders([]);
          }}
        >
          Reset Filters
        </Button>
      </Box>

      {toast && (
        <Snackbar open autoHideDuration={5000} onClose={() => setToast(null)}>
          <Alert severity={toast.type} onClose={() => setToast(null)}>
            {toast.msg}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}