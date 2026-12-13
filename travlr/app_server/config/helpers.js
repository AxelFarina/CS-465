// Handlebars helpers for the customer pages
const money = (value) => Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

// Trip dates are stored in UTC, so they are shown in UTC
const longDate = (value) => new Date(value).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
});

// A booking happens at a moment in time, so it is shown in local time
const bookedDate = (value) => new Date(value).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric'
});

const eq = (a, b) => a === b;

module.exports = { money, longDate, bookedDate, eq };
