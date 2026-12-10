import { Router } from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.route('/').post(createProject).get(getProjects);
router.route('/:id').get(getProjectById).put(updateProject).delete(deleteProject);

export default router;
