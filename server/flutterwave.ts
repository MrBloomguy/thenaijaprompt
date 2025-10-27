
import Flutterwave from 'flutterwave-node-v3';

const flw = new Flutterwave(
  process.env.FLUTTERWAVE_PUBLIC_KEY || 'FLWPUBK_TEST-83b8f010d86420ad9bfeb403ef5a4fb8-X',
  process.env.FLUTTERWAVE_SECRET_KEY || 'FLWSECK_TEST-50e70247778fcdaff04a12b1ef9afe76-X'
);

export interface PaymentData {
  amount: number;
  currency: string;
  email: string;
  phone_number?: string;
  name: string;
  tx_ref: string;
  callback_url: string;
  return_url: string;
  customizations?: {
    title: string;
    description: string;
    logo: string;
  };
}

export class FlutterwaveService {
  async initializePayment(paymentData: PaymentData) {
    try {
      const payload = {
        ...paymentData,
        currency: 'NGN',
        customizations: {
          title: 'NaijaPrompt Payment',
          description: 'Payment for AI Agent Services',
          logo: 'https://your-domain.com/logo.png',
          ...paymentData.customizations,
        },
      };

      // Use the correct method for payment initialization
      const response = await flw.StandardSubaccount.initiate(payload);
      return response;
    } catch (error) {
      console.error('Flutterwave initialization error:', error);
      throw error;
    }
  }

  async verifyPayment(transactionId: string) {
    try {
      const response = await flw.Transaction.verify({ id: transactionId });
      return response;
    } catch (error) {
      console.error('Flutterwave verification error:', error);
      throw error;
    }
  }

  async createVirtualAccount(data: {
    email: string;
    is_permanent: boolean;
    bvn?: string;
    tx_ref: string;
    firstname: string;
    lastname: string;
    narration: string;
  }) {
    try {
      const response = await flw.VirtualAcct.create(data);
      return response;
    } catch (error) {
      console.error('Virtual account creation error:', error);
      throw error;
    }
  }

  async transferToWallet(data: {
    account_bank: string;
    account_number: string;
    amount: number;
    narration: string;
    currency: string;
    reference: string;
    callback_url?: string;
    debit_currency?: string;
  }) {
    try {
      const response = await flw.Transfer.initiate({
        ...data,
        currency: 'NGN',
        debit_currency: 'NGN',
      });
      return response;
    } catch (error) {
      console.error('Transfer initiation error:', error);
      throw error;
    }
  }
}

export const flutterwaveService = new FlutterwaveService();
