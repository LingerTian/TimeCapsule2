import { Trigger, TimeTrigger, LocationTrigger, EventTrigger, MixedTrigger, EventType, AppState, TriggerType } from '../types';

// Haversine公式计算两个GPS点之间的距离（米）
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // 地球半径（米）
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = 
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // 距离（米）
}

// 计算连续登录天数
function getContinuousLoginDays(loginRecords: AppState['loginRecords']): number {
  if (loginRecords.length === 0) return 0;

  // 按日期降序排序
  const sortedRecords = [...loginRecords].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let continuousDays = 1;
  let currentDate = new Date(sortedRecords[0].date);

  for (let i = 1; i < sortedRecords.length; i++) {
    const previousDate = new Date(sortedRecords[i].date);
    // 检查是否连续（前一天）
    const expectedPreviousDate = new Date(currentDate);
    expectedPreviousDate.setDate(expectedPreviousDate.getDate() - 1);

    if (
      expectedPreviousDate.toISOString().split('T')[0] ===
      previousDate.toISOString().split('T')[0]
    ) {
      continuousDays++;
      currentDate = previousDate;
    } else {
      break;
    }
  }

  return continuousDays;
}

// 评估单个触发条件
export function evaluateTrigger(trigger: Trigger, state: AppState) {
  switch (trigger.type) {
    case TriggerType.TIME:
      {
        const timeTrigger = trigger as TimeTrigger;
        const now = new Date();
        const isTriggered = now >= timeTrigger.triggerAt;
        return {
          isTriggered,
          remainingConditions: isTriggered
            ? undefined
            : { remainingTime: timeTrigger.triggerAt.getTime() - now.getTime() }
        };
      }

    case TriggerType.LOCATION:
      {
        const locationTrigger = trigger as LocationTrigger;
        if (!state.location) {
          return {
            isTriggered: false,
            reason: 'Location not available'
          };
        }

        const distance = calculateDistance(
          state.location.latitude,
          state.location.longitude,
          locationTrigger.latitude,
          locationTrigger.longitude
        );

        const isTriggered = distance <= locationTrigger.radius;
        return {
          isTriggered,
          remainingConditions: isTriggered
            ? undefined
            : { distance: Math.round(distance), requiredRadius: locationTrigger.radius }
        };
      }

    case TriggerType.EVENT:
      {
        const eventTrigger = trigger as EventTrigger;
        if (eventTrigger.eventType === EventType.CONTINUOUS_LOGIN) {
          const continuousDays = getContinuousLoginDays(state.loginRecords);
          const isTriggered = continuousDays >= eventTrigger.threshold;
          return {
            isTriggered,
            remainingConditions: isTriggered
              ? undefined
              : { current: continuousDays, required: eventTrigger.threshold }
          };
        }
        return {
          isTriggered: false,
          reason: 'Unknown event type'
        };
      }

    case TriggerType.MIXED:
      {
        const mixedTrigger = trigger as MixedTrigger;
        const results = mixedTrigger.conditions.map(cond => evaluateTrigger(cond, state));
        
        let isTriggered = false;
        if (mixedTrigger.logic === 'AND') {
          isTriggered = results.every(r => r.isTriggered);
        } else { // OR逻辑
          isTriggered = results.some(r => r.isTriggered);
        }

        return {
          isTriggered,
          remainingConditions: results
        };
      }

    default:
      return {
        isTriggered: false,
        reason: 'Unknown trigger type'
      };
  }
}

// 批量评估所有胶囊
export function evaluateAllCapsules(state: AppState) {
  return state.capsules.map(capsule => {
    if (capsule.status !== 'pending') return capsule;

    const result = evaluateTrigger(capsule.trigger, state);
    if (result.isTriggered) {
      return {
        ...capsule,
        status: 'triggered',
        triggeredAt: new Date()
      };
    }
    return capsule;
  });
}