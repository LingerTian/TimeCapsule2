import { Location } from '../types';

// 位置更新回调类型
type LocationUpdateCallback = (location: Location | null, error?: string) => void;

// 位置监控器类
export class LocationMonitor {
  private watchId: number | null = null;
  private callback: LocationUpdateCallback | null = null;
  private isMonitoring: boolean = false;

  // 开始监控位置
  startMonitoring(callback: LocationUpdateCallback): void {
    if (!navigator.geolocation) {
      callback(null, 'Geolocation is not supported by your browser');
      return;
    }

    if (this.isMonitoring) {
      return; // 已经在监控
    }

    this.callback = callback;
    this.isMonitoring = true;

    // 获取当前位置
    navigator.geolocation.getCurrentPosition(
      (position) => this.handleLocationSuccess(position),
      (error) => this.handleLocationError(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000 // 1分钟的缓存
      }
    );

    // 持续监控位置变化
    this.watchId = navigator.geolocation.watchPosition(
      (position) => this.handleLocationSuccess(position),
      (error) => this.handleLocationError(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }

  // 停止监控位置
  stopMonitoring(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.isMonitoring = false;
    this.callback = null;
  }

  // 位置获取成功处理
  private handleLocationSuccess(position: GeolocationPosition): void {
    if (this.callback) {
      const location: Location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      };
      this.callback(location);
    }
  }

  // 位置获取错误处理
  private handleLocationError(error: GeolocationPositionError): void {
    let errorMessage = 'Failed to get location';
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = 'User denied the request for Geolocation';
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = 'Location information is unavailable';
        break;
      case error.TIMEOUT:
        errorMessage = 'The request to get user location timed out';
        break;
      case error.UNKNOWN_ERROR:
        errorMessage = 'An unknown error occurred';
        break;
    }

    if (this.callback) {
      this.callback(null, errorMessage);
    }
  }

  // 检查地理位置是否可用
  static isGeolocationAvailable(): boolean {
    return typeof navigator !== 'undefined' && 'geolocation' in navigator;
  }

  // 获取当前位置（单次）
  static getCurrentLocation(): Promise<Location> {
    if (!this.isGeolocationAvailable()) {
      return Promise.reject(new Error('Geolocation is not supported by your browser'));
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => reject(error)
      );
    });
  }
}