var express = require('express');
var router = express.Router();
var controller = require('../controllers/booking');
var { requireLogin } = require('../config/session');

/* The checkout page is open to everyone, booking needs a login. */
router.route('/checkout')
  .get(controller.checkout)
  .post(controller.addToCheckout);
router.post('/checkout/clear', controller.clearCheckout);

router.route('/reservations')
  .get(requireLogin, controller.reservations)
  .post(requireLogin, controller.book);
router.post('/reservations/:reservationId/cancel', requireLogin, controller.cancel);

module.exports = router;
