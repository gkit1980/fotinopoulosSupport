const express = require('express');
const funeralDAO = require('../daos/funeralDAO');
const anouncementDAO = require('../daos/anouncementDAO');
const relativeDAO = require('../daos/relativeDAO');
const FuneralDAO = require('../daos/funeralDAO');
const Funeral = require('../models/funeral');
const { calculatePercentage, getAthensMonthBounds } = require('../utils/monthlyStats');

const router = express.Router();

router.get('/stats/monthly', async (req, res) => {
    try {
        const { previousMonthStart, currentMonthStart, nextMonthStart } = getAthensMonthBounds();
        const [current, previous] = await Promise.all([
            Funeral.countDocuments({
                burialDate: { $gte: currentMonthStart, $lt: nextMonthStart }
            }),
            Funeral.countDocuments({
                burialDate: { $gte: previousMonthStart, $lt: currentMonthStart }
            })
        ]);

        res.json({ current, previous, percentage: calculatePercentage(current, previous) });
    } catch (error) {
        console.error('Failed to get monthly funeral stats:', error);
        res.status(500).json({ error: 'Failed to get monthly funeral stats' });
    }
});

router.get('/paged', async (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const pageSize = req.query.limit === undefined ? 10 : Number(req.query.limit);
    const search = req.query.search === undefined ? '' : req.query.search;
    const sortBy = req.query.sortBy === undefined ? 'burialDate' : req.query.sortBy;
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
    if (typeof sortBy !== 'string' || !funeralDAO.isSupportedSortField(sortBy)) {
        return res.status(400).json({ error: 'unsupported sort field' });
    }
    if (sortOrder !== 'asc' && sortOrder !== 'desc') {
        return res.status(400).json({ error: 'sortOrder must be asc or desc' });
    }

    try {
        const result = await funeralDAO.getFuneralsPage({
            page,
            pageSize,
            search: search.trim(),
            sortBy,
            sortOrder
        });
        res.json({ ...result, page, pageSize });
    } catch (error) {
        console.error('Failed to get paginated funerals:', error);
        res.status(500).json({ error: 'Failed to get paginated funerals' });
    }
});

// Get all funerals
router.get('/', async (req, res) => {
    try {
        
        const funerals = await funeralDAO.getAllFunerals();
        res.json(funerals);
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});

// Get a specific funeral by ID
router.get('/id/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const funeral = await funeralDAO.getFuneralById(id);
        if (!funeral) {
            res.status(404).json({ error: 'Funeral not found' });
        } else {
            res.json(funeral);
        }
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});


// Get a specific anouncement by fullname
router.get('/fullname/:fullname', async (req, res) => {
    try {
        const funeralDeadFullName= req.params.fullname;
        console.log(funeralDeadFullName);
        const decodedString = decodeURIComponent(funeralDeadFullName);
        console.log('Decoded string:'+decodedString);
        const funeral = await FuneralDAO.getFuneralByFullName(decodedString);
        if (funeral) {
            res.json(funeral);
        } else {
            res.status(404).json({ error: 'Funeral not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to get Funeral' });
    }
});

// Create a new funeral
router.post('/', async (req, res) => {
    const { body } = req;
    try {
        console.log(body);
        let bodyAnouncement = {
            spouse: "",
            address: "",
            childs: "",
            grandchilds: "",
            nieces: "",
            others: "",
            additionalinfo: "",
            wreaths: ""
        }

        let bodyRelative= {
            relationdegree: "",
            fullname: "",
            fathername: "",
            mothername: "",
            birthDate: "",
            birthlocation: "",
            residence: "",
            idNumber: "",
            idPublicationDate: "",
            idAuthority: "",
            afm: "",
            doy: "",
            amka: "",
            phone: "",
            phone2: "",
            email: "",
            iban: "",
            taxisCodeUser: "",
            taxisCodePassword: ""

        }
        const newAnnouncement = await anouncementDAO.createAnouncement(bodyAnouncement);
        const newRelative = await relativeDAO.createRelative(bodyRelative);

        console.log(newAnnouncement);
        console.log(newRelative);   
       
        body.anouncement = newAnnouncement._id;
        body.relative = newRelative._id;

        console.log(body);

        const newFuneral = await funeralDAO.createFuneral(body);
        res.status(201).json(newFuneral);
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});

// Update an existing funeral
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { body } = req;
    try {
        const updatedFuneral = await funeralDAO.updateFuneralById(id, body);
        if (!updatedFuneral) {
            res.status(404).json({ error: 'Funeral not found' });
        } else {
            res.json(updatedFuneral);
        }
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});

// Delete a funeral
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const deletedFuneral = await funeralDAO.deleteFuneralById(id);
        if (!deletedFuneral) {
            res.status(404).json({ error: 'Funeral not found' });
        } else {
            res.json(deletedFuneral);
        }
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});

module.exports = router;