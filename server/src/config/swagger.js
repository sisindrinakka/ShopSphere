import swaggerJsdoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.0',

    info: {
      title: 'ShopSphere API',
      version: '1.0.0',
      description: 'API documentation for ShopSphere E-Commerce Application'
    },

    servers: [
      {
        url: 'http://localhost:5000'
      }
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },

  apis: ['./src/routes/*.js']
}

const swaggerSpec = swaggerJsdoc(options)

export default swaggerSpec