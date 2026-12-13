const User = require('../models/user');
const Reservation = require('../models/reservation');

// Every function here is for administrators and works on customers only,
// so an administrator account can't be changed or removed by mistake.
const customerFields = 'name email';

// GET: /users - lists the customers
const usersList = async (req, res) => {
    try {
        const q = await User
            .find({ role: { $ne: 'admin' } })
            .select(customerFields) // never the hash or salt
            .sort({ name: 1 })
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

// PUT: /users/:userId - changes a customer's name and email
const usersUpdate = async (req, res) => {
    const { name, email } = req.body;
    if (typeof name !== 'string' || !name.trim() || !User.isEmail(email)) {
        return res
            .status(400)
            .json({ message: 'A name and a valid email address are required' });
    }

    try {
        const q = await User
            .findOneAndUpdate(
                { _id: req.params.userId, role: { $ne: 'admin' } },
                { name: name.trim(), email: email.trim().toLowerCase() },
                { new: true }
            )
            .select(customerFields)
            .exec();

        if (!q) {
            return res
                .status(404)
                .json({ message: 'Customer not found' });
        }
        return res
            .status(200)
            .json(q);
    } catch (err) {
        if (err.code === 11000) { // The unique email index rejected it
            return res
                .status(409)
                .json({ message: 'That email address is already registered' });
        }
        return res
            .status(err.name === 'CastError' ? 404 : 500)
            .json({ message: err.name === 'CastError' ? 'Customer not found' : err.message });
    }
};

// DELETE: /users/:userId - removes a customer and their reservations
const usersDelete = async (req, res) => {
    try {
        const q = await User
            .findOneAndDelete({ _id: req.params.userId, role: { $ne: 'admin' } })
            .select(customerFields)
            .exec();

        if (!q) {
            return res
                .status(404)
                .json({ message: 'Customer not found' });
        }
        await Reservation.deleteMany({ user: q._id });
        return res
            .status(200)
            .json(q);
    } catch (err) {
        return res
            .status(err.name === 'CastError' ? 404 : 500)
            .json({ message: err.name === 'CastError' ? 'Customer not found' : err.message });
    }
};

module.exports = {
    usersList,
    usersUpdate,
    usersDelete
};
