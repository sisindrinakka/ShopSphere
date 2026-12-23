
  import express from 'express'

  import {
    getAllProducts,
    getSingleProduct
  } from '../controllers/productController.js'

  const router = express.Router()

  // GET ALL PRODUCTS
  router.get('/', getAllProducts)

  // GET SINGLE PRODUCT
  router.get('/:id', getSingleProduct)

  export default router
