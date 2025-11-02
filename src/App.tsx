import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useCapsuleStore } from './store/useCapsuleStore';
import { LocationMonitor } from './utils/locationMonitor';
import Home from './pages/Home';
import CreateCapsule from './pages/CreateCapsule';
import CapsuleDetail from './pages/CapsuleDetail';
import OpenedCapsules from './pages/OpenedCapsules';
import Header from './components/Header';
import './index.css';

const App: React.FC = () => {
  const { addLoginRecord, setLocation, evaluateAllCapsules } = useCapsuleStore();
  const [locationError, setLocationError] = React.useState<string | null>(null);

  useEffect(() => {
    // 添加今日登录记录
    addLoginRecord();

    // 初始化位置监控
    if (LocationMonitor.isGeolocationAvailable()) {
      const monitor = new LocationMonitor();
      monitor.startMonitoring((location, error) => {
        if (location) {
          setLocation(location);
          setLocationError(null);
        } else if (error) {
          setLocationError(error);
          console.error('Location error:', error);
        }
      });

      return () => {
        monitor.stopMonitoring();
      };
    } else {
      setLocationError('您的浏览器不支持地理位置服务');
    }
  }, [addLoginRecord, setLocation]);

  useEffect(() => {
    // 定期评估所有胶囊（每分钟一次）
    const interval = setInterval(() => {
      evaluateAllCapsules();
    }, 60000);

    // 初始评估
    evaluateAllCapsules();

    return () => clearInterval(interval);
  }, [evaluateAllCapsules]);

  return (
    <Router>
      <div className="app-container">
        <Header locationError={locationError} />
        <div className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<CreateCapsule />} />
            <Route path="/capsule/:id" element={<CapsuleDetail />} />
            <Route path="/opened" element={<OpenedCapsules />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;