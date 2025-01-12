export interface TenantProfile {
  tenantId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  verified: boolean;
  profileImage: string | null;
  socialLinks: {
    linkedin: string | null;
    facebook: string | null;
    instagram: string | null;
  };
  occupation?: string;
  income?: number;
  currentAddress?: string;
  preferredMoveInDate?: string;
  bio?: string;
  bankName?: string;
  bankAccountType?: string;
  bankAccountBalance?: number;
  bankAccountMask?: string;
  verifications: {
    identity: boolean;
    income: boolean;
    bankAccount: boolean;
    lastVerified?: string;
  };
  applications?: {
    ongoing: number;
    rejected: number;
    completed: number;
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