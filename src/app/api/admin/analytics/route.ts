import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';

export async function GET() {
  try {
    await connectToDatabase();

    // Get all applications
    const applications = await VisaApplication.find({}).sort({ createdAt: -1 });

    if (applications.length === 0) {
      return NextResponse.json({
        conversionRate: 0,
        averageProcessingTime: 0,
        peakHours: [],
        countryBreakdown: [],
        statusConversion: [],
        timeMetrics: {
          avgSubmissionToApproval: 0,
          avgSubmissionToRejection: 0,
          avgRefundTime: 0,
        },
        revenueMetrics: {
          totalRevenue: 0,
          revenueGrowth: 0,
          refundRate: 0,
        }
      });
    }

    // Calculate conversion rate (submitted to approved)
    const submittedApps = applications.filter(app => 
      ['submitted', 'processing', 'approved', 'rejected', 'finished'].includes(app.applicationStatus)
    ).length;
    const approvedApps = applications.filter(app => 
      ['approved', 'finished'].includes(app.applicationStatus)
    ).length;
    const conversionRate = submittedApps > 0 ? (approvedApps / submittedApps) * 100 : 0;

    // Calculate average processing time
    const processedApps = applications.filter(app => 
      ['approved', 'rejected', 'finished'].includes(app.applicationStatus)
    );
    const totalProcessingTime = processedApps.reduce((sum, app) => {
      const created = new Date(app.createdAt);
      const updated = new Date(app.updatedAt);
      return sum + (updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
    }, 0);
    const averageProcessingTime = processedApps.length > 0 ? totalProcessingTime / processedApps.length : 0;

    // Peak hours analysis
    const hourCounts: { [key: string]: number } = {};
    applications.forEach(app => {
      const hour = new Date(app.createdAt).getHours();
      const hourKey = `${hour}:00`;
      hourCounts[hourKey] = (hourCounts[hourKey] || 0) + 1;
    });
    const peakHours = Object.entries(hourCounts)
      .map(([hour, applications]) => ({ hour, applications }))
      .sort((a, b) => b.applications - a.applications);

    // Country breakdown
    const countryCount: { [key: string]: number } = {};
    applications.forEach(app => {
      const country = app.nationality || 'Unknown';
      countryCount[country] = (countryCount[country] || 0) + 1;
    });
    const countryBreakdown = Object.entries(countryCount)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);

    // Status conversion flow (simplified)
    const statusConversion = [
      { from: 'submitted', to: 'processing', count: applications.filter(app => app.applicationStatus === 'processing').length },
      { from: 'processing', to: 'approved', count: applications.filter(app => app.applicationStatus === 'approved').length },
      { from: 'processing', to: 'rejected', count: applications.filter(app => app.applicationStatus === 'rejected').length },
      { from: 'approved', to: 'finished', count: applications.filter(app => app.applicationStatus === 'finished').length },
    ].filter(item => item.count > 0);

    // Time metrics
    const approvedApplications = applications.filter(app => app.applicationStatus === 'approved');
    const rejectedApplications = applications.filter(app => app.applicationStatus === 'rejected');
    const refundedApplications = applications.filter(app => app.refundStatus === 'completed');

    const avgSubmissionToApproval = approvedApplications.length > 0 ? 
      approvedApplications.reduce((sum, app) => {
        const created = new Date(app.createdAt);
        const updated = new Date(app.updatedAt);
        return sum + (updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
      }, 0) / approvedApplications.length : 0;

    const avgSubmissionToRejection = rejectedApplications.length > 0 ? 
      rejectedApplications.reduce((sum, app) => {
        const created = new Date(app.createdAt);
        const updated = new Date(app.updatedAt);
        return sum + (updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
      }, 0) / rejectedApplications.length : 0;

    const avgRefundTime = refundedApplications.length > 0 ? 
      refundedApplications.reduce((sum, app) => {
        if (!app.refundDate) return sum;
        const created = new Date(app.createdAt);
        const refunded = new Date(app.refundDate);
        return sum + (refunded.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
      }, 0) / refundedApplications.length : 0;

    // Revenue metrics
    const totalRevenue = applications
      .filter(app => app.paymentStatus === 'paid')
      .reduce((sum, app) => sum + (app.paymentAmount || 25), 0);

    const totalRefunds = applications
      .filter(app => app.refundStatus === 'completed')
      .reduce((sum, app) => sum + (app.refundAmount || 0), 0);

    const paidApplications = applications.filter(app => app.paymentStatus === 'paid').length;
    const refundRate = paidApplications > 0 ? (refundedApplications.length / paidApplications) * 100 : 0;

    // Calculate revenue growth (simplified - comparing last 30 days to previous 30 days)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const recentRevenue = applications
      .filter(app => app.paymentStatus === 'paid' && new Date(app.createdAt) >= thirtyDaysAgo)
      .reduce((sum, app) => sum + (app.paymentAmount || 25), 0);

    const previousRevenue = applications
      .filter(app => 
        app.paymentStatus === 'paid' && 
        new Date(app.createdAt) >= sixtyDaysAgo && 
        new Date(app.createdAt) < thirtyDaysAgo
      )
      .reduce((sum, app) => sum + (app.paymentAmount || 25), 0);

    const revenueGrowth = previousRevenue > 0 ? 
      ((recentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    return NextResponse.json({
      conversionRate,
      averageProcessingTime,
      peakHours: peakHours.slice(0, 24), // All hours
      countryBreakdown,
      statusConversion,
      timeMetrics: {
        avgSubmissionToApproval,
        avgSubmissionToRejection,
        avgRefundTime,
      },
      revenueMetrics: {
        totalRevenue,
        revenueGrowth,
        refundRate,
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}