import mongoose from 'mongoose'

const ticketSchema = new mongoose.Schema({
  adminId: { type: String, required: true },
  adminName: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  isResolved: { type: Boolean, default: false }
})

const visaApplicationSchema = new mongoose.Schema({
  // Personal Information
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  nationality: { type: String, required: true },

  // Passport Information
  passportNumber: { type: String, required: true },
  passportExpiryDate: { type: Date, required: true },
  passportCountry: { type: String, required: true },

  // Travel Information
  arrivalDate: { type: Date, required: true },
  departureDate: { type: Date, required: true },
  purposeOfVisit: { type: String, required: true },

  // Payment and Status
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentAmount: { type: Number, default: 25.00 }, // Default visa fee, updated from settings
  stripePaymentIntentId: { type: String },
  refundStatus: { type: String, enum: ['none', 'pending', 'completed'], default: 'none' },
  refundAmount: { type: Number, default: 0 },
  refundDate: { type: Date },
  refundReason: { type: String },
  applicationStatus: { type: String, enum: ['draft', 'submitted', 'processing', 'approved', 'rejected', 'finished', 'forwarded'], default: 'draft' },
  trackingId: { type: String, unique: true },
  officialVisaId: { type: String },
  notes: { type: String },
  
  // Ticket System
  tickets: [ticketSchema],
  hasActiveTicket: { type: Boolean, default: false },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true })

export default mongoose.models.VisaApplication || mongoose.model('VisaApplication', visaApplicationSchema)
 
