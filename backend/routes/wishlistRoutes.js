import express from 'express';
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  checkWishlist
} from '../controllers/wishlistController.js';
import authMiddleware from '../Middleware.js';

const router = express.Router();

router.post('/', authMiddleware, addToWishlist);
router.get('/', authMiddleware, getWishlist);
router.get('/check/:book_id', authMiddleware, checkWishlist);
router.delete('/:book_id', authMiddleware, removeFromWishlist);

export default router;