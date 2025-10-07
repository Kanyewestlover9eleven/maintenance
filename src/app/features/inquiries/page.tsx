// src/app/features/inquiries/page.tsx
"use client";
import { useQuery } from "@tanstack/react-query";
import { 
  Paper, 
  Typography, 
  Box, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Chip,
  IconButton
} from "@mui/material";
import { useState } from "react";

type Inquiry = {
  id: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export default function InquiriesPage() {
  const [page, setPage] = useState(0);
  const rowsPerPage = 25;

  const { data: inquiries = [], isLoading, refetch } = useQuery<Inquiry[]>({
    queryKey: ["inquiries"],
    queryFn: () => fetch("/api/inquiries").then(r => r.json()),
  });

  if (isLoading) return <Typography>Loading inquiries...</Typography>;

  return (
    <Box className="space-y-6">
      <Box className="flex items-center justify-between">
        <Typography variant="h4">Inquiries</Typography>
        <IconButton onClick={() => refetch()}>
          <Typography variant="body2">🔄 Refresh</Typography>
        </IconButton>
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Message</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {inquiries.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((inquiry) => (
              <TableRow key={inquiry.id}>
                <TableCell>{inquiry.id}</TableCell>
                <TableCell>{inquiry.name}</TableCell>
                <TableCell>{inquiry.email}</TableCell>
                <TableCell>{inquiry.message}</TableCell>
                <TableCell>{new Date(inquiry.createdAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}