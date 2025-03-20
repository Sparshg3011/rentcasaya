import notificationapi from 'notificationapi-node-server-sdk';
import { prisma } from '../models/prisma';

// Initialize NotificationAPI with your credentials
notificationapi.init(
  process.env.NOTIFICATION_API_CLIENT_ID || '',
  process.env.NOTIFICATION_API_CLIENT_SECRET || '',
);

// Send notification to a single tenant
export async function sendNotificationToTenant(
  tenantId: string,
  notificationId: string,
  mergeTags: Record<string, any>
) {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { supabaseId: tenantId }
    });

    if (!tenant) {
      throw new Error('Tenant not found');
    }

    await notificationapi.send({
      notificationId,
      user: {
        id: tenant.supabaseId,
        email: tenant.email
      },
      mergeTags
    });

    return { success: true };
  } catch (error: any) {
    console.error('Error sending notification to tenant:', error);
    throw error;
  }
}

// Send notification to a single landlord
export async function sendNotificationToLandlord(
  landlordId: string,
  notificationId: string,
  mergeTags: Record<string, any>
) {
  try {
    const landlord = await prisma.landlord.findUnique({
      where: { supabaseId: landlordId }
    });

    if (!landlord) {
      throw new Error('Landlord not found');
    }

    await notificationapi.send({
      notificationId,
      user: {
        id: landlord.supabaseId,
        email: landlord.email
      },
      mergeTags
    });

    return { success: true };
  } catch (error: any) {
    console.error('Error sending notification to landlord:', error);
    throw error;
  }
}

// Send notification to all tenants
export async function sendNotificationToAllTenants(
  notificationId: string,
  mergeTags: Record<string, any>
) {
  try {
    const tenants = await prisma.tenant.findMany({
      select: {
        supabaseId: true,
        email: true
      }
    });

    const promises = tenants.map(tenant => 
      notificationapi.send({
        notificationId,
        user: {
          id: tenant.supabaseId,
          email: tenant.email
        },
        mergeTags
      })
    );

    await Promise.all(promises);
    return { success: true, count: tenants.length };
  } catch (error: any) {
    console.error('Error sending notification to all tenants:', error);
    throw error;
  }
}

// Send notification to all landlords
export async function sendNotificationToAllLandlords(
  notificationId: string,
  mergeTags: Record<string, any>
) {
  try {
    const landlords = await prisma.landlord.findMany({
      select: {
        supabaseId: true,
        email: true
      }
    });

    const promises = landlords.map(landlord => 
      notificationapi.send({
        notificationId,
        user: {
          id: landlord.supabaseId,
          email: landlord.email
        },
        mergeTags
      })
    );

    await Promise.all(promises);
    return { success: true, count: landlords.length };
  } catch (error: any) {
    console.error('Error sending notification to all landlords:', error);
    throw error;
  }
} 