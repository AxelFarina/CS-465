const callApi = require('../config/api');

const categories = ['Diving', 'Beaches', 'Cruises', 'Mountains'];

// A trip can only be booked before it starts
const markDeparted = (trip) => ({ ...trip, departed: new Date(trip.start) <= new Date() });

/* GET travel view - the trip list with the search form and category tabs */
const travel = async (req, res, next) => {
    // Use each field only if it is plain text
    const text = (value) => typeof value === 'string' ? value.trim() : '';
    const location = text(req.query.location);
    const maxPrice = text(req.query.maxPrice);
    const category = categories.includes(req.query.category) ? req.query.category : '';

    // Search form values, kept in the tab links so a tab doesn't clear the search
    const search = new URLSearchParams();
    if (location) { search.set('location', location); }
    if (maxPrice) { search.set('maxPrice', maxPrice); }

    try {
        const { ok, data } = await callApi('/trips?' + search);
        const found = ok ? data.map(markDeparted) : [];
        // Upcoming trips first, departed ones at the end
        found.sort((a, b) => a.departed - b.departed);

        const trips = category ? found.filter(trip => trip.category === category) : found;
        const tabs = ['', ...categories].map(name => {
            const link = new URLSearchParams(search);
            if (name) { link.set('category', name); }
            return {
                name: name || 'All',
                count: name ? found.filter(trip => trip.category === name).length : found.length,
                selected: name === category,
                url: '/travel' + (link.size ? '?' + link : '')
            };
        });

        let message = null;
        if (!ok) {
            message = data.message || 'API lookup error';
        } else if (!trips.length) {
            message = search.size || category
                ? 'No trips match your search. Try another location or a higher price.'
                : 'No trips exist in our database!';
        }
        res.render('travel', {
            title: 'Travel', page: 'travel', trips, tabs, message, location, maxPrice, category
        });
    } catch (err) {
        next(err);
    }
};

/* GET one trip with its booking form */
const tripDetail = async (req, res, next) => {
    try {
        const { ok, status, data } = await callApi('/trips/' + encodeURIComponent(req.params.tripCode));
        if (!ok) {
            return status === 404 ? next() : next(new Error(data.message)); // next() shows the 404 page
        }
        const trip = markDeparted(data[0]);
        res.render('trip', {
            title: trip.name, page: 'travel', trip, travelers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    travel,
    tripDetail
};
