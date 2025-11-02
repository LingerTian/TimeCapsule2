import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Capsule, CapsuleStatus, LoginRecord, OfflineQueueItem, AppState } from '../types';
import { evaluateTrigger } from '../utils/conditionEvaluator';
import dayjs from 'dayjs';

// 初始状态
const initialState: AppState = {
  capsules: [],
  loginRecords: [],
  isOnline: navigator.onLine,
  offlineQueue: []
};

// 创建store
export const useCapsuleStore = create<AppState & {
  // 胶囊操作
  addCapsule: (capsule: Omit<Capsule, 'id' | 'createdAt' | 'status'>) => void;
  updateCapsule: (id: string, updates: Partial<Capsule>) => void;
  deleteCapsule: (id: string) => void;
  openCapsule: (id: string) => void;
  evaluateAllCapsules: () => void;
  
  // 登录记录
  addLoginRecord: () => void;
  getContinuousLoginDays: () => number;
  
  // 离线队列
  addToOfflineQueue: (item: Omit<OfflineQueueItem, 'id' | 'timestamp'>) => void;
  processOfflineQueue: () => void;
  
  // 网络状态
  setOnlineStatus: (isOnline: boolean) => void;
}>(
  persist(
    (set, get) => ({
      ...initialState,

      // 添加胶囊
      addCapsule: (capsuleData) => {
        const id = Date.now().toString();
        const newCapsule: Capsule = {
          ...capsuleData,
          id,
          createdAt: new Date(),
          status: CapsuleStatus.PENDING
        };

        set((state) => ({
          capsules: [...state.capsules, newCapsule]
        }));

        // 如果离线，添加到离线队列
        if (!get().isOnline) {
          get().addToOfflineQueue({
            type: 'create',
            data: newCapsule
          });
        }
      },

      // 更新胶囊
      updateCapsule: (id, updates) => {
        set((state) => ({
          capsules: state.capsules.map((capsule) =>
            capsule.id === id ? { ...capsule, ...updates } : capsule
          )
        }));

        if (!get().isOnline) {
          get().addToOfflineQueue({
            type: 'update',
            data: { id, updates }
          });
        }
      },

      // 删除胶囊
      deleteCapsule: (id) => {
        set((state) => ({
          capsules: state.capsules.filter((capsule) => capsule.id !== id)
        }));

        if (!get().isOnline) {
          get().addToOfflineQueue({
            type: 'delete',
            data: id
          });
        }
      },

      // 打开胶囊
      openCapsule: (id) => {
        set((state) => ({
          capsules: state.capsules.map((capsule) =>
            capsule.id === id
              ? { ...capsule, status: CapsuleStatus.OPENED, openedAt: new Date() }
              : capsule
          )
        }));

        if (!get().isOnline) {
          get().addToOfflineQueue({
            type: 'update',
            data: { id, updates: { status: CapsuleStatus.OPENED, openedAt: new Date() } }
          });
        }
      },

      // 评估所有胶囊的触发条件
      evaluateAllCapsules: () => {
        const state = get();
        const now = new Date();

        set((state) => ({
          capsules: state.capsules.map((capsule) => {
            if (capsule.status !== CapsuleStatus.PENDING) return capsule;

            const result = evaluateTrigger(capsule.trigger, state);
            if (result.isTriggered) {
              return {
                ...capsule,
                status: CapsuleStatus.TRIGGERED,
                triggeredAt: now
              };
            }
            return capsule;
          })
        }));
      },

      // 添加登录记录
      addLoginRecord: () => {
        const today = dayjs().format('YYYY-MM-DD');
        const state = get();

        // 检查今天是否已经有登录记录
        const hasTodayRecord = state.loginRecords.some(
          (record) => record.date === today
        );

        if (!hasTodayRecord) {
          const newRecord: LoginRecord = {
            date: today,
            timestamp: new Date()
          };

          set((state) => ({
            loginRecords: [...state.loginRecords, newRecord]
          }));

          // 评估所有胶囊
          get().evaluateAllCapsules();
        }
      },

      // 获取连续登录天数
      getContinuousLoginDays: () => {
        const state = get();
        if (state.loginRecords.length === 0) return 0;

        // 按日期降序排序
        const sortedRecords = [...state.loginRecords].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        let continuousDays = 1;
        let currentDate = dayjs(sortedRecords[0].date);

        for (let i = 1; i < sortedRecords.length; i++) {
          const previousDate = dayjs(sortedRecords[i].date);
          // 检查是否连续
          if (currentDate.subtract(1, 'day').format('YYYY-MM-DD') === previousDate.format('YYYY-MM-DD')) {
            continuousDays++;
            currentDate = previousDate;
          } else {
            break;
          }
        }

        return continuousDays;
      },

      // 添加到离线队列
      addToOfflineQueue: (item) => {
        const newItem: OfflineQueueItem = {
          ...item,
          id: Date.now().toString(),
          timestamp: new Date()
        };

        set((state) => ({
          offlineQueue: [...state.offlineQueue, newItem]
        }));
      },

      // 处理离线队列
      processOfflineQueue: () => {
        const state = get();
        if (!state.isOnline || state.offlineQueue.length === 0) return;

        // 这里可以添加实际的同步逻辑，例如发送到服务器
        console.log('Processing offline queue:', state.offlineQueue);

        // 清空队列
        set((state) => ({
          offlineQueue: []
        }));
      },

      // 地理位置管理
      setLocation: (location: Location | undefined) => {
        set((state) => ({
          location
        }));

        // 更新位置后重新评估所有胶囊
        if (location) {
          get().evaluateAllCapsules();
        }
      },

      // 设置网络状态
      setOnlineStatus: (isOnline) => {
        set((state) => ({
          isOnline
        }));

        // 如果网络恢复，处理离线队列
        if (isOnline) {
          get().processOfflineQueue();
        }
      }
    }),
    {
      name: 'time-capsule-storage',
      storage: createJSONStorage(() => localStorage),
      // 自定义序列化，处理Date对象
      serialize: (state) => {
        return JSON.stringify(state, (key, value) => {
          if (value instanceof Date) {
            return { $date: value.toISOString() };
          }
          return value;
        });
      },
      // 自定义反序列化，恢复Date对象
      deserialize: (str) => {
        return JSON.parse(str, (key, value) => {
          if (typeof value === 'object' && value !== null && '$date' in value) {
            return new Date(value.$date);
          }
          return value;
        });
      }
    }
  )
);

// 订阅网络状态变化
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    useCapsuleStore.getState().setOnlineStatus(true);
  });

  window.addEventListener('offline', () => {
    useCapsuleStore.getState().setOnlineStatus(false);
  });
}