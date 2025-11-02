import '@testing-library/jest-dom/extend-expect';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// 在每个测试后清理DOM
afterEach(() => {
  cleanup();
});

// 模拟地理位置API
global.navigator.geolocation = {
  getCurrentPosition: jest.fn((success, error) => {
    success({ 
      coords: { 
        latitude: 40.7128, 
        longitude: -74.0060, 
        accuracy: 10, 
        altitude: null, 
        altitudeAccuracy: null, 
        heading: null, 
        speed: null 
      }, 
      timestamp: Date.now() 
    });
  }),
  watchPosition: jest.fn(),
  clearWatch: jest.fn(),
  getCurrentPosition: jest.fn((success) => {
    success({
      coords: {
        latitude: 40.7128,
        longitude: -74.0060,
        accuracy: 10,
      },
      timestamp: Date.now(),
    });
  }),
};

// 模拟媒体设备API
global.navigator.mediaDevices = {
  getUserMedia: jest.fn().mockResolvedValue(new MediaStream()),
} as any;

// 模拟本地存储
class LocalStorageMock {
  private store: Record<string, string> = {};

  clear() {
    this.store = {};
  }

  getItem(key: string) {
    return this.store[key] || null;
  }

  setItem(key: string, value: string) {
    this.store[key] = String(value);
  }

  removeItem(key: string) {
    delete this.store[key];
  }
}

global.localStorage = new LocalStorageMock();

// 模拟session存储
global.sessionStorage = new LocalStorageMock();

// 模拟URL.createObjectURL
URL.createObjectURL = jest.fn(() => 'blob:http://example.com/test');
URL.revokeObjectURL = jest.fn();