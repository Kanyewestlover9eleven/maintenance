// src/app/features/contractors/components/EditContractorForm.tsx
"use client";

import { useState, useEffect } from "react";
import {
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  TextField,
  Button,
  Box,
  Typography,
} from "@mui/material";
import { MemberStatus } from "../types";

export default function EditContractorForm({
  contractor,
  onSuccess,
}: {
  contractor: any; // Replace with `Contractor` type if available
  onSuccess?: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    gender: "",
    age: "",
    nationalId: "",
    membershipDate: "",
    companyName: "",
    companyLicenseNo: "", // ✅ CORRECT NAME (was "companyLicense")
    businessAddress: "",
    postalAddress: "",
    email: "",
    officePhone: "",
    mobilePhone: "",
    fax: "",
    website: "",
    region: "",
    coreBusiness: "",
    industryType: "",
    status: "ACTIVE" as MemberStatus,
  });

  // Initialize form with contractor data
  useEffect(() => {
    if (contractor) {
      setForm({
        name: contractor.name || "",
        gender: contractor.gender || "",
        age: contractor.age?.toString() || "",
        nationalId: contractor.nationalId || "",
        membershipDate: contractor.membershipDate
          ? new Date(contractor.membershipDate).toISOString().split("T")[0]
          : "",
        companyName: contractor.companyName || "",
        companyLicenseNo: contractor.companyLicenseNo || "", // ✅
        businessAddress: contractor.businessAddress || "",
        postalAddress: contractor.postalAddress || "",
        email: contractor.email || "",
        officePhone: contractor.officePhone || "",
        mobilePhone: contractor.mobilePhone || "",
        fax: contractor.fax || "",
        website: contractor.website || "",
        region: contractor.region || "",
        coreBusiness: contractor.coreBusiness || "",
        industryType: contractor.industryType || "",
        status: contractor.status || "ACTIVE",
      });
    }
  }, [contractor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      age: form.age ? Number(form.age) : null,
      membershipDate: form.membershipDate || null,
      // Ensure all fields match API expectations
    };

    const res = await fetch(`/api/contractors/${contractor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert("Member updated!");
      onSuccess?.();
    } else {
      const errorData = await res.json().catch(() => ({}));
      alert(errorData.error || "Failed to update member");
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        backgroundColor: "#003554",
        p: 4,
        borderRadius: 3,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        maxWidth: 600,
        mx: "auto",
      }}
    >
      <Typography variant="h5" sx={{ color: "white", mb: 3, fontWeight: 600 }}>
        Edit Member
      </Typography>

      <Box sx={{ display: "grid", gap: 2.5 }}>
        {/* Name */}
        <TextField
          label="Name *"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Gender */}
        <TextField
          label="Gender"
          name="gender"
          value={form.gender}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Age */}
        <TextField
          label="Age"
          name="age"
          type="number"
          value={form.age}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* National ID */}
        <TextField
          label="National ID"
          name="nationalId"
          value={form.nationalId}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Membership Date */}
        <TextField
          label="Date of Membership"
          name="membershipDate"
          type="date"
          value={form.membershipDate}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          InputLabelProps={{ shrink: true }}
          sx={fieldSx}
        />

        {/* Company Name */}
        <TextField
          label="Company Name"
          name="companyName"
          value={form.companyName}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Company License No — CORRECT NAME */}
        <TextField
          label="Company License No."
          name="companyLicenseNo"
          value={form.companyLicenseNo}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Business Address */}
        <TextField
          label="Business Address"
          name="businessAddress"
          value={form.businessAddress}
          onChange={handleChange}
          fullWidth
          multiline
          rows={3}
          variant="outlined"
          sx={fieldSx}
        />

        {/* Postal Address */}
        <TextField
          label="Postal Address"
          name="postalAddress"
          value={form.postalAddress}
          onChange={handleChange}
          fullWidth
          multiline
          rows={3}
          variant="outlined"
          sx={fieldSx}
        />

        {/* Email */}
        <TextField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Office Phone */}
        <TextField
          label="Office Phone"
          name="officePhone"
          value={form.officePhone}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Mobile Phone */}
        <TextField
          label="Mobile Phone"
          name="mobilePhone"
          value={form.mobilePhone}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Fax */}
        <TextField
          label="Fax"
          name="fax"
          value={form.fax}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Website */}
        <TextField
          label="Website"
          name="website"
          value={form.website}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Region */}
        <TextField
          label="Region"
          name="region"
          value={form.region}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Core Business */}
        <TextField
          label="Core Business"
          name="coreBusiness"
          value={form.coreBusiness}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Industry Type */}
        <TextField
          label="Industry Type"
          name="industryType"
          value={form.industryType}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={fieldSx}
        />

        {/* Status */}
        <FormControl fullWidth>
          <InputLabel id="edit-status-label" sx={{ color: "rgba(255,255,255,0.7)" }}>
            Status
          </InputLabel>
          <Select
            labelId="edit-status-label"
            label="Status"
            name="status"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as MemberStatus }))}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: "rgba(255,255,255,0.04)",
                "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
                "&.Mui-focused fieldset": { borderColor: "primary.main" },
              },
              "& .MuiSelect-select": { color: "white" },
              "& .MuiSvgIcon-root": { color: "white" },
            }}
          >
            {(["ACTIVE", "INACTIVE", "DECEASED"] as MemberStatus[]).map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Button
        type="submit"
        variant="contained"
        color="primary"
        fullWidth
        sx={{
          mt: 3,
          py: 1.5,
          fontSize: "1rem",
          textTransform: "none",
          borderRadius: 2,
        }}
      >
        Update Member
      </Button>
    </Box>
  );
}

// Shared style for cleaner code
const fieldSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(255,255,255,0.04)",
    "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
    "&.Mui-focused fieldset": { borderColor: "primary.main" },
  },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
  "& .MuiOutlinedInput-input": { color: "white" },
};