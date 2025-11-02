import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCapsuleStore } from '../store/useCapsuleStore';
import { CapsuleStatus } from '../types';
import CapsuleCard from '../components/CapsuleCard';

const OpenedCapsules: React.FC = () => {
  const { capsules, evaluateAllCapsules } = useCapsuleStore();
  const navigate = useNavigate();

  // 页面加载时评估所有胶囊状态
  useEffect(() => {
    evaluateAllCapsules();
  }, [evaluateAllCapsules]);

  // 获取已开启的胶囊
  const openedCapsules = capsules.filter(
    capsule => capsule.status === CapsuleStatus.OPENED
  );

  // 按开启时间排序（最新的在前）
  const sortedCapsules = [...openedCapsules].sort(
    (a, b) => (b.openedAt?.getTime() || 0) - (a.openedAt?.getTime() || 0)
  );

  return (
    <div style={containerStyle}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={titleStyle}>已开启的胶囊</h1>
        
        <p style={descriptionStyle}>
          这里收藏着你所有已经开启的时光胶囊，每一个都承载着一段美好的回忆。
        </p>

        {sortedCapsules.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={emptyStateStyle}
          >
            <div style={emptyIconStyle}>🎁</div>
            <h2 style={emptyTitleStyle}>还没有开启的胶囊</h2>
            <p style={emptyDescriptionStyle}>
              当胶囊满足触发条件并被开启后，会在这里显示。
            </p>
            <button
              onClick={() => navigate('/create')}
              style={createButtonStyle}
            >
              + 创建新胶囊
            </button>
          </motion.div>
        ) : (
          <div style={capsulesGridStyle}>
            {sortedCapsules.map((capsule, index) => (
              <motion.div
                key={capsule.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <CapsuleCard capsule={capsule} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

// 样式定义
const containerStyle: React.CSSProperties = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 20px',
  minHeight: 'calc(100vh - 200px)',
};

const titleStyle: React.CSSProperties = {
  fontSize: '2.5rem',
  color: '#333',
  marginBottom: '12px',
  textAlign: 'center',
  fontWeight: 700,
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const descriptionStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#666',
  marginBottom: '40px',
  textAlign: 'center',
  lineHeight: '1.6',
  maxWidth: '800px',
  marginLeft: 'auto',
  marginRight: 'auto',
};

const capsulesGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
  gap: '24px',
  marginBottom: '40px',
};

const emptyStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '80px 20px',
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  marginTop: '40px',
};

const emptyIconStyle: React.CSSProperties = {
  fontSize: '4rem',
  marginBottom: '20px',
  animation: 'float 3s ease-in-out infinite',
};

const emptyTitleStyle: React.CSSProperties = {
  fontSize: '1.8rem',
  color: '#333',
  marginBottom: '12px',
  fontWeight: 600,
};

const emptyDescriptionStyle: React.CSSProperties = {
  fontSize: '1rem',
  color: '#666',
  marginBottom: '30px',
  maxWidth: '500px',
  marginLeft: 'auto',
  marginRight: 'auto',
  lineHeight: '1.6',
};

const createButtonStyle: React.CSSProperties = {
  padding: '12px 30px',
  border: 'none',
  borderRadius: '25px',
  fontSize: '1.1rem',
  fontWeight: 600,
  cursor: 'pointer',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
};

export default OpenedCapsules;