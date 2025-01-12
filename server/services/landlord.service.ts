import { supabase } from '../lib/supabase';
import { prisma } from '../models/prisma';
import {
  findLandlordBySupabaseId,
  createLandlord,
} from '../models/landlord.model';
import {
  createProperty,
  updatePropertyById,
  deletePropertyById,
  findPropertyByIdAndLandlord,
} from '../models/property.model';
import { createClient } from '@supabase/supabase-js';
import type { Multer } from 'multer';
import type { AddPropertyPayload } from '../types/property.types';

// ---------- 1. AUTH ----------

interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export async function signupLandlord({ name, email, password }: SignupPayload) {
  // 1. Supabase sign-up
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('No user returned from Supabase');

  // 2. Create Landlord in DB
  const landlord = await createLandlord(data.user.id, name, email);
  return landlord;
}

interface LoginPayload {
  email: string;
  password: string;
}

export async function loginLandlord({ email, password }: LoginPayload) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.session?.access_token) throw new Error('No access token returned from Supabase');

  return {
    token: data.session.access_token,
    message: 'Login successful',
  };
}

// ---------- 2. PROFILE ----------

export async function getLandlordProfile(supabaseId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  return {
    landlordId: supabaseId,
    firstName: landlord.firstName,
    lastName: landlord.lastName,
    email: landlord.email,
    phone: landlord.phone,
    verified: landlord.verified,
    profileImage: landlord.profileImage,
    socialLinks: {
      linkedin: landlord.linkedinUrl,
      facebook: landlord.facebookUrl,
      instagram: landlord.instagramUrl,
      website: landlord.websiteUrl,
    },
    businessInfo: {
      companyName: landlord.companyName,
      businessAddress: landlord.businessAddress,
      taxId: landlord.taxId,
    },
    bankInfo: {
      bankName: landlord.bankName,
      accountNumber: landlord.accountNumber,
      routingNumber: landlord.routingNumber,
    },
    profile: {
      bio: landlord.bio,
      yearsOfExperience: landlord.yearsOfExperience,
    },
    properties: landlord.properties.map(p => ({
      id: p.id,
      address: p.address,
      price: p.price,
      photos: p.photos,
      description: p.description,
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      applications: p.applications.map(a => ({
        id: a.id,
        status: a.status,
        tenant: a.tenant,
      })),
    })),
  };
}

// ---------- 3. PROPERTY MANAGEMENT ----------

export async function addProperty(supabaseId: string, propertyData: AddPropertyPayload) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await createProperty(supabaseId, propertyData);
  return property;
}

export async function updateProperty(supabaseId: string, propertyId: string, propertyData: Partial<AddPropertyPayload>) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await updatePropertyById(propertyId, supabaseId, propertyData);
  return property;
}

export async function deleteProperty(supabaseId: string, propertyId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  await deletePropertyById(propertyId, supabaseId);
  return { message: 'Property deleted successfully' };
}

export async function getPropertyDetails(supabaseId: string, propertyId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await findPropertyByIdAndLandlord(propertyId, supabaseId);
  if (!property) throw new Error('Property not found');

  return property;
}

interface UpdateLandlordProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  websiteUrl?: string;
  companyName?: string;
  businessAddress?: string;
  taxId?: string;
  bio?: string;
  yearsOfExperience?: number;
}

export async function updateLandlordProfile(supabaseId: string, data: UpdateLandlordProfilePayload) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const updatedLandlord = await prisma.landlord.update({
    where: { supabaseId },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });

  return {
    message: 'Profile updated successfully',
    profile: {
      firstName: updatedLandlord.firstName,
      lastName: updatedLandlord.lastName,
      email: updatedLandlord.email,
      phone: updatedLandlord.phone,
      profileImage: updatedLandlord.profileImage,
      socialLinks: {
        linkedin: updatedLandlord.linkedinUrl,
        facebook: updatedLandlord.facebookUrl,
        instagram: updatedLandlord.instagramUrl,
        website: updatedLandlord.websiteUrl,
      },
      businessInfo: {
        companyName: updatedLandlord.companyName,
        businessAddress: updatedLandlord.businessAddress,
        taxId: updatedLandlord.taxId,
      },
      bio: updatedLandlord.bio,
      yearsOfExperience: updatedLandlord.yearsOfExperience,
    },
  };
}

