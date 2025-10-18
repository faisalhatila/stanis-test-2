import { describe, it, expect, vi, beforeEach } from 'vitest';
import ordersService from '../services/ordersService.js';
import ordersRepo from '../repositories/ordersRepository.js';
import adlRepo from '../repositories/adlMediaRepository.js';
import { AppError } from '../utils/errors.js';

// Mock the database initialization to prevent SQLite issues
vi.mock('../db/index.js', () => ({
  default: {
    run: vi.fn().mockResolvedValue({ lastID: 1 }),
    get: vi.fn().mockResolvedValue(null),
    all: vi.fn().mockResolvedValue([])
  }
}));

// Mock the repositories
vi.mock('../repositories/ordersRepository.js', () => ({
  default: {
    findById: vi.fn(),
    updateStatus: vi.fn()
  }
}));

vi.mock('../repositories/mastersRepository.js', () => ({
  default: {
    setAvailability: vi.fn()
  }
}));

vi.mock('../repositories/adlMediaRepository.js', () => ({
  default: {
    existsPhotoWithRequiredFields: vi.fn()
  }
}));

describe('ADL Enforcement Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should complete order when valid ADL with GPS and timestamp exists', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'in_progress',
      assignedMasterId: 1
    };

    const completedOrder = { ...order, status: 'completed' };

    ordersRepo.findById
      .mockResolvedValueOnce(order) // First call for validation
      .mockResolvedValueOnce(completedOrder); // Second call to return updated order
    adlRepo.existsPhotoWithRequiredFields.mockResolvedValue(true); // Valid ADL exists
    ordersRepo.updateStatus.mockResolvedValue(completedOrder);

    // Act
    const result = await ordersService.completeOrder(1);

    // Assert
    expect(result.status).toBe('completed');
    expect(adlRepo.existsPhotoWithRequiredFields).toHaveBeenCalledWith(1);
    expect(ordersRepo.updateStatus).toHaveBeenCalledWith(1, 'completed');
  });

  it('should throw error when ADL is missing GPS coordinates', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'in_progress',
      assignedMasterId: 1
    };

    ordersRepo.findById.mockResolvedValue(order);
    adlRepo.existsPhotoWithRequiredFields.mockResolvedValue(false); // No valid ADL

    // Act & Assert
    await expect(ordersService.completeOrder(1)).rejects.toThrow(AppError);
    await expect(ordersService.completeOrder(1)).rejects.toThrow('Missing ADL requirements');
  });

  it('should throw error when ADL is missing capturedAt timestamp', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'in_progress',
      assignedMasterId: 1
    };

    ordersRepo.findById.mockResolvedValue(order);
    adlRepo.existsPhotoWithRequiredFields.mockResolvedValue(false); // No valid ADL

    // Act & Assert
    await expect(ordersService.completeOrder(1)).rejects.toThrow(AppError);
    await expect(ordersService.completeOrder(1)).rejects.toThrow('Missing ADL requirements');
  });

  it('should throw error when no ADL exists at all', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'in_progress',
      assignedMasterId: 1
    };

    ordersRepo.findById.mockResolvedValue(order);
    adlRepo.existsPhotoWithRequiredFields.mockResolvedValue(false); // No ADL exists

    // Act & Assert
    await expect(ordersService.completeOrder(1)).rejects.toThrow(AppError);
    await expect(ordersService.completeOrder(1)).rejects.toThrow('Missing ADL requirements');
  });

  it('should throw error when order not found', async () => {
    // Arrange
    ordersRepo.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(ordersService.completeOrder(999)).rejects.toThrow(AppError);
    await expect(ordersService.completeOrder(999)).rejects.toThrow('Order not found');
  });

  it('should throw error when order status is not completable', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'new', // Cannot complete new order
      assignedMasterId: 1
    };

    ordersRepo.findById.mockResolvedValue(order);

    // Act & Assert
    await expect(ordersService.completeOrder(1)).rejects.toThrow(AppError);
    await expect(ordersService.completeOrder(1)).rejects.toThrow("Cannot complete in status 'new'");
  });

  it('should validate ADL requirements when updating status to completed', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'in_progress',
      assignedMasterId: 1
    };

    ordersRepo.findById.mockResolvedValue(order);
    adlRepo.existsPhotoWithRequiredFields.mockResolvedValue(false); // No valid ADL
    ordersRepo.updateStatus.mockResolvedValue({ ...order, status: 'completed' });

    // Act & Assert
    await expect(ordersService.updateOrderStatus(1, 'completed')).rejects.toThrow(AppError);
    await expect(ordersService.updateOrderStatus(1, 'completed')).rejects.toThrow('Missing ADL requirements');
  });

  it('should allow status update to completed when valid ADL exists', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'in_progress',
      assignedMasterId: 1
    };

    ordersRepo.findById.mockResolvedValue(order);
    adlRepo.existsPhotoWithRequiredFields.mockResolvedValue(true); // Valid ADL exists
    ordersRepo.updateStatus.mockResolvedValue({ ...order, status: 'completed' });

    // Act
    const result = await ordersService.updateOrderStatus(1, 'completed');

    // Assert
    expect(result.status).toBe('completed');
    expect(adlRepo.existsPhotoWithRequiredFields).toHaveBeenCalledWith(1);
    expect(ordersRepo.updateStatus).toHaveBeenCalledWith(1, 'completed');
  });
});
