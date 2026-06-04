const express = require('express');
const {
  listCameras,
  getCamera,
  createCamera,
  updateCamera,
  deleteCamera,
  getLatestDetections,
} = require('../controllers/cameraController');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);

router.get('/', authorizePermission(PERMISSIONS.CAMERA_VIEW), listCameras);
router.post('/', authorizePermission(PERMISSIONS.CAMERA_MANAGE), createCamera);
router.get('/:id/detections', authorizePermission(PERMISSIONS.CAMERA_VIEW), getLatestDetections);
router.get('/:id', authorizePermission(PERMISSIONS.CAMERA_VIEW), getCamera);
router.patch('/:id', authorizePermission(PERMISSIONS.CAMERA_MANAGE), updateCamera);
router.put('/:id', authorizePermission(PERMISSIONS.CAMERA_MANAGE), updateCamera);
router.delete('/:id', authorizePermission(PERMISSIONS.CAMERA_MANAGE), deleteCamera);

module.exports = router;
