// server/services/tenant.service.ts
import { supabase } from '../lib/supabase';
import { prisma } from '../models/prisma';
import {
  findTenantBySupabaseId,
  createTenant,
  countApplications,
} from '../models/tenant.model';
import {
  createFavorite,
  createApplication,
  findAllProperties,
  findPropertiesByFilter,
} from '../models/property.model';
import { Prisma, Property } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import type { Multer } from 'multer';
import {
  verifyTenantIncome,
  verifyTenantIdentity,
  verifyTenantBankAccount,
  createPlaidLinkToken,
  exchangePublicToken,
  createSandboxPublicToken as createPlaidSandboxToken,
} from './plaid.service';
import { Tenant } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

// ---------- 1. AUTH ----------

interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

export async function signupTenant({ name, email, password }: SignupPayload) {
  // 1. Supabase sign-up
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('No user returned from Supabase');

  // 2. Create Tenant in DB
  const tenant = await createTenant(data.user.id, name, email);
  return tenant;
}

export async function loginTenant({ email, password }: LoginPayload) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.session?.access_token) throw new Error('No access token returned from Supabase');

  return {
    token: data.session.access_token,
    message: 'Login successful',
  };
}

// ---------- 2. PROFILE ----------

export async function getTenantProfile(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Count application statuses
  const ongoing = await countApplications(supabaseId, 'Pending');
  const rejected = await countApplications(supabaseId, 'Rejected');
  const completed = await countApplications(supabaseId, 'Approved');

  return {
    tenantId: supabaseId,
    firstName: tenant.firstName,
    lastName: tenant.lastName,
    email: tenant.email,
    phone: tenant.phone,
    verified: tenant.verified,
    profileImage: tenant.profileImage,
    dateOfBirth: tenant.dateOfBirth,
    currentAddress: tenant.currentAddress,
    ssn: tenant.ssn,
    creditScore: tenant.creditScore,
    lastCreditCheck: tenant.lastCreditCheck,
    backgroundCheckStatus: tenant.backgroundCheckStatus,
    isRenting: tenant.isRenting,
    socialLinks: {
      linkedin: tenant.linkedinUrl,
      facebook: tenant.facebookUrl,
      instagram: tenant.instagramUrl,
    },
    paymentInfo: {
      cardLast4: tenant.creditCardLast4,
      cardBrand: tenant.creditCardBrand,
      cardExpiry: tenant.creditCardExpiry,
    },
    profile: {
      occupation: tenant.occupation,
      income: tenant.income,
      preferredMoveInDate: tenant.preferredMoveInDate,
      bio: tenant.bio,
    },
    verifications: {
      identity: tenant.identityVerified,
      income: Boolean(tenant.verifiedIncome),
      bankAccount: tenant.bankAccountVerified,
      lastVerified: tenant.plaidVerifiedAt?.toISOString(),
    },
    applications: {
      ongoing,
      rejected,
      completed,
    },
  };
}

interface UpdateTenantProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  occupation?: string;
  income?: number;
  preferredMoveInDate?: Date;
  bio?: string;
}

export async function updateTenantProfile(supabaseId: string, data: UpdateTenantProfilePayload) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const updatedTenant = await prisma.tenant.update({
    where: { supabaseId },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });

  return {
    message: 'Profile updated successfully',
    profile: {
      firstName: updatedTenant.firstName,
      lastName: updatedTenant.lastName,
      email: updatedTenant.email,
      phone: updatedTenant.phone,
      profileImage: updatedTenant.profileImage,
      socialLinks: {
        linkedin: updatedTenant.linkedinUrl,
        facebook: updatedTenant.facebookUrl,
        instagram: updatedTenant.instagramUrl,
      },
      occupation: updatedTenant.occupation,
      income: updatedTenant.income,
      preferredMoveInDate: updatedTenant.preferredMoveInDate,
      bio: updatedTenant.bio,
    },
  };
}

