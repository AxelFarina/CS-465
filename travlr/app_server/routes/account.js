var express = require('express');
var router = express.Router();
var controller = require('../controllers/account');

router.route('/login')
  .get(controller.loginPage)
  .post(controller.login);

router.route('/signup')
  .get(controller.signupPage)
  .post(controller.signup);

router.post('/logout', controller.logout);

module.exports = router;
