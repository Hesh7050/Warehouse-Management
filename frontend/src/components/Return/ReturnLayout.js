import React from 'react';
import ReturnsNav from '../ReturnsNav/ReturnsNav';
import './ReturnLayout.css';

function ReturnLayout({ children }) {
  return (
    <div className="return-layout">
      <ReturnsNav />
      <div className="return-content">
        {children}
      </div>
    </div>
  );
}

export default ReturnLayout;
