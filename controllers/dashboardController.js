const Record = require('../models/Record');

// Shared match stage so soft-deleted records are excluded everywhere.
const baseMatch = {
  isDeleted: false,
};

const getSummary = async (req, res) => {
  try {
    const results = await Record.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
    };

    results.forEach((item) => {
      if (item._id === 'income') {
        summary.totalIncome = item.total;
      }

      if (item._id === 'expense') {
        summary.totalExpense = item.total;
      }
    });

    summary.netBalance = summary.totalIncome - summary.totalExpense;

    return res.status(200).json(summary);
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

const getTotalsByCategory = async (req, res) => {
  try {
    const results = await Record.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: {
            category: '$category',
            type: '$type',
          },
          totalAmount: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id.category',
          type: '$_id.type',
          totalAmount: 1,
          transactionCount: 1,
        },
      },
      { $sort: { totalAmount: -1, category: 1 } },
    ]);

    return res.status(200).json({
      count: results.length,
      categories: results,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

const getTrends = async (req, res) => {
  try {
    const today = new Date();
    const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 5, 1);

    const results = await Record.aggregate([
      {
        $match: {
          ...baseMatch,
          date: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          totalAmount: { $sum: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          type: '$_id.type',
          totalAmount: 1,
        },
      },
      { $sort: { year: 1, month: 1, type: 1 } },
    ]);

    return res.status(200).json({
      period: 'Last 6 months',
      trends: results,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

const getRecentTransactions = async (req, res) => {
  try {
    const records = await Record.find(baseMatch)
      .populate('createdBy', 'name email role')
      .sort({ date: -1, createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      count: records.length,
      transactions: records,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

module.exports = {
  getSummary,
  getTotalsByCategory,
  getTrends,
  getRecentTransactions,
};
