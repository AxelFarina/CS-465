const Reservation = require('../models/reservation');
const Trip = require('../models/travlr');
const User = require('../models/user');

// GET: /reservations - lists reservations
// A customer gets only their own. An administrator gets all of them.
const reservationsList = async (req, res) => {
    try {
        const filter = req.auth.role === 'admin' && req.query.mine !== 'true'
            ? {}
            : { user: req.auth._id };
        const q = await Reservation
            .find(filter)
            .populate('trip')
            .populate('user', 'name email') // never the hash or salt
            .sort({ bookedOn: -1 })
            .exec();

        return res
            .status(200)
            .json(q);
    } catch (err) { // Database error
        return res
            .status(500)
            .json({ message: err.message });
    }
};

// POST: /reservations - books a trip for the signed-in user
// The price comes from the database, never from the request
const reservationsAdd = async (req, res) => {
    const travelers = Number(req.body.travelers);
    if (typeof req.body.tripCode !== 'string' || !Number.isInteger(travelers) || travelers < 1 || travelers > 10) {
        return res
            .status(400)
            .json({ message: 'A trip code and 1 to 10 travelers are required' });
    }

    try {
        if (!await User.exists({ _id: req.auth._id })) { // Account was removed
            return res
                .status(401)
                .json({ message: 'This account no longer exists' });
        }

        const trip = await Trip.findOne({ code: req.body.tripCode }).exec();
        if (!trip) {
            return res
                .status(404)
                .json({ message: `Trip ${req.body.tripCode} not found` });
        }
        if (trip.start <= new Date()) {
            return res
                .status(400)
                .json({ message: 'This trip has already departed' });
        }

        const perPerson = Number(trip.perPerson);
        const q = await Reservation.create({
            user: req.auth._id,
            trip: trip._id,
            travelers,
            perPerson,
            total: Math.round(perPerson * travelers * 100) / 100
        });

        return res
            .status(201)
            .json(await q.populate('trip'));
    } catch (err) {
        if (err.code === 11000) { // The unique user and trip index rejected it
            return res
                .status(409)
                .json({ message: 'You have already booked this trip' });
        }
        return res
            .status(500)
            .json({ message: err.message });
    }
};

// DELETE: /reservations/:reservationId - cancels a reservation
// A customer can cancel only their own. An administrator can cancel any.
const reservationsDelete = async (req, res) => {
    try {
        const filter = { _id: req.params.reservationId };
        if (req.auth.role !== 'admin') {
            filter.user = req.auth._id;
        }
        const q = await Reservation.findOneAndDelete(filter).exec();

        if (!q) {
            return res
                .status(404)
                .json({ message: 'Reservation not found' });
        }
        return res
            .status(200)
            .json(q);
    } catch (err) { // CastError means the ID is not a database ID
        return res
            .status(err.name === 'CastError' ? 404 : 500)
            .json({ message: err.name === 'CastError' ? 'Reservation not found' : err.message });
    }
};

module.exports = {
    reservationsList,
    reservationsAdd,
    reservationsDelete
};
