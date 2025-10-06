// src/app/features/blast/page.tsx
// (Your current code is correct, but here's the version with schema-matching fields)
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
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment
} from "@mui/material";

// Define types for recipient filters
type RecipientFilter = {
  field: string;
  operator: string;
  value: string;
};

export default function BlastPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("Hi {name},\n\n");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [recipientType, setRecipientType] = useState<"all" | "filtered">("all");
  const [filters, setFilters] = useState<RecipientFilter[]>([]);
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  // Fetch preview count based on filters
  useEffect(() => {
    const updatePreview = async () => {
      if (recipientType === "all") {
        setPreviewCount(null);
        return;
      }

      setIsPreviewLoading(true);
      try {
        const response = await fetch("/api/blast/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filters }),
        });
        const result = await response.json();
        setPreviewCount(result.count || 0);
      } catch (error) {
        console.error("Error fetching preview count:", error);
      } finally {
        setIsPreviewLoading(false);
      }
    };

    updatePreview();
  }, [recipientType, filters]);

  // Handle filter changes
  const addFilter = () => {
    setFilters([...filters, { field: "", operator: "equals", value: "" }]);
  };

  const updateFilter = (index: number, field: keyof RecipientFilter, value: string) => {
    const newFilters = [...filters];
    newFilters[index] = { ...newFilters[index], [field]: value };
    setFilters(newFilters);
  };

  const removeFilter = (index: number) => {
    const newFilters = filters.filter((_, i) => i !== index);
    setFilters(newFilters);
  };

  // Send email blast
  const send = async () => {
    try {
      if (!subject.trim()) throw new Error("Subject is required");
      if (!body.trim()) throw new Error("Message body is required");
      
      setLoading(true);
      
      const payload = {
        subject,
        body,
        recipientType,
        filters: recipientType === "filtered" ? filters : undefined,
      };

      const response = await fetch("/api/blast/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      
      if (!response.ok) throw new Error(result?.error || "Failed to send emails");
      
      setToast({ 
        type: "success", 
        msg: `Email blast sent successfully! ${result.processed ? `(${result.processed} recipients)` : ''}` 
      });
    } catch (error: any) {
      setToast({ type: "error", msg: error.message || "An error occurred" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="max-w-4xl mx-auto p-6 space-y-6">
      <Typography variant="h4" fontWeight="bold">Email Campaign Manager</Typography>
      
      {/* Recipient Selection */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight="medium" gutterBottom>
          Recipient Selection
        </Typography>
        
        <FormControl fullWidth margin="normal">
          <InputLabel id="recipient-type-label">Send To</InputLabel>
          <Select
            labelId="recipient-type-label"
            value={recipientType}
            label="Send To"
            onChange={(e) => setRecipientType(e.target.value as any)}
          >
            <MenuItem value="all">All Members</MenuItem>
            <MenuItem value="filtered">Filtered Members</MenuItem>
          </Select>
        </FormControl>

        {recipientType === "filtered" && (
          <Box className="mt-4 space-y-3">
            <Typography variant="subtitle2" color="text.secondary">
              Apply filters to target specific members
            </Typography>
            
            {filters.map((filter, index) => (
              <Grid container spacing={2} key={index} alignItems="center">
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel>Field</InputLabel>
                    <Select
                      value={filter.field}
                      onChange={(e) => updateFilter(index, "field", e.target.value)}
                      label="Field"
                    >
                      <MenuItem value="region">Region</MenuItem>
                      <MenuItem value="industryType">Industry</MenuItem>
                      <MenuItem value="status">Status</MenuItem>
                      <MenuItem value="gender">Gender</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid size={{ xs: 12, md: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel>Operator</InputLabel>
                    <Select
                      value={filter.operator}
                      onChange={(e) => updateFilter(index, "operator", e.target.value)}
                      label="Operator"
                    >
                      <MenuItem value="equals">Equals</MenuItem>
                      <MenuItem value="contains">Contains</MenuItem>
                      <MenuItem value="startsWith">Starts With</MenuItem>
                      <MenuItem value="endsWith">Ends With</MenuItem>
                      <MenuItem value="notEquals">Not Equals</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    label="Value"
                    value={filter.value}
                    onChange={(e) => updateFilter(index, "value", e.target.value)}
                    fullWidth
                  />
                </Grid>
                
                <Grid size={{ xs: 12, md: 1 }} className="flex items-center justify-center">
                  <Button 
                    onClick={() => removeFilter(index)}
                    color="error"
                    variant="outlined"
                    size="small"
                  >
                    ×
                  </Button>
                </Grid>
              </Grid>
            ))}
            
            <Button 
              variant="outlined" 
              onClick={addFilter}
              size="small"
              sx={{ mt: 1 }}
            >
              Add Filter
            </Button>
            
            <Box className="mt-3">
              <Typography variant="body2">
                Preview: {isPreviewLoading 
                  ? 'Calculating...' 
                  : previewCount !== null 
                    ? `${previewCount} members will receive this email` 
                    : 'Apply filters to see preview'}
              </Typography>
            </Box>
          </Box>
        )}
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
          maxRows={20}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          margin="normal"
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Typography variant="caption" color="text.secondary">
                  Use {`{name}`} to personalize
                </Typography>
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* Action Buttons */}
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
            setFilters([]);
            setRecipientType("all");
            setPreviewCount(null);
          }}
          disabled={loading}
        >
          Reset Form
        </Button>
      </Box>

      {/* Toast Notifications */}
      {toast && (
        <Snackbar
          open
          autoHideDuration={6000}
          onClose={() => setToast(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert 
            severity={toast.type} 
            onClose={() => setToast(null)}
            sx={{ width: '100%' }}
          >
            {toast.msg}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}