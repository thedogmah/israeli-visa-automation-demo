"use client";

import { useEffect, useState } from 'react';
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
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface StatisticsData {
  totalApplications: number;
  totalRevenue: number;
  totalRefunds: number;
  applicationsByMonth: { month: string; count: number }[];
  revenueByMonth: { month: string; amount: number }[];
  refundsByMonth: { month: string; amount: number }[];
  statusBreakdown: { status: string; count: number }[];
}

export default function StatisticsPanel() {
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/statistics')
      .then(res => res.json())
      .then(data => {
        console.log('StatisticsPanel received data:', data);
        if (data.error) {
          setError(data.error);
        } else {
          setStats(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load statistics:', err);
        setError('Failed to load statistics');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="text-center py-8">Loading statistics...</div>;
  }

  if (error || !stats) {
    return <div className="text-center py-8 text-red-600">
      {error || 'Failed to load statistics'}
    </div>;
  }

  // Ensure all required arrays exist and have default values
  const applicationsByMonth = stats.applicationsByMonth || [];
  const revenueByMonth = stats.revenueByMonth || [];
  const refundsByMonth = stats.refundsByMonth || [];
  const statusBreakdown = stats.statusBreakdown || [];

  const applicationsData = {
    labels: applicationsByMonth.map(item => item.month),
    datasets: [
      {
        label: 'Applications',
        data: applicationsByMonth.map(item => item.count),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
    ],
  };

  const revenueData = {
    labels: revenueByMonth.map(item => item.month),
    datasets: [
      {
        label: 'Revenue (£)',
        data: revenueByMonth.map(item => item.amount),
        borderColor: 'rgba(34, 197, 94, 1)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.1,
      },
      {
        label: 'Refunds (£)',
        data: refundsByMonth.map(item => item.amount),
        borderColor: 'rgba(239, 68, 68, 1)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1,
      },
    ],
  };

  const statusData = {
    labels: statusBreakdown.map(item => item.status),
    datasets: [
      {
        label: 'Applications by Status',
        data: statusBreakdown.map(item => item.count),
        backgroundColor: [
          'rgba(59, 130, 246, 0.5)',
          'rgba(34, 197, 94, 0.5)',
          'rgba(251, 191, 36, 0.5)',
          'rgba(239, 68, 68, 0.5)',
          'rgba(168, 85, 247, 0.5)',
          'rgba(16, 185, 129, 0.5)',
          'rgba(249, 115, 22, 0.5)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(251, 191, 36, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(249, 115, 22, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Statistics Dashboard</h2>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg">
          <h3 className="text-sm font-semibold text-blue-800">Total Applications</h3>
          <p className="text-2xl font-bold text-blue-600">{stats.totalApplications || 0}</p>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <h3 className="text-sm font-semibold text-green-800">Total Revenue</h3>
          <p className="text-2xl font-bold text-green-600">£{(stats.totalRevenue || 0).toFixed(2)}</p>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <h3 className="text-sm font-semibold text-red-800">Total Refunds</h3>
          <p className="text-2xl font-bold text-red-600">£{(stats.totalRefunds || 0).toFixed(2)}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold mb-2 text-gray-700">Applications by Month</h3>
          <Bar 
            data={applicationsData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top' as const,
                },
                title: {
                  display: true,
                  text: 'Monthly Applications',
                },
              },
            }}
          />
        </div>
        
        <div>
          <h3 className="text-sm font-semibold mb-2 text-gray-700">Revenue & Refunds</h3>
          <Line 
            data={revenueData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top' as const,
                },
                title: {
                  display: true,
                  text: 'Monthly Revenue vs Refunds',
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="mt-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">Applications by Status</h3>
        <Bar 
          data={statusData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'top' as const,
              },
              title: {
                display: true,
                text: 'Status Distribution',
              },
            },
          }}
        />
      </div>
    </div>
  );
} 