export async function uploadTenantProfileImage(supabaseId: string, file: Express.Multer.File, accessToken: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Create a new Supabase client with the user's token
  const userSupabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    }
  );

  // Create unique file path
  const fileExt = file.originalname.split('.').pop();
  const fileName = `${supabaseId}/profile.${fileExt}`;

  // Upload to Supabase storage with auth context
  const { data, error } = await userSupabase.storage
    .from('profile-images')
    .upload(fileName, file.buffer, {
      upsert: true,
      contentType: file.mimetype
    });

  if (error) {
    throw error;
  }

  // Get public URL
  const { data: { publicUrl } } = userSupabase.storage
    .from('profile-images')
    .getPublicUrl(fileName);

  // Update tenant profile with new image URL
  await prisma.tenant.update({
    where: { supabaseId },
    data: { profileImage: publicUrl }
  });

  return { publicUrl };
}

export async function deleteTenantProfileImage(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Update tenant profile to remove image URL
  await prisma.tenant.update({
    where: { supabaseId },
    data: { profileImage: null }
  });

  return { message: 'Profile image removed successfully' };
}

// ---------- 3. PROPERTY SEARCH & FAVORITES ----------

export async function getAllProperties() {
  const properties = await findAllProperties();
  return properties.map((p) => ({
    propertyId: p.id,
    address: p.address,
    city: p.city,
    state: p.state,
    postalCode: p.postalCode,
    country: p.country,
    price: p.price,
    propertyType: p.propertyType,
    floorNumber: p.floorNumber,
    availableDate: p.availableDate,
    totalSquareFeet: p.totalSquareFeet,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    roomDetails: p.roomDetails,
    hasParking: p.hasParking,
    parkingSpaces: p.parkingSpaces,
    heatingAndAC: p.heatingAndAC,
    laundryType: p.laundryType,
    hasMicrowave: p.hasMicrowave,
    hasRefrigerator: p.hasRefrigerator,
    isPetFriendly: p.isPetFriendly,
    hasBasement: p.hasBasement,
    photos: p.photos || [],
    description: p.description,
    landlord: p.landlord ? {
      firstName: p.landlord.firstName,
      lastName: p.landlord.lastName,
      email: p.landlord.email,
      phone: p.landlord.phone,
    } : null,
  }));
}

interface SearchPreferences {
  priceRange?: [number, number];
  location?: string;
  bedrooms?: number;
}

export async function searchPropertiesUsingAI(preferences: SearchPreferences) {
  const [min, max] = preferences.priceRange || [0, 9999999];
  const whereClause: any = {
    price: { gte: min, lte: max },
  };
  const properties = await findPropertiesByFilter(whereClause);
  return properties;
}

export async function filterProperties(query: any) {
  const whereClause: any = {};

  if (query.priceRange) {
    const [min, max] = query.priceRange.split(',').map(Number);
    whereClause.price = { gte: min, lte: max };
  }
  if (query.location) {
    whereClause.address = { contains: query.location, mode: 'insensitive' };
  }
  if (query.bedrooms) {
    whereClause.bedrooms = parseInt(query.bedrooms);
  }

  return findPropertiesByFilter(whereClause);
}

