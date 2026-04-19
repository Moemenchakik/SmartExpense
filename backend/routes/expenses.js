const express = require('express');
const Expense = require('../models/Expense');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// @route   POST api/expenses
// @desc    Create new expense
router.post('/', protect, async (req, res) => {
  try {
    const { amount, merchant, category, date, description } = req.body;

    const expense = new Expense({
      userId: req.user.id,
      amount,
      merchant,
      category,
      date: date || Date.now(),
      status: 'Pending', // Default status for submission
    });

    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// @route   GET api/expenses/me
// @desc    Get current user's expenses
router.get('/me', protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   GET api/expenses/pending
// @desc    Get all pending expenses for manager's team
router.get('/pending', protect, authorize('Manager', 'Admin'), async (req, res) => {
  try {
    let query = { status: 'Pending' };
    
    // If Manager, only show expenses for users assigned to them
    if (req.user.role === 'Manager') {
      const User = require('../models/User');
      const employees = await User.find({ managerId: req.user.id }).select('_id');
      const employeeIds = employees.map(emp => emp._id);
      query.userId = { $in: employeeIds };
    }

    const expenses = await Expense.find(query).populate('userId', 'name email');
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// @route   PUT api/expenses/:id/status
// @desc    Update expense status (Approve/Reject)
router.put('/:id/status', protect, authorize('Manager', 'Admin'), async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    expense.status = status;
    if (rejectionReason) expense.rejectionReason = rejectionReason;

    await expense.save();
    res.json(expense);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
