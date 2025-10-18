import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nexa Validation Test #2 API',
      version: '1.0.0',
      description: 'Backend API for order management system with master assignment and ADL tracking',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Order: {
          type: 'object',
          required: ['title', 'geo_lat', 'geo_lng'],
          properties: {
            id: {
              type: 'integer',
              description: 'Order ID',
              example: 1
            },
            title: {
              type: 'string',
              description: 'Order title',
              example: 'Washer repair'
            },
            description: {
              type: 'string',
              description: 'Order description',
              example: 'Leaking water from washing machine'
            },
            status: {
              type: 'string',
              enum: ['new', 'assigned', 'in_progress', 'completed', 'rejected'],
              description: 'Order status',
              example: 'new'
            },
            customerName: {
              type: 'string',
              description: 'Customer name',
              example: 'John Doe'
            },
            customerPhone: {
              type: 'string',
              description: 'Customer phone number',
              example: '+1-555-0100'
            },
            geo_lat: {
              type: 'number',
              format: 'float',
              description: 'Order latitude',
              example: 40.73061
            },
            geo_lng: {
              type: 'number',
              format: 'float',
              description: 'Order longitude',
              example: -73.935242
            },
            assignedMasterId: {
              type: 'integer',
              description: 'Assigned master ID',
              example: 1
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Order creation timestamp',
              example: '2025-01-01T10:00:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Order last update timestamp',
              example: '2025-01-01T10:00:00.000Z'
            }
          }
        },
        Master: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Master ID',
              example: 1
            },
            name: {
              type: 'string',
              description: 'Master name',
              example: 'Alice Johnson'
            },
            rating: {
              type: 'number',
              format: 'float',
              minimum: 0,
              maximum: 5,
              description: 'Master rating (0-5)',
              example: 4.8
            },
            isAvailable: {
              type: 'boolean',
              description: 'Master availability status',
              example: true
            },
            geo_lat: {
              type: 'number',
              format: 'float',
              description: 'Master latitude',
              example: 40.7128
            },
            geo_lng: {
              type: 'number',
              format: 'float',
              description: 'Master longitude',
              example: -74.0060
            },
            activeOrders: {
              type: 'integer',
              description: 'Number of active orders assigned to this master',
              example: 2
            }
          }
        },
        ADLMedia: {
          type: 'object',
          required: ['type', 'url', 'gps_lat', 'gps_lng', 'capturedAt'],
          properties: {
            id: {
              type: 'integer',
              description: 'ADL media ID',
              example: 1
            },
            orderId: {
              type: 'integer',
              description: 'Associated order ID',
              example: 1
            },
            type: {
              type: 'string',
              enum: ['photo', 'video'],
              description: 'Media type',
              example: 'photo'
            },
            url: {
              type: 'string',
              description: 'Media URL or local path',
              example: 'https://example.com/photo1.jpg'
            },
            gps_lat: {
              type: 'number',
              format: 'float',
              description: 'GPS latitude where media was captured',
              example: 40.7307
            },
            gps_lng: {
              type: 'number',
              format: 'float',
              description: 'GPS longitude where media was captured',
              example: -73.9353
            },
            capturedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Timestamp when media was captured',
              example: '2025-01-01T10:00:00.000Z'
            },
            meta: {
              type: 'object',
              description: 'Additional metadata',
              example: { note: 'initial inspection' }
            }
          }
        },
        CreateOrderRequest: {
          type: 'object',
          required: ['title', 'geo_lat', 'geo_lng'],
          properties: {
            title: {
              type: 'string',
              description: 'Order title',
              example: 'Washer repair'
            },
            description: {
              type: 'string',
              description: 'Order description',
              example: 'Leaking water from washing machine'
            },
            customerName: {
              type: 'string',
              description: 'Customer name',
              example: 'John Doe'
            },
            customerPhone: {
              type: 'string',
              description: 'Customer phone number',
              example: '+1-555-0100'
            },
            geo_lat: {
              type: 'number',
              format: 'float',
              description: 'Order latitude',
              example: 40.73061
            },
            geo_lng: {
              type: 'number',
              format: 'float',
              description: 'Order longitude',
              example: -73.935242
            }
          }
        },
        AttachADLRequest: {
          type: 'object',
          required: ['type', 'url', 'gps_lat', 'gps_lng', 'capturedAt'],
          properties: {
            type: {
              type: 'string',
              enum: ['photo', 'video'],
              description: 'Media type',
              example: 'photo'
            },
            url: {
              type: 'string',
              description: 'Media URL or local path',
              example: 'https://example.com/photo1.jpg'
            },
            gps_lat: {
              type: 'number',
              format: 'float',
              description: 'GPS latitude where media was captured',
              example: 40.7307
            },
            gps_lng: {
              type: 'number',
              format: 'float',
              description: 'GPS longitude where media was captured',
              example: -73.9353
            },
            capturedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Timestamp when media was captured',
              example: '2025-01-01T10:00:00.000Z'
            },
            meta: {
              type: 'object',
              description: 'Additional metadata',
              example: { note: 'initial inspection' }
            }
          }
        },
        UpdateStatusRequest: {
          type: 'object',
          required: ['status'],
          properties: {
            status: {
              type: 'string',
              enum: ['new', 'assigned', 'in_progress', 'completed', 'rejected'],
              description: 'New order status',
              example: 'in_progress'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Order not found'
            }
          }
        }
      }
    }
  },
  apis: ['./routes/*.js', './controllers/*.js'], // paths to files containing OpenAPI definitions
};

const specs = swaggerJsdoc(options);

export { specs, swaggerUi };
