const mongoose = require('mongoose');

// The tabs on the Travel page and in the admin site
const categories = ['Diving', 'Beaches', 'Cruises', 'Mountains'];

// Define the trip schema
const tripSchema = new mongoose.Schema({
    code: { // Part of the web address, so only characters that are safe there
        type: String,
        required: true,
        unique: true,
        match: [/^[A-Za-z0-9-]+$/, 'code can only use letters, numbers, and dashes']
    },
    name: { type: String, required: true, index: true },
    category: { type: String, required: true, enum: categories },
    location: { type: String, required: true, index: true },
    length: {
        type: String,
        required: true,
        match: [/^\d+ nights? \/ \d+ days?$/, 'length must look like: 4 nights / 5 days']
    },
    start: { type: Date, required: true },
    resort: { type: String, required: true },
    perPerson: {
        type: String,
        required: true,
        match: [/^\d+(\.\d{1,2})?$/, 'perPerson must be a price such as 799.00']
    },
    image: { type: String, required: true },
    description: { type: String, required: true }
});
const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;
