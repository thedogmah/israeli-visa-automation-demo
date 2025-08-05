"use client";

import { useEffect, useState } from "react";
import StatisticsPanel from "@/components/StatisticsPanel";
import TicketSystem from "@/components/TicketSystem";
import SettingsPanel from "@/components/SettingsPanel";
import AnalyticsPanel from "@/components/AnalyticsPanel";
import AdminLogsPanel from "@/components/AdminLogsPanel";
import BulkEmailPanel from "@/components/BulkEmailPanel";

interface VisaApplication {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  passportNumber: string;
  createdAt: string;
  applicationStatus?: string;
  paymentStatus?: string;
  paymentAmount?: number;
  refundStatus?: string;
  refundAmount?: number;
  refundDate?: string;
  refundReason?: string;
  hasActiveTicket?: boolean;
  updatedAt?: string;
  [key: string]: any;
}

const PAGE_SIZE = 10;
const STATUS_OPTIONS = [
  "draft",
  "submitted", // paid
  "finished",   // visa received
  "forwarded",  // sent to customer
  "processing",
  "approved",
  "rejected"
];

function exportToCSV(applications: VisaApplication[]) {
  const header = [
    "Name",
    "Email",
    "Passport #",
    "Status",
    "Payment Status",
    "Payment Amount",
    "Refund Status",
    "Refund Amount",
    "Submitted",
  ];
  const rows = applications.map((app) => [
    `${app.firstName} ${app.lastName}`,
    app.email,
    app.passportNumber,
    app.applicationStatus || "N/A",
    app.paymentStatus || "N/A",
    app.paymentAmount ? `£${app.paymentAmount}` : "N/A",
    app.refundStatus || "N/A",
    app.refundAmount ? `£${app.refundAmount}` : "N/A",
    new Date(app.createdAt).toLocaleString(),
  ]);
  const csvContent =
    [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `visa_applications_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const [applications, setApplications] = useState<VisaApplication[]>([]);
  const [filtered, setFiltered] = useState<VisaApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<VisaApplication | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [showDatabase, setShowDatabase] = useState(true);
  const [ticketModal, setTicketModal] = useState<{ open: boolean; app: VisaApplication | null }>({ open: false, app: null });
  const [refundModal, setRefundModal] = useState<{ open: boolean; app: VisaApplication | null }>({ open: false, app: null });
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [processingRefund, setProcessingRefund] = useState(false);
  const [settingsModal, setSettingsModal] = useState(false);
  const [analyticsModal, setAnalyticsModal] = useState(false);
  const [logsModal, setLogsModal] = useState(false);
  const [bulkEmailModal, setBulkEmailModal] = useState(false);

  useEffect(() => {
    fetch("/api/admin/visa")
      .then((res) => res.json())
      .then((data) => {
        setApplications(data.applications || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load applications");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let data = applications;
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(
        (a) =>
          a.firstName.toLowerCase().includes(s) ||
          a.lastName.toLowerCase().includes(s) ||
          a.email.toLowerCase().includes(s) ||
          a.passportNumber.toLowerCase().includes(s)
      );
    }
    if (status) {
      data = data.filter((a) => a.applicationStatus === status);
    }
    data = [...data].sort((a, b) =>
      sortDesc
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    setFiltered(data);
    setPage(1);
  }, [applications, search, status, sortDesc]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const openModal = (app: VisaApplication) => {
    setSelected(app);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelected(null);
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this application?")) return;
    setUpdating(true);
    await fetch(`/api/admin/visa?id=${id}`, { method: "DELETE" });
    setApplications((apps) => apps.filter((a) => a._id !== id));
    setUpdating(false);
    closeModal();
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    setUpdating(true);
    await fetch(`/api/admin/visa`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: newStatus }),
    });
    setApplications((apps) =>
      apps.map((a) => (a._id === id ? { ...a, applicationStatus: newStatus } : a))
    );
    setUpdating(false);
    closeModal();
  };

  const openTicketModal = (app: VisaApplication) => {
    setTicketModal({ open: true, app });
  };

  const closeTicketModal = () => {
    setTicketModal({ open: false, app: null });
  };

  const openRefundModal = (app: VisaApplication) => {
    setRefundModal({ open: true, app });
    setRefundAmount(app.paymentAmount?.toString() || "25");
    setRefundReason("");
  };

  const closeRefundModal = () => {
    setRefundModal({ open: false, app: null });
    setRefundAmount("");
    setRefundReason("");
  };

  const processRefund = async () => {
    if (!refundModal.app || !refundAmount || !refundReason) return;

    setProcessingRefund(true);
    try {
      const response = await fetch('/api/admin/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: refundModal.app._id,
          refundAmount: parseFloat(refundAmount),
          refundReason,
        }),
      });

      if (response.ok) {
        // Refresh applications to get updated data
        const res = await fetch("/api/admin/visa");
        const data = await res.json();
        setApplications(data.applications || []);
        closeRefundModal();
      } else {
        alert('Failed to process refund');
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund');
    } finally {
      setProcessingRefund(false);
    }
  };

  // Quick action buttons for status
  const quickActions = [
    { label: "Mark as Submitted (Paid)", status: "submitted" },
    { label: "Mark as Finished (Visa Received)", status: "finished" },
    { label: "Mark as Forwarded (Sent to Customer)", status: "forwarded" },
  ];

  const [emailModal, setEmailModal] = useState<{ open: boolean; to: string; id: string | null }>({ open: false, to: '', id: null });
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [jsonModal, setJsonModal] = useState<{ open: boolean; data: any }>({ open: false, data: null });

  const openEmailModal = (to: string, id: string) => {
    setEmailModal({ open: true, to, id });
    setEmailSubject('Your Israel B2 Visa Application');
    setEmailBody('Dear customer,\n\nYour application is being processed. We will update you soon.');
    setEmailSent(false);
  };
  const closeEmailModal = () => setEmailModal({ open: false, to: '', id: null });
  const sendEmail = async () => {
    setEmailSending(true);
    await fetch('/api/admin/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: emailModal.to, subject: emailSubject, body: emailBody, id: emailModal.id }),
    });
    setEmailSending(false);
    setEmailSent(true);
  };
  const openJsonModal = (data: any) => setJsonModal({ open: true, data });
  const closeJsonModal = () => setJsonModal({ open: false, data: null });
  const copyEmail = (email: string) => navigator.clipboard.writeText(email);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header with Back Button */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => window.location.href = '/'}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center gap-2"
          >
            ← Back to Home
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Admin: Visa Applications</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setShowStats(!showStats)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              {showStats ? 'Hide Stats' : 'Show Stats'}
            </button>
            <button
              onClick={() => setShowDatabase(!showDatabase)}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              {showDatabase ? 'Hide Database' : 'Show Database'}
            </button>
            <button
              onClick={() => setAnalyticsModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              📈 Analytics
            </button>
            <button
              onClick={() => setBulkEmailModal(true)}
              className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
            >
              📧 Bulk Email
            </button>
            <button
              onClick={() => setLogsModal(true)}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              🔒 Admin Logs
            </button>
            <button
              onClick={() => setSettingsModal(true)}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
            >
              ⚙️ Settings
            </button>
          </div>
        </div>

        {/* Statistics Panel */}
        {showStats && <StatisticsPanel />}

        {/* Database Controls and Table */}
        {showDatabase && (
          <>
            <div className="flex flex-wrap gap-2 mb-4 items-center">
          <input
            type="text"
            placeholder="Search by name, email, passport #"
            className="border rounded px-3 py-2"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="border rounded px-3 py-2"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded"
            onClick={() => setSortDesc((v) => !v)}
          >
            Sort: {sortDesc ? "Newest" : "Oldest"}
          </button>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded"
            onClick={() => exportToCSV(filtered)}
          >
            Export CSV
          </button>
        </div>
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded shadow">
              <thead>
                <tr>
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Passport #</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Payment</th>
                  <th className="px-4 py-2">Refund</th>
                  <th className="px-4 py-2">Submitted</th>
                  <th className="px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((app) => (
                  <tr
                    key={app._id}
                    className={`border-t ${
                      app.applicationStatus === 'finished' ? 'bg-yellow-100' : 
                      app.hasActiveTicket ? 'bg-orange-100' : ''
                    }`}
                  >
                    <td className="px-4 py-2 cursor-pointer" onClick={() => openModal(app)}>
                      {app.firstName} {app.lastName}
                      {app.applicationStatus === 'finished' && (
                        <span className="ml-2 text-yellow-700 font-bold" title="Visa received but not sent to customer">⚠️</span>
                      )}
                      {app.hasActiveTicket && (
                        <span className="ml-2 text-orange-700 font-bold" title="Active ticket">🎫</span>
                      )}
                    </td>
                    <td className="px-4 py-2 flex flex-col md:flex-row md:items-center gap-1">
                      <span>{app.email}</span>
                      <button className="text-xs bg-gray-200 rounded px-2 py-1 ml-0 md:ml-2" onClick={() => copyEmail(app.email)}>Copy</button>
                      <button className="text-xs bg-blue-200 rounded px-2 py-1 ml-0 md:ml-2" onClick={() => openEmailModal(app.email, app._id)}>Send Email</button>
                    </td>
                    <td className="px-4 py-2">{app.passportNumber}</td>
                    <td className="px-4 py-2">{app.applicationStatus || 'N/A'}</td>
                    <td className="px-4 py-2">
                      <div className="text-sm">
                        <div>{app.paymentStatus || 'N/A'}</div>
                        {app.paymentAmount && <div className="text-green-600">£{app.paymentAmount}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <div className="text-sm">
                        <div>{app.refundStatus || 'N/A'}</div>
                        {app.refundAmount && <div className="text-red-600">£{app.refundAmount}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-2">{new Date(app.createdAt).toLocaleString()}<br /><span className="text-xs text-gray-500">{app.updatedAt ? `Updated: ${new Date(app.updatedAt).toLocaleString()}` : ''}</span></td>
                    <td className="px-4 py-2">
                      <button className="text-blue-600 underline mr-2" onClick={() => openModal(app)}>Details</button>
                      <button className="text-red-600 underline mr-2" onClick={() => handleDelete(app._id)} disabled={updating}>Delete</button>
                      <button className="text-xs bg-gray-100 rounded px-2 py-1" onClick={() => openJsonModal(app)}>View JSON</button>
                      
                      {/* Ticket Button */}
                      <button 
                        className="text-xs bg-orange-200 rounded px-2 py-1 ml-1" 
                        onClick={() => openTicketModal(app)}
                        title="Customer Service Ticket"
                      >
                        🎫 Ticket
                      </button>
                      
                      {/* Refund Button */}
                      {app.paymentStatus === 'paid' && app.refundStatus !== 'completed' && (
                        <button 
                          className="text-xs bg-red-200 rounded px-2 py-1 ml-1" 
                          onClick={() => openRefundModal(app)}
                          title="Process Refund"
                        >
                          💰 Refund
                        </button>
                      )}
                      
                      <div className="flex flex-row gap-1 mt-2 flex-wrap">
                        {quickActions.map((action) => (
                          <button
                            key={action.status}
                            className="bg-blue-100 text-blue-800 rounded px-2 py-1 text-xs hover:bg-blue-200"
                            disabled={updating || app.applicationStatus === action.status}
                            onClick={() => handleStatusUpdate(app._id, action.status)}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between items-center mt-4">
              <button
                className="px-3 py-1 border rounded"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="px-3 py-1 border rounded"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
        
        {/* Application Details Modal */}
        {modalOpen && selected && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg p-6 w-full max-w-lg relative">
              <button className="absolute top-2 right-2 text-gray-500" onClick={closeModal}>✕</button>
              <h2 className="text-2xl font-bold mb-4">Application Details</h2>
              <div className="space-y-2">
                {Object.entries(selected).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b pb-1">
                    <span className="font-medium">{k}</span>
                    <span className="text-right break-all">{String(v)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <select
                  className="border rounded px-3 py-2"
                  value={selected.applicationStatus || ''}
                  onChange={(e) => handleStatusUpdate(selected._id, e.target.value)}
                  disabled={updating}
                >
                  <option value="">Set Status</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
                <button className="bg-red-600 text-white px-4 py-2 rounded" onClick={() => handleDelete(selected._id)} disabled={updating}>Delete</button>
                <button className="bg-gray-300 px-4 py-2 rounded" onClick={closeModal}>Close</button>
              </div>
            </div>
          </div>
        )}

        {/* Email Modal */}
        {emailModal.open && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg p-6 w-full max-w-md relative">
              <button className="absolute top-2 right-2 text-gray-500" onClick={closeEmailModal}>✕</button>
              <h2 className="text-2xl font-bold mb-4">Send Email to {emailModal.to}</h2>
              <input
                className="w-full border rounded px-3 py-2 mb-2"
                value={emailSubject}
                onChange={e => setEmailSubject(e.target.value)}
                placeholder="Subject"
              />
              <textarea
                className="w-full border rounded px-3 py-2 mb-2 min-h-[100px]"
                value={emailBody}
                onChange={e => setEmailBody(e.target.value)}
                placeholder="Body"
              />
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded mr-2"
                onClick={sendEmail}
                disabled={emailSending}
              >
                {emailSending ? 'Sending...' : 'Send'}
              </button>
              {emailSent && <span className="text-green-600 ml-2">Sent!</span>}
              <button className="bg-gray-300 px-4 py-2 rounded ml-2" onClick={closeEmailModal}>Close</button>
            </div>
          </div>
        )}

        {/* JSON Modal */}
        {jsonModal.open && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg p-6 w-full max-w-lg relative">
              <button className="absolute top-2 right-2 text-gray-500" onClick={closeJsonModal}>✕</button>
              <h2 className="text-2xl font-bold mb-4">Application JSON</h2>
              <pre className="bg-gray-100 p-2 rounded text-xs max-h-96 overflow-auto">{JSON.stringify(jsonModal.data, null, 2)}</pre>
              <button className="bg-gray-300 px-4 py-2 rounded mt-2" onClick={closeJsonModal}>Close</button>
            </div>
          </div>
        )}

        {/* Ticket Modal */}
        {ticketModal.open && ticketModal.app && (
          <TicketSystem
            applicationId={ticketModal.app._id}
            customerName={`${ticketModal.app.firstName} ${ticketModal.app.lastName}`}
            customerEmail={ticketModal.app.email}
            onClose={closeTicketModal}
            onTicketUpdate={() => {
              // Refresh applications to update ticket status
              fetch("/api/admin/visa")
                .then((res) => res.json())
                .then((data) => {
                  setApplications(data.applications || []);
                });
            }}
          />
        )}

        {/* Refund Modal */}
        {refundModal.open && refundModal.app && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg p-6 w-full max-w-md relative">
              <button className="absolute top-2 right-2 text-gray-500" onClick={closeRefundModal}>✕</button>
              <h2 className="text-2xl font-bold mb-4">Process Refund</h2>
              
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <p><strong>Customer:</strong> {refundModal.app.firstName} {refundModal.app.lastName}</p>
                <p><strong>Email:</strong> {refundModal.app.email}</p>
                <p><strong>Original Payment:</strong> £{refundModal.app.paymentAmount || 25}</p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refund Amount (£)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="25.00"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refund Reason
                </label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  rows={3}
                  placeholder="Enter reason for refund..."
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={processRefund}
                  disabled={processingRefund || !refundAmount || !refundReason}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
                >
                  {processingRefund ? 'Processing...' : 'Process Refund'}
                </button>
                <button
                  onClick={closeRefundModal}
                  className="bg-gray-300 px-4 py-2 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
          </>
        )}

        {/* Settings Modal */}
        {settingsModal && (
          <SettingsPanel onClose={() => setSettingsModal(false)} />
        )}

        {/* Analytics Modal */}
        {analyticsModal && (
          <AnalyticsPanel onClose={() => setAnalyticsModal(false)} />
        )}

        {/* Admin Logs Modal */}
        {logsModal && (
          <AdminLogsPanel onClose={() => setLogsModal(false)} />
        )}

        {/* Bulk Email Modal */}
        {bulkEmailModal && (
          <BulkEmailPanel onClose={() => setBulkEmailModal(false)} />
        )}
      </div>
    </div>
  );
}