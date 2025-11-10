// src/app/(web)/contact/page.tsx
"use client";
import React, { useState } from "react";
import Image from "next/image";

/** === Complex form types (Sections A–E) === */
type SectionA = {
  applicantName: string;
  icNumber: string;
  dateOfBirth: string;
  permanentAddress: string;
  age: string;
  postalAddress: string;
  contactOffice: string;
  contactEmail: string;
  contactHP: string;
  hometown: string;
  district: string;
  division: string;
};
type SectionB = {
  businessSetup: "GROUP" | "SDN BHD" | "PLT" | "SOLE PROPRIETOR" | "OTHERS";
  businessSetupOther: string;
  companySize: "LARGE" | "MEDIUM" | "SME" | "MICRO-SME";
  mainIndustry: string;
  subIndustry: string;
  orgName: string;
  businessAddress: string;
  businessRegNo: string;
  ownershipName: string;
  highestAcademic: string;
  skillsCert: string;
  licenses: {
    cidb: boolean;
    cidbGrade?: string;
    cidbSubHeads?: string;
    mof: boolean;
    ePerolehan: boolean;
    other?: string;
  };
};
type SectionC = {
  sector: "PUBLIC SECTOR" | "PRIVATE SECTOR";
  serviceTypes: string;
  orgName: string;
  address: string;
  positionDept: string;
  highestAcademic: string;
  skillsCert: string;
  otherQualification: string;
};
type ContactEntry = {
  fullName: string;
  icNumber: string;
  relationship: string;
  profession: string;
  address: string;
  hp: string;
  homePhone: string;
  email: string;
  hometown: string;
  district: string;
  division: string;
};
type SectionD = {
  contacts: [ContactEntry, ContactEntry];
};
type SectionE = {
  proposerName: string;
  proposerSignature: string;
  proposerDate: string;
  seconderName: string;
  seconderSignature: string;
  seconderDate: string;
};
type RegistrationData = {
  isBusinessOwner: boolean;
  sectionA: SectionA;
  sectionB: SectionB;
  sectionC: SectionC;
  sectionD: SectionD;
  sectionE: SectionE;
  declarationAgreed: boolean;
};
type InquiryData = { name: string; email: string; message: string };

const initialReg: RegistrationData = {
  isBusinessOwner: true,
  sectionA: {
    applicantName: "",
    icNumber: "",
    dateOfBirth: "",
    permanentAddress: "",
    age: "",
    postalAddress: "",
    contactOffice: "",
    contactEmail: "",
    contactHP: "",
    hometown: "",
    district: "",
    division: "",
  },
  sectionB: {
    businessSetup: "GROUP",
    businessSetupOther: "",
    companySize: "SME",
    mainIndustry: "",
    subIndustry: "",
    orgName: "",
    businessAddress: "",
    businessRegNo: "",
    ownershipName: "",
    highestAcademic: "",
    skillsCert: "",
    licenses: { cidb: false, mof: false, ePerolehan: false, cidbGrade: "", cidbSubHeads: "", other: "" },
  },
  sectionC: {
    sector: "PRIVATE SECTOR",
    serviceTypes: "",
    orgName: "",
    address: "",
    positionDept: "",
    highestAcademic: "",
    skillsCert: "",
    otherQualification: "",
  },
  sectionD: {
    contacts: [
      { fullName: "", icNumber: "", relationship: "", profession: "", address: "", hp: "", homePhone: "", email: "", hometown: "", district: "", division: "" },
      { fullName: "", icNumber: "", relationship: "", profession: "", address: "", hp: "", homePhone: "", email: "", hometown: "", district: "", division: "" },
    ],
  },
  sectionE: {
    proposerName: "",
    proposerSignature: "",
    proposerDate: "",
    seconderName: "",
    seconderSignature: "",
    seconderDate: "",
  },
  declarationAgreed: false,
};