export async function updateLandlordBankInfo(supabaseId: string, data: {
  bankName?: string;
  accountNumber?: string;
  routingNumber?: string;
  accountName?: string;
  eTransferEmail?: string;
  eTransferPhone?: string;
  preferredPaymentMethod?: 'directDeposit' | 'eTransfer';
}) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  // Validate data based on preferred payment method
  if (data.preferredPaymentMethod === 'directDeposit') {
    if (!data.bankName || !data.accountNumber || !data.routingNumber || !data.accountName) {
      throw new Error('All direct deposit fields are required');
    }
  } else if (data.preferredPaymentMethod === 'eTransfer') {
    if (!data.eTransferEmail && !data.eTransferPhone) {
      throw new Error('Either e-transfer email or phone is required');
    }
  }

  const updateData = {
    ...(data.bankName && { bankName: data.bankName }),
    ...(data.accountNumber && { accountNumber: data.accountNumber }),
    ...(data.routingNumber && { routingNumber: data.routingNumber }),
    ...(data.accountName && { accountName: data.accountName }),
    ...(data.eTransferEmail && { eTransferEmail: data.eTransferEmail }),
    ...(data.eTransferPhone && { eTransferPhone: data.eTransferPhone }),
    ...(data.preferredPaymentMethod && { preferredPaymentMethod: data.preferredPaymentMethod }),
  };

  return prisma.landlord.update({
    where: { supabaseId },
    data: updateData
  });
}

export async function uploadLandlordProfileImage(supabaseId: string, file: Express.Multer.File, accessToken: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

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
    console.error('Storage error:', error);
    throw error;
  }

  // Get public URL
  const { data: { publicUrl } } = userSupabase.storage
    .from('profile-images')
    .getPublicUrl(fileName);

  // Update landlord profile with new image URL
  await prisma.landlord.update({
    where: { supabaseId },
    data: { profileImage: publicUrl }
  });

  return { publicUrl };
}

export async function deleteLandlordProfileImage(supabaseId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  // Update landlord profile to remove image URL
  await prisma.landlord.update({
    where: { supabaseId },
    data: { profileImage: null }
  });

  return { message: 'Profile image removed successfully' };
}

export async function getLandlordProperties(supabaseId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const properties = await prisma.property.findMany({
    where: { landlordId: supabaseId },
    include: {
      applications: {
        include: {
          tenant: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              backgroundCheckStatus: true,
            }
          }
        }
      }
    }
  });

  return {
    properties: properties.map(p => ({
      id: p.id,
      address: p.address,
      price: p.price,
      photos: p.photos,
      description: p.description,
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      applications: p.applications.map(a => ({
        id: a.id,
        status: a.status,
        tenant: a.tenant,
      })),
    }))
  };
}

export async function getLandlordProperty(supabaseId: string, propertyId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId: supabaseId
    },
    include: {
      applications: {
        include: {
          tenant: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              backgroundCheckStatus: true,
            }
          }
        }
      }
    }
  });

  if (!property) throw new Error('Property not found');

  return {
    id: property.id,
    address: property.address,
    price: property.price,
    photos: property.photos,
    description: property.description,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    applications: property.applications.map(a => ({
      id: a.id,
      status: a.status,
      tenant: a.tenant,
    })),
  };
}

interface AddTenantReviewPayload {
  tenantId: string;
  rating: number;
  content: string;
  isPublic: boolean;
}

export async function addTenantReview(supabaseId: string, data: AddTenantReviewPayload) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  // Verify the tenant exists
  const tenant = await prisma.tenant.findUnique({
    where: { supabaseId: data.tenantId }
  });

  if (!tenant) throw new Error('Tenant not found');

  // Check if landlord has already reviewed this tenant
  const existingReview = await prisma.$queryRaw`
    SELECT * FROM "TenantReview"
    WHERE "tenantId" = ${data.tenantId}
    AND "landlordId" = ${supabaseId}
    LIMIT 1;
  `;

  if (Array.isArray(existingReview) && existingReview.length > 0) {
    throw new Error('You have already reviewed this tenant');
  }

  // Validate rating
  if (data.rating < 1 || data.rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  // Create review
  const review = await prisma.$executeRaw`
    INSERT INTO "TenantReview" ("id", "tenantId", "landlordId", "rating", "content", "isPublic", "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), ${data.tenantId}, ${supabaseId}, ${data.rating}, ${data.content}, ${data.isPublic}, NOW(), NOW())
    RETURNING *;
  `;

  return review;
}

export async function getTenantReviews(supabaseId: string, tenantId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  // Get reviews
  const reviews = await prisma.$queryRaw`
    SELECT r.*, l."firstName" as landlord_first_name, l."lastName" as landlord_last_name, l."profileImage" as landlord_profile_image
    FROM "TenantReview" r
    JOIN "Landlord" l ON r."landlordId" = l."supabaseId"
    WHERE r."tenantId" = ${tenantId}
    AND (r."isPublic" = true OR r."landlordId" = ${supabaseId})
    ORDER BY r."createdAt" DESC;
  `;

  return Array.isArray(reviews) ? reviews.map((review: any) => ({
    id: review.id,
    tenantId: review.tenantId,
    landlordId: review.landlordId,
    rating: review.rating,
    content: review.content,
    isPublic: review.isPublic,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    landlord: {
      firstName: review.landlord_first_name,
      lastName: review.landlord_last_name,
      profileImage: review.landlord_profile_image
    }
  })) : [];
}

