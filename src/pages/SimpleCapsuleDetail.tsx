import React from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useCapsuleStore } from '../store/useCapsuleStore';
import { CapsuleStatus } from '../types';
import dayjs from 'dayjs';

const SimpleCapsuleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { capsules } = useCapsuleStore();
  
  const capsule = capsules.find(c => c.id === id);

  if (!capsule) {
    return null;
  }

  // 获取触发类型文本
  const getTriggerTypeText = () => {
    switch (capsule.trigger.type) {
      case 'time':
        return `时间：${dayjs(capsule.trigger.triggerAt).format('YYYY-MM-DD HH:mm')}`;
      case 'location':
        return '地点触发';
      case 'event':
        return '事件触发';
      case 'mixed':
        return '混合条件触发';
      default:
        return '未知触发类型';
    }
  };

  // 获取状态文本
  const getStatusText = () => {
    switch (capsule.status) {
      case CapsuleStatus.PENDING:
        return '等待中';
      case CapsuleStatus.TRIGGERED:
        return '已触发';
      case CapsuleStatus.OPENED:
        return '已开启';
      default:
        return '未知状态';
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
      {/* 胶囊信息 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '16px', padding: '24px', marginBottom: '20px', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#333', fontWeight: 600, flex: 1 }}>{capsule.title}</h1>
          <div style={{ padding: '6px 16px', borderRadius: '20px', color: 'white', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', alignSelf: 'flex-start', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            {getStatusText()}
          </div>
        </div>

        {capsule.description && (
          <p style={{ margin: '0 0 16px 0', fontSize: '1rem', color: '#666', lineHeight: '1.6' }}>{capsule.description}</p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '16px', borderTop: '1px solid #e0e0e0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: '20px' }}>
            <span style={{ color: '#888', fontWeight: 500, flex: 1 }}>创建于：</span>
            <span style={{ color: '#555', fontWeight: 600, flex: 2, textAlign: 'right' }}>
              {dayjs(capsule.createdAt).format('YYYY-MM-DD HH:mm')}
            </span>
          </div>
          
          {capsule.triggeredAt && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: '20px' }}>
              <span style={{ color: '#888', fontWeight: 500, flex: 1 }}>触发于：</span>
              <span style={{ color: '#555', fontWeight: 600, flex: 2, textAlign: 'right' }}>
                {dayjs(capsule.triggeredAt).format('YYYY-MM-DD HH:mm')}
              </span>
            </div>
          )}
          
          {capsule.openedAt && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: '20px' }}>
              <span style={{ color: '#888', fontWeight: 500, flex: 1 }}>开启于：</span>
              <span style={{ color: '#555', fontWeight: 600, flex: 2, textAlign: 'right' }}>
                {dayjs(capsule.openedAt).format('YYYY-MM-DD HH:mm')}
              </span>
            </div>
          )}
          
          {capsule.recipient && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: '20px' }}>
              <span style={{ color: '#888', fontWeight: 500, flex: 1 }}>收件人：</span>
              <span style={{ color: '#555', fontWeight: 600, flex: 2, textAlign: 'right' }}>{capsule.recipient}</span>
            </div>
          )}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: '20px' }}>
            <span style={{ color: '#888', fontWeight: 500, flex: 1 }}>触发条件：</span>
            <span style={{ color: '#555', fontWeight: 600, flex: 2, textAlign: 'right' }}>{getTriggerTypeText()}</span>
          </div>
        </div>
      </motion.div>

      {/* 内容展示 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '16px', padding: '30px', marginBottom: '20px', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)' }}
      >
        <h2 style={{ fontSize: '1.5rem', color: '#333', marginBottom: '24px', fontWeight: 600, textAlign: 'center' }}>胶囊内容</h2>
        
        <div style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
          <p>胶囊内容将在这里显示</p>
        </div>
        
        {/* 返回按钮 */}
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button
            onClick={() => navigate('/')}
            style={{ padding: '10px 24px', border: '2px solid #667eea', borderRadius: '20px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', background: 'white', color: '#667eea', transition: 'all 0.3s ease' }}
          >
            ← 返回首页
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default SimpleCapsuleDetail;