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

type MemberStatus = "ACTIVE" | "INACTIVE" | "DECEASED";

interface Contractor {
  id: number;
  name: string | null;
  gender: string | null;
  age: number | null;
  nationalId: string | null;
  membershipDate: string | null;
  companyLicense: string | null;
  addressEmail: string | null;
  contactFax: string | null;
  region: string | null;
  coreBusiness: string | null;
  industryType: string | null;
  status?: MemberStatus | null;
}

const STATUS_OPTIONS: MemberStatus[] = ["ACTIVE", "INACTIVE", "DECEASED"];

export default function EditContractorForm({
  contractor,
  onSuccess,
}: {
  contractor: Contractor;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    gender: "",
    age: "",
    nationalId: "",
    membershipDate: "",
    companyLicense: "",
    addressEmail: "",
    contactFax: "",
    region: "",
    coreBusiness: "",
    industryType: "",
    status: "ACTIVE" as MemberStatus,
  });

  useEffect(() => {
    setForm({
      name: contractor.name ?? "",
      gender: contractor.gender ?? "",
      age: contractor.age != null ? String(contractor.age) : "",
      nationalId: contractor.nationalId ?? "",
      membershipDate: contractor.membershipDate?.slice(0, 10) ?? "",
      companyLicense: contractor.companyLicense ?? "",
      addressEmail: contractor.addressEmail ?? "",
      contactFax: contractor.contactFax ?? "",
      region: contractor.region ?? "",
      coreBusiness: contractor.coreBusiness ?? "",
      industryType: contractor.industryType ?? "",
      status: (contractor.status ?? "ACTIVE") as MemberStatus,
    });
  }, [contractor]);

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        age: form.age === "" ? null : Number(form.age),
        membershipDate: form.membershipDate || null,
      };
      const res = await fetch(`/api/contractors/${contractor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <Box
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
      sx={{
        backgroundColor: "#003554",
        p: 4,
        borderRadius: 3,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        maxWidth: 500,
        mx: "auto",
      }}
    >
      <Typography variant="h5" sx={{ color: "white", mb: 3, fontWeight: 600 }}>
        Edit Member
      </Typography>

      <Box sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label="Name"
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

        <TextField
          label="Address / Email"
          name="addressEmail"
          value={form.addressEmail}
          onChange={handleChange}
          fullWidth
          multiline
          rows={2}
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
          label="Contact / Fax"
          name="contactFax"
          value={form.contactFax}
          onChange={handleChange}
          fullWidth
          multiline
          rows={2}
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