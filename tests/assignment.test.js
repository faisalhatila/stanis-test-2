import { describe, it, expect, vi, beforeEach } from 'vitest';
import ordersService from '../services/ordersService.js';
import ordersRepo from '../repositories/ordersRepository.js';
import mastersRepo from '../repositories/mastersRepository.js';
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
    assignMaster: vi.fn(),
    countActiveByMaster: vi.fn()
  }
}));

vi.mock('../repositories/mastersRepository.js', () => ({
  default: {
    findAll: vi.fn(),
    setAvailability: vi.fn()
  }
}));

describe('Master Assignment Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should assign the nearest available master when distances differ', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'new',
      geo_lat: 40.7128,
      geo_lng: -74.0060
    };

    const masters = [
      { id: 1, name: 'Alice', rating: 4.5, isAvailable: true, geo_lat: 40.7589, geo_lng: -73.9851 }, // ~5.4km
      { id: 2, name: 'Bob', rating: 4.8, isAvailable: true, geo_lat: 40.6892, geo_lng: -74.0445 }, // ~2.7km (nearest)
      { id: 3, name: 'Carol', rating: 4.9, isAvailable: true, geo_lat: 40.7505, geo_lng: -73.9934 }  // ~4.2km
    ];

    ordersRepo.findById.mockResolvedValue(order);
    mastersRepo.findAll.mockResolvedValue(masters);
    ordersRepo.countActiveByMaster.mockResolvedValue(0);
    ordersRepo.assignMaster.mockResolvedValue({ ...order, assignedMasterId: 2 });
    mastersRepo.setAvailability.mockResolvedValue();

    // Act
    const result = await ordersService.assignMaster(1);

    // Assert
    expect(result.assignedMasterId).toBe(2); // Bob should be chosen (nearest)
    expect(ordersRepo.assignMaster).toHaveBeenCalledWith(1, 2);
    expect(mastersRepo.setAvailability).toHaveBeenCalledWith(2, false);
  });

  it('should prefer higher rating when distances are equal', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'new',
      geo_lat: 40.7128,
      geo_lng: -74.0060
    };

    const masters = [
      { id: 1, name: 'Alice', rating: 4.5, isAvailable: true, geo_lat: 40.7128, geo_lng: -74.0060 }, // Same location
      { id: 2, name: 'Bob', rating: 4.8, isAvailable: true, geo_lat: 40.7128, geo_lng: -74.0060 }, // Same location, higher rating
      { id: 3, name: 'Carol', rating: 4.2, isAvailable: true, geo_lat: 40.7128, geo_lng: -74.0060 }  // Same location, lower rating
    ];

    ordersRepo.findById.mockResolvedValue(order);
    mastersRepo.findAll.mockResolvedValue(masters);
    ordersRepo.countActiveByMaster.mockResolvedValue(0);
    ordersRepo.assignMaster.mockResolvedValue({ ...order, assignedMasterId: 2 });
    mastersRepo.setAvailability.mockResolvedValue();

    // Act
    const result = await ordersService.assignMaster(1);

    // Assert
    expect(result.assignedMasterId).toBe(2); // Bob should be chosen (highest rating)
    expect(ordersRepo.assignMaster).toHaveBeenCalledWith(1, 2);
  });

  it('should prefer lower active load when distance and rating are equal', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'new',
      geo_lat: 40.7128,
      geo_lng: -74.0060
    };

    const masters = [
      { id: 1, name: 'Alice', rating: 4.8, isAvailable: true, geo_lat: 40.7128, geo_lng: -74.0060 },
      { id: 2, name: 'Bob', rating: 4.8, isAvailable: true, geo_lat: 40.7128, geo_lng: -74.0060 },
      { id: 3, name: 'Carol', rating: 4.8, isAvailable: true, geo_lat: 40.7128, geo_lng: -74.0060 }
    ];

    ordersRepo.findById.mockResolvedValue(order);
    mastersRepo.findAll.mockResolvedValue(masters);
    ordersRepo.countActiveByMaster
      .mockResolvedValueOnce(3) // Alice has 3 active orders
      .mockResolvedValueOnce(1) // Bob has 1 active order (lowest)
      .mockResolvedValueOnce(2); // Carol has 2 active orders
    ordersRepo.assignMaster.mockResolvedValue({ ...order, assignedMasterId: 2 });
    mastersRepo.setAvailability.mockResolvedValue();

    // Act
    const result = await ordersService.assignMaster(1);

    // Assert
    expect(result.assignedMasterId).toBe(2); // Bob should be chosen (lowest active load)
    expect(ordersRepo.assignMaster).toHaveBeenCalledWith(1, 2);
  });

  it('should throw error when no available masters', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'new',
      geo_lat: 40.7128,
      geo_lng: -74.0060
    };

    ordersRepo.findById.mockResolvedValue(order);
    mastersRepo.findAll.mockResolvedValue([]); // No available masters

    // Act & Assert
    await expect(ordersService.assignMaster(1)).rejects.toThrow(AppError);
    await expect(ordersService.assignMaster(1)).rejects.toThrow('No available masters');
  });

  it('should throw error when order not found', async () => {
    // Arrange
    ordersRepo.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(ordersService.assignMaster(999)).rejects.toThrow(AppError);
    await expect(ordersService.assignMaster(999)).rejects.toThrow('Order not found');
  });

  it('should throw error when order status is not assignable', async () => {
    // Arrange
    const order = {
      id: 1,
      status: 'completed', // Cannot assign to completed order
      geo_lat: 40.7128,
      geo_lng: -74.0060
    };

    ordersRepo.findById.mockResolvedValue(order);

    // Act & Assert
    await expect(ordersService.assignMaster(1)).rejects.toThrow(AppError);
    await expect(ordersService.assignMaster(1)).rejects.toThrow("Cannot assign in status 'completed'");
  });
});