export async function getPropertyApplications(supabaseId: string, propertyId: string, status?: 'Pending' | 'Approved' | 'Rejected') {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId: supabaseId
    }
  });

  if (!property) throw new Error('Property not found');

  const applications = await prisma.application.findMany({
    where: {
      propertyId,
      ...(status ? { status } : {})
    },
    include: {
      tenant: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          backgroundCheckStatus: true,
          plaidVerified: true,
          identityVerified: true,
          bankAccountVerified: true,
          verifiedIncome: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return { applications };
}

export async function updateApplicationStatus(
  supabaseId: string,
  propertyId: string,
  applicationId: string,
  status: 'Approved' | 'Rejected'
) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId: supabaseId
    }
  });

  if (!property) throw new Error('Property not found');

  const application = await prisma.application.findUnique({
    where: { id: applicationId }
  });

  if (!application) throw new Error('Application not found');
  if (application.propertyId !== propertyId) throw new Error('Application does not belong to this property');

  const updatedApplication = await prisma.application.update({
    where: { id: applicationId },
    data: { status },
    include: {
      tenant: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phone: true
        }
      }
    }
  });

  return {
    message: `Application ${status.toLowerCase()} successfully`,
    application: updatedApplication
  };
}

export async function addApplicationNote(supabaseId: string, applicationId: string, data: { content: string }) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      property: {
        landlordId: supabaseId
      }
    }
  });

  if (!application) throw new Error('Application not found or does not belong to your property');

  await prisma.applicationNote.create({
    data: {
      applicationId,
      content: data.content,
      creatorType: 'Landlord',
      creatorId: supabaseId
    }
  });

  return { message: 'Note added successfully' };
}

export async function getApplicationNotes(supabaseId: string, applicationId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      property: {
        landlordId: supabaseId
      }
    }
  });

  if (!application) throw new Error('Application not found or does not belong to your property');

  const notes = await prisma.applicationNote.findMany({
    where: { applicationId },
    orderBy: { createdAt: 'desc' }
  });

  return { notes };
}

export async function getApplicationDocuments(supabaseId: string, applicationId: string) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  // Find the application and verify it belongs to one of the landlord's properties
  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      property: {
        landlordId: supabaseId
      }
    },
    include: {
      tenant: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  if (!application) {
    throw new Error('Application not found or does not belong to your property');
  }

  const documents = application.documents as {
    id: string;
    bankStatement: string;
    form410: string;
  } | null;

  if (!documents) {
    throw new Error('No documents found for this application');
  }

  return {
    applicationId: application.id,
    tenant: application.tenant,
    documents
  };
}

export async function uploadPropertyPhotos(
  supabaseId: string,
  propertyId: string,
  files: Express.Multer.File[],
  accessToken: string
) {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId: supabaseId
    }
  });

  if (!property) throw new Error('Property not found or does not belong to this landlord');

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

  const uploadPhoto = async (file: Express.Multer.File, index: number) => {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${supabaseId}/${propertyId}-photo-${index}.${fileExt}`;

    const { error } = await userSupabase.storage
      .from('property-photos')
      .upload(fileName, file.buffer, {
        upsert: true,
        contentType: file.mimetype
      });

    if (error) {
      console.error(`Storage error for photo ${index}:`, error);
      throw error;
    }

    const { data: { publicUrl } } = userSupabase.storage
      .from('property-photos')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  // Upload all photos in parallel
  const photoUrls = await Promise.all(
    files.map((file, index) => uploadPhoto(file, index))
  );

  // Get existing photos if any
  const existingPhotos = property.photos as string[] || [];

  // Update property with new photo URLs
  await prisma.property.update({
    where: { id: propertyId },
    data: {
      photos: [...existingPhotos, ...photoUrls]
    }
  });

  return {
    message: 'Photos uploaded successfully',
    photos: [...existingPhotos, ...photoUrls]
  };
}

export async function updatePropertyLeaseStatus(supabaseId: string, propertyId: string, isLeased: boolean): Promise<any> {
  const landlord = await findLandlordBySupabaseId(supabaseId);
  if (!landlord) throw new Error('Landlord not found');

  const property = await updatePropertyLeaseStatus(propertyId, supabaseId, isLeased);
  return property;
}