export async function addToFavorites(supabaseId: string, propertyId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Check if favorite already exists
  const existingFavorite = await prisma.favorite.findFirst({
    where: {
      tenantId: supabaseId,
      propertyId: propertyId
    }
  });

  if (existingFavorite) {
    throw new Error('Property is already in favorites');
  }

  // Create new favorite if it doesn't exist
  const favorite = await prisma.favorite.create({
    data: {
      id: uuidv4(), // Make sure to import { v4 as uuidv4 } from 'uuid'
      tenantId: supabaseId,
      propertyId: propertyId,
      updatedAt: new Date()
    },
    include: {
      property: {
        select: {
          id: true,
          address: true,
          price: true,
          photos: true,
          bedrooms: true,
          bathrooms: true,
          landlord: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    }
  });

  return { favorite };
}

export async function removeFromFavorites(supabaseId: string, propertyId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Delete the favorite
  await prisma.favorite.deleteMany({
    where: {
      tenantId: supabaseId,
      propertyId: propertyId
    }
  });

  return { message: 'Property removed from favorites successfully' };
}

export async function getFavorites(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const favorites = await prisma.favorite.findMany({
    where: { 
      tenantId: supabaseId  // This matches the column name in the Favorite table
    },
    include: {
      property: {
        select: {
          id: true,
          address: true,
          price: true,
          photos: true,
          bedrooms: true,
          bathrooms: true,
          landlord: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return { favorites };
}

// ---------- 4. APPLICATION ----------

export async function applyToProperty(supabaseId: string, propertyId: string, documents: {
  id: string;
  bankStatement: string;
  form410: string;
}) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Validate that all required documents are provided
  if (!documents || !documents.id || !documents.bankStatement || !documents.form410) {
    throw new Error('All required documents (ID, bank statement, and Form 410) must be uploaded before applying');
  }

  // Validate that the document URLs are not empty strings
  if (!documents.id.trim() || !documents.bankStatement.trim() || !documents.form410.trim()) {
    throw new Error('All required documents must be valid URLs');
  }

  await createApplication(supabaseId, propertyId, {
    documents
  });

  return {
    message: 'Application submitted successfully',
    status: 'Pending verification',
  };
}

interface UpdateTenantPaymentInfoPayload {
  creditCardLast4?: string;
  creditCardBrand?: string;
  creditCardExpiry?: string;
}

export async function updateTenantPaymentInfo(supabaseId: string, data: UpdateTenantPaymentInfoPayload) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const updatedTenant = await prisma.tenant.update({
    where: { supabaseId },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });

  return {
    message: 'Payment information updated successfully',
    paymentInfo: {
      cardLast4: updatedTenant.creditCardLast4,
      cardBrand: updatedTenant.creditCardBrand,
      cardExpiry: updatedTenant.creditCardExpiry,
    },
  };
}

export async function uploadApplicationDocuments(
  supabaseId: string,
  idFile: Express.Multer.File,
  bankStatementFile: Express.Multer.File,
  form410File: Express.Multer.File,
  accessToken: string
) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Create a new Supabase client with the user's token
  const userSupabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    }
  );

  const uploadDocument = async (file: Express.Multer.File, docType: string) => {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${supabaseId}/${docType}.${fileExt}`;

    const { error } = await userSupabase.storage
      .from('application-documents')
      .upload(fileName, file.buffer, {
        upsert: true,
        contentType: file.mimetype
      });

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = userSupabase.storage
      .from('application-documents')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  // Upload all documents in parallel
  const [idUrl, bankStatementUrl, form410Url] = await Promise.all([
    uploadDocument(idFile, 'id'),
    uploadDocument(bankStatementFile, 'bank-statement'),
    uploadDocument(form410File, 'form-410')
  ]);

  return {
    message: 'Documents uploaded successfully',
    documents: {
      id: idUrl,
      bankStatement: bankStatementUrl,
      form410: form410Url
    }
  };
}

export async function updateApplicationDocuments(
  supabaseId: string,
  applicationId: string,
  accessToken: string,
  idFile?: Express.Multer.File,
  bankStatementFile?: Express.Multer.File,
  form410File?: Express.Multer.File
) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Check if application exists and belongs to tenant
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { tenant: true }
  });

  if (!application) throw new Error('Application not found');
  if (application.tenantId !== tenant.supabaseId) throw new Error('Application does not belong to this tenant');
  if (application.status !== 'Pending') throw new Error('Can only update documents for pending applications');

  // Create a new Supabase client with the user's token
  const userSupabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    }
  );

  const uploadDocument = async (file: Express.Multer.File, docType: string) => {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${supabaseId}/${docType}.${fileExt}`;

    const { error } = await userSupabase.storage
      .from('application-documents')
      .upload(fileName, file.buffer, {
        upsert: true,
        contentType: file.mimetype
      });

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = userSupabase.storage
      .from('application-documents')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  // Get existing documents
  const existingDocs = application.documents as { 
    id: string; 
    bankStatement: string; 
    form410: string; 
  } | null;

  // Upload new documents and merge with existing ones
  const updatedDocs = {
    id: idFile ? await uploadDocument(idFile, 'id') : existingDocs?.id,
    bankStatement: bankStatementFile ? await uploadDocument(bankStatementFile, 'bank-statement') : existingDocs?.bankStatement,
    form410: form410File ? await uploadDocument(form410File, 'form-410') : existingDocs?.form410
  };

  // Update application with new document URLs
  await prisma.application.update({
    where: { id: applicationId },
    data: {
      documents: updatedDocs
    }
  });

  return {
    message: 'Documents updated successfully',
    documents: updatedDocs
  };
}

export async function revokeApplication(supabaseId: string, applicationId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { tenant: true }
  });

  if (!application) throw new Error('Application not found');
  if (application.tenantId !== supabaseId) throw new Error('Application does not belong to this tenant');

  await prisma.application.delete({
    where: { id: applicationId }
  });

  return { message: 'Application revoked successfully' };
}

export async function revokeManyApplications(supabaseId: string, applicationIds: string[]) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const applications = await prisma.application.findMany({
    where: { id: { in: applicationIds } },
    include: { tenant: true }
  });

  // Verify all applications belong to this tenant
  applications.forEach(app => {
    if (app.tenantId !== supabaseId) throw new Error('One or more applications do not belong to this tenant');
  });

  await prisma.application.deleteMany({
    where: { id: { in: applicationIds } }
  });

  return { message: 'Applications revoked successfully' };
}

