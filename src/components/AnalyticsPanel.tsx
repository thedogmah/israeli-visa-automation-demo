"use client";

import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface AnalyticsData {
  conversionRate: number;
  averageProcessingTime: number;
  peakHours: { hour: string; applications: number }[];
  countryBreakdown: { country: string; count: number }[];
  statusConversion: { from: string; to: string; count: number }[];
  timeMetrics: {
    avgSubmissionToApproval: number;
    avgSubmissionToRejection: number;
    avgRefundTime: number;
  };
  revenueMetrics: {
    totalRevenue: number;
    revenueGrowth: number;
    refundRate: number;
  };
}

interface AnalyticsPanelProps {
  onClose: () => void;
}

export default function AnalyticsPanel({ onClose }: AnalyticsPanelProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics');
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setAnalytics(data);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to load analytics');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="text-center">Loading analytics...</div>
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="text-center text-red-600">{error || 'Failed to load analytics'}</div>
          <button onClick={onClose} className="mt-4 bg-gray-300 px-4 py-2 rounded">Close</button>
        </div>
      </div>
    );
  }

  const countryData = {
    labels: analytics.countryBreakdown.slice(0, 10).map(item => item.country),
    datasets: [{
      data: analytics.countryBreakdown.slice(0, 10).map(item => item.count),
      backgroundColor: [
        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
        '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6B7280'
      ],
    }],
  };

  const peakHoursData = {
    labels: analytics.peakHours.map(item => item.hour),
    datasets: [{
      label: 'Applications',
      data: analytics.peakHours.map(item => item.applications),
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 1,
    }],
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">📈 Analytics Dashboard</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800">Conversion Rate</h3>
            <p className="text-2xl font-bold text-blue-600">{analytics.conversionRate.toFixed(1)}%</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-green-800">Avg Processing</h3>
            <p className="text-2xl font-bold text-green-600">{analytics.averageProcessingTime.toFixed(1)} days</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-yellow-800">Revenue Growth</h3>
            <p className="text-2xl font-bold text-yellow-600">{analytics.revenueMetrics.revenueGrowth.toFixed(1)}%</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-red-800">Refund Rate</h3>
            <p className="text-2xl font-bold text-red-600">{analytics.revenueMetrics.refundRate.toFixed(1)}%</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Peak Application Hours</h3>
            <Bar 
              data={peakHoursData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'top' as const },
                  title: { display: true, text: 'Applications by Hour of Day' },
                },
              }}
            />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Top Countries</h3>
            <Doughnut 
              data={countryData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'right' as const },
                  title: { display: true, text: 'Applications by Country' },
                },
              }}
            />
          </div>
        </div>

        {/* Processing Times */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700">Submission → Approval</h4>
            <p className="text-xl font-bold text-green-600">{analytics.timeMetrics.avgSubmissionToApproval.toFixed(1)} days</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700">Submission → Rejection</h4>
            <p className="text-xl font-bold text-red-600">{analytics.timeMetrics.avgSubmissionToRejection.toFixed(1)} days</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700">Average Refund Time</h4>
            <p className="text-xl font-bold text-blue-600">{analytics.timeMetrics.avgRefundTime.toFixed(1)} days</p>
          </div>
        </div>

        {/* Status Conversion Flow */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Status Conversion Flow</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            {analytics.statusConversion.map((conversion, index) => (
              <div key={index} className="flex justify-between py-2 border-b border-gray-200 last:border-b-0">
                <span className="text-sm">{conversion.from} → {conversion.to}</span>
                <span className="font-semibold">{conversion.count} applications</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="bg-gray-300 px-6 py-2 rounded-md hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}