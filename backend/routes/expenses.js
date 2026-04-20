const express = require('express');
const Expense = require('../models/Expense');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

// Using the exact model name found in the ListModels call
const GEMINI_MODEL = "gemini-2.5-flash";

// TEST ENDPOINT
router.get('/test-ai', async (req, res) => {
  try {
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent("Say hello world");
    const response = await result.response;
    res.json({ success: true, text: response.text() });
  } catch (err) {
    console.error('AI TEST FAILED:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// @route   POST api/expenses/scan
router.post('/scan', protect, async (req, res) => {
  try {
    const { base64, mimeType } = req.body;
    if (!base64) return res.status(400).json({ message: 'No receipt data provided' });

    console.log('--- Scan Request Received (Base64) ---');
    console.log('Using model:', GEMINI_MODEL);

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

    const prompt = "Extract merchant, amount (numeric), and category from this receipt. Return ONLY JSON.";

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64,
          mimeType: mimeType || 'image/jpeg'
        }
      }
    ]);

    const response = await result.response;
    let text = response.text();
    console.log('Raw response:', text);
    
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON found in response");
    
    res.json(JSON.parse(match[0]));

  } catch (err) {
    console.error('Scan Error:', err);
    res.status(500).json({ message: 'AI Scan failed', error: err.message });
  }
});

// CRUD routes...
router.post('/', protect, async (req, res) => {
  try {
    const { amount, merchant, category, date, description, receiptUrl } = req.body;
    const expense = new Expense({
      userId: req.user.id,
      amount,
      merchant,
      category,
      date: date || Date.now(),
      receiptUrl,
      status: 'Pending',
    });
    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.get('/pending', protect, authorize('Manager', 'Admin'), async (req, res) => {
  try {
    let query = { status: 'Pending' };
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
