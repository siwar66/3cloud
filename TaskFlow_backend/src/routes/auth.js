const router  = require('express').Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/authController');

router.post('/signup',          ctrl.signup);
router.post('/login',           ctrl.login);
router.post('/logout',          auth, ctrl.logout);
router.post('/refresh',         ctrl.refresh);
router.get( '/profile',         auth, ctrl.getProfile);
router.put( '/profile',         auth, ctrl.updateProfile);
router.post('/change-password', auth, ctrl.changePassword);

module.exports = router;
