import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface HeaderProps {
  locationError: string | null;
}

const Header: React.FC<HeaderProps> = ({ locationError }) => {
  return (
    <header style={headerStyle}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={containerStyle}
      >
        <div style={titleContainerStyle}>
          <h1 style={titleStyle}>时光胶囊</h1>
          <p style={subtitleStyle}>给未来的自己一封信</p>
        </div>
        
        <nav style={navStyle}>
          <Link to="/" style={navLinkStyle}>
            首页
          </Link>
          <Link to="/create" style={navLinkStyle}>
            创建胶囊
          </Link>
          <Link to="/opened" style={navLinkStyle}>
            已开启
          </Link>
        </nav>
      </motion.div>
      
      {locationError && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={errorBannerStyle}
        >
          ⚠️ {locationError}
        </motion.div>
      )}
    </header>
  );
};

const headerStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(10px)',
  padding: '20px 0',
  boxShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
  marginBottom: '30px',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
};

const containerStyle: React.CSSProperties = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 20px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '20px',
};

const titleContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '5px',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '2rem',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
  fontWeight: 700,
};

const subtitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.9rem',
  color: '#666',
  fontWeight: 400,
};

const navStyle: React.CSSProperties = {
  display: 'flex',
  gap: '20px',
  alignItems: 'center',
};

const navLinkStyle: React.CSSProperties = {
  textDecoration: 'none',
  color: '#333',
  fontSize: '1rem',
  fontWeight: 500,
  padding: '10px 15px',
  borderRadius: '8px',
  transition: 'all 0.3s ease',
  position: 'relative',
  overflow: 'hidden',
};

const errorBannerStyle: React.CSSProperties = {
  background: '#fff3cd',
  color: '#856404',
  padding: '10px 20px',
  textAlign: 'center',
  fontSize: '0.9rem',
  borderTop: '1px solid #ffeeba',
};

export default Header;