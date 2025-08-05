import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';

// GET - Fetch tickets for an application
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const applicationId = searchParams.get('applicationId');

    if (!applicationId) {
      return NextResponse.json(
        { error: 'Application ID is required' },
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

    return NextResponse.json({
      tickets: application.tickets || [],
    });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    );
  }
}

// POST - Create a new ticket
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { applicationId, adminId, adminName, message } = body;

    if (!applicationId || !adminId || !adminName || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    
    const newTicket = {
      adminId,
      adminName,
      message,
      createdAt: new Date(),
      isResolved: false,
    };

    const application = await VisaApplication.findByIdAndUpdate(
      applicationId,
      {
        $push: { tickets: newTicket },
        $set: { hasActiveTicket: true },
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      ticket: newTicket,
    });
  } catch (error) {
    console.error('Error creating ticket:', error);
    return NextResponse.json(
      { error: 'Failed to create ticket' },
      { status: 500 }
    );
  }
}

// PATCH - Update ticket status
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { ticketId, isResolved } = body;

    if (ticketId === undefined || isResolved === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Find the application that contains this ticket
    const application = await VisaApplication.findOne({
      'tickets._id': ticketId,
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    // Update the specific ticket
    const result = await VisaApplication.updateOne(
      { 'tickets._id': ticketId },
      { 
        $set: { 
          'tickets.$.isResolved': isResolved,
          updatedAt: new Date(),
        }
      }
    );

    // Check if there are any unresolved tickets
    const updatedApplication = await VisaApplication.findById(application._id);
    const hasUnresolvedTickets = updatedApplication.tickets.some(
      (ticket: any) => !ticket.isResolved
    );

    // Update hasActiveTicket flag
    await VisaApplication.findByIdAndUpdate(application._id, {
      hasActiveTicket: hasUnresolvedTickets,
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Error updating ticket:', error);
    return NextResponse.json(
      { error: 'Failed to update ticket' },
      { status: 500 }
    );
  }
} 