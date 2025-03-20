// We need ts-node to run TypeScript code
// Run this file with: npx ts-node test-send-to-all-users.js
import dotenv from 'dotenv';
dotenv.config();

// Import the existing service functions
import { 
  sendNotificationToAllTenants, 
  sendNotificationToAllLandlords 
} from './services/notification.service';

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
  notificationId: 'hello', // Default template ID
  userType: 'all', // Default to sending to all users
  subject: 'Important Update from RentCasaya',
  message: 'This is a test email sent to all users in the RentCasaya database.'
};

// Process command line arguments
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  
  if (arg === '--template' || arg === '-t') {
    options.notificationId = args[++i];
  } else if (arg === '--users' || arg === '-u') {
    options.userType = args[++i]; // 'tenants', 'landlords', or 'all'
  } else if (arg === '--subject' || arg === '-s') {
    options.subject = args[++i];
  } else if (arg === '--message' || arg === '-m') {
    options.message = args[++i];
  } else if (arg === '--help' || arg === '-h') {
    console.log(`
Usage: npx ts-node test-send-to-all-users.js [options]

Options:
  -t, --template ID    Notification template ID (default: 'hello')
  -u, --users TYPE     User type: 'tenants', 'landlords', or 'all' (default: 'all')
  -s, --subject TEXT   Email subject line
  -m, --message TEXT   Email message body
  -h, --help           Show this help message

Examples:
  npx ts-node test-send-to-all-users.js --template hello --users tenants
  npx ts-node test-send-to-all-users.js -t hello -u landlords -s "Urgent: System Update" -m "The system will be down for maintenance."
    `);
    process.exit(0);
  }
}

// Main function to run everything
async function main() {
  try {
    console.log('Starting notification test using existing services...');
    console.log('Options:', options);
    
    // Prepare merge tags
    const mergeTags = {
      subject: options.subject,
      message: options.message,
      timestamp: new Date().toISOString()
    };
    
    // Send based on user type
    if (options.userType === 'tenants' || options.userType === 'all') {
      console.log(`Sending to all tenants with template: ${options.notificationId}`);
      const tenantResult = await sendNotificationToAllTenants(options.notificationId, mergeTags);
      console.log('Tenant notification result:', tenantResult);
    }
    
    if (options.userType === 'landlords' || options.userType === 'all') {
      console.log(`Sending to all landlords with template: ${options.notificationId}`);
      const landlordResult = await sendNotificationToAllLandlords(options.notificationId, mergeTags);
      console.log('Landlord notification result:', landlordResult);
    }
    
    console.log('Test completed!');
  } catch (error) {
    console.error('Error in main function:', error);
  }
}

// Run the script
main();