import express from 'express'
import { authMiddleware, adminMiddleware } from './middleware.js'

// Import controllers
import {
  register,
  login,
  getCurrentUser,
  logout
} from './authController.js'

import {
  getAllBooks,
  getBookById,
  searchBooks,
  getCategories,
  createBook,
  updateBook,
  deleteBook
} from './bookController.js'

import {
  issueBook,
  returnBook,
  getMyBooks,
  getBorrowingHistory,
  getOverdueBooks
} from './transactionController.js'

import {
  getMyFines,
  getAllFines,
  payFine,
  calculateFine
} from './fineController.js'

import {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  addReview,
  getReviews,
  deleteReview
} from './wishlistReviewController.js'

const router = express.Router()

// ===== AUTHENTICATION ROUTES =====
router.post('/auth/register', register)
router.post('/auth/login', login)
router.get('/auth/me', authMiddleware, getCurrentUser)
router.post('/auth/logout', authMiddleware, logout)

// ===== BOOK ROUTES =====
router.get('/books', getAllBooks)
router.get('/books/search/:query', searchBooks)
router.get('/books/:id', getBookById)
router.post('/books', authMiddleware, adminMiddleware, createBook)
router.put('/books/:id', authMiddleware, adminMiddleware, updateBook)
router.delete('/books/:id', authMiddleware, adminMiddleware, deleteBook)

// Categories
router.get('/categories', getCategories)

// ===== TRANSACTION ROUTES (Issue/Return) =====
router.post('/transactions/issue', authMiddleware, issueBook)
router.post('/transactions/return', authMiddleware, returnBook)
router.get('/transactions/my-books', authMiddleware, getMyBooks)
router.get('/transactions/history', authMiddleware, getBorrowingHistory)
router.get('/transactions/overdue', authMiddleware, adminMiddleware, getOverdueBooks)

// ===== FINE ROUTES =====
router.get('/fines/my-fines', authMiddleware, getMyFines)
router.get('/fines', authMiddleware, adminMiddleware, getAllFines)
router.post('/fines/:fineId/pay', authMiddleware, payFine)
router.get('/fines/calculate/:transactionId', authMiddleware, calculateFine)

// ===== WISHLIST ROUTES =====
router.post('/wishlist', authMiddleware, addToWishlist)
router.delete('/wishlist/:bookId', authMiddleware, removeFromWishlist)
router.get('/wishlist', authMiddleware, getWishlist)

// ===== REVIEW ROUTES =====
router.post('/reviews', authMiddleware, addReview)
router.get('/reviews/:bookId', getReviews)
router.delete('/reviews/:reviewId', authMiddleware, deleteReview)

export default router