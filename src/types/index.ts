// 触发类型枚举
export enum TriggerType {
  TIME = 'time',
  LOCATION = 'location',
  EVENT = 'event',
  MIXED = 'mixed'
}

// 事件类型枚举
export enum EventType {
  CONTINUOUS_LOGIN = 'continuous_login'
}

// 时间触发条件
export interface TimeTrigger {
  type: TriggerType.TIME;
  triggerAt: Date;
}

// 地点触发条件
export interface LocationTrigger {
  type: TriggerType.LOCATION;
  latitude: number;
  longitude: number;
  radius: number; // 单位：米
}

// 事件触发条件
export interface EventTrigger {
  type: TriggerType.EVENT;
  eventType: EventType;
  threshold: number; // 阈值，如连续登录7天
}

// 混合触发条件
export interface MixedTrigger {
  type: TriggerType.MIXED;
  conditions: Array<TimeTrigger | LocationTrigger | EventTrigger>;
  logic: 'AND' | 'OR'; // 条件逻辑关系
}

// 所有触发条件类型
export type Trigger = TimeTrigger | LocationTrigger | EventTrigger | MixedTrigger;

// 内容类型枚举
export enum ContentType {
  TEXT = 'text',
  IMAGE = 'image',
  VOICE = 'voice',
  POSTCARD = 'postcard'
}

// 文本内容
export interface TextContent {
  type: ContentType.TEXT;
  text: string; // 支持Markdown
}

// 图片内容
export interface ImageContent {
  type: ContentType.IMAGE;
  url: string; // 图片URL（本地或远程）
  thumbnail?: string; // 缩略图URL
  originalName?: string;
  size?: number;
}

// 语音内容
export interface VoiceContent {
  type: ContentType.VOICE;
  url: string; // 语音URL
  duration: number; // 时长（秒）
}

// 明信片模板类型
export enum PostcardTemplate {
  SUNSET = 'sunset',
  MOUNTAIN = 'mountain',
  SEA = 'sea',
  CITY = 'city'
}

// 明信片内容
export interface PostcardContent {
  type: ContentType.POSTCARD;
  template: PostcardTemplate;
  message: string;
  sender?: string;
  recipient?: string;
}

// 所有内容类型
export type Content = TextContent | ImageContent | VoiceContent | PostcardContent;

// 胶囊状态枚举
export enum CapsuleStatus {
  PENDING = 'pending', // 待触发
  TRIGGERED = 'triggered', // 已触发，可打开
  OPENED = 'opened' // 已开启
}

// 时光胶囊类型
export interface Capsule {
  id: string;
  title: string;
  description?: string;
  trigger: Trigger;
  content: Content;
  status: CapsuleStatus;
  createdAt: Date;
  triggeredAt?: Date;
  openedAt?: Date;
  recipient?: string; // 收件人（可选）
  sender?: string; // 发件人（可选）
}

// 离线队列项类型
export interface OfflineQueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  data: any;
  timestamp: Date;
}

// 用户连续登录记录
export interface LoginRecord {
  date: string; // YYYY-MM-DD格式
  timestamp: Date;
}

// 地理位置信息
export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
}

// 应用状态
export interface AppState {
  capsules: Capsule[];
  loginRecords: LoginRecord[];
  isOnline: boolean;
  offlineQueue: OfflineQueueItem[];
  location?: Location;
}

// 条件评估结果
export interface EvaluationResult {
  isTriggered: boolean;
  remainingConditions?: any; // 剩余未满足的条件
}