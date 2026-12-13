const mongoose = require('mongoose');
const Trip = require('../models/travlr'); // Register model
const Model = mongoose.model('trips');
const Reservation = require('../models/reservation');

// GET: /trips - lists all the trips
// Optional filters: /trips?location=mexico&maxPrice=1500
// Regardless of outcome, response must include HTML status code
// and JSON message to the requesting client
const tripsList = async (req, res) => {
    const { location, maxPrice } = req.query;
    const filter = {}; // No filter, return all records

    if (typeof location === 'string' && location.trim()) {
        // Escape the special characters, so the text is matched as typed
        const text = location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const match = { $regex: text, $options: 'i' };
        filter.$or = [{ location: match }, { resort: match }, { name: match }];
    }

    if (maxPrice) {
        if (!(Number(maxPrice) >= 0)) {
            return res
                .status(400)
                .json({ message: 'maxPrice must be a number' });
        }
        // perPerson is stored as text, so turn it into a number to compare
        filter.$expr = {
            $lte: [
                { $convert: { input: '$perPerson', to: 'double', onError: Infinity } },
                Number(maxPrice)
            ]
        };
    }

    try {
        const q = await Model
            .find(filter)
            .sort({ start: 1 })
            .exec();

        // Uncomment the following line to show results of querey
        // on the console
        // console.log(q);

        if (!q) { // Database returned no data
            return res
                .status(404)
                .json({ message: 'No trips found' });
        } else { // Return resulting trip list
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Database error
        return res
            .status(500)
            .json({ message: err.message });
    }
};

// GET: /trips/:tripCode - lists a single trip
// Regardless of outcome, response must include HTML status code
// and JSON message to the requesting client
const tripsFindByCode = async (req, res) => {
    try {
        const q = await Model
            .find({ 'code': req.params.tripCode }) // Return single record
            .exec();

        // Uncomment the following line to show results of querey
        // on the console
        // console.log(q);

        // find() returns an empty array when no trip has this code
        if (!q || q.length === 0) { // Database returned no data
            return res
                .status(404)
                .json({ message: `Trip ${req.params.tripCode} not found` });
        } else { // Return resulting trip
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Database error
        return res
            .status(500)
            .json({ message: err.message });
    }
};

// POST: /trips - Adds a new Trip
// Regardless of outcome, response must include HTML status code
// and JSON message to the requesting client
const tripsAddTrip = async (req, res) => {
    const newTrip = new Trip({
        code: req.body.code,
        name: req.body.name,
        category: req.body.category,
        location: req.body.location,
        length: req.body.length,
        start: req.body.start,
        resort: req.body.resort,
        perPerson: req.body.perPerson,
        image: req.body.image,
        description: req.body.description
    });

    try {
        const q = await newTrip.save();

        if (!q) { // Database returned no data
            return res
                .status(400)
                .json({ message: 'Trip could not be added' });
        } else { // Return new trip
            return res
                .status(201)
                .json(q);
        }
    } catch (err) {
        if (err.code === 11000) { // The unique code index rejected it
            return res
                .status(409)
                .json({ message: `Trip code ${req.body.code} is already in use` });
        }
        // Missing or invalid field, so nothing was saved
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// PUT: /trips/:tripCode - Updates a Trip
// Regardless of outcome, response must include HTML status code
// and JSON message to the requesting client
const tripsUpdateTrip = async (req, res) => {

    // Uncomment for debugging
    // console.log(req.params);
    // console.log(req.body);

    try {
        const q = await Model
            .findOneAndUpdate(
                { 'code': req.params.tripCode },
                {
                    code: req.body.code,
                    name: req.body.name,
                    category: req.body.category,
                    location: req.body.location,
                    length: req.body.length,
                    start: req.body.start,
                    resort: req.body.resort,
                    perPerson: req.body.perPerson,
                    image: req.body.image,
                    description: req.body.description
                },
                { new: true, runValidators: true } // return the updated trip
            )
            .exec();

        if (!q) { // No trip has this code
            return res
                .status(404)
                .json({ message: `Trip ${req.params.tripCode} not found` });
        } else { // Return resulting updated trip
            return res
                .status(201)
                .json(q);
        }
    } catch (err) {
        if (err.code === 11000) { // The new code belongs to another trip
            return res
                .status(409)
                .json({ message: `Trip code ${req.body.code} is already in use` });
        }
        // Invalid field, so nothing was updated
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// DELETE: /trips/:tripCode - Deletes a Trip
// Regardless of outcome, response must include HTML status code
// and JSON message to the requesting client
const tripsDeleteTrip = async (req, res) => {
    try {
        // Customers are counting on a booked trip, so it can't be deleted
        const trip = await Model.findOne({ 'code': req.params.tripCode }).exec();
        if (trip && await Reservation.exists({ trip: trip._id })) {
            return res
                .status(409)
                .json({ message: `Trip ${req.params.tripCode} has reservations. Cancel them first.` });
        }

        const q = await Model
            .findOneAndDelete({ 'code': req.params.tripCode })
            .exec();

        if (!q) { // No trip has this code
            return res
                .status(404)
                .json({ message: `Trip ${req.params.tripCode} not found` });
        } else { // Return the trip that was removed
            return res
                .status(200)
                .json(q);
        }
    } catch (err) { // Database error
        return res
            .status(500)
            .json({ message: err.message });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};
