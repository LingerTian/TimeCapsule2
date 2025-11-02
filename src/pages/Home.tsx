import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCapsuleStore } from '../store/useCapsuleStore';
import { CapsuleStatus } from '../types';
import CapsuleCard from '../components/CapsuleCard';

const Home: React.FC = () => {
  const { capsules, evaluateAllCapsules } = useCapsuleStore();

  // 分类胶囊
  const pendingCapsules = capsules.filter(c => c.status === CapsuleStatus.PENDING);
  const triggeredCapsules = capsules.filter(c => c.status === CapsuleStatus.TRIGGERED);
  const openedCapsules = capsules.filter(c => c.status === CapsuleStatus.OPENED);

  useEffect(() => {
    // 页面加载时评估所有胶囊
    evaluateAllCapsules();
  }, [evaluateAllCapsules]);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div style={statsContainerStyle}>
          <StatCard title="待触发" count={pendingCapsules.length} color="#667eea" />
          <StatCard title="已触发" count={triggeredCapsules.length} color="#f093fb" />
          <StatCard title="已开启" count={openedCapsules.length} color="#4facfe" />
        </div>

        {triggeredCapsules.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>✨ 可以开启的胶囊</h2>
            <div style={capsuleGridStyle}>
              {triggeredCapsules.map(capsule => (
                <motion.div
                  key={capsule.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <CapsuleCard capsule={capsule} />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {pendingCapsules.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>⏳ 等待中的胶囊</h2>
            <div style={capsuleGridStyle}>
              {pendingCapsules.map(capsule => (
                <motion.div
                  key={capsule.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <CapsuleCard capsule={capsule} />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {capsules.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={emptyStateStyle}
          >
            <h2>还没有创建任何胶囊</h2>
            <p>点击下方按钮创建你的第一个时光胶囊吧</p>
            <Link to="/create" style={createButtonStyle}>
              + 创建胶囊
            </Link>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  count: number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, count, color }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    style={{
      ...statCardStyle,
      background: `linear-gradient(135deg, ${color}15 0%, ${color}25 100%)`,
      borderColor: color,
    }}
  >
    <div style={statCountStyle}>{count}</div>
    <div style={statTitleStyle}>{title}</div>
  </motion.div>
);

const statsContainerStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: '20px',
  marginBottom: '30px',
};

const statCardStyle: React.CSSProperties = {
  background: 'white',
  padding: '20px',
  borderRadius: '16px',
  textAlign: 'center',
  border: '2px solid transparent',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
};

const statCountStyle: React.CSSProperties = {
  fontSize: '2.5rem',
  fontWeight: 700,
  marginBottom: '5px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const statTitleStyle: React.CSSProperties = {
  fontSize: '1rem',
  color: '#666',
  fontWeight: 500,
};

const sectionStyle: React.CSSProperties = {
  marginBottom: '30px',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  color: '#fff',
  marginBottom: '20px',
  fontWeight: 600,
  textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
};

const capsuleGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '20px',
};

const emptyStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '60px 20px',
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
};

const createButtonStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '12px 30px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  textDecoration: 'none',
  borderRadius: '25px',
  fontSize: '1.1rem',
  fontWeight: 600,
  marginTop: '20px',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
};

export default Home;