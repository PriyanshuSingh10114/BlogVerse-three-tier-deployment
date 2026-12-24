import express from 'express';
import {
  getAllBlogs,
  facets,
  privateBlog,
  updateBlog,
  getBlogBySlug,
  createBlog,
  deleteBlog,
  toggleInteraction,
} from '../controllers/blog.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', getAllBlogs);
router.get('/tags/counts', facets);
router.get('/:slug', getBlogBySlug);

// Protected routes
router.use(protect);
router.get('/mine/:id', privateBlog);
router.patch('/:id', updateBlog);
router.post('/', createBlog);
router.delete('/:id', authorize('admin', 'user'), deleteBlog);

// Interactions (Like, Bookmark)
router.post('/:id/interaction', toggleInteraction);

export default router;
