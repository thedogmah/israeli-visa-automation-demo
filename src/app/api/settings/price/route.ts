import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import mongoose from 'mongoose';

// Settings schema
const settingsSchema = new mongoose.Schema({
  visaFee: { type: Number, default: 25.00 },
  processingDays: { type: Number, default: 7 },
  supportEmail: { type: String, default: 'support@visaapp.com' },
  companyName: { type: String, default: 'Visa Application Services' },
  updatedAt: { type: Date, default: Date.now }
});

const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);

// GET - Fetch current visa fee (public endpoint)
export async function GET() {
  try {
    await connectToDatabase();
    
    let settings = await Settings.findOne();
    
    // If no settings exist, return default fee
    if (!settings) {
      return NextResponse.json({ 
        visaFee: 25.00,
        currency: 'GBP'
      });
    }

    return NextResponse.json({ 
      visaFee: settings.visaFee || 25.00,
      currency: 'GBP'
    });
  } catch (error) {
    console.error('Error fetching visa fee:', error);
    // Return default on error
    return NextResponse.json({ 
      visaFee: 25.00,
      currency: 'GBP'
    });
  }
}