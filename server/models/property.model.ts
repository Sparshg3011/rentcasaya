// server/models/property.model.ts
import { prisma } from './prisma';

export async function createProperty(landlordId: string, data: {
  address: string;
  price: number;
  description?: string;
  photos?: any;
  bedrooms: number;
  bathrooms?: number;
  lat?: number;
  lng?: number;
}) {
  return prisma.property.create({
    data: {
      ...data,
      landlordId,
    },
  });
}

export async function updatePropertyById(propertyId: string, landlordId: string, data: {
  address?: string;
  price?: number;
  description?: string;
  photos?: any;
  bedrooms?: number;
  bathrooms?: number;
  lat?: number;
  lng?: number;
}) {
  return prisma.property.update({
    where: {
      id: propertyId,
      landlordId,
    },
    data,
  });
}

export async function deletePropertyById(propertyId: string, landlordId: string) {
  return prisma.property.delete({
    where: {
      id: propertyId,
      landlordId,
    },
  });
}

export async function findPropertyByIdAndLandlord(propertyId: string, landlordId: string) {
  return prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId,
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
}

export async function findAllProperties() {
  return prisma.property.findMany({
    include: {
      landlord: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        }
      }
    }
  });
}

export async function findPropertiesByFilter(whereClause: any) {
  return prisma.property.findMany({
    where: whereClause,
    include: {
      landlord: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        }
      }
    }
  });
}

export async function findPropertiesForMap() {
  return prisma.property.findMany({
    select: {
      id: true,
      lat: true,
      lng: true,
    }
  });
}

export async function createFavorite(tenantId: string, propertyId: string) {
  return prisma.favorite.create({
    data: {
      tenantId,
      propertyId,
    },
  });
}

export async function createApplication(tenantId: string, propertyId: string, data: {
  documents: any;
}) {
  return prisma.application.create({
    data: {
      tenantId,
      propertyId,
      documents: data.documents,
    },
  });
}

export async function updateApplicationStatus(applicationId: string, status: string) {
  return prisma.application.update({
    where: { id: applicationId },
    data: { status },
  });
}