export async function addApplicationNote(supabaseId: string, applicationId: string, data: { content: string }) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { tenant: true }
  });

  if (!application) throw new Error('Application not found');
  if (application.tenantId !== supabaseId) throw new Error('Application does not belong to this tenant');

  await prisma.$executeRaw`
    INSERT INTO "ApplicationNote" ("id", "applicationId", "content", "creatorType", "creatorId", "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), ${applicationId}, ${data.content}, 'Tenant', ${supabaseId}, NOW(), NOW())
  `;

  return { message: 'Note added successfully' };
}

export async function getApplicationNotes(supabaseId: string, applicationId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { tenant: true }
  });

  if (!application) throw new Error('Application not found');
  if (application.tenantId !== supabaseId) throw new Error('Application does not belong to this tenant');

  const notes = await prisma.applicationNote.findMany({
    where: { applicationId },
    orderBy: { createdAt: 'desc' }
  });

  return { notes };
}

// ---------- 5. PLAID VERIFICATION ----------

export async function initiatePlaidVerification(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const linkToken = await createPlaidLinkToken(supabaseId);
  return { linkToken };
}

export async function completePlaidVerification(supabaseId: string, publicToken: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  // Exchange public token for access token
  const accessToken = await exchangePublicToken(publicToken);

  // Run verifications in parallel
  const [identityResult, incomeResult, bankAccountResult] = await Promise.all([
    verifyTenantIdentity(supabaseId, accessToken),
    verifyTenantIncome(supabaseId, accessToken),
    verifyTenantBankAccount(supabaseId, accessToken),
  ]);

  // Update overall verification status
  await prisma.tenant.update({
    where: { supabaseId },
    data: {
      plaidVerified: true,
      plaidVerifiedAt: new Date(),
      verified: true, // Also update the main verified flag
    }
  });

  return {
    success: true,
    message: 'Plaid verification completed successfully',
    verifications: {
      identity: identityResult,
      income: incomeResult,
      bankAccount: bankAccountResult
    }
  };
}

