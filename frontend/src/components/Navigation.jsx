import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Zap } from 'lucide-react';

const Navigation = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="nav">
      <div className="nav-content">
        <Link to="/" className="nav-brand">
          <Zap size={32} />
          Energy Ingestion System
        </Link>
        <ul className="nav-links">
          <li>
            <Link to="/" className={`nav-link ${isActive('/')}`}>
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/analytics" className={`nav-link ${isActive('/analytics')}`}>
              Analytics
            </Link>
          </li>
          <li>
            <Link to="/ingestion" className={`nav-link ${isActive('/ingestion')}`}>
              Ingestion
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
