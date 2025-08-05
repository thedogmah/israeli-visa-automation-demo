import { NextRequest, NextResponse } from 'next/server';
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

// Admin logs schema
const adminLogSchema = new mongoose.Schema({
  adminName: { type: String, required: true },
  action: { type: String, required: true },
  details: { type: String, required: true },
  applicationId: { type: String },
  timestamp: { type: Date, default: Date.now },
  ipAddress: { type: String }
});

const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
const AdminLog = mongoose.models.AdminLog || mongoose.model('AdminLog', adminLogSchema);

// GET - Fetch current settings
export async function GET() {
  try {
    await connectToDatabase();
    
    let settings = await Settings.findOne();
    
    // If no settings exist, create default ones
    if (!settings) {
      settings = new Settings({
        visaFee: 25.00,
        processingDays: 7,
        supportEmail: 'support@visaapp.com',
        companyName: 'Visa Application Services'
      });
      await settings.save();
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// POST - Update settings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { settings: newSettings, adminAction } = body;

    if (!newSettings) {
      return NextResponse.json(
        { error: 'Settings data is required' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Update or create settings
    const updatedSettings = await Settings.findOneAndUpdate(
      {},
      {
        ...newSettings,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    // Log the admin action
    const adminLog = new AdminLog({
      adminName: 'Admin User', // In a real app, get this from authentication
      action: adminAction || 'Update Settings',
      details: `Updated settings: Visa Fee: £${newSettings.visaFee}, Processing Days: ${newSettings.processingDays}`,
      timestamp: new Date(),
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    });
    await adminLog.save();

    return NextResponse.json({ 
      success: true, 
      settings: updatedSettings 
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}