var express = require('express');
var router = express.Router();
var controller = require('../controllers/travel');

/* GET travel page. */
router.get('/', controller.travel);

/* GET one trip. */
router.get('/:tripCode', controller.tripDetail);

module.exports = router;
