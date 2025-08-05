"use client";

import { useState, useEffect } from 'react';

interface Ticket {
  _id: string;
  adminId: string;
  adminName: string;
  message: string;
  createdAt: string;
  isResolved: boolean;
}

interface TicketSystemProps {
  applicationId: string;
  customerName: string;
  customerEmail: string;
  onClose: () => void;
  onTicketUpdate: () => void;
}

export default function TicketSystem({ 
  applicationId, 
  customerName, 
  customerEmail, 
  onClose, 
  onTicketUpdate 
}: TicketSystemProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminName, setAdminName] = useState('Admin'); // In a real app, this would come from auth

  useEffect(() => {
    fetchTickets();
  }, [applicationId]);

  const fetchTickets = async () => {
    try {
      const response = await fetch(`/api/admin/tickets?applicationId=${applicationId}`);
      const data = await response.json();
      setTickets(data.tickets || []);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    }
  };

  const addTicket = async () => {
    if (!newMessage.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/admin/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          adminId: 'admin-1', // In a real app, this would come from auth
          adminName,
          message: newMessage.trim(),
        }),
      });

      if (response.ok) {
        setNewMessage('');
        await fetchTickets();
        onTicketUpdate();
      }
    } catch (error) {
      console.error('Failed to add ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleResolved = async (ticketId: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          isResolved: !currentStatus,
        }),
      });

      if (response.ok) {
        await fetchTickets();
        onTicketUpdate();
      }
    } catch (error) {
      console.error('Failed to update ticket:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Customer Service Ticket</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded">
          <p><strong>Customer:</strong> {customerName}</p>
          <p><strong>Email:</strong> {customerEmail}</p>
          <p><strong>Application ID:</strong> {applicationId}</p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Note/Ticket
          </label>
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Enter your note or customer service message..."
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
          />
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="Admin Name"
              className="flex-1 p-2 border border-gray-300 rounded-md"
            />
            <button
              onClick={addTicket}
              disabled={loading || !newMessage.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add Note'}
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-96">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Ticket History</h3>
          {tickets.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No tickets yet</p>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div
                  key={ticket._id}
                  className={`p-3 border rounded-lg ${
                    ticket.isResolved ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-sm">{ticket.adminName}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(ticket.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleResolved(ticket._id, ticket.isResolved)}
                      className={`px-2 py-1 text-xs rounded ${
                        ticket.isResolved
                          ? 'bg-green-600 text-white'
                          : 'bg-yellow-600 text-white'
                      }`}
                    >
                      {ticket.isResolved ? 'Resolved' : 'Mark Resolved'}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {ticket.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 