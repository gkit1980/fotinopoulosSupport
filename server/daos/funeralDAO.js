const Funeral = require('../models/funeral');
const moment = require('moment');

const funeralSortFields = {
    Fullname: 'fullname',
    burialDate: 'burialDate',
    church: 'church',
    burialLocation: 'burialLocation',
    Age: 'age',
    FatherMotherName: 'fatherMotherName',
    Afm: 'afm',
    Amka: 'amka',
    Foreas: 'foreas',
    spouseName: 'spouseName'
};

// Import the necessary modules and dependencies

class FuneralDAO {
    static isSupportedSortField(field) {
        return Object.prototype.hasOwnProperty.call(funeralSortFields, field);
    }

    static async getFuneralsPage({ page, pageSize, search, sortBy, sortOrder }) {
        try {
            const filter = search
                ? { fullname: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
                : {};
            const sortField = funeralSortFields[sortBy];
            const sortDirection = sortOrder === 'asc' ? 1 : -1;

            const [items, total] = await Promise.all([
                Funeral.find(filter)
                    .sort({ [sortField]: sortDirection, _id: 1 })
                    .skip((page - 1) * pageSize)
                    .limit(pageSize),
                Funeral.countDocuments(filter)
            ]);

            return { items, total };
        } catch (error) {
            throw new Error(`Failed to get paginated funerals: ${error.message}`);
        }
    }

    // Create a new funeral
    static async createFuneral(data) {
        try {
          
            const funeral = new Funeral(data);
            const savedFuneral = await funeral.save();
            return savedFuneral;
        } catch (error) {
            throw new Error(`Failed to create funeral: ${error.message}`);
        }
    }

    // Get all funerals
    static async getAllFunerals() {
        try {
            const funerals = await Funeral.find();
            return funerals;
        } catch (error) {
            throw new Error(`Failed to get funerals: ${error.message}`);
        }
    }

    // Get a specific funeral by ID
    static async getFuneralById(id) {
        try {
            const funeral = await Funeral.findById(id);
            return funeral;
        } catch (error) {
            throw new Error(`Failed to get funeral: ${error.message}`);
        }
    }

        // Method to get an funeral by full name
        static async getFuneralByFullName(funeralDeadFullName) {
            try {
                const funeral = await Funeral.findOne({ fullname: funeralDeadFullName });
                return funeral;
            } catch (error) {
                throw error;
            }
        }

    // Update a funeral by ID
    static async updateFuneralById(id, data) {
        try {
            //  console.log("Before:"+data.burialDate);
            // const dateObject = moment(data.burialDate, "DD/MM/YYYY HH:mm").toDate();
        
            // data.burialDate = dateObject;
            // console.log("After:"+data.burialDate);

            const updatedFuneral = await Funeral.findByIdAndUpdate(id, data, { new: true });
            return updatedFuneral;
        } catch (error) {
            throw new Error(`Failed to update funeral: ${error.message}`);
        }
    }

    // Delete a funeral by ID
    static async deleteFuneralById(id) {
        try {
            const deletedFuneral = await Funeral.findByIdAndDelete(id);
            return deletedFuneral;
        } catch (error) {
            throw new Error(`Failed to delete funeral: ${error.message}`);
        }
    }
}

module.exports = FuneralDAO;