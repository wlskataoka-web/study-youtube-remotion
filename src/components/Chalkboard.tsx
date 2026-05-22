import React from 'react';
import './chalkboard.css';

export const Chalkboard: React.FC<{children: React.ReactNode; className?: string}> = ({children, className}) => {
  return (
    <div className={`shared-chalkboard${className ? ` ${className}` : ''}`}>
      <div className="shared-chalkboard-surface">
        <div className="shared-chalk-content">{children}</div>
        <div className="shared-chalk-tray">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
};
