// src/app/features/contractors/components/AddContractorForm.tsx
"use client";

import { useState } from "react";
import { MenuItem, Select, InputLabel, FormControl, TextField, Button, Box, Typography } from "@mui/material";
import { MemberStatus } from "../types"; // Ensure path is correct

export default function AddContractorForm({ onSuccess }: { onSuccess?: () => void }) {
  const [form, setForm] = useState({
    name: "",
    gender: "",
    age: "",
    nationalId: "",
    membershipDate: "",
    companyName: "", // NEW: Added from Excel
    companyRegNo: "", // NEW: Added from Excel
    businessAddress: "", // NEW: Added from Excel
    postalAddress: "", // NEW: Added from Excel
    email: "", // NEW: Added from Excel
    officePhone: "", // NEW: Added from Excel
    mobilePhone: "", // NEW: Added from Excel
    fax: "", // NEW: Added from Excel
    website: "", // NEW: Added from Excel
    companyLicense: "",
    region: "",
    coreBusiness: "",
    industryType: "",
    status: "ACTIVE" as MemberStatus,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => // Updated type to include HTMLTextAreaElement
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      age: form.age ? Number(form.age) : null,
      membershipDate: form.membershipDate || null,
    };
    const res = await fetch("/api/contractors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      alert("Member added!");
      // Reset form after successful submission
      setForm({
        name: "",
        gender: "",
        age: "",
        nationalId: "",
        membershipDate: "",
        companyName: "",
        companyRegNo: "",
        businessAddress: "",
        postalAddress: "",
        email: "",
        officePhone: "",
        mobilePhone: "",
        fax: "",
        website: "",
        companyLicense: "",
        region: "",
        coreBusiness: "",
        industryType: "",
        status: "ACTIVE",
      });
      onSuccess?.();
    } else {
      const errorData = await res.json().catch(() => ({})); // Attempt to parse error response
      alert(errorData.error || "Failed to add member");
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
        maxWidth: 600, // Slightly wider to accommodate more fields
        mx: "auto",
      }}
    >
      <Typography variant="h5" sx={{ color: "white", mb: 3, fontWeight: 600 }}>
        Add Member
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
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Gender */}
        <TextField
          label="Gender"
          name="gender"
          value={form.gender}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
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
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* National ID */}
        <TextField
          label="National ID"
          name="nationalId"
          value={form.nationalId}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Date of Membership */}
        <TextField
          label="Date of Membership"
          name="membershipDate"
          type="date"
          value={form.membershipDate}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          InputLabelProps={{ shrink: true }}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />
<TextField
      label="Company Name"
      name="companyName"
      value={form.companyName}
      onChange={handleChange}
      fullWidth
      variant="outlined"
      sx={{
        "& .MuiOutlinedInput-root": {
          backgroundColor: "rgba(255,255,255,0.04)",
          "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
          "&.Mui-focused fieldset": { borderColor: "primary.main" },
        },
        "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
        "& .MuiOutlinedInput-input": { color: "white" },
      }}
    />
        {/* Company Registration No. */}
        <TextField
          label="Company Registration No."
          name="companyRegNo"
          value={form.companyRegNo}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Company License */}
        <TextField
          label="Company License"
          name="companyLicense"
          value={form.companyLicense}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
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
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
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
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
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
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Office Phone */}
        <TextField
          label="Office Phone"
          name="officePhone"
          value={form.officePhone}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Mobile Phone */}
        <TextField
          label="Mobile Phone"
          name="mobilePhone"
          value={form.mobilePhone}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Fax */}
        <TextField
          label="Fax"
          name="fax"
          value={form.fax}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Website */}
        <TextField
          label="Website"
          name="website"
          value={form.website}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Region */}
        <TextField
          label="Region"
          name="region"
          value={form.region}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Core Business */}
        <TextField
          label="Core Business"
          name="coreBusiness"
          value={form.coreBusiness}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Industry Type */}
        <TextField
          label="Industry Type"
          name="industryType"
          value={form.industryType}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.04)",
              "&:hover fieldset": { borderColor: "rgba(255,255,255,0.24)" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
            },
            "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.7)" },
            "& .MuiOutlinedInput-input": { color: "white" },
          }}
        />

        {/* Status */}
        <FormControl fullWidth>
          <InputLabel id="status-label" sx={{ color: "rgba(255,255,255,0.7)" }}>
            Status
          </InputLabel>
          <Select
            labelId="status-label"
            label="Status"
            name="status" // Add name for consistent handleChange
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
        Add Member
      </Button>
    </Box>
  );
}