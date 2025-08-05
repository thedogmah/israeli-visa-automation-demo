import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { applicationId, refundAmount, refundReason } = body;

    if (!applicationId || !refundAmount || !refundReason) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    
    const application = await VisaApplication.findById(applicationId);
    
    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    if (application.paymentStatus !== 'paid') {
      return NextResponse.json(
        { error: 'Application is not paid' },
        { status: 400 }
      );
    }

    if (application.refundStatus === 'completed') {
      return NextResponse.json(
        { error: 'Refund already completed' },
        { status: 400 }
      );
    }

    // Update the application with refund information
    const updatedApplication = await VisaApplication.findByIdAndUpdate(
      applicationId,
      {
        refundStatus: 'completed',
        refundAmount: parseFloat(refundAmount),
        refundDate: new Date(),
        refundReason,
        paymentStatus: 'refunded',
        updatedAt: new Date(),
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      application: updatedApplication,
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    return NextResponse.json(
      { error: 'Failed to process refund' },
      { status: 500 }
    );
  }
} 