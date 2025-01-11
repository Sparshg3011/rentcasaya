// server/lib/supabase.ts
// @iker592 Supabase init file

import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function ensureStorageBuckets() {
  try {
    // Check if property-photos bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const propertyPhotosBucket = buckets?.find(b => b.name === 'property-photos');

    // Create bucket if it doesn't exist
    if (!propertyPhotosBucket) {
      const { data, error } = await supabase.storage.createBucket('property-photos', {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/*']
      });

      if (error) {
        console.error('Error creating property-photos bucket:', error);
        throw error;
      }

      console.log('Created property-photos bucket:', data);
    }
  } catch (err) {
    console.error('Error ensuring storage buckets:', err);
  }
}
