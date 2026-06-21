const router = require('express').Router();
const auth   = require('../middleware/auth');
const ctrl   = require('../controllers/tasksController');

router.use(auth);

router.get(   '/stats', ctrl.getStats);
router.put(   '/bulk',  ctrl.bulkUpdate);
router.delete('/bulk',  ctrl.bulkDelete);

router.get(   '/',           ctrl.getTasks);
router.post(  '/',           ctrl.createTask);
router.get(   '/:taskId',    ctrl.getTask);
router.put(   '/:taskId',    ctrl.updateTask);
router.delete('/:taskId',    ctrl.deleteTask);

router.post('/:taskId/duplicate', ctrl.duplicateTask);

router.post(  '/:taskId/subtasks',              ctrl.addSubtask);
router.put(   '/:taskId/subtasks/:subtaskId',   ctrl.updateSubtask);
router.delete('/:taskId/subtasks/:subtaskId',   ctrl.deleteSubtask);

module.exports = router;
