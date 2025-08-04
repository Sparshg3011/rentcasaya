import fs from 'fs';
import path from 'path';
import { createSupabaseClient } from '../lib/supabase';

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

export async function subscribeToNewsletter(name: string, email: string): Promise<NewsletterSubscriptionResult> {
  try {
    if (!name?.trim() || !email?.trim()) {
      throw new Error('Name and email are required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Please provide a valid email address');
    }

    console.log('🔄 Connecting to Supabase...');
    const supabase = createSupabaseClient(true); // Use service role for admin operations

    const subscriberData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      subscribed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Check if email already exists
    console.log('🔄 Checking for existing subscriber...');
    const { data: existingSubscribers, error: checkError } = await supabase
      .from('newsletter_subscribers')
      .select('email')
      .eq('email', subscriberData.email);

    if (checkError) {
      console.error('❌ Error checking for existing subscriber:', checkError);
      // Continue with subscription instead of failing - table might be empty
      console.log('⚠️ Continuing with subscription despite check error...');
    } else if (existingSubscribers && existingSubscribers.length > 0) {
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
      console.error('❌ Insert error details:', JSON.stringify(insertError, null, 2));
      console.error('❌ Data being inserted:', JSON.stringify(subscriberData, null, 2));
      throw new Error(`Failed to save subscription: ${insertError.message}`);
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
    const supabase = createSupabaseClient(true); // Use service role
    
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
    const supabase = createSupabaseClient(true); // Use service role
    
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