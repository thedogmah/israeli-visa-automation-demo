import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectToDatabase } from '@/lib/mongodb';
import mongoose from 'mongoose';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2023-10-16',
});

// Settings schema
const settingsSchema = new mongoose.Schema({
  visaFee: { type: Number, default: 25.00 },
  processingDays: { type: Number, default: 7 },
  supportEmail: { type: String, default: 'support@visaapp.com' },
  companyName: { type: String, default: 'Visa Application Services' },
  updatedAt: { type: Date, default: Date.now }
});

const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    
    // Fetch current visa fee from settings
    await connectToDatabase();
    let settings = await Settings.findOne();
    const visaFee = settings?.visaFee || 25.00;
    const amountInPence = Math.round(visaFee * 100); // Convert to pence
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInPence,
      currency: 'gbp',
      receipt_email: email,
      description: 'Israel B2 Visa Service',
      metadata: { 
        service: 'b2-visa',
        visaFee: visaFee.toString()
      },
    });
    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Stripe error:', error);
    return NextResponse.json({ error: 'Payment initiation failed' }, { status: 500 });
  }
}