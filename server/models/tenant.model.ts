// server/models/tenant.model.ts
import { prisma } from './prisma';

export async function createTenant(
  supabaseId: string,
  name: string,
  email: string,
  verified = false
) {
  const [firstName, lastName] = name.split(' ');
  
  return prisma.tenant.create({
    data: {
      supabaseId,
      firstName: firstName || name,
      lastName: lastName || '',
      email,
      verified,
      backgroundCheckStatus: 'Not Started',
      isRenting: false,
      plaidVerified: false,
      identityVerified: false,
      bankAccountVerified: false,
      verifications: {
        identity: false,
        income: false,
        bankAccount: false
      }
    },
  });
}

export async function findTenantBySupabaseId(supabaseId: string) {
  return prisma.tenant.findUnique({
    where: { supabaseId },
    include: {
      applications: {
        include: {
          property: {
            include: {
              landlord: true
            }
          }
        }
      }
    }
  });
}

export async function updateTenantProfileImage(supabaseId: string, url: string) {
  return prisma.tenant.update({
    where: { supabaseId },
    data: {
      profileImage: url,
    },
  });
}

export async function updateTenantProfile(supabaseId: string, data: any) {
  return prisma.tenant.update({
    where: { supabaseId },
    data
  });
}

export async function updateTenantVerification(
  supabaseId: string,
  verificationData: {
    identityVerified?: boolean;
    verifiedFirstName?: string;
    verifiedLastName?: string;
    verifiedEmail?: string;
    verifiedPhone?: string;
    identityVerifiedAt?: Date;
  }
) {
  return prisma.tenant.update({
    where: { supabaseId },
    data: {
      ...verificationData,
      identityVerifiedAt: verificationData.identityVerified ? new Date() : undefined
    }
  });
}

export async function updateTenantBankInfo(
  supabaseId: string,
  bankData: {
    bankAccountVerified?: boolean;
    bankName?: string;
    bankAccountType?: string;
    bankAccountBalance?: number;
    bankAccountMask?: string;
    plaidAccessToken?: string;
    plaidVerified?: boolean;
  }
) {
  return prisma.tenant.update({
    where: { supabaseId },
    data: {
      ...bankData,
      bankAccountVerifiedAt: bankData.bankAccountVerified ? new Date() : undefined,
      plaidVerifiedAt: bankData.plaidVerified ? new Date() : undefined
    }
  });
}

export async function updateTenantIncome(
  supabaseId: string,
  incomeData: {
    verifiedIncome?: number;
  }
) {
  return prisma.tenant.update({
    where: { supabaseId },
    data: {
      ...incomeData,
      incomeVerifiedAt: incomeData.verifiedIncome ? new Date() : undefined
    }
  });
}

export async function findApplicationsByTenantId(supabaseId: string) {
  return prisma.application.findMany({
    where: { tenantId: supabaseId },
    include: {
      property: {
        include: {
          landlord: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              profileImage: true
            }
          }
        }
      }
    }
  });
}