export async function getVerificationStatus(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const result = await prisma.tenant.findUnique({
    where: { supabaseId },
    select: {
      plaidVerified: true,
      plaidVerifiedAt: true,
      identityVerified: true,
      identityVerifiedAt: true,
      bankAccountVerified: true,
      bankAccountVerifiedAt: true,
      verifiedIncome: true,
      incomeVerifiedAt: true,
      verifiedFirstName: true,
      verifiedLastName: true,
      verifiedEmail: true,
      verifiedPhone: true,
      bankName: true,
      bankAccountType: true,
      bankAccountBalance: true,
      bankAccountMask: true,
    }
  });

  if (!result) throw new Error('Failed to fetch verification status');

  return {
    plaidVerified: Boolean(result.plaidVerified),
    plaidVerifiedAt: result.plaidVerifiedAt,
    identityVerified: Boolean(result.identityVerified),
    identityVerifiedAt: result.identityVerifiedAt,
    bankAccountVerified: Boolean(result.bankAccountVerified),
    bankAccountVerifiedAt: result.bankAccountVerifiedAt,
    verifiedIncome: result.verifiedIncome,
    incomeVerifiedAt: result.incomeVerifiedAt,
    identity: {
      firstName: result.verifiedFirstName,
      lastName: result.verifiedLastName,
      email: result.verifiedEmail,
      phone: result.verifiedPhone,
    },
    bankAccount: {
      bankName: result.bankName,
      accountType: result.bankAccountType,
      balance: result.bankAccountBalance,
      accountMask: result.bankAccountMask,
    }
  };
}

export async function createSandboxPublicToken(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const publicToken = await createPlaidSandboxToken();
  return { publicToken };
}

export async function getTenantApplications(supabaseId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const applications = await prisma.application.findMany({
    where: { tenantId: supabaseId },
    include: {
      property: {
        select: {
          id: true,
          address: true,
          price: true,
          photos: true,
          bedrooms: true,
          bathrooms: true,
          landlord: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return {
    applications: applications.map(app => ({
      id: app.id,
      status: app.status,
      documents: app.documents,
      createdAt: app.createdAt,
      property: {
        id: app.property.id,
        address: app.property.address,
        price: app.property.price,
        photos: app.property.photos,
        bedrooms: app.property.bedrooms,
        bathrooms: app.property.bathrooms,
        landlord: app.property.landlord
      }
    }))
  };
}

export async function getTenantApplication(supabaseId: string, applicationId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      property: {
        select: {
          id: true,
          address: true,
          price: true,
          photos: true,
          bedrooms: true,
          bathrooms: true,
          landlord: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    }
  });

  if (!application) throw new Error('Application not found');
  if (application.tenantId !== supabaseId) throw new Error('Application does not belong to this tenant');

  return {
    id: application.id,
    status: application.status,
    documents: application.documents,
    createdAt: application.createdAt,
    property: {
      id: application.property.id,
      address: application.property.address,
      price: application.property.price,
      photos: application.property.photos,
      bedrooms: application.property.bedrooms,
      bathrooms: application.property.bathrooms,
      landlord: application.property.landlord
    }
  };
}

export async function getTenantApplicationsByStatus(supabaseId: string, status: 'Pending' | 'Approved' | 'Rejected') {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const applications = await prisma.application.findMany({
    where: { 
      tenantId: supabaseId,
      status
    },
    include: {
      property: {
        select: {
          id: true,
          address: true,
          price: true,
          photos: true,
          bedrooms: true,
          bathrooms: true,
          landlord: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return {
    applications: applications.map(app => ({
      id: app.id,
      status: app.status,
      documents: app.documents,
      createdAt: app.createdAt,
      property: {
        id: app.property.id,
        address: app.property.address,
        price: app.property.price,
        photos: app.property.photos,
        bedrooms: app.property.bedrooms,
        bathrooms: app.property.bathrooms,
        landlord: app.property.landlord
      }
    }))
  };
}

export async function checkApplicationExists(supabaseId: string, propertyId: string) {
  const tenant = await findTenantBySupabaseId(supabaseId);
  if (!tenant) throw new Error('Tenant not found');

  const application = await prisma.application.findFirst({
    where: {
      tenantId: supabaseId,
      propertyId,
      createdAt: {
        // Only check applications from the current month
        gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      }
    }
  });

  return {
    hasApplied: Boolean(application),
    application: application ? {
      id: application.id,
      status: application.status,
      createdAt: application.createdAt
    } : null
  };
}
