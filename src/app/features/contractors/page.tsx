// src/app/features/contractors/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { DataGrid, GridRenderCellParams, GridColDef } from "@mui/x-data-grid";
import {
  Paper,
  Typography,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Alert
} from "@mui/material";
import { Search, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

// Import the ImportExcel component (assuming it's still in the components folder)
import AddContractorForm from "./components/AddContractorForm";
import EditContractorForm from "./components/EditContractorForm";
// NOTE: We no longer need the standalone ImportExcel modal wrapper here
// import ImportExcel from "./components/ImportExcel";
import { Contractor } from "./types";
import { useContractors } from "./hooks/useContractors";

// Dynamically import the ImportExcel component to avoid potential SSR issues if needed
const ImportExcelComponent = React.lazy(() => import("./components/ImportExcel"));

export default function ContractorsPage() {
  const qc = useQueryClient();

  // ── Search (debounced) ──
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState(q);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQ(q.trim()), 500);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    if (inputRef.current && document.activeElement !== inputRef.current) {
      inputRef.current.focus();
      const len = inputRef.current.value.length;
      inputRef.current.setSelectionRange(len, len);
    }
  }, [debouncedQ]);

  // ── Data ──
  const { data: contractors, isLoading, error } = useContractors(debouncedQ);

  // ── UI state ──
  const [isAddOpen, setAddOpen] = useState(false);
  const [isImportOpen, setImportOpen] = useState(false); // NEW: State for import modal
  const [editing, setEditing] = useState<Contractor | null>(null);
  // (Delete state remains as before)
  const [deleting, setDeleting] = useState<Contractor | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // NEW: Handle import success (closes the modal)
  const handleImportSuccess = () => {
    setImportOpen(false);
    qc.invalidateQueries({ queryKey: ["contractors"] });
  };

  // NEW: Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!deleting) return;

    try {
      setDeleteError(null);
      const response = await fetch(`/api/contractors/${deleting.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete member");
      }

      qc.invalidateQueries({ queryKey: ["contractors"] });
      setDeleting(null);
    } catch (error: any) {
      setDeleteError(error.message || "Failed to delete member");
    }
  };

  // ── Columns ──
  const columns: GridColDef<Contractor>[] = [
  { field: "id", headerName: "NO", width: 80, type: "number" },
  { field: "name", headerName: "NAME", flex: 1.5, minWidth: 160 },
  { field: "gender", headerName: "Gender", width: 100 },
  { field: "nationalId", headerName: "ID NO", width: 140 },
  { field: "age", headerName: "AGE", width: 90, type: "number", renderCell: (p) => p.row.age ?? "" },

  {
    field: "membershipDate",
    headerName: "MEMBER NO / DATE OF MEMBERSHIP",
    width: 180,
    renderCell: (p) =>
      p.row.membershipDate
        ? new Date(p.row.membershipDate).toLocaleDateString()
        : "",
  },
  { field: "companyName", headerName: "COMPANY NAME", flex: 1.5, minWidth: 200 },
  { field: "companyLicenseNo", headerName: "COMPANY LICENSE NO", flex: 1.5, minWidth: 180 },
  
  {
  field: "addressEmail", // you can keep this field name for compatibility
  headerName: "ADDRESS (BUSINESS/POSTAL)",
  flex: 2,
  minWidth: 250,
  renderCell: (p) => {
    const parts = [];
    if (p.row.businessAddress) parts.push(`Business: ${p.row.businessAddress}`);
    if (p.row.postalAddress) parts.push(`Postal: ${p.row.postalAddress}`);
    // Only fall back to old `addressEmail` if new fields are empty
    if (parts.length === 0 && p.row.addressEmail) {
      parts.push(p.row.addressEmail);
    }
    return (
      <div className="whitespace-pre-line text-sm">
        {parts.join("\n")}
      </div>
    );
  },
},

  { field: "officePhone", headerName: "CONTACT NO: HOME/OFFICE", width: 160 },
  { field: "mobilePhone", headerName: "CONTACT NO: HP", width: 140 },
  { field: "fax", headerName: "FAX NO", width: 130 },
  { field: "email", headerName: "EMAIL", width: 180 },
  { field: "website", headerName: "OFFICIAL WEBSITE", flex: 1.2, minWidth: 160 },

  { field: "region", headerName: "REGION", width: 120 },
  { field: "coreBusiness", headerName: "CORE BUSINESS (CATEGORY)", flex: 1.5, minWidth: 200 },
  { field: "industryType", headerName: "TYPE OF INDUSTRY", flex: 1.5, minWidth: 180 },

  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: (p) => p.row.status ?? "ACTIVE",
  },

  {
    field: "createdAt",
    headerName: "Created",
    width: 130,
    renderCell: (p) =>
      p.row.createdAt ? new Date(p.row.createdAt).toLocaleDateString() : "",
  },

  // Actions column
  {
    field: "actions",
    headerName: "Actions",
    width: 200,
    renderCell: (p: GridRenderCellParams<Contractor>) => (
      <div className="flex gap-2">
        <Button
          color="inherit"
          size="small"
          onClick={() => setEditing(p.row as Contractor)}
        >
          Edit
        </Button>
        <Button
          color="error"
          size="small"
          onClick={() => setDeleting(p.row)}
        >
          Delete
        </Button>
      </div>
    ),
  },
];

  if (isLoading) return <Typography>Loading contractors…</Typography>;
  if (error) return <Typography color="error">Error loading contractors</Typography>;

  return (
    <section className="min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: 0.2 }}>
            Members
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Manage member records, imports and edits.
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search box */}
          <TextField
            size="small"
            placeholder="Search name, NRIC, region, industry…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            onKeyUp={(e) => e.stopPropagation()}
            onKeyPress={(e) => e.stopPropagation()}
            inputRef={inputRef}
            autoFocus
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search className="w-4 h-4" />
                </InputAdornment>
              ),
              endAdornment: q ? (
                <InputAdornment position="end">
                  <IconButton aria-label="clear search" onClick={() => setQ("")} edge="end">
                    <X className="w-4 h-4" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
            sx={{
              minWidth: 320,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                backgroundColor: "rgba(255,255,255,0.04)",
                "& fieldset": { borderColor: "rgba(255,255,255,0.12)" },
                "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
                "&.Mui-focused fieldset": { borderColor: "primary.main" },
              },
            }}
          />

          {/* Update Import Button to open Dialog */}
          <Button
            variant="contained"
            color="success"
            onClick={() => setImportOpen(true)} // Open the dialog
            sx={{ borderRadius: 2, textTransform: "none", px: 2.5 }}
          >
            + Import Excel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setAddOpen(true)}
            sx={{ borderRadius: 2, textTransform: "none", px: 2.5 }}
          >
            + Add Member
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto min-w-0">
        <Paper
          className="min-w-full"
          elevation={2}
          sx={{
            height: 650,
            width: "100%",
            p: 1.5,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "rgba(255,255,255,0.08)",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.01) 100%)",
          }}
        >
          <DataGrid<Contractor>
            rows={contractors || []}
            columns={columns}
            getRowId={(r) => r.id}
            pagination
            pageSizeOptions={[25, 50, 100]}
            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
            disableRowSelectionOnClick
            rowHeight={44}
            columnHeaderHeight={48}
            getRowClassName={(p) =>
              p.indexRelativeToCurrentPage % 2 === 0 ? "datagrid--even" : "datagrid--odd"
            }
            sx={{
              "& .MuiDataGrid-columnHeaders": {
                bgcolor: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(4px)",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
                ".MuiDataGrid-columnHeaderTitle": { fontWeight: 600, letterSpacing: 0.2 },
              },
              "& .MuiDataGrid-cell": {
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              },
              "& .datagrid--even": { bgcolor: "rgba(255,255,255,0.02)" },
              "& .datagrid--odd": { bgcolor: "transparent" },
              "& .MuiDataGrid-row:hover": {
                bgcolor: "rgba(0,0,0,0.1)",
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "1px solid rgba(255,255,255,0.08)",
                bgcolor: "rgba(255,255,255,0.03)",
              },
              "& .MuiButton-text": { textTransform: "none" },
            }}
          />
        </Paper>
      </div>

      {/* NEW: Import Excel Dialog */}
      <Dialog
        open={isImportOpen}
        onClose={() => setImportOpen(false)}
        aria-labelledby="import-dialog-title"
        maxWidth="md" // Adjust width as needed
        fullWidth
      >
        <DialogTitle id="import-dialog-title" sx={{ backgroundColor: "#003554", color: "white" }}>
          Import from Excel
        </DialogTitle>
        <DialogContent dividers sx={{ backgroundColor: "#003554", color: "white", minHeight: "300px" }}>
          {/* Use Suspense for lazy-loaded component */}
          <React.Suspense fallback={<Typography>Loading import form...</Typography>}>
            <ImportExcelComponent onSuccess={handleImportSuccess} />
          </React.Suspense>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#003554" }}>
          <Button onClick={() => setImportOpen(false)} sx={{ color: "white" }}>
            Close
          </Button>
          {/* The ImportExcel component handles its own submit/import button */}
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog (as before) */}
      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete member <strong>{deleting?.name}</strong>? This action cannot be undone.
          </DialogContentText>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Cancel</Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
          <div className="relative bg-[#003554] p-8 rounded-2xl shadow-lg w-11/12 max-w-md max-h-[80vh] overflow-auto">
            <button onClick={() => setAddOpen(false)} className="absolute top-3 right-3 text-gray-200 hover:text-white">
              ✕
            </button>
            {/* ✅ Removed contractor={undefined} */}
            <AddContractorForm
              onSuccess={() => {
                setAddOpen(false);
                qc.invalidateQueries({ queryKey: ["contractors"] });
              }}
            />
          </div>
        </div>
      )}

      {/* Edit Modal (as before) */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
          <div className="relative bg-[#003554] p-8 rounded-2xl shadow-lg w-11/12 max-w-md max-h-[80vh] overflow-auto">
            <button onClick={() => setEditing(null)} className="absolute top-3 right-3 text-white hover:text-gray-300">
              ✕
            </button>
            <EditContractorForm
              contractor={editing}
              onSuccess={() => {
                setEditing(null);
                qc.invalidateQueries({ queryKey: ["contractors"] });
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}