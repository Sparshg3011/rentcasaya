import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

export interface NewsletterSubscriber {
  id?: string;
  name: string;
  email: string;
  subscribed_at: string;
  created_at: string;
}

export interface NewsletterSubscriptionResult {
  success: boolean;
  message: string;
  downloadUrl?: string;
}

// Create Supabase client for newsletter (separate from main app)
function createNewsletterSupabaseClient() {
  const supabaseUrl = process.env.NEWSLETTER_SUPABASE_URL;
  const supabaseKey = process.env.NEWSLETTER_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Newsletter Supabase credentials not configured. Please set NEWSLETTER_SUPABASE_URL and NEWSLETTER_SUPABASE_ANON_KEY');
  }
  
  return createClient(supabaseUrl, supabaseKey);
}

export async function subscribeToNewsletter(name: string, email: string): Promise<NewsletterSubscriptionResult> {
  try {
    if (!name?.trim() || !email?.trim()) {
      throw new Error('Name and email are required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Please provide a valid email address');
    }

    console.log('🔄 Connecting to Newsletter Supabase...');
    const supabase = createNewsletterSupabaseClient();

    const subscriberData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      subscribed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    // Check if email already exists
    console.log('🔄 Checking for existing subscriber...');
    const { data: existingSubscriber, error: checkError } = await supabase
      .from('newsletter_subscribers')
      .select('email')
      .eq('email', subscriberData.email)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      // PGRST116 means "not found", which is what we want
      console.error('❌ Error checking for existing subscriber:', checkError);
      throw new Error('Failed to check subscription status');
    }

    if (existingSubscriber) {
      return {
        success: false,
        message: 'This email is already subscribed to our newsletter'
      };
    }

    // Insert new subscriber
    console.log('🔄 Adding new subscriber...');
    const { data: newSubscriber, error: insertError } = await supabase
      .from('newsletter_subscribers')
      .insert([subscriberData])
      .select('id')
      .single();

    if (insertError) {
      console.error('❌ Supabase insert error:', insertError);
      throw new Error('Failed to save subscription');
    }

    console.log('✅ Newsletter subscription saved to Supabase:', subscriberData.email);
    
    return {
      success: true,
      message: 'Successfully subscribed to newsletter!',
      downloadUrl: `/api/newsletter/download/${newSubscriber.id}`
    };

  } catch (error: any) {
    console.error('Newsletter subscription error:', error);
    throw new Error(`Failed to subscribe: ${error.message}`);
  }
}

export async function getSubscriber(subscriberId: string): Promise<NewsletterSubscriber | null> {
  try {
    const supabase = createNewsletterSupabaseClient();
    
    const { data: subscriber, error } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .eq('id', subscriberId)
      .single();
    
    if (error || !subscriber) {
      // Return fallback data for download functionality
      return {
        id: subscriberId,
        name: 'Newsletter Subscriber',
        email: 'subscriber@example.com',
        subscribed_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      };
    }

    return subscriber;
  } catch (error: any) {
    console.error('Get subscriber error:', error);
    return {
      id: subscriberId,
      name: 'Newsletter Subscriber',
      email: 'subscriber@example.com',
      subscribed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };
  }
}

export async function getAllSubscribers(): Promise<NewsletterSubscriber[]> {
  try {
    const supabase = createNewsletterSupabaseClient();
    
    const { data: subscribers, error } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Get all subscribers error:', error);
      return [];
    }
    
    return subscribers || [];
  } catch (error: any) {
    console.error('Get all subscribers error:', error);
    return [];
  }
}

export function generateNewsletterPDF(): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const pdfPath = path.join(__dirname, '../downloads/DOC-20250718-WA0011..pdf');
      
      fs.readFile(pdfPath, (err, data) => {
        if (err) {
          console.error('Error reading PDF file:', err);
          reject(new Error('Failed to load PDF file'));
          return;
        }
        resolve(data);
      });
    } catch (error: any) {
      reject(new Error('Failed to generate PDF'));
    }
  });
} 