export default function ContactPage() {
  const [reg, setReg] = useState<RegistrationData>(initialReg);
  const [inquiry, setInquiry] = useState<InquiryData>({ name: "", email: "", message: "" });
  const [isRegOpen, setRegOpen] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false); // ✅ New state

  // receipt upload (PDF)
  const [receiptUrl, setReceiptUrl] = useState<string>("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [receiptErr, setReceiptErr] = useState<string | null>(null);

  // NEW: State for validation errors and submission status
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // short setters (remain the same)
  const setField = <K extends keyof RegistrationData>(k: K, v: RegistrationData[K]) => setReg((r) => ({ ...r, [k]: v }));
  const setA = <K extends keyof SectionA>(k: K, v: SectionA[K]) => setReg((r) => ({ ...r, sectionA: { ...r.sectionA, [k]: v } }));
  const setB = <K extends keyof SectionB>(k: K, v: SectionB[K]) => setReg((r) => ({ ...r, sectionB: { ...r.sectionB, [k]: v } }));
  const setBL = <K extends keyof SectionB["licenses"]>(k: K, v: SectionB["licenses"][K]) =>
    setReg((r) => ({ ...r, sectionB: { ...r.sectionB, licenses: { ...r.sectionB.licenses, [k]: v } } }));
  const setC = <K extends keyof SectionC>(k: K, v: SectionC[K]) => setReg((r) => ({ ...r, sectionC: { ...r.sectionC, [k]: v } }));
  const setD = (idx: 0 | 1, k: keyof ContactEntry, v: string) =>
    setReg((r) => {
      const next = [...r.sectionD.contacts] as [ContactEntry, ContactEntry];
      next[idx] = { ...next[idx], [k]: v };
      return { ...r, sectionD: { contacts: next } };
    });
  const setE = <K extends keyof SectionE>(k: K, v: SectionE[K]) => setReg((r) => ({ ...r, sectionE: { ...r.sectionE, [k]: v } }));

  const handleInquiryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setInquiry((i) => ({ ...i, [e.target.name]: e.target.value }));

  // NEW: Validation function
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate Section A
    if (!reg.sectionA.applicantName.trim()) {
      newErrors.sectionAapplicantName = "Applicant Name is required.";
    }
    if (!reg.sectionA.icNumber.trim()) {
      newErrors.sectionAicNumber = "IC Number is required.";
    } else if (!/^\d{6}-\d{2}-\d{4}$/.test(reg.sectionA.icNumber)) { // Example IC format: 990101-01-1234
      newErrors.sectionAicNumber = "IC Number format is invalid (e.g., 990101-01-1234).";
    }
    if (!reg.sectionA.contactEmail.trim()) {
      newErrors.sectionAcontactEmail = "Email Address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.sectionA.contactEmail)) {
      newErrors.sectionAcontactEmail = "Email Address format is invalid.";
    }
    if (!reg.sectionA.contactHP.trim()) {
      newErrors.sectionAcontactHP = "HP is required.";
    } else if (!/^(\+?6?01)[0-9]{8,9}$/.test(reg.sectionA.contactHP.replace(/\s/g, ''))) { // Example MY format
      newErrors.sectionAcontactHP = "HP format is invalid (e.g., +60123456789).";
    }

    // Validate Section B (if Business Owner)
    if (reg.isBusinessOwner) {
      if (!reg.sectionB.orgName.trim()) {
        newErrors.sectionBorgName = "Organization Name is required.";
      }
      if (!reg.sectionB.businessAddress.trim()) {
        newErrors.sectionBbusinessAddress = "Business Address is required.";
      }
      if (!reg.sectionB.businessRegNo.trim()) {
        newErrors.sectionBbusinessRegNo = "Business Registration No. is required.";
      }
    }

    // Validate Section C (if Non-owner)
    if (!reg.isBusinessOwner) {
      if (!reg.sectionC.orgName.trim()) {
        newErrors.sectionCorgName = "Organization Name is required.";
      }
      if (!reg.sectionC.address.trim()) {
        newErrors.sectionCaddress = "Address is required.";
      }
    }

    // Validate Section D contacts
    reg.sectionD.contacts.forEach((contact, idx) => {
      if (!contact.fullName.trim()) {
        newErrors[`sectionDcontact${idx}fullName`] = `Contact ${idx + 1} Full Name is required.`;
      }
      if (!contact.icNumber.trim()) {
        newErrors[`sectionDcontact${idx}icNumber`] = `Contact ${idx + 1} IC Number is required.`;
      } else if (!/^\d{6}-\d{2}-\d{4}$/.test(contact.icNumber)) {
        newErrors[`sectionDcontact${idx}icNumber`] = `Contact ${idx + 1} IC Number format is invalid.`;
      }
      if (!contact.email.trim()) {
        newErrors[`sectionDcontact${idx}email`] = `Contact ${idx + 1} Email is required.`;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
        newErrors[`sectionDcontact${idx}email`] = `Contact ${idx + 1} Email format is invalid.`;
      }
    });

    // Validate Section E
    if (!reg.sectionE.proposerName.trim()) {
      newErrors.sectionEproposerName = "Proposer Name is required.";
    }
    if (!reg.sectionE.proposerSignature.trim()) {
      newErrors.sectionEproposerSignature = "Proposer Signature is required.";
    }
    if (!reg.sectionE.seconderName.trim()) {
      newErrors.sectionEseconderName = "Seconder Name is required.";
    }
    if (!reg.sectionE.seconderSignature.trim()) {
      newErrors.sectionEseconderSignature = "Seconder Signature is required.";
    }

    // Validate Receipt Upload
    if (!receiptUrl) {
      newErrors.receipt = "Payment receipt is required.";
    }

    // Validate Declaration Agreement
    if (!reg.declarationAgreed) {
      newErrors.declaration = "You must agree to the declaration.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // upload receipt PDF (remains largely the same)
  async function handleReceiptPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptErr(null);
    if (file.type !== "application/pdf") {
      setReceiptErr("Only PDF allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setReceiptErr("Max 10MB.");
      return;
    }
    setUploadingReceipt(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/uploads/receipt", { method: "POST", body: fd });
      if (!r.ok) throw new Error(await r.text());
      const { url } = await r.json();
      setReceiptUrl(url);
      // Clear receipt error if upload is successful
      setErrors(prev => {
          const newErrors = {...prev};
          delete newErrors.receipt;
          return newErrors;
      });
    } catch (err: any) {
      setReceiptErr(err?.message || "Upload failed");
    } finally {
      setUploadingReceipt(false);
    }
  }

  // Modified submitRegistration function
  const submitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); // NEW: Disable button during submission

    // Validate before submission
    if (!validateForm()) {
      alert("Please correct the errors before submitting.");
      setSubmitting(false); // NEW: Re-enable button if validation fails
      return;
    }

    try {
      const isOwner = reg.isBusinessOwner;
      const companyName =
        (isOwner ? reg.sectionB.orgName : reg.sectionC.orgName) || reg.sectionA.applicantName || "Applicant";
      const companyNumber = isOwner ? reg.sectionB.businessRegNo || undefined : undefined;
      const registeredAddress = isOwner ? reg.sectionB.businessAddress || undefined : reg.sectionC.address || undefined;
      const correspondenceAddress = reg.sectionA.postalAddress || undefined;
      const email = reg.sectionA.contactEmail || undefined; // This is now validated
      const phone = reg.sectionA.contactHP || reg.sectionA.contactOffice || undefined; // This is now validated

      const licenses = {
        cidb: !!reg.sectionB.licenses.cidb,
        cidbGrade: reg.sectionB.licenses.cidbGrade || undefined,
        cidbSubHeads: reg.sectionB.licenses.cidbSubHeads || undefined,
        mof: !!reg.sectionB.licenses.mof,
        ePerolehan: !!reg.sectionB.licenses.ePerolehan,
        other: reg.sectionB.licenses.other || undefined,
        __fullForm: reg,
      };

      const otherRegistrations: string[] = [];
      if (receiptUrl) otherRegistrations.push(`RECEIPT:${receiptUrl}`);

      const payload = {
        companyName,
        companyNumber,
        registrationDate: undefined,
        registeredAddress,
        correspondenceAddress,
        website: undefined,
        email, // Use the validated email
        phone, // Use the validated phone
        fax: undefined,
        authorisedCapital: undefined,
        paidUpCapital: undefined,
        dayakEquity: undefined,
        contactPersonName: reg.sectionA.applicantName || undefined,
        contactPersonDesignation: isOwner ? "Owner" : reg.sectionC.positionDept || undefined,
        contactPersonPhone: phone, // Use the validated phone
        directors: [],
        licenses,
        otherRegistrations,
      };

      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to register");
      }

      await res.json();

      // NEW: Send confirmation email (example implementation)
      // In a real application, you would call your backend endpoint to send the email
      try {
        const emailPayload = {
          to: email, // Use the validated applicant email
          subject: "DCCI Membership Application Submitted",
          body: `Dear ${reg.sectionA.applicantName},\n\nYour membership application has been successfully submitted. We will review it and get back to you soon.\n\nThank you for joining DCCI.\n\nBest regards,\nDCCI Secretariat`
        };
        // Example call to your email API endpoint
        // const emailRes = await fetch('/api/send-email', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(emailPayload),
        // });
        // if (!emailRes.ok) console.error('Email notification failed:', await emailRes.text());
        console.log("Email notification would be sent to:", email); // Placeholder
      } catch (emailErr) {
        console.error("Error sending confirmation email:", emailErr);
        // Decide whether to show an alert here or log it silently
        // alert("Registration successful, but confirmation email failed to send.");
      }

      alert("Registration submitted successfully.");
      setReg(initialReg);
      setReceiptUrl("");
      setRegOpen(false);
      setErrors({}); // Clear errors on success
    } catch (error: any) {
      alert(error?.message || "Registration failed.");
    } finally {
      setSubmitting(false); // NEW: Re-enable button after submission completes (success or failure)
    }
  };

  // In your contact page, replace the submitInquiry function:
  const submitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // NEW: Validate name and message before submission
    if (!inquiry.name.trim()) {
      alert("Please enter your name.");
      return;
    }
    if (!inquiry.message.trim()) {
      alert("Please enter your message.");
      return;
    }
    if (!inquiry.email.trim()) {
      alert("Please enter your email.");
      return;
    }
    // Optional: Add email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inquiry.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiry),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit inquiry");
      }
      alert(`Thanks, ${inquiry.name}. We'll be in touch.`);
      setInquiry({ name: "", email: "", message: "" });
    } catch (error: any) {
      alert(error.message || "Failed to submit inquiry. Please try again.");
    }
  };

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-12 text-gray-900">Get in Touch</h1>
        <div className="space-y-16">
          {/* CTA */}
          <section className="bg-white p-8 rounded-2xl shadow-lg flex flex-col md:flex-row items-center text-center md:text-left gap-8 transition-all duration-300 hover:shadow-xl">
            <div className="w-full md:w-1/3 h-48 relative rounded-xl overflow-hidden">
              <Image src="/dcci.png" alt="Join DCCI" fill className="object-contain" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-3 text-gray-900">Member Registration</h2>
              <p className="mb-5 text-gray-600">Ready to join DCCI? Become a member and unlock exclusive benefits for your business.</p>
              <button 
                onClick={() => setRegOpen(true)} 
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                Register as Member
              </button>
            </div>
          </section>
          {/* Inquiry + Contact */}
          <section className="grid gap-8 lg:grid-cols-2">
            <div className="bg-white p-8 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl">
              <h2 className="text-2xl font-bold mb-6 text-gray-900">General Inquiry</h2>
              <form onSubmit={submitInquiry} className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                  <input 
                    id="name"
                    name="name" 
                    type="text" 
                    placeholder="Enter your full name" 
                    value={inquiry.name} 
                    onChange={handleInquiryChange} 
                    required 
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input 
                    id="email"
                    name="email" 
                    type="email" 
                    placeholder="your.email@example.com" 
                    value={inquiry.email} 
                    onChange={handleInquiryChange} 
                    required 
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Your Message</label>
                  <textarea 
                    id="message"
                    name="message" 
                    placeholder="How can we help you?" 
                    value={inquiry.message} 
                    onChange={handleInquiryChange} 
                    required 
                    rows={5} 
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                  />
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white py-3 rounded-lg hover:from-green-700 hover:to-emerald-800 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Send Message
                </button>
              </form>
            </div>
            <div className="space-y-8">
              <div className="bg-white p-8 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl">
                <h2 className="text-2xl font-bold mb-6 text-gray-900">Contact Information</h2>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1 mr-4 text-blue-600">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Address</p>
                      <p className="text-gray-600">1st Floor, Dayak Chamber Tower, Jalan Ong Tiang Swee, 93200 Kuching, Sarawak</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="flex-shrink-0 mr-4 text-blue-600">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Phone</p>
                      <p className="text-gray-600">+60 82-425-821</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="flex-shrink-0 mr-4 text-blue-600">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Email</p>
                      <p className="text-gray-600">dcci.secretariat@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <iframe 
                  title="DCCI Location" 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d8168243.048255992!2d100.590624525!3d1.527820900000006!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31fba7a06d1fb56d%3A0x17607ecc16badfb4!2sDayak%20Chamber%20of%20Commerce%20and%20Industry!5e0!3m2!1sen!2smy!4v1751525686991!5m2!1sen!2smy" 
                  width="100%" 
                  height="300" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </section>
        </div>
      </div>
      {/* Modal */}
      {isRegOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="relative bg-white p-6 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-auto">
            <button 
              onClick={() => setRegOpen(false)} 
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 bg-gray-100 rounded-full p-2 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <h3 className="text-2xl font-bold mb-6 text-gray-900">Membership Application Form</h3>
            {/* Owner toggle */}
            <div className="mb-8 p-4 bg-gray-50 rounded-xl">
              <p className="font-medium text-gray-900 mb-3">Applicant Type</p>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    checked={reg.isBusinessOwner} 
                    onChange={() => setField("isBusinessOwner", true)} 
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Business Owner</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    checked={!reg.isBusinessOwner} 
                    onChange={() => setField("isBusinessOwner", false)} 
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">Non-owner Professional</span>
                </label>
              </div>
            </div>
            <form onSubmit={submitRegistration} className="space-y-8">
              {/* SECTION A */}
              <fieldset className="border border-gray-200 p-5 rounded-xl">
                <legend className="px-2 py-1 text-lg font-semibold text-gray-900">SECTION A: PERSONAL DETAIL</legend>
                <div className="grid sm:grid-cols-2 gap-5 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name of Applicant (as in IC) *</label>
                    <input 
                      value={reg.sectionA.applicantName} 
                      onChange={(e) => setA("applicantName", e.target.value)} 
                      className={`w-full border ${errors.sectionAapplicantName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                      required 
                    />
                    {errors.sectionAapplicantName && <p className="text-red-500 text-xs mt-1">{errors.sectionAapplicantName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Identification Card (New) *</label>
                    <input 
                      value={reg.sectionA.icNumber} 
                      onChange={(e) => setA("icNumber", e.target.value)} 
                      className={`w-full border ${errors.sectionAicNumber ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                      required 
                    />
                    {errors.sectionAicNumber && <p className="text-red-500 text-xs mt-1">{errors.sectionAicNumber}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                    <input 
                      type="date" 
                      value={reg.sectionA.dateOfBirth} 
                      onChange={(e) => setA("dateOfBirth", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                    <input 
                      value={reg.sectionA.age} 
                      onChange={(e) => setA("age", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Permanent Residential Address</label>
                    <textarea 
                      rows={2} 
                      value={reg.sectionA.permanentAddress} 
                      onChange={(e) => setA("permanentAddress", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Address</label>
                    <textarea 
                      rows={2} 
                      value={reg.sectionA.postalAddress} 
                      onChange={(e) => setA("postalAddress", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Office</label>
                    <input 
                      value={reg.sectionA.contactOffice} 
                      onChange={(e) => setA("contactOffice", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                    <input 
                      type="email" 
                      value={reg.sectionA.contactEmail} 
                      onChange={(e) => setA("contactEmail", e.target.value)} 
                      className={`w-full border ${errors.sectionAcontactEmail ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                      required 
                    />
                    {errors.sectionAcontactEmail && <p className="text-red-500 text-xs mt-1">{errors.sectionAcontactEmail}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">HP *</label>
                    <input 
                      value={reg.sectionA.contactHP} 
                      onChange={(e) => setA("contactHP", e.target.value)} 
                      className={`w-full border ${errors.sectionAcontactHP ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                      required 
                    />
                    {errors.sectionAcontactHP && <p className="text-red-500 text-xs mt-1">{errors.sectionAcontactHP}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hometown</label>
                    <input 
                      value={reg.sectionA.hometown} 
                      onChange={(e) => setA("hometown", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                    <input 
                      value={reg.sectionA.district} 
                      onChange={(e) => setA("district", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Division</label>
                    <input 
                      value={reg.sectionA.division} 
                      onChange={(e) => setA("division", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                </div>
              </fieldset>
              {/* SECTION B */}
              {reg.isBusinessOwner && (
                <fieldset className="border border-gray-200 p-5 rounded-xl">
                  <legend className="px-2 py-1 text-lg font-semibold text-gray-900">SECTION B: BUSINESS INFORMATION</legend>
                  <div className="grid sm:grid-cols-2 gap-5 mt-4">
                    <div>
                      <p className="font-medium text-gray-700 mb-2">Business Set-Up</p>
                      <div className="space-y-2">
                        {["GROUP", "SDN BHD", "PLT", "SOLE PROPRIETOR", "OTHERS"].map((opt) => (
                          <label key={opt} className="inline-flex items-center gap-2">
                            <input 
                              type="radio" 
                              checked={reg.sectionB.businessSetup === opt} 
                              onChange={() => setB("businessSetup", opt as SectionB["businessSetup"])} 
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">{opt}</span>
                          </label>
                        ))}
                      </div>
                      {reg.sectionB.businessSetup === "OTHERS" && (
                        <input 
                          placeholder="Please specify" 
                          value={reg.sectionB.businessSetupOther} 
                          onChange={(e) => setB("businessSetupOther", e.target.value)} 
                          className="mt-3 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition w-full" 
                        />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 mb-2">Company Size</p>
                      <div className="space-y-2">
                        {["LARGE", "MEDIUM", "SME", "MICRO-SME"].map((opt) => (
                          <label key={opt} className="inline-flex items-center gap-2">
                            <input 
                              type="radio" 
                              checked={reg.sectionB.companySize === opt} 
                              onChange={() => setB("companySize", opt as SectionB["companySize"])} 
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Main Industry</label>
                      <input 
                        value={reg.sectionB.mainIndustry} 
                        onChange={(e) => setB("mainIndustry", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sub-Industry</label>
                      <input 
                        value={reg.sectionB.subIndustry} 
                        onChange={(e) => setB("subIndustry", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name of Organization *</label>
                      <input 
                        value={reg.sectionB.orgName} 
                        onChange={(e) => setB("orgName", e.target.value)} 
                        className={`w-full border ${errors.sectionBorgName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                        required 
                      />
                      {errors.sectionBorgName && <p className="text-red-500 text-xs mt-1">{errors.sectionBorgName}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Address *</label>
                      <textarea 
                        rows={2} 
                        value={reg.sectionB.businessAddress} 
                        onChange={(e) => setB("businessAddress", e.target.value)} 
                        className={`w-full border ${errors.sectionBbusinessAddress ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                        required 
                      />
                      {errors.sectionBbusinessAddress && <p className="text-red-500 text-xs mt-1">{errors.sectionBbusinessAddress}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Business Registration No. *</label>
                      <input 
                        value={reg.sectionB.businessRegNo} 
                        onChange={(e) => setB("businessRegNo", e.target.value)} 
                        className={`w-full border ${errors.sectionBbusinessRegNo ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                        required 
                      />
                      {errors.sectionBbusinessRegNo && <p className="text-red-500 text-xs mt-1">{errors.sectionBbusinessRegNo}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ownership (Name of Owner)</label>
                      <input 
                        value={reg.sectionB.ownershipName} 
                        onChange={(e) => setB("ownershipName", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Highest Academic Qualification</label>
                      <input 
                        value={reg.sectionB.highestAcademic} 
                        onChange={(e) => setB("highestAcademic", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Skills Certification / Qualification</label>
                      <input 
                        value={reg.sectionB.skillsCert} 
                        onChange={(e) => setB("skillsCert", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                  </div>
                  <div className="mt-6 space-y-4">
                    <p className="font-medium text-gray-700">License Category</p>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={!!reg.sectionB.licenses.cidb} 
                          onChange={(e) => setBL("cidb", e.target.checked)} 
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className="text-gray-700">1. CIDB License/Certificate</span>
                      </label>
                      {reg.sectionB.licenses.cidb && (
                        <div className="grid sm:grid-cols-2 gap-3 ml-7">
                          <input 
                            placeholder="CIDB Grade" 
                            value={reg.sectionB.licenses.cidbGrade || ""} 
                            onChange={(e) => setBL("cidbGrade", e.target.value)} 
                            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                          <input 
                            placeholder="CIDB Sub-Heads" 
                            value={reg.sectionB.licenses.cidbSubHeads || ""} 
                            onChange={(e) => setBL("cidbSubHeads", e.target.value)} 
                            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                      )}
                      <label className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={!!reg.sectionB.licenses.mof} 
                          onChange={(e) => setBL("mof", e.target.checked)} 
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className="text-gray-700">2. Ministry Of Finance</span>
                      </label>
                      <label className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={!!reg.sectionB.licenses.ePerolehan} 
                          onChange={(e) => setBL("ePerolehan", e.target.checked)} 
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                        />
                        <span className="text-gray-700">3. e-Perolehan</span>
                      </label>
                      <div className="ml-7">
                        <input 
                          placeholder="4. Other Relevant License" 
                          value={reg.sectionB.licenses.other || ""} 
                          onChange={(e) => setBL("other", e.target.value)} 
                          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition w-full" 
                        />
                      </div>
                    </div>
                  </div>
                </fieldset>
              )}
              {/* SECTION C */}
              {!reg.isBusinessOwner && (
                <fieldset className="border border-gray-200 p-5 rounded-xl">
                  <legend className="px-2 py-1 text-lg font-semibold text-gray-900">SECTION C: PROFESSIONAL SERVICES</legend>
                  <div className="grid sm:grid-cols-2 gap-5 mt-4">
                    <div className="sm:col-span-2">
                      <div className="flex flex-wrap gap-6">
                        {["PUBLIC SECTOR", "PRIVATE SECTOR"].map((opt) => (
                          <label key={opt} className="inline-flex items-center gap-2">
                            <input 
                              type="radio" 
                              checked={reg.sectionC.sector === opt} 
                              onChange={() => setC("sector", opt as SectionC["sector"])} 
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Types of Services</label>
                      <input 
                        value={reg.sectionC.serviceTypes} 
                        onChange={(e) => setC("serviceTypes", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name of Organization (formal) *</label>
                      <input 
                        value={reg.sectionC.orgName} 
                        onChange={(e) => setC("orgName", e.target.value)} 
                        className={`w-full border ${errors.sectionCorgName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                        required 
                      />
                      {errors.sectionCorgName && <p className="text-red-500 text-xs mt-1">{errors.sectionCorgName}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address (Business or Home) *</label>
                      <textarea 
                        rows={2} 
                        value={reg.sectionC.address} 
                        onChange={(e) => setC("address", e.target.value)} 
                        className={`w-full border ${errors.sectionCaddress ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                        required 
                      />
                      {errors.sectionCaddress && <p className="text-red-500 text-xs mt-1">{errors.sectionCaddress}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Position / Department</label>
                      <input 
                        value={reg.sectionC.positionDept} 
                        onChange={(e) => setC("positionDept", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Highest Academic Qualification</label>
                      <input 
                        value={reg.sectionC.highestAcademic} 
                        onChange={(e) => setC("highestAcademic", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Skills Certification / Qualification</label>
                      <input 
                        value={reg.sectionC.skillsCert} 
                        onChange={(e) => setC("skillsCert", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Other Qualification / Certification</label>
                      <input 
                        value={reg.sectionC.otherQualification} 
                        onChange={(e) => setC("otherQualification", e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                      />
                    </div>
                  </div>
                </fieldset>
              )}
              {/* SECTION D: two contacts */}
              <fieldset className="border border-gray-200 p-5 rounded-xl">
                <legend className="px-2 py-1 text-lg font-semibold text-gray-900">SECTION D: PERSON TO CONTACT</legend>
                {[0, 1].map((i) => {
                  const idx = i as 0 | 1;
                  return (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4 mt-5">
                      <h4 className="font-medium text-gray-900 mb-4">Contact {idx + 1}</h4>
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name (as in IC) *</label>
                          <input 
                            value={reg.sectionD.contacts[idx].fullName} 
                            onChange={(e) => setD(idx, "fullName", e.target.value)} 
                            className={`w-full border ${errors[`sectionDcontact${idx}fullName`] ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                          />
                          {errors[`sectionDcontact${idx}fullName`] && <p className="text-red-500 text-xs mt-1">{errors[`sectionDcontact${idx}fullName`]}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Identification Card (New) *</label>
                          <input 
                            value={reg.sectionD.contacts[idx].icNumber} 
                            onChange={(e) => setD(idx, "icNumber", e.target.value)} 
                            className={`w-full border ${errors[`sectionDcontact${idx}icNumber`] ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                          />
                          {errors[`sectionDcontact${idx}icNumber`] && <p className="text-red-500 text-xs mt-1">{errors[`sectionDcontact${idx}icNumber`]}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Relationship with Applicant</label>
                          <input 
                            value={reg.sectionD.contacts[idx].relationship} 
                            onChange={(e) => setD(idx, "relationship", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                          <input 
                            value={reg.sectionD.contacts[idx].profession} 
                            onChange={(e) => setD(idx, "profession", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Permanent Residential Address</label>
                          <textarea 
                            rows={2} 
                            value={reg.sectionD.contacts[idx].address} 
                            onChange={(e) => setD(idx, "address", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">HP</label>
                          <input 
                            value={reg.sectionD.contacts[idx].hp} 
                            onChange={(e) => setD(idx, "hp", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Home</label>
                          <input 
                            value={reg.sectionD.contacts[idx].homePhone} 
                            onChange={(e) => setD(idx, "homePhone", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                          <input 
                            type="email" 
                            value={reg.sectionD.contacts[idx].email} 
                            onChange={(e) => setD(idx, "email", e.target.value)} 
                            className={`w-full border ${errors[`sectionDcontact${idx}email`] ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                          />
                          {errors[`sectionDcontact${idx}email`] && <p className="text-red-500 text-xs mt-1">{errors[`sectionDcontact${idx}email`]}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Hometown</label>
                          <input 
                            value={reg.sectionD.contacts[idx].hometown} 
                            onChange={(e) => setD(idx, "hometown", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                          <input 
                            value={reg.sectionD.contacts[idx].district} 
                            onChange={(e) => setD(idx, "district", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Division</label>
                          <input 
                            value={reg.sectionD.contacts[idx].division} 
                            onChange={(e) => setD(idx, "division", e.target.value)} 
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </fieldset>
              {/* Declaration */}
              <div className="border border-gray-200 p-5 rounded-xl">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={reg.declarationAgreed} 
                    onChange={(e) => setField("declarationAgreed", e.target.checked)} 
                    className={`mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 rounded ${errors.declaration ? 'border-red-500' : ''}`}
                  />
                  <span className="text-gray-700">
                    Declaration: I shall fully abide by the rules and regulations of the DCCI's Constitution.
                  </span>
                </label>
                {errors.declaration && <p className="text-red-500 text-xs mt-1">{errors.declaration}</p>}
              </div>
              {/* ✅ NEW: Disclaimer Section */}
              <fieldset className="border border-gray-200 p-5 rounded-xl">
                <legend className="px-2 py-1 text-lg font-semibold text-gray-900">
                  Important Submission Guidelines
                </legend>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowDisclaimer(!showDisclaimer)}
                    className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                  >
                    {showDisclaimer ? '▲ Hide Guidelines' : '▼ View Full Guidelines'}
                  </button>
                  {showDisclaimer && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm text-gray-700 max-h-96 overflow-y-auto">
                      <ol className="list-decimal pl-5 space-y-2">
                        <li>
                          Please submit the completed Membership Application Form to the DCCI Executive Secretary or send it to DCCI’s office via post, email, or in person VIA:-<br />
                          Executive Secretary: <strong>dcci.secretariat@gmail.com</strong><br />
                          Assistant Executive (Membership and Database Management): <strong>cecelia.dcci@gmail.com</strong><br />
                          Secretariat (HP): <strong>+60 14 - 8088097</strong>
                        </li>
                        <li>Please remit RM 100.00 (one-off payment) for the entrance fee. Receipts will be issued upon payment.</li>
                        <li>Kindly provide the latest passport-sized photo, your business card, and the company profile for our reference.</li>
                        <li>Please inform DCCI immediately of any changes to your business or personal profile. This ensures that our Membership Database System remains up to date.</li>
                        <li>Please use separate attachment if space is insufficient.</li>
                        <li>Please ensure that Section E: Proposer is completed before submitting.</li>
                        <li>
                          <strong>Keep a copy</strong><br />
                          It is recommended to keep a copy of the completed form for your own records.
                        </li>
                        <li>The Membership Certificate will only be issued after the Supreme Council approves the Membership Application Form.</li>
                        <li>
                          <strong>Membership Cancellation Due to Member's Passing</strong><br />
                          In the unfortunate event of a DCCI member’s passing, it is the responsibility of the family or representative to notify DCCI to initiate the cancellation of the membership. We appreciate your understanding and cooperation in this matter.
                        </li>
                        <li>
                          A member who intends to resign from an organization should write a formal letter addressed to the appropriate authority, such as the Secretary, Chairperson, or Membership Committee. The letter should clearly state the intention to resign, indicate the effective date of resignation, and may optionally include a brief explanation for the decision.
                        </li>
                        <li>
                          <strong>Please note:</strong> Any incomplete Membership Application Form will not be processed or approved by DCCI. It is essential to ensure that all required information is provided to facilitate a smooth application process. Thank you for your understanding.
                        </li>
                      </ol>
                    </div>
                  )}
                </div>
              </fieldset>
              {/* SECTION E */}
              <fieldset className="border border-gray-200 p-5 rounded-xl">
                <legend className="px-2 py-1 text-lg font-semibold text-gray-900">SECTION E: PROPOSER & SECONDER</legend>
                <div className="grid sm:grid-cols-2 gap-5 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name of Proposer *</label>
                    <input 
                      value={reg.sectionE.proposerName} 
                      onChange={(e) => setE("proposerName", e.target.value)} 
                      className={`w-full border ${errors.sectionEproposerName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                    />
                    {errors.sectionEproposerName && <p className="text-red-500 text-xs mt-1">{errors.sectionEproposerName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Proposer Signature (type name) *</label>
                    <input 
                      value={reg.sectionE.proposerSignature} 
                      onChange={(e) => setE("proposerSignature", e.target.value)} 
                      className={`w-full border ${errors.sectionEproposerSignature ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                    />
                    {errors.sectionEproposerSignature && <p className="text-red-500 text-xs mt-1">{errors.sectionEproposerSignature}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Proposer Date</label>
                    <input 
                      type="date" 
                      value={reg.sectionE.proposerDate} 
                      onChange={(e) => setE("proposerDate", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name of Seconder *</label>
                    <input 
                      value={reg.sectionE.seconderName} 
                      onChange={(e) => setE("seconderName", e.target.value)} 
                      className={`w-full border ${errors.sectionEseconderName ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                    />
                    {errors.sectionEseconderName && <p className="text-red-500 text-xs mt-1">{errors.sectionEseconderName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Seconder Signature (type name) *</label>
                    <input 
                      value={reg.sectionE.seconderSignature} 
                      onChange={(e) => setE("seconderSignature", e.target.value)} 
                      className={`w-full border ${errors.sectionEseconderSignature ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`} 
                    />
                    {errors.sectionEseconderSignature && <p className="text-red-500 text-xs mt-1">{errors.sectionEseconderSignature}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Seconder Date</label>
                    <input 
                      type="date" 
                      value={reg.sectionE.seconderDate} 
                      onChange={(e) => setE("seconderDate", e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
                    />
                  </div>
                </div>
              </fieldset>
              {/* Payment receipt upload */}
              <fieldset className="border border-gray-200 p-5 rounded-xl">
                <legend className="px-2 py-1 text-lg font-semibold text-gray-900">Payment Instructions & Receipt Upload</legend>
                {/* Bank Details */}
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-800 mb-2">Bank Transfer Details</h4>
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Account Number:</span> 8005116451<br />
                    <span className="font-medium">Account Holder:</span> DAYAK CHAMBER OF COMMERCE AND INDUSTRY (DCCI)
                  </p>
                  <p className="mt-3 text-sm text-gray-700">
                    <span className="font-medium">Remarks:</span> Cheque to be made payable to<br />
                    <strong>DAYAK CHAMBER OF COMMERCE AND INDUSTRY (DCCI)</strong>
                  </p>
                  <p className="mt-3 text-sm text-gray-700">
                    <span className="font-medium">Fax the pay-in slip to:</span> <strong>082-422806</strong>
                  </p>
                </div>
                {/* Upload */}
                <div className="mt-6 space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Upload Payment Receipt (PDF) *
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleReceiptPdf}
                    className={`block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100
                      ${errors.receipt ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2
                      focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition`}
                  />
                  {uploadingReceipt && <p className="text-sm text-gray-600">Uploading…</p>}
                  {receiptUrl && (
                    <p className="text-sm text-green-700 break-all">
                      Attached: <a href={receiptUrl} target="_blank" rel="noopener noreferrer" className="underline font-medium">receipt.pdf</a>
                    </p>
                  )}
                  {receiptErr && <p className="text-sm text-red-600">{receiptErr}</p>}
                  {errors.receipt && <p className="text-red-500 text-xs mt-1">{errors.receipt}</p>}
                </div>
              </fieldset>
              <button 
                type="submit" 
                disabled={submitting} // NEW: Disable button during submission
                className={`w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {submitting ? 'Submitting...' : 'Submit Application'} {/* NEW: Button text changes during submission */}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}