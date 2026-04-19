const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  merchant: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  category: {
    type: String,
    enum: ['Travel', 'Food', 'Supplies', 'Utilities', 'Other'],
    default: 'Other',
  },
  receiptUrl: {
    type: String,
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending', 'Approved', 'Rejected', 'Paid'],
    default: 'Pending',
  },
  rejectionReason: {
    type: String,
  },
  reportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
  },
}, { timestamps: true });

module.exports = mongoose.model('Expense', ExpenseSchema);
