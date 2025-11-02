import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Capsule, CapsuleStatus, TriggerType, ContentType } from '../types';
import dayjs from 'dayjs';

interface CapsuleCardProps {
  capsule: Capsule;
}

const CapsuleCard: React.FC<CapsuleCardProps> = ({ capsule }) => {
  // 获取触发类型文本
  const getTriggerTypeText = () => {
    switch (capsule.trigger.type) {
      case TriggerType.TIME:
        return `时间：${dayjs(capsule.trigger.triggerAt).format('YYYY-MM-DD HH:mm')}`;
      case TriggerType.LOCATION:
        return '地点触发';
      case TriggerType.EVENT:
        return '事件触发';
      case TriggerType.MIXED:
        return '混合条件触发';
      default:
        return '未知触发类型';
    }
  };

  // 获取内容类型图标
  const getContentTypeIcon = () => {
    switch (capsule.content.type) {
      case ContentType.TEXT:
        return '📝';
      case ContentType.IMAGE:
        return '🖼️';
      case ContentType.VOICE:
        return '🎤';
      case ContentType.POSTCARD:
        return '💌';
      default:
        return '📦';
    }
  };

  // 获取状态样式
  const getStatusStyle = () => {
    switch (capsule.status) {
      case CapsuleStatus.PENDING:
        return {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        };
      case CapsuleStatus.TRIGGERED:
        return {
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
        };
      case CapsuleStatus.OPENED:
        return {
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          color: 'white',
        };
      default:
        return {};
    }
  };

  // 获取状态文本
  const getStatusText = () => {
    switch (capsule.status) {
      case CapsuleStatus.PENDING:
        return '等待中';
      case CapsuleStatus.TRIGGERED:
        return '可以开启';
      case CapsuleStatus.OPENED:
        return '已开启';
      default:
        return '未知状态';
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/capsule/${capsule.id}`} style={cardLinkStyle}>
        <div style={cardStyle}>
          <div style={headerStyle}>
            <div style={iconContainerStyle}>
              {getContentTypeIcon()}
            </div>
            <div style={statusContainerStyle}>
              <div style={{ ...statusBadgeStyle, ...getStatusStyle() }}>
                {getStatusText()}
              </div>
            </div>
          </div>

          <div style={contentStyle}>
            <h3 style={titleStyle}>{capsule.title}</h3>
            {capsule.description && (
              <p style={descriptionStyle}>{capsule.description}</p>
            )}
            <div style={metadataStyle}>
              <div style={metaItemStyle}>
                <span style={metaLabelStyle}>创建于：</span>
                <span style={metaValueStyle}>
                  {dayjs(capsule.createdAt).format('YYYY-MM-DD')}
                </span>
              </div>
              <div style={metaItemStyle}>
                <span style={metaLabelStyle}>触发：</span>
                <span style={metaValueStyle}>{getTriggerTypeText()}</span>
              </div>
            </div>
          </div>

          <div style={footerStyle}>
            <span style={footerTextStyle}>
              {capsule.status === CapsuleStatus.TRIGGERED ? '✨ 点击开启' : '查看详情'}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

const cardLinkStyle: React.CSSProperties = {
  textDecoration: 'none',
  color: 'inherit',
  display: 'block',
};

const cardStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  overflow: 'hidden',
  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
  transition: 'all 0.3s ease',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle: React.CSSProperties = {
  padding: '20px',
  background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
};

const iconContainerStyle: React.CSSProperties = {
  fontSize: '2rem',
  lineHeight: '1',
};

const statusContainerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
};

const statusBadgeStyle: React.CSSProperties = {
  padding: '4px 12px',
  borderRadius: '12px',
  fontSize: '0.8rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const contentStyle: React.CSSProperties = {
  padding: '20px',
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1.2rem',
  color: '#333',
  fontWeight: 600,
  lineHeight: '1.4',
};

const descriptionStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.9rem',
  color: '#666',
  lineHeight: '1.5',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
};

const metadataStyle: React.CSSProperties = {
  marginTop: 'auto',
  paddingTop: '15px',
  borderTop: '1px solid #e0e0e0',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const metaItemStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.85rem',
};

const metaLabelStyle: React.CSSProperties = {
  color: '#888',
  fontWeight: 500,
};

const metaValueStyle: React.CSSProperties = {
  color: '#555',
  fontWeight: 600,
  textAlign: 'right',
};

const footerStyle: React.CSSProperties = {
  padding: '15px 20px',
  background: 'linear-gradient(135deg, #667eea05 0%, #764ba205 100%)',
  borderTop: '1px solid #e0e0e0',
  textAlign: 'center',
};

const footerTextStyle: React.CSSProperties = {
  color: '#667eea',
  fontWeight: 600,
  fontSize: '0.95rem',
};

export default CapsuleCard;