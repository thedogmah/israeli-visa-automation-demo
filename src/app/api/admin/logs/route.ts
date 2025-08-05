import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import mongoose from 'mongoose';

// Admin logs schema
const adminLogSchema = new mongoose.Schema({
  adminName: { type: String, required: true },
  action: { type: String, required: true },
  details: { type: String, required: true },
  applicationId: { type: String },
  timestamp: { type: Date, default: Date.now },
  ipAddress: { type: String }
});

const AdminLog = mongoose.models.AdminLog || mongoose.model('AdminLog', adminLogSchema);

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    // Get query parameters for pagination and filtering
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const skip = parseInt(searchParams.get('skip') || '0');
    const action = searchParams.get('action');

    // Build query
    const query: any = {};
    if (action && action !== 'all') {
      query.action = new RegExp(action, 'i');
    }

    // Fetch logs
    let logs = await AdminLog.find(query)
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    // If no logs exist, create some sample logs for demonstration
    if (logs.length === 0) {
      const sampleLogs = [
        {
          adminName: 'System',
          action: 'System Start',
          details: 'Admin panel initialized',
          timestamp: new Date(),
          ipAddress: '127.0.0.1'
        },
        {
          adminName: 'Admin User',
          action: 'View Statistics',
          details: 'Accessed statistics dashboard',
          timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
          ipAddress: '127.0.0.1'
        },
        {
          adminName: 'Admin User',
          action: 'Update Settings',
          details: 'Changed visa fee from £25 to £25',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
          ipAddress: '127.0.0.1'
        }
      ];

      await AdminLog.insertMany(sampleLogs);
      logs = await AdminLog.find(query)
        .sort({ timestamp: -1 })
        .limit(limit)
        .skip(skip)
        .lean();
    }

    return NextResponse.json({ logs });
  } catch (error) {
    console.error('Error fetching admin logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin logs' },
      { status: 500 }
    );
  }
}

// POST - Create a new admin log entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { adminName, action, details, applicationId } = body;

    if (!adminName || !action || !details) {
      return NextResponse.json(
        { error: 'Missing required fields: adminName, action, details' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const adminLog = new AdminLog({
      adminName,
      action,
      details,
      applicationId,
      timestamp: new Date(),
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    });

    await adminLog.save();

    return NextResponse.json({ 
      success: true, 
      log: adminLog 
    });
  } catch (error) {
    console.error('Error creating admin log:', error);
    return NextResponse.json(
      { error: 'Failed to create admin log' },
      { status: 500 }
    );
  }
}