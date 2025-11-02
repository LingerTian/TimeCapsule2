import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useCapsuleStore } from '../store/useCapsuleStore';
import { CapsuleStatus, ContentType, PostcardTemplate } from '../types';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import dayjs from 'dayjs';

const CapsuleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { capsules, openCapsule } = useCapsuleStore();
  
  const [isOpening, setIsOpening] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  
  const capsule = capsules.find(c => c.id === id);

  useEffect(() => {
    if (!capsule) {
      navigate('/');
      return;
    }

    // 如果胶囊已触发且未开启，显示开启动画
    if (capsule.status === CapsuleStatus.TRIGGERED) {
      setIsOpening(true);
      
      // 动画持续时间
      const animationDuration = 3000;
      
      // 动画结束后显示内容
      setTimeout(() => {
        setIsOpening(false);
        setShowContent(true);
        
        // 标记胶囊为已开启
        openCapsule(capsule.id);
        
        // 延迟一段时间后标记动画完成，用于显示分享按钮
        setTimeout(() => {
          setAnimationComplete(true);
        }, 1000);
      }, animationDuration);
    } else if (capsule.status === CapsuleStatus.OPENED) {
      // 如果已经开启，直接显示内容
      setShowContent(true);
      setAnimationComplete(true);
    }
  }, [capsule, navigate, openCapsule]);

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

  // 获取状态样式
  const getStatusStyle = () => {
    switch (capsule.status) {
      case CapsuleStatus.PENDING:
        return {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        };
      case CapsuleStatus.TRIGGERED:
        return {
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        };
      case CapsuleStatus.OPENED:
        return {
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        };
      default:
        return {};
    }
  };

  // 渲染内容
  const renderContent = () => {
    switch (capsule.content.type) {
      case ContentType.TEXT:
        return (
          <div style={textContentStyle}>
            <ReactMarkdown rehypePlugins={[rehypeRaw]}>
              {capsule.content.text}
            </ReactMarkdown>
          </div>
        );

      case ContentType.IMAGE:
        return (
          <div style={imageContentStyle}>
            <img
              src={capsule.content.url}
              alt="胶囊图片"
              style={imageStyle}
              onError={(e) => {
                console.error('图片加载失败:', e);
                (e.target as HTMLImageElement).style.display = 'none';
                const errorMsg = document.createElement('p');
                errorMsg.textContent = '图片加载失败';
                errorMsg.style.color = '#ff6b6b';
                errorMsg.style.textAlign = 'center';
                (e.target as HTMLImageElement).parentNode?.appendChild(errorMsg);
              }}
            />
            {capsule.content.originalName && (
              <p style={imageNameStyle}>{capsule.content.originalName}</p>
            )}
          </div>
        );

      case ContentType.VOICE:
        return (
          <div style={voiceContentStyle}>
            <audio
              controls
              style={audioStyle}
              onError={(e) => {
                console.error('音频加载失败:', e);
                const errorMsg = document.createElement('p');
                errorMsg.textContent = '音频加载失败';
                errorMsg.style.color = '#ff6b6b';
                errorMsg.style.textAlign = 'center';
                (e.target as HTMLAudioElement).parentNode?.appendChild(errorMsg);
              }}
            >
              <source src={capsule.content.url} type="audio/webm" />
              您的浏览器不支持音频播放
            </audio>
            <p style={voiceDurationStyle}>
              时长: {capsule.content.duration}秒
            </p>
          </div>
        );

      case ContentType.POSTCARD:
        return (
          <div style={postcardContentStyle}>
            <div
              style={{
                ...postcardTemplateStyle,
                background: getPostcardBackground(capsule.content.template),
              }}
            >
              <div style={postcardMessageStyle}>
                {capsule.content.message}
              </div>
              {capsule.content.sender && (
                <div style={postcardSenderStyle}>
                  —— {capsule.content.sender}
                </div>
              )}
            </div>
          </div>
        );

      default:
        return <p style={unknownContentStyle}>未知内容类型</p>;
    }
  };

  // 获取明信片背景
  const getPostcardBackground = (template: PostcardTemplate): string => {
    switch (template) {
      case PostcardTemplate.SUNSET:
        return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
      case PostcardTemplate.MOUNTAIN:
        return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
      case PostcardTemplate.SEA:
        return 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
      case PostcardTemplate.CITY:
        return 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)';
      default:
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
  };

  // 分享功能
  const handleShare = async () => {
    try {
      const shareData = {
        title: `时光胶囊：${capsule.title}`,
        text: capsule.description || '打开了一个时光胶囊',
        url: window.location.href,
      };

      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // 复制链接到剪贴板
        await navigator.clipboard.writeText(window.location.href);
        alert('链接已复制到剪贴板');
      }
    } catch (err) {
      console.error('分享失败:', err);
      alert('分享失败，请重试');
    }
  };

  return (
    <div style={containerStyle}>
      {/* 胶囊信息 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={infoCardStyle}
      >
        <div style={headerStyle}>
          <h1 style={titleStyle}>{capsule.title}</h1>
          <div style={{
            ...statusBadgeStyle,
            ...getStatusStyle(),
          }}>
            {getStatusText()}
          </div>
        </div>

        {capsule.description && (
          <p style={descriptionStyle}>{capsule.description}</p>
        )}

        <div style={metadataStyle}>
          <div style={metaItemStyle}>
            <span style={metaLabelStyle}>创建于：</span>
            <span style={metaValueStyle}>
              {dayjs(capsule.createdAt).format('YYYY-MM-DD HH:mm')}
            </span>
          </div>
          
          {capsule.triggeredAt && (
            <div style={metaItemStyle}>
              <span style={metaLabelStyle}>触发于：</span>
              <span style={metaValueStyle}>
                {dayjs(capsule.triggeredAt).format('YYYY-MM-DD HH:mm')}
              </span>
            </div>
          )}
          
          {capsule.openedAt && (
            <div style={metaItemStyle}>
              <span style={metaLabelStyle}>开启于：</span>
              <span style={metaValueStyle}>
                {dayjs(capsule.openedAt).format('YYYY-MM-DD HH:mm')}
              </span>
            </div>
          )}
          
          {capsule.recipient && (
            <div style={metaItemStyle}>
              <span style={metaLabelStyle}>收件人：</span>
              <span style={metaValueStyle}>{capsule.recipient}</span>
            </div>
          )}
          
          <div style={metaItemStyle}>
            <span style={metaLabelStyle}>触发条件：</span>
            <span style={metaValueStyle}>{getTriggerTypeText()}</span>
          </div>
        </div>
      </motion.div>

      {/* 开启动画 */}
      <AnimatePresence>
        {isOpening && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={animationOverlayStyle}
          >
            <motion.div
              initial={{ scale: 0, rotate: 0 }}
              animate={{ 
                scale: [0, 1.2, 1],
                rotate: [0, 360],
              }}
              transition={{ 
                duration: 2,
                ease: 'easeInOut',
              }}
              style={capsuleAnimationStyle}
            >
              <div style={capsuleInnerStyle}>
                <div style={capsuleTopStyle}></div>
                <div style={capsuleBottomStyle}></div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ 
                duration: 2,
                ease: 'easeInOut',
              }}
              style={animationTextStyle}
            >
              正在开启时光胶囊...
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 内容展示 */}
      <AnimatePresence>
        {showContent && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            style={contentCardStyle}
          >
            <h2 style={contentTitleStyle}>胶囊内容</h2>
            
            <div style={contentContainerStyle}>
              {renderContent()}
            </div>
            
            {/* 分享按钮 */}
            <AnimatePresence>
              {animationComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                  style={shareButtonContainerStyle}
                >
                  <button
                    onClick={handleShare}
                    style={shareButtonStyle}
                  >
                    📤 分享胶囊
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* 返回按钮 */}
            <div style={backButtonContainerStyle}>
              <button
                onClick={() => navigate('/')}
                style={backButtonStyle}
              >
                ← 返回首页
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 未触发提示 */}
      {!isOpening && !showContent && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={pendingPromptStyle}
        >
          <h2 style={pendingTitleStyle}>⏳ 胶囊尚未触发</h2>
          <p style={pendingDescriptionStyle}>
            这个胶囊将在满足以下条件时触发：
          </p>
          <p style={pendingConditionStyle}>{getTriggerTypeText()}</p>
          <button
            onClick={() => navigate('/')}
            style={backButtonStyle}
          >
            ← 返回首页
          </button>
        </motion.div>
      )}
    </div>
  );
};

