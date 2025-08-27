// src/app/features/blast/page.tsx (or app/blast/page.tsx)
"use client";
import { useState } from "react";
import { Box, Paper, TextField, Button, Typography, Snackbar, Alert, CircularProgress } from "@mui/material";

export default function BlastPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("Hi {name},\n\n");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const send = async () => {
    try {
      if (!subject.trim()) throw new Error("Subject required");
      if (!body.trim()) throw new Error("Message required");
      setLoading(true);
      const r = await fetch("/api/blast/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.error || "Failed");
      setToast({ type: "success", msg: `Queued (${j.processed ?? "OK"})` });
    } catch (e: any) {
      setToast({ type: "error", msg: String(e.message || e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="max-w-3xl mx-auto p-6 space-y-4">
      <Typography variant="h4">Email Blast</Typography>
      <Paper className="p-4 space-y-3" variant="outlined">
        <TextField label="Email Subject" fullWidth value={subject} onChange={(e) => setSubject(e.target.value)} />
        <TextField
          label="Email Body (use {name})"
          fullWidth
          multiline
          minRows={8}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <Button
          variant="contained"
          onClick={send}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} /> : undefined}
        >
          {loading ? "Sending…" : "Send to Everyone"}
        </Button>
      </Paper>

      {toast && (
        <Snackbar
          key={toast.msg}
          open
          autoHideDuration={3000}
          onClose={() => setToast(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert severity={toast.type} onClose={() => setToast(null)}>
            {toast.msg}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}
