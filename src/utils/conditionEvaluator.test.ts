import { evaluateCondition, haversineDistance, isConsecutiveLogin } from './conditionEvaluator';
import { TriggerCondition, Location, LoginRecord } from '../types';
import dayjs from 'dayjs';

describe('conditionEvaluator', () => {
  describe('haversineDistance', () => {
    it('should calculate correct distance between two points', () => {
      const pointA: Location = { latitude: 40.7128, longitude: -74.0060, accuracy: 10 };
      const pointB: Location = { latitude: 34.0522, longitude: -118.2437, accuracy: 10 };
      
      // 纽约到洛杉矶的距离约为3940公里
      const distance = haversineDistance(pointA, pointB);
      
      expect(distance).toBeCloseTo(3940, -2); // 允许±100公里的误差
    });

    it('should return 0 when points are the same', () => {
      const point: Location = { latitude: 40.7128, longitude: -74.0060, accuracy: 10 };
      
      const distance = haversineDistance(point, point);
      
      expect(distance).toBe(0);
    });
  });

  describe('isConsecutiveLogin', () => {
    it('should return true for 7 consecutive days', () => {
      const today = dayjs();
      const loginRecords: LoginRecord[] = [];
      
      // 创建连续7天的登录记录
      for (let i = 0; i < 7; i++) {
        loginRecords.push({ date: today.subtract(i, 'day').format('YYYY-MM-DD') });
      }
      
      expect(isConsecutiveLogin(loginRecords, 7)).toBe(true);
    });

    it('should return false for less than 7 consecutive days', () => {
      const today = dayjs();
      const loginRecords: LoginRecord[] = [];
      
      // 创建连续6天的登录记录
      for (let i = 0; i < 6; i++) {
        loginRecords.push({ date: today.subtract(i, 'day').format('YYYY-MM-DD') });
      }
      
      expect(isConsecutiveLogin(loginRecords, 7)).toBe(false);
    });

    it('should return false for non-consecutive days', () => {
      const today = dayjs();
      const loginRecords: LoginRecord[] = [
        { date: today.format('YYYY-MM-DD') },
        { date: today.subtract(1, 'day').format('YYYY-MM-DD') },
        { date: today.subtract(3, 'day').format('YYYY-MM-DD') }, // 缺少第2天
      ];
      
      expect(isConsecutiveLogin(loginRecords, 3)).toBe(false);
    });

    it('should handle empty login records', () => {
      expect(isConsecutiveLogin([], 7)).toBe(false);
    });

    it('should handle exactly n consecutive days', () => {
      const today = dayjs();
      const loginRecords: LoginRecord[] = [];
      const n = 5;
      
      for (let i = 0; i < n; i++) {
        loginRecords.push({ date: today.subtract(i, 'day').format('YYYY-MM-DD') });
      }
      
      expect(isConsecutiveLogin(loginRecords, n)).toBe(true);
      expect(isConsecutiveLogin(loginRecords, n + 1)).toBe(false);
    });
  });

  describe('evaluateCondition', () => {
    const currentLocation: Location = { latitude: 40.7128, longitude: -74.0060, accuracy: 10 };
    const currentTime = dayjs().toISOString();
    const loginRecords: LoginRecord[] = [];
    
    // 创建连续7天的登录记录
    const today = dayjs();
    for (let i = 0; i < 7; i++) {
      loginRecords.push({ date: today.subtract(i, 'day').format('YYYY-MM-DD') });
    }

    describe('time trigger', () => {
      it('should return true if current time is after trigger time', () => {
        const condition: TriggerCondition = {
          type: 'time',
          triggerAt: dayjs().subtract(1, 'hour').toISOString(),
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });

      it('should return false if current time is before trigger time', () => {
        const condition: TriggerCondition = {
          type: 'time',
          triggerAt: dayjs().add(1, 'hour').toISOString(),
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(false);
      });

      it('should return true if current time is exactly trigger time', () => {
        const condition: TriggerCondition = {
          type: 'time',
          triggerAt: dayjs().toISOString(),
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });
    });

    describe('location trigger', () => {
      it('should return true if within radius', () => {
        const condition: TriggerCondition = {
          type: 'location',
          location: currentLocation,
          radius: 100,
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });

      it('should return false if outside radius', () => {
        const condition: TriggerCondition = {
          type: 'location',
          location: { latitude: 34.0522, longitude: -118.2437, accuracy: 10 }, // 洛杉矶
          radius: 100,
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(false);
      });

      it('should return false if location is not provided', () => {
        const condition: TriggerCondition = {
          type: 'location',
          location: { latitude: 40.7128, longitude: -74.0060, accuracy: 10 },
          radius: 100,
        };
        
        expect(evaluateCondition(condition, currentTime, undefined, loginRecords)).toBe(false);
      });
    });

    describe('event trigger', () => {
      it('should return true if consecutive login days met', () => {
        const condition: TriggerCondition = {
          type: 'event',
          eventType: 'consecutiveLogin',
          threshold: 7,
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });

      it('should return false if consecutive login days not met', () => {
        const condition: TriggerCondition = {
          type: 'event',
          eventType: 'consecutiveLogin',
          threshold: 8,
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(false);
      });

      it('should return false if login records are empty', () => {
        const condition: TriggerCondition = {
          type: 'event',
          eventType: 'consecutiveLogin',
          threshold: 7,
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, [])).toBe(false);
      });
    });

    describe('mixed trigger (AND)', () => {
      it('should return true if all conditions are met', () => {
        const condition: TriggerCondition = {
          type: 'mixed',
          operator: 'AND',
          conditions: [
            {
              type: 'time',
              triggerAt: dayjs().subtract(1, 'hour').toISOString(),
            },
            {
              type: 'event',
              eventType: 'consecutiveLogin',
              threshold: 7,
            },
          ],
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });

      it('should return false if any condition is not met', () => {
        const condition: TriggerCondition = {
          type: 'mixed',
          operator: 'AND',
          conditions: [
            {
              type: 'time',
              triggerAt: dayjs().subtract(1, 'hour').toISOString(),
            },
            {
              type: 'event',
              eventType: 'consecutiveLogin',
              threshold: 8,
            },
          ],
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(false);
      });
    });

    describe('mixed trigger (OR)', () => {
      it('should return true if any condition is met', () => {
        const condition: TriggerCondition = {
          type: 'mixed',
          operator: 'OR',
          conditions: [
            {
              type: 'time',
              triggerAt: dayjs().add(1, 'hour').toISOString(), // 未来时间
            },
            {
              type: 'event',
              eventType: 'consecutiveLogin',
              threshold: 7,
            },
          ],
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });

      it('should return false if all conditions are not met', () => {
        const condition: TriggerCondition = {
          type: 'mixed',
          operator: 'OR',
          conditions: [
            {
              type: 'time',
              triggerAt: dayjs().add(1, 'hour').toISOString(), // 未来时间
            },
            {
              type: 'event',
              eventType: 'consecutiveLogin',
              threshold: 8,
            },
          ],
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(false);
      });
    });

    describe('complex mixed trigger', () => {
      it('should handle nested mixed conditions', () => {
        const condition: TriggerCondition = {
          type: 'mixed',
          operator: 'AND',
          conditions: [
            {
              type: 'time',
              triggerAt: dayjs().subtract(1, 'hour').toISOString(),
            },
            {
              type: 'mixed',
              operator: 'OR',
              conditions: [
                {
                  type: 'event',
                  eventType: 'consecutiveLogin',
                  threshold: 7,
                },
                {
                  type: 'location',
                  location: currentLocation,
                  radius: 100,
                },
              ],
            },
          ],
        };
        
        expect(evaluateCondition(condition, currentTime, currentLocation, loginRecords)).toBe(true);
      });
    });
  });
});