const Memorial = require('../models/memorial');
const moment = require('moment');

const memorialSortFields = {
  Fullname: 'fullname',
  Date: 'date',
  FortydOrYear: 'fortydOrYear',
  Church: 'church',
  Address: 'address',
  Phones: 'phones',
  Disc: 'disc',
  Cake: 'cake',
  SakTsantKout: 'sakTsantKout',
  Stolismos: 'stolismos',
  Schedules: 'schedules',
  Price: 'price'
};

class MemorialDAO {
    static isSupportedSortField(field) {
        return Object.prototype.hasOwnProperty.call(memorialSortFields, field);
    }

    static async getMemorialsPage({ page, pageSize, search, sortBy, sortOrder }) {
        try {
            const filter = search
                ? { fullname: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
                : {};
            const sortField = memorialSortFields[sortBy];
            const sortDirection = sortOrder === 'asc' ? 1 : -1;

            const [items, total] = await Promise.all([
                Memorial.find(filter)
                    .sort({ [sortField]: sortDirection, _id: 1 })
                    .skip((page - 1) * pageSize)
                    .limit(pageSize),
                Memorial.countDocuments(filter)
            ]);

            return { items, total };
        } catch (error) {
            throw new Error(`Failed to get paginated memorials: ${error.message}`);
        }
    }

  static  async createMemorial(memorialData) {
        try {
            const memorial = new Memorial(memorialData);
            const createdMemorial = await memorial.save();
            return createdMemorial;
        } catch (error) {
            throw new Error(`Failed to create memorial: ${error.message}`);
        }
    }

    static  async getMemorialById(memorialId) {
        try {
            const memorial = await Memorial.findById(memorialId);
            return memorial;
        } catch (error) {
            throw new Error(`Failed to get memorial by ID: ${error.message}`);
        }
    }

    static  async getAllMemorials() {
        try {
            console.log('memorials');
            const memorials = await Memorial.find();
            console.log('memorials', memorials);
            return memorials;
        } catch (error) {
            throw new Error(`Failed to get all memorials: ${error.message}`);
        }
    }

    static async updateMemorial(memorialId, memorialData) {
        try {

        // console.log(' memorial data:', memorialData);   

        // const dateObject = moment(memorialData.date, "DD/MM/YYYY HH:mm").toDate();
    
        // memorialData.date = dateObject;
        // console.log(' memorial date:', dateObject);

       
        // const birthdateObject = moment(memorialData.birthDate, "DD/MM/YYYY HH:mm").toDate();
    
        // memorialData.birthDate = birthdateObject;
        // console.log(' memorial birthdate:', birthdateObject);



            const updatedMemorial = await Memorial.findByIdAndUpdate(
                memorialId,
                memorialData,
                { new: true }
            );
            return updatedMemorial;
        } catch (error) {
            throw new Error(`Failed to update memorial: ${error.message}`);
        }
    }

    static async deleteMemorial(memorialId) {
        try {
            await Memorial.findByIdAndDelete(memorialId);
        } catch (error) {
            throw new Error(`Failed to delete memorial: ${error.message}`);
        }
    }
}

module.exports = MemorialDAO;