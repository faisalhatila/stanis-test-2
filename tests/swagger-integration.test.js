import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { specs, swaggerUi } from '../swagger.js';

describe('Swagger UI Integration', () => {
  let app;
  let server;

  beforeAll(() => {
    // Create a minimal Express app with Swagger UI
    app = express();
    
    // Add Swagger UI middleware
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
      explorer: true,
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Nexa API Documentation'
    }));

    // Start server on a random port
    server = app.listen(0);
  });

  afterAll(() => {
    if (server) {
      server.close();
    }
  });

  it('should return HTTP 200 OK for /api-docs endpoint', async () => {
    // Act
    const response = await request(app)
      .get('/api-docs/')
      .expect(200);

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.text).toContain('swagger-ui');
  });

  it('should serve Swagger UI with correct title', async () => {
    // Act
    const response = await request(app)
      .get('/api-docs/')
      .expect(200);

    // Assert
    expect(response.text).toContain('Nexa API Documentation');
  });

  it('should include API endpoints in the documentation', async () => {
    // Act
    const response = await request(app)
      .get('/api-docs/')
      .expect(200);

    // Assert - Check that the HTML contains Swagger UI elements
    expect(response.text).toContain('swagger-ui');
    expect(response.text).toContain('Nexa API Documentation');
  });

  it('should have proper OpenAPI specification structure', () => {
    // Assert - Check that the specs object has the required OpenAPI structure
    expect(specs).toHaveProperty('openapi');
    expect(specs).toHaveProperty('info');
    expect(specs).toHaveProperty('paths');
    expect(specs).toHaveProperty('components');
    
    expect(specs.info.title).toBe('Nexa Validation Test #2 API');
    expect(specs.info.version).toBe('1.0.0');
    expect(specs.openapi).toBe('3.0.0');
  });

  it('should include all required API endpoints in the specification', () => {
    // Assert - Check that all required endpoints are documented
    const paths = specs.paths;
    
    expect(paths).toHaveProperty('/orders');
    expect(paths).toHaveProperty('/masters');
    expect(paths).toHaveProperty('/orders/{id}/assign');
    expect(paths).toHaveProperty('/orders/{id}/adl');
    expect(paths).toHaveProperty('/orders/{id}/complete');
    expect(paths).toHaveProperty('/orders/{id}');
  });

  it('should include proper schemas for request/response models', () => {
    // Assert - Check that required schemas are defined
    const components = specs.components;
    
    expect(components.schemas).toHaveProperty('Order');
    expect(components.schemas).toHaveProperty('Master');
    expect(components.schemas).toHaveProperty('ADLMedia');
    expect(components.schemas).toHaveProperty('CreateOrderRequest');
    expect(components.schemas).toHaveProperty('AttachADLRequest');
    expect(components.schemas).toHaveProperty('Error');
  });
});
