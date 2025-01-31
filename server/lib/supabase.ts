// server/lib/supabase.ts
// @iker592 Supabase init file

import { createClient } from '@supabase/supabase-js';
import type { Bucket } from '@supabase/storage-js';

export function createSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Export a default instance for general use
export const supabase = createSupabaseClient();

export async function ensureStorageBuckets() {
  try {
    const supabase = createSupabaseClient();
    
    // Check if profile-images bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    
    // Create profile-images bucket if it doesn't exist
    const profileImagesBucket = buckets?.find((b: Bucket) => b.name === 'profile-images'); 
    if (!profileImagesBucket) {
      const { error } = await supabase.storage.createBucket('profile-images', {
        public: true,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        fileSizeLimit: 5 * 1024 * 1024 // 5MB
      });
      
      if (error) {
        console.error('Error creating profile-images bucket:', error);
        throw error;
      }
      console.log('Created profile-images bucket');
    }

    // Create property-photos bucket if it doesn't exist
    const propertyPhotosBucket = buckets?.find((b: Bucket) => b.name === 'property-photos');
    if (!propertyPhotosBucket) {
      const { error } = await supabase.storage.createBucket('property-photos', {
        public: true,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        fileSizeLimit: 50 * 1024 * 1024 // 50MB
      });
      
      if (error) {
        console.error('Error creating property-photos bucket:', error);
        throw error;
      }
      console.log('Created property-photos bucket');
    }

    // Create application-documents bucket if it doesn't exist
    const applicationDocsBucket = buckets?.find((b: Bucket) => b.name === 'application-documents');
    if (!applicationDocsBucket) {
      const { error } = await supabase.storage.createBucket('application-documents', {
        public: true,
        allowedMimeTypes: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'image/jpeg',
          'image/png',
          'image/gif'
        ],
        fileSizeLimit: 10 * 1024 * 1024 // 10MB
      });
      
      if (error) {
        console.error('Error creating application-documents bucket:', error);
        throw error;
      }
      console.log('Created application-documents bucket');
    }
  } catch (error) {
    console.error('Error ensuring storage buckets:', error);
    throw error;
  }
}
