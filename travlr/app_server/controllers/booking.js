const callApi = require('../config/api');
const { cookieName } = require('../config/session');

// The trip waiting at checkout is kept in a cookie: { tripCode, travelers }
const cartName = 'travlr-cart';

const day = 24 * 60 * 60 * 1000;

// Work out the dates for an itinerary from the start and "4 nights / 5 days"
const addDates = (reservation) => {
    const { trip } = reservation;
    if (!trip) {
        return reservation;
    }
    const start = new Date(trip.start);
    return {
        ...reservation,
        checkOut: new Date(start.getTime() + parseInt(trip.length) * day),
        daysLeft: Math.ceil((start - new Date()) / day),
        departed: start <= new Date()
    };
};

/* POST a trip to the checkout page */
const addToCheckout = (req, res) => {
    const { tripCode, travelers } = req.body;
    res.cookie(cartName, { tripCode, travelers }, { httpOnly: true, sameSite: 'lax' });
    res.redirect('/checkout');
};

// Show the checkout page for the trip in the cookie. Prices always come from the API.
const showCheckout = async (req, res, error) => {
    const { tripCode, travelers } = req.cookies[cartName] || {};
    const view = { title: 'Checkout', page: 'checkout', error };
    if (typeof tripCode === 'string' && Number(travelers) >= 1) {
        const { ok, data } = await callApi('/trips/' + encodeURIComponent(tripCode));
        if (ok) {
            view.trip = data[0];
            view.travelers = Number(travelers);
            view.total = Number(data[0].perPerson) * view.travelers;
        }
    }
    res.render('checkout', view);
};

/* GET checkout page */
const checkout = async (req, res, next) => {
    try {
        await showCheckout(req, res);
    } catch (err) {
        next(err);
    }
};

/* POST confirm the booking */
const book = async (req, res, next) => {
    const { tripCode, travelers } = req.cookies[cartName] || {};
    try {
        const { ok, status, data } = await callApi('/reservations', {
            method: 'POST', token: req.token, body: { tripCode, travelers }
        });
        if (status === 401) { // The account was removed
            res.clearCookie(cookieName);
            return res.redirect('/login?next=/checkout');
        }
        if (!ok) {
            res.status(status);
            return await showCheckout(req, res, data.message);
        }
        res.clearCookie(cartName);
        res.redirect('/reservations?booked=' + encodeURIComponent(data.trip.code));
    } catch (err) {
        next(err);
    }
};

/* POST empty the checkout page */
const clearCheckout = (req, res) => {
    res.clearCookie(cartName);
    res.redirect('/travel');
};

/* GET the customer's reservations with the itinerary for each one */
const reservations = async (req, res, next) => {
    try {
        const { ok, data } = await callApi('/reservations?mine=true', { token: req.token });
        if (!ok) {
            return next(new Error(data.message));
        }
        const list = data.map(addDates)
            .sort((a, b) => a.departed - b.departed || a.daysLeft - b.daysLeft);
        const booked = list.find(item => item.trip && item.trip.code === req.query.booked);
        res.render('reservations', {
            title: 'Reservations', page: 'reservations', reservations: list, booked
        });
    } catch (err) {
        next(err);
    }
};

/* POST cancel a reservation */
const cancel = async (req, res, next) => {
    try {
        await callApi('/reservations/' + encodeURIComponent(req.params.reservationId), {
            method: 'DELETE', token: req.token
        });
        res.redirect('/reservations');
    } catch (err) {
        next(err);
    }
};

module.exports = {
    addToCheckout,
    checkout,
    book,
    clearCheckout,
    reservations,
    cancel
};
