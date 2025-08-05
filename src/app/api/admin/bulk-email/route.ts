import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { applicationIds, subject, body: emailBody, template } = body;

    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      return NextResponse.json(
        { error: 'Application IDs are required' },
        { status: 400 }
      );
    }

    if (!subject || !emailBody) {
      return NextResponse.json(
        { error: 'Subject and body are required' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Get the applications
    const applications = await VisaApplication.find({
      _id: { $in: applicationIds }
    });

    if (applications.length === 0) {
      return NextResponse.json(
        { error: 'No applications found' },
        { status: 404 }
      );
    }

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    // Send emails to each application
    for (const app of applications) {
      try {
        // Personalize the email content
        const personalizedSubject = subject
          .replace(/\{\{firstName\}\}/g, app.firstName)
          .replace(/\{\{lastName\}\}/g, app.lastName);
        
        const personalizedBody = emailBody
          .replace(/\{\{firstName\}\}/g, app.firstName)
          .replace(/\{\{lastName\}\}/g, app.lastName);

        // In a real application, you would send the email here
        // For now, we'll simulate sending by logging it
        console.log(`Sending email to ${app.email}:`);
        console.log(`Subject: ${personalizedSubject}`);
        console.log(`Body: ${personalizedBody}`);
        
        // Here you would integrate with your email service (SendGrid, AWS SES, etc.)
        // const emailResult = await sendEmail({
        //   to: app.email,
        //   subject: personalizedSubject,
        //   body: personalizedBody
        // });

        // Simulate successful email sending
        sent++;
        
        // Log the email action
        const adminLog = new AdminLog({
          adminName: 'Admin User', // In a real app, get this from authentication
          action: 'Bulk Email Sent',
          details: `Sent "${personalizedSubject}" to ${app.firstName} ${app.lastName} (${app.email})`,
          applicationId: app._id.toString(),
          timestamp: new Date(),
          ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
        });
        await adminLog.save();

      } catch (error) {
        failed++;
        errors.push(`Failed to send to ${app.email}: ${error}`);
        console.error(`Failed to send email to ${app.email}:`, error);
      }
    }

    // Log the bulk email action
    const bulkLog = new AdminLog({
      adminName: 'Admin User',
      action: 'Bulk Email Campaign',
      details: `Sent bulk email "${subject}" to ${sent} recipients using template "${template}". ${failed} failed.`,
      timestamp: new Date(),
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    });
    await bulkLog.save();

    return NextResponse.json({
      success: true,
      sent,
      failed,
      total: applications.length,
      errors: failed > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Error sending bulk emails:', error);
    return NextResponse.json(
      { error: 'Failed to send bulk emails' },
      { status: 500 }
    );
  }
}