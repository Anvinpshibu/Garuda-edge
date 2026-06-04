const express = require('express');
const router = express.Router();
const {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
} = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');

// Apply middleware to all routes in this file
router.use(authenticateToken);
router.use(attachScope);
router.use(authorizeRoles('edge_admin'));

router.route('/users')
  .get(getUsers)
  .post(createUser);

router.route('/users/:id')
  .put(updateUser);

router.patch('/users/:id/status', updateUserStatus);

module.exports = router;
