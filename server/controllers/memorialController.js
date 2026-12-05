const express = require('express');
const memorialDAO = require('../daos/memorialDAO.js');
const Memorial = require('../models/memorial');
const { calculatePercentage, getAthensMonthBounds } = require('../utils/monthlyStats');

const router = express.Router();

router.get('/stats/monthly', async (req, res) => {
    try {
        const { previousMonthStart, currentMonthStart, nextMonthStart } = getAthensMonthBounds();
        const [current, previous] = await Promise.all([
            Memorial.countDocuments({
                date: { $gte: currentMonthStart, $lt: nextMonthStart }
            }),
            Memorial.countDocuments({
                date: { $gte: previousMonthStart, $lt: currentMonthStart }
            })
        ]);

        res.json({ current, previous, percentage: calculatePercentage(current, previous) });
    } catch (error) {
        console.error('Failed to get monthly memorial stats:', error);
        res.status(500).json({ error: 'Failed to get monthly memorial stats' });
    }
});

router.get('/paged', async (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const pageSize = req.query.limit === undefined ? 10 : Number(req.query.limit);
    const search = req.query.search === undefined ? '' : req.query.search;
    const sortBy = req.query.sortBy === undefined ? 'Date' : req.query.sortBy;
    const sortOrder = req.query.sortOrder === undefined ? 'desc' : req.query.sortOrder;

    if (!Number.isInteger(page) || page < 1) {
        return res.status(400).json({ error: 'page must be a positive integer' });
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        return res.status(400).json({ error: 'limit must be an integer between 1 and 100' });
    }
    if (typeof search !== 'string' || search.length > 100) {
        return res.status(400).json({ error: 'search must be a string of at most 100 characters' });
    }
    if (typeof sortBy !== 'string' || !memorialDAO.isSupportedSortField(sortBy)) {
        return res.status(400).json({ error: 'unsupported sort field' });
    }
    if (sortOrder !== 'asc' && sortOrder !== 'desc') {
        return res.status(400).json({ error: 'sortOrder must be asc or desc' });
    }

    try {
        const result = await memorialDAO.getMemorialsPage({
            page,
            pageSize,
            search: search.trim(),
            sortBy,
            sortOrder
        });
        res.json({ ...result, page, pageSize });
    } catch (error) {
        console.error('Failed to get paginated memorials:', error);
        res.status(500).json({ error: 'Failed to get paginated memorials' });
    }
});

// GET all memorials
router.get('/',async (req, res) => {
    try {
        const memorials = await memorialDAO.getAllMemorials();
        res.json(memorials);
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});

// GET a specific memorial by ID
router.get('/:id', (req, res) => {
    const memorialId = req.params.id;
    const memorial = memorialDAO.getMemorialById(memorialId);
    if (memorial) {
        res.json(memorial);
    } else {
        res.status(404).json({ error: 'Memorial not found' });
    }
});

// POST a new memorial
router.post('/', (req, res) => {
    const newMemorial = req.body;
    const createdMemorial = memorialDAO.createMemorial(newMemorial);
    res.status(201).json(createdMemorial);
});

// PUT (update) an existing memorial
router.put('/:id', (req, res) => {
    const memorialId = req.params.id;
    const updatedMemorial = req.body;
    const result = memorialDAO.updateMemorial(memorialId, updatedMemorial);
    if (result) {
        res.json(updatedMemorial);
    } else {
        res.status(404).json({ error: 'Memorial not found' });
    }
});

// DELETE a memorial
router.delete('/:id', (req, res) => {
    const memorialId = req.params.id;
    const result = memorialDAO.deleteMemorial(memorialId);
    if (result) {
        res.json({ message: 'Memorial deleted' });
    } else {
        res.status(404).json({ error: 'Memorial not found' });
    }
});

module.exports = router;