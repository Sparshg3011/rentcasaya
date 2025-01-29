// server/models/property.model.ts
import { prisma } from './prisma';
import { Prisma, Property } from '@prisma/client';

type PropertyCreateData = {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  price: number;
  propertyType: string;
  style: string;
  floorNumber?: number;
  availableDate: Date;
  totalSquareFeet?: number;
  bedrooms: number;
  bathrooms: number;
  roomDetails?: Prisma.InputJsonValue;
  hasParking: boolean;
  parkingSpaces?: number;
  heatingAndAC: string;
  laundryType: string;
  hasMicrowave: boolean;
  hasRefrigerator: boolean;
  isPetFriendly: boolean;
  hasBasement?: boolean;
  description?: string;
  photos?: Prisma.InputJsonValue;
};

export async function createProperty(landlordId: string, data: PropertyCreateData) {
  try {
    console.log('Creating property with data:', JSON.stringify(data, null, 2));
    console.log('Landlord ID:', landlordId);

    // Validate required fields
    if (!data.propertyType || !['House', 'Apartment', 'Condo', 'Villa'].includes(data.propertyType)) {
      throw new Error('Invalid property type');
    }

    if (!data.style || !['Detached', 'Bungalow', '2 Storey', '3+ Storey'].includes(data.style)) {
      throw new Error('Invalid property style');
    }

    if (!data.heatingAndAC || !['Heating Only', 'AC Only', 'Both', 'None'].includes(data.heatingAndAC)) {
      throw new Error('Invalid heating and AC type');
    }

    if (!data.laundryType || !['In-Unit', 'Shared', 'None'].includes(data.laundryType)) {
      throw new Error('Invalid laundry type');
    }

    // Validate parking spaces if parking is available
    if (data.hasParking && !data.parkingSpaces) {
      throw new Error('Number of parking spaces is required when parking is available');
    }

    // Validate floor number for apartments and condos
    if (['Apartment', 'Condo'].includes(data.propertyType) && data.floorNumber === undefined) {
      throw new Error('Floor number is required for apartments and condos');
    }

    // Create the property data object explicitly
    const propertyData: Prisma.PropertyCreateInput = {
      address: data.address,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      country: data.country,
      price: data.price,
      propertyType: data.propertyType,
      style: data.style,
      floorNumber: data.floorNumber,
      availableDate: data.availableDate,
      totalSquareFeet: data.totalSquareFeet,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      roomDetails: data.roomDetails,
      hasParking: data.hasParking,
      parkingSpaces: data.parkingSpaces,
      heatingAndAC: data.heatingAndAC,
      laundryType: data.laundryType,
      hasMicrowave: data.hasMicrowave,
      hasRefrigerator: data.hasRefrigerator,
      isPetFriendly: data.isPetFriendly,
      hasBasement: data.hasBasement,
      description: data.description,
      photos: data.photos,
      landlord: {
        connect: { supabaseId: landlordId }
      }
    };

    console.log('Attempting to create property with:', JSON.stringify(propertyData, null, 2));

    const result = await prisma.property.create({
      data: propertyData,
      include: {
        applications: {
          include: {
            tenant: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                backgroundCheckStatus: true
              }
            }
          }
        }
      }
    });

    console.log('Property created successfully:', JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    console.error('Error creating property:', error);
    throw error;
  }
}

type PropertyUpdateData = Partial<PropertyCreateData> & {
  isLeased?: boolean;
};

export async function updatePropertyById(propertyId: string, landlordId: string, data: PropertyUpdateData) {
  // First verify the property exists and belongs to the landlord
  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId,
    },
  });

  if (!property) {
    throw new Error('Property not found or does not belong to landlord');
  }

  // Validate enum fields if they are being updated
  if (data.propertyType && !['House', 'Apartment', 'Condo', 'Villa'].includes(data.propertyType)) {
    throw new Error('Invalid property type');
  }

  if (data.style && !['Detached', 'Bungalow', '2 Storey', '3+ Storey'].includes(data.style)) {
    throw new Error('Invalid property style');
  }

  if (data.heatingAndAC && !['Heating Only', 'AC Only', 'Both', 'None'].includes(data.heatingAndAC)) {
    throw new Error('Invalid heating and AC type');
  }

  if (data.laundryType && !['In-Unit', 'Shared', 'None'].includes(data.laundryType)) {
    throw new Error('Invalid laundry type');
  }

  // Validate parking spaces if parking status is being updated
  if (data.hasParking !== undefined && data.hasParking && !data.parkingSpaces) {
    throw new Error('Number of parking spaces is required when parking is available');
  }

  // Validate floor number for apartments and condos
  if (data.propertyType && ['Apartment', 'Condo'].includes(data.propertyType) && 
      data.floorNumber === undefined) {
    throw new Error('Floor number is required for apartments and condos');
  }

  // Remove isLeased from regular updates to prevent accidental changes
  const { isLeased, ...updateFields } = data;

  // Remove any undefined values to avoid overwriting with null
  const updateData = Object.fromEntries(
    Object.entries({
      ...updateFields,
      price: updateFields.price !== undefined ? Number(updateFields.price) : undefined,
      bedrooms: updateFields.bedrooms !== undefined ? Number(updateFields.bedrooms) : undefined,
      bathrooms: updateFields.bathrooms !== undefined ? Number(updateFields.bathrooms) : undefined,
      totalSquareFeet: updateFields.totalSquareFeet !== undefined ? Number(updateFields.totalSquareFeet) : undefined,
      parkingSpaces: updateFields.parkingSpaces !== undefined ? Number(updateFields.parkingSpaces) : undefined,
    }).filter(([_, v]) => v !== undefined)
  );

  // Then update it
  return prisma.property.update({
    where: {
      id: propertyId,
      landlordId,
    },
    data: updateData,
  });
}

// Add a separate function for updating lease status
export async function updatePropertyLeaseStatus(propertyId: string, landlordId: string, isLeased: boolean) {
  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId,
    },
  });

  if (!property) {
    throw new Error('Property not found or does not belong to landlord');
  }

  return prisma.property.update({
    where: {
      id: propertyId,
      landlordId,
    },
    data: {
      isLeased,
    },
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
