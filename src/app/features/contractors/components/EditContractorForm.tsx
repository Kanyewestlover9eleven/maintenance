// src/app/features/contractors/components/EditContractorForm.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Box,
  Typography,
} from "@mui/material";
import { Contractor } from "../types"; // Ensure path is correct

type MemberStatus = "ACTIVE" | "INACTIVE" | "DECEASED";

// Define the form state structure based on the API payload expected by the PATCH endpoint
interface EditFormState {
  name: string;
  gender: string;
  age: string; // Using string for controlled input, convert to number before sending
  nationalId: string;
  membershipDate: string; // Using string in YYYY-MM-DD format for date input
  companyName: string;
  companyRegNo: string;
  businessAddress: string;
  postalAddress: string;
  email: string;
  officePhone: string;
  mobilePhone: string;
  fax: string;
  website: string;
  companyLicense: string;
  region: string;
  coreBusiness: string;
  industryType: string;
  status: MemberStatus;
}

const STATUS_OPTIONS: MemberStatus[] = ["ACTIVE", "INACTIVE", "DECEASED"];

export default function EditContractorForm({
  contractor,
  onSuccess,
}: {
  contractor: Contractor;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState<EditFormState>({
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

  useEffect(() => {
    // Populate form state when the contractor prop changes
    setForm({
      name: contractor.name ?? "",
      gender: contractor.gender ?? "",
      age: contractor.age != null ? String(contractor.age) : "",
      nationalId: contractor.nationalId ?? "",
      // membershipDate comes as a string from the API, ensure it's in YYYY-MM-DD for the input
      membershipDate: contractor.membershipDate ? new Date(contractor.membershipDate).toISOString().split('T')[0] : "",
      companyName: contractor.companyName ?? "",
      companyRegNo: contractor.companyRegNo ?? "",
      businessAddress: contractor.businessAddress ?? "",
      postalAddress: contractor.postalAddress ?? "",
      email: contractor.email ?? "",
      officePhone: contractor.officePhone ?? "",
      mobilePhone: contractor.mobilePhone ?? "",
      fax: contractor.fax ?? "",
      website: contractor.website ?? "",
      companyLicense: contractor.companyLicenseNo ?? "",
      region: contractor.region ?? "",
      coreBusiness: contractor.coreBusiness ?? "",
      industryType: contractor.industryType ?? "",
      status: (contractor.status ?? "ACTIVE") as MemberStatus,
    });
  }, [contractor]);

  const mutation = useMutation({
    mutationFn: async (formData: EditFormState) => {
      // Prepare the payload, converting types as necessary
      const payload = {
        ...formData,
        age: formData.age === "" ? null : Number(formData.age),
        membershipDate: formData.membershipDate || null,
      };
      const res = await fetch(`/api/contractors/${contractor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({})); // Attempt to parse error response
        throw new Error(errorData.error || "Update failed");
      }
      return res.json();
    },
    onSuccess,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Box
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate(form); // Pass the current form state
      }}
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
        Edit Member
      </Typography>

      <Box sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label="Name *"
          name="name"
          value={form.name}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          required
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

        <TextField
          label="Company License No."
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
            {STATUS_OPTIONS.map((s) => (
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
        disabled={mutation.isPending}
        sx={{
          mt: 3,
          py: 1.5,
          fontSize: "1rem",
          textTransform: "none",
          borderRadius: 2,
        }}
      >
        {mutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </Box>
  );
}