// 样式定义
const containerStyle: React.CSSProperties = {
  maxWidth: '800px',
  margin: '0 auto',
  padding: '0 20px',
};

const infoCardStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '20px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '16px',
  flexWrap: 'wrap',
  gap: '12px',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1.8rem',
  color: '#333',
  fontWeight: 600,
  flex: 1,
};

const statusBadgeStyle: React.CSSProperties = {
  padding: '6px 16px',
  borderRadius: '20px',
  color: 'white',
  fontSize: '0.9rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  alignSelf: 'flex-start',
};

const descriptionStyle: React.CSSProperties = {
  margin: '0 0 16px 0',
  fontSize: '1rem',
  color: '#666',
  lineHeight: '1.6',
};

const metadataStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  paddingTop: '16px',
  borderTop: '1px solid #e0e0e0',
};

const metaItemStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.9rem',
  gap: '20px',
};

const metaLabelStyle: React.CSSProperties = {
  color: '#888',
  fontWeight: 500,
  flex: 1,
};

const metaValueStyle: React.CSSProperties = {
  color: '#555',
  fontWeight: 600,
  flex: 2,
  textAlign: 'right',
};

const animationOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  background: 'rgba(255, 255, 255, 0.95)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};

const capsuleAnimationStyle: React.CSSProperties = {
  width: '200px',
  height: '200px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  perspective: '1000px',
};

const capsuleInnerStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'relative',
  transformStyle: 'preserve-3d',
  animation: 'rotate 3s linear infinite',
};

const capsuleTopStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: '25%',
  width: '50%',
  height: '50%',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  borderRadius: '50% 50% 0 0 / 100% 100% 0 0',
  transform: 'translateZ(10px)',
  boxShadow: '0 0 20px rgba(102, 126, 234, 0.5)',
};

const capsuleBottomStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: '25%',
  width: '50%',
  height: '50%',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  borderRadius: '0 0 50% 50% / 0 0 100% 100%',
  transform: 'translateZ(10px)',
  boxShadow: '0 0 20px rgba(102, 126, 234, 0.5)',
};

const animationTextStyle: React.CSSProperties = {
  marginTop: '30px',
  fontSize: '1.5rem',
  color: '#667eea',
  fontWeight: 600,
  textShadow: '0 2px 10px rgba(102, 126, 234, 0.3)',
};

const contentCardStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  padding: '30px',
  marginBottom: '20px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  position: 'relative',
  overflow: 'hidden',
};

const contentTitleStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  color: '#333',
  marginBottom: '24px',
  fontWeight: 600,
  textAlign: 'center',
};

const contentContainerStyle: React.CSSProperties = {
  minHeight: '300px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '20px',
};

const textContentStyle: React.CSSProperties = {
  width: '100%',
  fontSize: '1.1rem',
  lineHeight: '1.8',
  color: '#333',
  padding: '20px',
  background: '#f8f9fa',
  borderRadius: '8px',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
};

const imageContentStyle: React.CSSProperties = {
  width: '100%',
  textAlign: 'center',
};

const imageStyle: React.CSSProperties = {
  maxWidth: '100%',
  maxHeight: '500px',
  borderRadius: '8px',
  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
};

const imageNameStyle: React.CSSProperties = {
  marginTop: '12px',
  fontSize: '0.9rem',
  color: '#666',
  fontStyle: 'italic',
};

const voiceContentStyle: React.CSSProperties = {
  width: '100%',
  textAlign: 'center',
};

const audioStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '400px',
  height: '50px',
  borderRadius: '25px',
  overflow: 'hidden',
  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
};

const voiceDurationStyle: React.CSSProperties = {
  marginTop: '12px',
  fontSize: '0.9rem',
  color: '#666',
};

const postcardContentStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
};

const postcardTemplateStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '500px',
  minHeight: '300px',
  padding: '40px',
  borderRadius: '16px',
  color: 'white',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

const postcardMessageStyle: React.CSSProperties = {
  fontSize: '1.2rem',
  lineHeight: '1.8',
  textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
};

const postcardSenderStyle: React.CSSProperties = {
  fontSize: '1rem',
  textAlign: 'right',
  textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
  marginTop: '20px',
};

const unknownContentStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#666',
  padding: '40px',
  background: '#f8f9fa',
  borderRadius: '8px',
  textAlign: 'center',
};

const shareButtonContainerStyle: React.CSSProperties = {
  marginTop: '30px',
  textAlign: 'center',
};

const shareButtonStyle: React.CSSProperties = {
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

const backButtonContainerStyle: React.CSSProperties = {
  marginTop: '20px',
  textAlign: 'center',
};

const backButtonStyle: React.CSSProperties = {
  padding: '10px 24px',
  border: '2px solid #667eea',
  borderRadius: '20px',
  fontSize: '1rem',
  fontWeight: 600,
  cursor: 'pointer',
  background: 'white',
  color: '#667eea',
  transition: 'all 0.3s ease',
};

const pendingPromptStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  padding: '40px',
  marginBottom: '20px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  textAlign: 'center',
};

const pendingTitleStyle: React.CSSProperties = {
  fontSize: '1.8rem',
  color: '#667eea',
  marginBottom: '16px',
  fontWeight: 600,
};

const pendingDescriptionStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#666',
  marginBottom: '12px',
};

const pendingConditionStyle: React.CSSProperties = {
  fontSize: '1.2rem',
  color: '#333',
  fontWeight: 600,
  marginBottom: '30px',
  padding: '15px',
  background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
  borderRadius: '8px',
};

export default CapsuleDetail;