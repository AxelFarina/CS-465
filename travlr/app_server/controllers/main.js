const fs = require('fs');
const path = require('path');

// The text for these pages comes from JSON files in the data folder.
// It is read once when the server starts, so no request waits on the disk.
const load = (name) => JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'data', name + '.json'), 'utf8'));
const news = load('news');
const rooms = load('rooms');
const meals = load('meals');

/* GET Homepage */
const index = (req, res) => {
    res.render('index', { title: 'Home', page: 'home', latest: news.slice(0, 2) });
};

const newsPage = (req, res) => {
    res.render('news', { title: 'News', page: 'news', news });
};

const roomsPage = (req, res) => {
    res.render('rooms', { title: 'Rooms', page: 'rooms', rooms });
};

const mealsPage = (req, res) => {
    res.render('meals', { title: 'Meals', page: 'meals', meals });
};

const about = (req, res) => {
    res.render('about', { title: 'About', page: 'about' });
};

const contact = (req, res) => {
    res.render('contact', { title: 'Contact', page: 'contact' });
};

const terms = (req, res) => {
    res.render('terms', { title: 'Terms of Use and Privacy Policy' });
};

module.exports = {
    index,
    newsPage,
    roomsPage,
    mealsPage,
    about,
    contact,
    terms
};
