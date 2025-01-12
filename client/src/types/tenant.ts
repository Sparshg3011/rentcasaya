export interface TenantProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  occupation: string | null;
  income: number | null;
  preferredMoveInDate: string | null;
  bio: string | null;
  profileImage: string | null;
  socialLinks: {
    linkedin: string | null;
    facebook: string | null;
    instagram: string | null;
  };
  currentAddress: string | null;
  dateOfBirth: string | null;
  ssn: string | null;
  backgroundCheckStatus: string;
  creditScore: number | null;
  lastCreditCheck: string | null;
  verifications: {
    identity: boolean;
    income: boolean;
    bankAccount: boolean;
  };
}

export interface TenantApplication {
  id: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  documents: {
    id: string;
    bankStatement: string;
    form410: string;
  };
  createdAt: string;
  property: {
    id: string;
    address: string;
    price: number;
    photos: string[];
    bedrooms: number;
    bathrooms: number;
    landlord: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string | null;
    };
  };
}

export interface TenantVerificationStatus {
  plaidVerified: boolean;
  plaidVerifiedAt: string | null;
  identityVerified: boolean;
  identityVerifiedAt: string | null;
  bankAccountVerified: boolean;
  bankAccountVerifiedAt: string | null;
  verifiedIncome: number | null;
  incomeVerifiedAt: string | null;
} 