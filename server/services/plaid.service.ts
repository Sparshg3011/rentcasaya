import { Configuration, PlaidApi, CountryCode, Products, PlaidEnvironments } from 'plaid';
import { prisma } from '../models/prisma';
import dotenv from 'dotenv';

dotenv.config();

const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

const formatPhoneNumber = (phone: string) => {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  // Add country code if not present
  return cleaned.startsWith('1') ? `+${cleaned}` : `+1${cleaned}`;
};

export const initiatePlaidVerification = async (supabaseId: string) => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { supabaseId },
      select: { phone: true }
    });

    if (!tenant?.phone) {
      throw new Error('Phone number is required for verification');
    }

    const formattedPhone = formatPhoneNumber(tenant.phone);

    const config = {
      user: {
        client_user_id: supabaseId,
        phone_number: formattedPhone
      },
      client_name: 'RentCasaya',
      products: ['auth', 'identity', 'transactions'] as Products[],
      country_codes: ['US', 'CA'] as CountryCode[],
      language: 'en',
    };

    const response = await plaidClient.linkTokenCreate(config);
    return { linkToken: response.data.link_token };
  } catch (error) {
    console.error('Error creating Plaid link token:', error);
    throw error;
  }
};

export interface PlaidVerificationResult {
  success: boolean;
  message: string;
  data?: any;
}

export async function verifyTenantIncome(tenantId: string, accessToken: string): Promise<PlaidVerificationResult> {
  try {
    // Get transactions for the last 90 days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 90);
    
    const endDate = new Date();
    
    const transactions = await plaidClient.transactionsGet({
      access_token: accessToken,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      options: {
        include_personal_finance_category: true
      }
    });

    // Calculate monthly income from recurring deposits
    let monthlyIncome = 0;
    const deposits = transactions.data.transactions.filter(t => 
      t.amount < 0 && // Plaid uses negative for deposits
      t.personal_finance_category?.primary === 'INCOME'
    );

    if (deposits.length > 0) {
      // Group deposits by similar amounts (within 5% variance)
      const recurringDeposits = deposits.reduce((groups: { [key: string]: number[] }, t) => {
        const amount = Math.abs(t.amount);
        const key = Object.keys(groups).find(k => {
          const baseAmount = Number(k);
          return amount >= baseAmount * 0.95 && amount <= baseAmount * 1.05;
        });
        
        if (key) {
          groups[key].push(amount);
        } else {
          groups[amount.toString()] = [amount];
        }
        return groups;
      }, {});

      // Find the most frequent recurring deposit amount
      let maxCount = 0;
      let likelyIncome = 0;

      Object.entries(recurringDeposits).forEach(([_, values]) => {
        if (values.length > maxCount) {
          maxCount = values.length;
          likelyIncome = values.reduce((sum, v) => sum + v, 0) / values.length;
        }
      });

      // Calculate monthly income based on frequency
      if (maxCount >= 6) { // Bi-weekly payments over 90 days
        monthlyIncome = likelyIncome * 2.17; // Average number of bi-weekly payments per month
      } else if (maxCount >= 3) { // Monthly payments over 90 days
        monthlyIncome = likelyIncome;
      }
    }

    const annualIncome = monthlyIncome * 12;

    // Update tenant's verified income in the database
    await prisma.tenant.update({
      where: { supabaseId: tenantId },
      data: {
        verifiedIncome: annualIncome,
        incomeVerifiedAt: new Date(),
        income: annualIncome, // Also update the regular income field
      },
    });

    return {
      success: true,
      message: 'Income verification successful',
      data: {
        income: {
          monthly: monthlyIncome,
          annual: annualIncome,
          frequency: monthlyIncome > 0 ? 'monthly' : 'unknown',
          confidence: monthlyIncome > 0 ? 'high' : 'low',
        },
        transactions: deposits.map(t => ({
          date: t.date,
          amount: Math.abs(t.amount),
          description: t.name,
          category: t.personal_finance_category?.primary
        }))
      },
    };
  } catch (error) {
    console.error('Income verification failed:', error);
    return {
      success: false,
      message: 'Failed to verify income',
    };
  }
}

