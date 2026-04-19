export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Employee' | 'Manager' | 'Admin';
}

export interface Expense {
  _id: string;
  userId: string | { _id: string; name: string; email: string };
  amount: number;
  merchant: string;
  category: 'Travel' | 'Food' | 'Supplies' | 'Utilities' | 'Other';
  date: string;
  status: 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  description?: string;
  receiptUrl?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}
