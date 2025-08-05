import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';

export async function GET() {
  try {
    await connectToDatabase();

    // Get all applications
    const applications = await VisaApplication.find({}).sort({ createdAt: -1 });

    // Calculate total applications
    const totalApplications = applications.length;

    // Calculate total revenue (only paid applications)
    const totalRevenue = applications
      .filter(app => app.paymentStatus === 'paid')
      .reduce((sum, app) => sum + (app.paymentAmount || 25), 0);

    // Calculate total refunds
    const totalRefunds = applications
      .filter(app => app.refundStatus === 'completed')
      .reduce((sum, app) => sum + (app.refundAmount || 0), 0);

    // Group by month for the last 12 months
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        year: date.getFullYear(),
        month: date.getMonth(),
        label: date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
      });
    }

    // Applications by month
    const applicationsByMonth = months.map(({ year, month, label }) => {
      const count = applications.filter(app => {
        const appDate = new Date(app.createdAt);
        return appDate.getFullYear() === year && appDate.getMonth() === month;
      }).length;
      return { month: label, count };
    });

    // Revenue by month
    const revenueByMonth = months.map(({ year, month, label }) => {
      const amount = applications
        .filter(app => {
          const appDate = new Date(app.createdAt);
          return appDate.getFullYear() === year && 
                 appDate.getMonth() === month && 
                 app.paymentStatus === 'paid';
        })
        .reduce((sum, app) => sum + (app.paymentAmount || 25), 0);
      return { month: label, amount };
    });

    // Refunds by month
    const refundsByMonth = months.map(({ year, month, label }) => {
      const amount = applications
        .filter(app => {
          const refundDate = app.refundDate ? new Date(app.refundDate) : null;
          return refundDate && 
                 refundDate.getFullYear() === year && 
                 refundDate.getMonth() === month && 
                 app.refundStatus === 'completed';
        })
        .reduce((sum, app) => sum + (app.refundAmount || 0), 0);
      return { month: label, amount };
    });

    // Status breakdown
    const statusBreakdown = [
      { status: 'draft', count: applications.filter(app => app.applicationStatus === 'draft').length },
      { status: 'submitted', count: applications.filter(app => app.applicationStatus === 'submitted').length },
      { status: 'processing', count: applications.filter(app => app.applicationStatus === 'processing').length },
      { status: 'approved', count: applications.filter(app => app.applicationStatus === 'approved').length },
      { status: 'rejected', count: applications.filter(app => app.applicationStatus === 'rejected').length },
      { status: 'finished', count: applications.filter(app => app.applicationStatus === 'finished').length },
      { status: 'forwarded', count: applications.filter(app => app.applicationStatus === 'forwarded').length },
    ];

    const responseData = {
      totalApplications,
      totalRevenue,
      totalRefunds,
      applicationsByMonth,
      revenueByMonth,
      refundsByMonth,
      statusBreakdown,
    };

    console.log('Statistics API response:', JSON.stringify(responseData, null, 2));

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
} 