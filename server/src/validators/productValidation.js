import Joi from 'joi'

export const addProductSchema = Joi.object({
  productName: Joi.string().trim().min(2).max(200).required(),

  description: Joi.string().allow('', null),

  price: Joi.number().positive().required(),

  stockQuantity: Joi.number().integer().min(0).required(),

  categoryId: Joi.number().integer().positive().required(),

  imageUrl: Joi.string().uri().allow('', null)
})