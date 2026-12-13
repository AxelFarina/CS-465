var express = require('express');
var router = express.Router();
const ctrlMain = require('../controllers/main');

/* GET home page. */
router.get('/', ctrlMain.index);

/* GET information pages. */
router.get('/news', ctrlMain.newsPage);
router.get('/rooms', ctrlMain.roomsPage);
router.get('/meals', ctrlMain.mealsPage);
router.get('/about', ctrlMain.about);
router.get('/contact', ctrlMain.contact);
router.get('/terms', ctrlMain.terms);

/* The pages used to be static files, so send old .html links to the new pages. */
router.get(/^\/(index|travel|news|rooms|meals|about|contact)\.html$/, (req, res) => {
  res.redirect(301, req.params[0] === 'index' ? '/' : '/' + req.params[0]);
});

module.exports = router;
