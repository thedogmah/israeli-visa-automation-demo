"use client";

import { useState, useEffect } from 'react';

interface VisaApplication {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  applicationStatus?: string;
  nationality?: string;
}

interface BulkEmailPanelProps {
  onClose: () => void;
}

const EMAIL_TEMPLATES = {
  approved: {
    subject: 'Visa Application Approved - Action Required',
    body: 'Dear {{firstName}} {{lastName}},\n\nCongratulations! Your Israel B2 visa application has been approved.\n\nNext Steps:\n1. Your visa will be processed within 2-3 business days\n2. You will receive your visa document via email\n3. Please check your email regularly for updates\n\nIf you have any questions, please contact our support team.\n\nBest regards,\nVisa Application Services'
  },
  rejected: {
    subject: 'Visa Application Update - Additional Information Required',
    body: 'Dear {{firstName}} {{lastName}},\n\nThank you for your visa application. Unfortunately, we need additional information to process your request.\n\nPlease contact our support team with:\n1. Additional documentation\n2. Clarification on travel dates\n3. Purpose of visit details\n\nWe\'re here to help you complete your application successfully.\n\nBest regards,\nVisa Application Services'
  },
  processing: {
    subject: 'Visa Application Status Update',
    body: 'Dear {{firstName}} {{lastName}},\n\nYour visa application is currently being processed.\n\nCurrent Status: Under Review\nExpected Processing Time: 5-7 business days\n\nWe will notify you immediately once your application has been reviewed.\n\nThank you for your patience.\n\nBest regards,\nVisa Application Services'
  },
  reminder: {
    subject: 'Visa Application - Documents Required',
    body: 'Dear {{firstName}} {{lastName}},\n\nThis is a friendly reminder that we still need additional documents for your visa application.\n\nMissing Items:\n- Please review your application and provide any requested documents\n- Ensure all information is accurate and complete\n\nPlease respond to this email with the required documentation.\n\nBest regards,\nVisa Application Services'
  }
};

export default function BulkEmailPanel({ onClose }: BulkEmailPanelProps) {
  const [applications, setApplications] = useState<VisaApplication[]>([]);
  const [selectedApps, setSelectedApps] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState('all');
  const [template, setTemplate] = useState('approved');
  const [subject, setSubject] = useState(EMAIL_TEMPLATES.approved.subject);
  const [body, setBody] = useState(EMAIL_TEMPLATES.approved.body);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    const selectedTemplate = EMAIL_TEMPLATES[template as keyof typeof EMAIL_TEMPLATES];
    setSubject(selectedTemplate.subject);
    setBody(selectedTemplate.body);
  }, [template]);

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/admin/visa');
      const data = await response.json();
      setApplications(data.applications || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load applications:', error);
      setLoading(false);
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    return app.applicationStatus === filter;
  });

  const handleSelectAll = () => {
    if (selectedApps.length === filteredApplications.length) {
      setSelectedApps([]);
    } else {
      setSelectedApps(filteredApplications.map(app => app._id));
    }
  };

  const handleSelectApp = (appId: string) => {
    setSelectedApps(prev => 
      prev.includes(appId) 
        ? prev.filter(id => id !== appId)
        : [...prev, appId]
    );
  };

  const sendBulkEmails = async () => {
    if (selectedApps.length === 0) {
      setMessage('Please select at least one application');
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/admin/bulk-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationIds: selectedApps,
          subject,
          body,
          template
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessage(`Successfully sent ${data.sent} emails`);
        setSelectedApps([]);
      } else {
        setMessage(data.error || 'Failed to send emails');
      }
    } catch (error) {
      setMessage('Failed to send emails');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="text-center">Loading applications...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">📧 Bulk Email System</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          {/* Left Side: Application Selection */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Select Recipients</h3>
              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="p-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">All Applications</option>
                  <option value="submitted">Submitted</option>
                  <option value="processing">Processing</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="finished">Finished</option>
                </select>
                <button
                  onClick={handleSelectAll}
                  className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm hover:bg-blue-700"
                >
                  {selectedApps.length === filteredApplications.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>

            <div className="border border-gray-300 rounded-md p-4 max-h-96 overflow-y-auto">
              {filteredApplications.length === 0 ? (
                <div className="text-center text-gray-500 py-8">No applications found</div>
              ) : (
                <div className="space-y-2">
                  {filteredApplications.map((app) => (
                    <div key={app._id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        checked={selectedApps.includes(app._id)}
                        onChange={() => handleSelectApp(app._id)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="flex-1">
                        <div className="font-medium">{app.firstName} {app.lastName}</div>
                        <div className="text-sm text-gray-500">{app.email}</div>
                        <div className="text-xs text-gray-400">
                          {app.applicationStatus} • {app.nationality}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="text-sm text-gray-600">
              {selectedApps.length} of {filteredApplications.length} applications selected
            </div>
          </div>

          {/* Right Side: Email Composition */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Compose Email</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Template
              </label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="approved">Approval Notification</option>
                <option value="rejected">Additional Information Required</option>
                <option value="processing">Processing Update</option>
                <option value="reminder">Document Reminder</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message Body
                <span className="text-xs text-gray-500 ml-2">
                  (Use firstName and lastName for personalization)
                </span>
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={10}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              />
            </div>

            {message && (
              <div className={`text-sm p-2 rounded ${
                message.includes('Successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {message}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={sendBulkEmails}
                disabled={sending || selectedApps.length === 0}
                className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {sending ? 'Sending...' : `Send to ${selectedApps.length} Recipients`}
              </button>
              <button
                onClick={onClose}
                className="bg-gray-300 px-6 py-2 rounded-md hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}