export async function verifyTenantIdentity(tenantId: string, accessToken: string): Promise<PlaidVerificationResult> {
  try {
    const identity = await plaidClient.identityGet({
      access_token: accessToken,
    });

    // Get the first owner's information
    const identityInfo = identity.data.accounts[0].owners[0];
    if (!identityInfo) {
      return {
        success: false,
        message: 'No identity information found',
      };
    }

    // Update tenant's verified identity in the database
    await prisma.tenant.update({
      where: { supabaseId: tenantId },
      data: {
        identityVerified: true,
        identityVerifiedAt: new Date(),
        verifiedFirstName: identityInfo.names[0].split(' ')[0],
        verifiedLastName: identityInfo.names[0].split(' ').slice(1).join(' '),
        verifiedEmail: identityInfo.emails[0].data,
        verifiedPhone: identityInfo.phone_numbers[0].data,
      },
    });

    return {
      success: true,
      message: 'Identity verification successful',
      data: {
        identity: {
          firstName: identityInfo.names[0].split(' ')[0],
          lastName: identityInfo.names[0].split(' ').slice(1).join(' '),
          email: identityInfo.emails[0].data,
          phone: identityInfo.phone_numbers[0].data,
        }
      },
    };
  } catch (error) {
    console.error('Identity verification failed:', error);
    return {
      success: false,
      message: 'Failed to verify identity',
    };
  }
}

export async function verifyTenantBankAccount(tenantId: string, accessToken: string): Promise<PlaidVerificationResult> {
  try {
    const auth = await plaidClient.authGet({
      access_token: accessToken,
    });

    const balance = await plaidClient.accountsBalanceGet({
      access_token: accessToken,
    });

    // Get the primary account (usually checking)
    const primaryAccount = balance.data.accounts.find(a => a.type === 'depository' && a.subtype === 'checking') 
      || balance.data.accounts[0];

    if (!primaryAccount) {
      return {
        success: false,
        message: 'No valid bank account found',
      };
    }

    // Update tenant's verified bank account in the database
    await prisma.tenant.update({
      where: { supabaseId: tenantId },
      data: {
        bankAccountVerified: true,
        bankAccountVerifiedAt: new Date(),
        bankName: primaryAccount.name,
        bankAccountType: primaryAccount.subtype || primaryAccount.type,
        bankAccountBalance: primaryAccount.balances.current || 0,
        bankAccountMask: primaryAccount.mask || '',
        plaidAccessToken: accessToken, // Store the access token for future use
      },
    });

    return {
      success: true,
      message: 'Bank account verification successful',
      data: {
        bankAccount: {
          name: primaryAccount.name,
          type: primaryAccount.type,
          subtype: primaryAccount.subtype,
          mask: primaryAccount.mask,
          balance: primaryAccount.balances.current,
        }
      },
    };
  } catch (error) {
    console.error('Bank account verification failed:', error);
    return {
      success: false,
      message: 'Failed to verify bank account',
    };
  }
}

export async function createPlaidLinkToken(tenantId: string): Promise<string> {
  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: tenantId },
      client_name: 'Casaya Rental App',
      products: [Products.Auth, Products.Identity, Products.Transactions],
      country_codes: [CountryCode.Us],
      language: 'en'
    });

    return response.data.link_token;
  } catch (error) {
    console.error('Failed to create link token:', error);
    throw error;
  }
}

export async function exchangePublicToken(publicToken: string): Promise<string> {
  try {
    const response = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    return response.data.access_token;
  } catch (error) {
    console.error('Failed to exchange public token:', error);
    throw error;
  }
}

export async function createSandboxPublicToken(): Promise<string> {
  try {
    const response = await plaidClient.sandboxPublicTokenCreate({
      institution_id: 'ins_109508',
      initial_products: [Products.Auth, Products.Identity, Products.Transactions]
    });

    return response.data.public_token;
  } catch (error) {
    console.error('Failed to create sandbox public token:', error);
    throw error;
  }
} 