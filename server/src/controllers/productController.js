
import {
  getProducts,
  getProductsCount,
  createProduct,
  getSellerProducts,
  updateProduct,
  deleteProduct,
  reactivateProduct,
  getProductById
} from '../models/productModel.js'

// GET ALL PRODUCTS (Customer)
export const getAllProducts = async (req, res, next) => {
  try {
    let {
      page = 1,
      limit = 10,
      search = '',
      minPrice,
      maxPrice,
      sort = 'newest',
      categoryId
    } = req.query

    page = Number(page)
    limit = Number(limit)

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid page or limit'
      })
    }

    if (
      typeof search !== 'string' ||
      search.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid search value'
      })
    }

    search = search.trim()

    if (
      minPrice !== undefined &&
      (
        typeof minPrice !== 'string' ||
        minPrice.trim() === '' ||
        !Number.isFinite(Number(minPrice)) ||
        Number(minPrice) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid minimum price'
      })
    }

    if (
      maxPrice !== undefined &&
      (
        typeof maxPrice !== 'string' ||
        maxPrice.trim() === '' ||
        !Number.isFinite(Number(maxPrice)) ||
        Number(maxPrice) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid maximum price'
      })
    }

    minPrice =
      minPrice !== undefined ? Number(minPrice) : undefined

    maxPrice =
      maxPrice !== undefined ? Number(maxPrice) : undefined

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      return res.status(400).json({
        success: false,
        message: 'Minimum price cannot exceed maximum price'
      })
    }

    const allowedSortOptions = [
      'newest',
      'price_asc',
      'price_desc'
    ]

    if (
      typeof sort !== 'string' ||
      !allowedSortOptions.includes(sort)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sorting option'
      })
    }

    if (
      categoryId !== undefined &&
      (
        typeof categoryId !== 'string' ||
        !/^[1-9]\d*$/.test(categoryId) ||
        !Number.isSafeInteger(Number(categoryId))
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    categoryId =
      categoryId !== undefined
        ? Number(categoryId)
        : undefined

    const offset = (page - 1) * limit

    const products = await getProducts(
      limit,
      offset,
      search,
      minPrice,
      maxPrice,
      sort,
      categoryId
    )

    const totalProducts = await getProductsCount(
      search,
      minPrice,
      maxPrice,
      categoryId
    )

    return res.status(200).json({
      success: true,
      filters: {
        search,
        minPrice: minPrice ?? null,
        maxPrice: maxPrice ?? null,
        sort,
        categoryId: categoryId ?? null
      },
      pagination: {
        currentPage: page,
        limit,
        totalProducts,
        totalPages: Math.ceil(totalProducts / limit)
      },
      products
    })

  } catch (error) {
    next(error)
  }
}


// CREATE PRODUCT (Approved Seller)
export const addProduct = async (req, res, next) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        message: 'Seller authentication required'
      })
    }

    const sellerId = req.user.userId

    const {
      categoryId,
      productName,
      description,
      price,
      stockQuantity,
      imageUrl
    } = req.body || {}

    if (
      categoryId === undefined ||
      productName === undefined ||
      price === undefined ||
      stockQuantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      })
    }

    if (
      typeof productName !== 'string' ||
      !productName.trim() ||
      productName.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product name'
      })
    }

    if (
      description !== undefined &&
      (
        typeof description !== 'string' ||
        description.length > 2000
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid description'
      })
    }

    if (
      typeof categoryId !== 'number' &&
      (
        typeof categoryId !== 'string' ||
        !/^[1-9]\d*$/.test(categoryId)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    const parsedCategoryId = Number(categoryId)

    if (
      !Number.isSafeInteger(parsedCategoryId) ||
      parsedCategoryId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    if (
      typeof price !== 'number' &&
      typeof price !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid price'
      })
    }

    if (
      String(price).trim() === '' ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Price must be greater than zero'
      })
    }

    if (
      typeof stockQuantity !== 'number' &&
      typeof stockQuantity !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid stock quantity'
      })
    }

    if (
      String(stockQuantity).trim() === '' ||
      !Number.isSafeInteger(Number(stockQuantity)) ||
      Number(stockQuantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid stock quantity'
      })
    }

    if (
      imageUrl !== undefined &&
      imageUrl !== null &&
      (
        typeof imageUrl !== 'string' ||
        imageUrl.length > 2048
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image URL'
      })
    }

    const productId = await createProduct(
      sellerId,
      parsedCategoryId,
      productName.trim(),
      description ?? '',
      Number(price),
      Number(stockQuantity),
      imageUrl || null
    )

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      productId
    })

  } catch (error) {
    next(error)
  }
}


// GET SELLER PRODUCTS
export const getMyProducts = async (req, res, next) => {
  try {
    const sellerId = req.user.userId

    const products = await getSellerProducts(sellerId)

    return res.status(200).json({
      success: true,
      totalProducts: products.length,
      products
    })

  } catch (error) {
    next(error)
  }
}


// UPDATE PRODUCT
export const editProduct = async (req, res, next) => {
  try {
    const sellerId = req.user.userId
    const productId = Number(req.params.id)

    const {
      categoryId,
      productName,
      description,
      price,
      stockQuantity,
      imageUrl
    } = req.body

    if (
      !Number.isSafeInteger(productId) ||
      productId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    if (
      categoryId === undefined ||
      productName === undefined ||
      price === undefined ||
      stockQuantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      })
    }

    if (
      !Number.isSafeInteger(Number(categoryId)) ||
      Number(categoryId) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    if (
      typeof productName !== 'string' ||
      !productName.trim() ||
      productName.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product name'
      })
    }

    if (
      description !== undefined &&
      (
        typeof description !== 'string' ||
        description.length > 2000
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid description'
      })
    }

    if (
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid price'
      })
    }

    if (
      !Number.isSafeInteger(Number(stockQuantity)) ||
      Number(stockQuantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid stock quantity'
      })
    }

    if (
      imageUrl !== undefined &&
      imageUrl !== null &&
      (
        typeof imageUrl !== 'string' ||
        imageUrl.length > 2048
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image URL'
      })
    }

    const affectedRows = await updateProduct(
      productId,
      sellerId,
      Number(categoryId),
      productName.trim(),
      description ?? '',
      Number(price),
      Number(stockQuantity),
      imageUrl || null
    )

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or you do not own this product'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully'
    })

  } catch (error) {
    next(error)
  }
}

// DELETE PRODUCT
export const removeProduct = async (req, res, next) => {
  try {
    const sellerId = req.user.userId
    const productId = Number(req.params.id)

    if (
      !Number.isSafeInteger(productId) ||
      productId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const affectedRows = await deleteProduct(
      productId,
      sellerId
    )

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or already deleted'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    })

  } catch (error) {
    next(error)
  }
}

export const reactivateSellerProduct = async (req, res, next) => {
  try {
    const sellerId = req.user.userId
    const productId = Number(req.params.id)

    if (
      !Number.isSafeInteger(productId) ||
      productId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const result = await reactivateProduct(productId, sellerId)

    if (result.status === 'not_inactive_or_not_owned') {
      return res.status(404).json({
        success: false,
        message: 'Inactive product not found or already active'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product reactivated successfully'
    })
  } catch (error) {
    next(error)
  }
}

// GET SINGLE PRODUCT (Customer)
export const getSingleProduct = async (req, res, next) => {
  try {
    const productId = Number(req.params.id)

    if (
      !Number.isSafeInteger(productId) ||
      productId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const product = await getProductById(productId)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    return res.status(200).json({
      success: true,
      product
    })

  } catch (error) {
    next(error)
  }
}
