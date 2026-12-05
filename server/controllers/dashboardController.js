const express = require('express');
const Funeral = require('../models/funeral');
const Memorial = require('../models/memorial');
const { calculatePercentage, getAthensMonthBounds } = require('../utils/monthlyStats');

const router = express.Router();

async function getDashboardCounts(Model, dateField, monthBounds) {
    const datePath = `$${dateField}`;
    const [counts] = await Model.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                current: {
                    $sum: {
                        $cond: [
                            {
                                $and: [
                                    { $gte: [datePath, monthBounds.currentMonthStart] },
                                    { $lt: [datePath, monthBounds.nextMonthStart] }
                                ]
                            },
                            1,
                            0
                        ]
                    }
                },
                previous: {
                    $sum: {
                        $cond: [
                            {
                                $and: [
                                    { $gte: [datePath, monthBounds.previousMonthStart] },
                                    { $lt: [datePath, monthBounds.currentMonthStart] }
                                ]
                            },
                            1,
                            0
                        ]
                    }
                }
            }
        }
    ]);

    const total = counts ? counts.total : 0;
    const current = counts ? counts.current : 0;
    const previous = counts ? counts.previous : 0;

    return {
        total,
        current,
        previous,
        percentage: calculatePercentage(current, previous)
    };
}

router.get('/stats', async (req, res) => {
    try {
        const monthBounds = getAthensMonthBounds();
        const [funerals, memorials] = await Promise.all([
            getDashboardCounts(Funeral, 'burialDate', monthBounds),
            getDashboardCounts(Memorial, 'date', monthBounds)
        ]);

        res.json({ funerals, memorials });
    } catch (error) {
        console.error('Failed to get dashboard stats:', error);
        res.status(500).json({ error: 'Failed to get dashboard stats' });
    }
});

module.exports = router;
