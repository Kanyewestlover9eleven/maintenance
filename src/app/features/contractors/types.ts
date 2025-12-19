export type MemberStatus = "ACTIVE" | "INACTIVE" | "DECEASED";

export type Contractor = {
  id: number;
  name: string | null;
  gender: string | null;
  age: number | null;
  nationalId: string | null;
  membershipDate: string | null;

  // ✅ New fields
  companyName: string;
  companyRegNo: string | null;
  businessAddress: string | null;
  postalAddress: string | null;
  email: string | null;
  officePhone: string | null;
  mobilePhone: string | null;
  fax: string | null;
  website: string | null;

  companyLicenseNo: string | null;
  addressEmail: string | null;
  contactFax: string | null;
  region: string | null;
  coreBusiness: string | null;
  industryType: string | null;
  status: MemberStatus | null;
  createdAt: string;
};