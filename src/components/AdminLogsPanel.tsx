"use client";

import { useState, useEffect } from 'react';

interface AdminLog {
  _id: string;
  adminName: string;
  action: string;
  details: string;
  applicationId?: string;
  timestamp: string;
  ipAddress?: string;
}

interface AdminLogsPanelProps {
  onClose: () => void;
}

export default function AdminLogsPanel({ onClose }: AdminLogsPanelProps) {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/admin/logs');
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setLogs(data.logs);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to load admin logs');
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesFilter = filter === 'all' || log.action.toLowerCase().includes(filter);
    const matchesSearch = search === '' || 
      log.adminName.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getActionColor = (action: string) => {
    if (action.includes('Delete')) return 'text-red-600 bg-red-50';
    if (action.includes('Update') || action.includes('Edit')) return 'text-blue-600 bg-blue-50';
    if (action.includes('Create') || action.includes('Add')) return 'text-green-600 bg-green-50';
    if (action.includes('Refund')) return 'text-orange-600 bg-orange-50';
    if (action.includes('Email')) return 'text-purple-600 bg-purple-50';
    return 'text-gray-600 bg-gray-50';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="text-center">Loading admin logs...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-5xl max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">🔒 Admin Activity Logs</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 p-2 border border-gray-300 rounded-md"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Actions</option>
            <option value="update">Updates</option>
            <option value="delete">Deletions</option>
            <option value="create">Creations</option>
            <option value="refund">Refunds</option>
            <option value="email">Emails</option>
          </select>
        </div>

        {error ? (
          <div className="text-center text-red-600 py-8">{error}</div>
        ) : (
          <div className="overflow-y-auto max-h-[60vh]">
            {filteredLogs.length === 0 ? (
              <div className="text-center text-gray-500 py-8">No logs found</div>
            ) : (
              <div className="space-y-3">
                {filteredLogs.map((log) => (
                  <div key={log._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                        <span className="font-semibold text-gray-700">{log.adminName}</span>
                      </div>
                      <span className="text-sm text-gray-500">{formatTimestamp(log.timestamp)}</span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-2">{log.details}</p>
                    
                    <div className="flex justify-between items-center text-xs text-gray-400">
                      {log.applicationId && (
                        <span>Application ID: {log.applicationId}</span>
                      )}
                      {log.ipAddress && (
                        <span>IP: {log.ipAddress}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between items-center mt-6">
          <div className="text-sm text-gray-500">
            {filteredLogs.length} log{filteredLogs.length !== 1 ? 's' : ''} found
          </div>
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