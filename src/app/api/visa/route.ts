import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';
import { VisaApplicationData } from '@/types/visa';
import { v4 as uuidv4 } from 'uuid';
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

export async function POST(req: NextRequest) {
  console.log('POST /api/visa called');
  try {
    console.log('Parsing request body...');
    const data: VisaApplicationData = await req.json();
    console.log('Request body parsed:', data);
    // Basic server-side validation
    if (!data.firstName || !data.lastName || !data.email || !data.passportNumber) {
      console.log('Validation failed: missing required fields');
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    console.log('Connecting to database...');
    await connectToDatabase();
    console.log('Connected to database');
    
    // Fetch current visa fee from settings
    console.log('Fetching current visa fee from settings...');
    let settings = await Settings.findOne();
    const currentVisaFee = settings?.visaFee || 25.00;
    console.log('Current visa fee:', currentVisaFee);
    
    const trackingId = uuidv4();
    console.log('Generated trackingId:', trackingId);
    console.log('Creating VisaApplication document...');
    const created = await VisaApplication.create({
      ...data,
      trackingId,
      status: 'pending',
      paymentAmount: currentVisaFee, // Set current price at time of submission
      createdAt: new Date(),
    });
    console.log('VisaApplication created:', created._id);
    return NextResponse.json({ success: true, id: created._id, trackingId });
  } catch (error) {
    console.error('Visa application error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function GET() {
  console.log('GET /api/visa (test endpoint) called');
  try {
    console.log('Testing database connection...');
    await connectToDatabase();
    console.log('Database connection successful');
    return NextResponse.json({ success: true, message: 'API and database connection OK' });
  } catch (error) {
    console.error('Test endpoint error:', error);
    return NextResponse.json({ success: false, error: 'Database connection failed' }, { status: 500 });
  }
}