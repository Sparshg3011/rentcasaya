import fs from 'fs';
import path from 'path';
import { getNewsletterCollection } from '../lib/mongodb';

export interface NewsletterSubscriber {
  name: string;
  email: string;
  subscribedAt: Date;
  id?: string;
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

    const subscriberData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      subscribedAt: new Date(),
      createdAt: new Date()
    };

    try {
      console.log('🔄 Attempting to save to MongoDB...');
      
      // Add timeout to the entire MongoDB operation
      const mongoOperation = async () => {
        const collection = await getNewsletterCollection();
        
        const existingSubscriber = await collection.findOne({ email: subscriberData.email });
        if (existingSubscriber) {
          return {
            success: false,
            message: 'This email is already subscribed to our newsletter'
          };
        }

        const result = await collection.insertOne(subscriberData);
        const subscriberId = result.insertedId.toString();
        
        console.log('✅ Newsletter subscription saved to MongoDB:', subscriberData.email);
        
        return {
          success: true,
          message: 'Successfully subscribed to newsletter!',
          downloadUrl: `/api/newsletter/download/${subscriberId}`
        };
      };

      // Race against timeout - give MongoDB 7 seconds max
      const result = await Promise.race([
        mongoOperation(),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('MongoDB operation timeout')), 7000)
        )
      ]);

      return result;
      
    } catch (dbError) {
      console.error('❌ MongoDB save failed with detailed error:');
      console.error('Error name:', dbError.name);
      console.error('Error message:', dbError.message);
      console.error('Error code:', dbError.code);
      console.error('Full error object:', dbError);
      
      // Don't mislead users - be honest about the failure
      if (dbError.message.includes('timeout')) {
        throw new Error('Our servers are experiencing high load. Please try again in a moment.');
      }
      
      // For other database errors, also fail honestly
      throw new Error(`Database error: ${dbError.message}`);
    }


  } catch (error: any) {
    console.error('Newsletter subscription error:', error);
    throw new Error(`Failed to subscribe: ${error.message}`);
  }
}

export async function getSubscriber(subscriberId: string): Promise<NewsletterSubscriber | null> {
  try {
    const collection = await getNewsletterCollection();
    const { ObjectId } = require('mongodb');
    
    let subscriber;
    
    if (ObjectId.isValid(subscriberId)) {
      subscriber = await collection.findOne({ _id: new ObjectId(subscriberId) });
    }
    
    if (!subscriber) {
      return {
        id: subscriberId,
        name: 'Newsletter Subscriber',
        email: 'subscriber@example.com',
        subscribedAt: new Date()
      };
    }

    return {
      id: subscriber._id.toString(),
      name: subscriber.name,
      email: subscriber.email,
      subscribedAt: subscriber.subscribedAt
    };
  } catch (error: any) {
    console.error('Get subscriber error:', error);
    return {
      id: subscriberId,
      name: 'Newsletter Subscriber',
      email: 'subscriber@example.com',
      subscribedAt: new Date()
    };
  }
}

export async function getAllSubscribers(): Promise<NewsletterSubscriber[]> {
  try {
    const collection = await getNewsletterCollection();
    const subscribers = await collection.find({}).toArray();
    
    return subscribers.map(sub => ({
      id: sub._id.toString(),
      name: sub.name,
      email: sub.email,
      subscribedAt: sub.subscribedAt
    }));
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