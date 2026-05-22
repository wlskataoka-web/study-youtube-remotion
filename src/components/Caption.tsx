import React from 'react';

export const Caption: React.FC<{children: React.ReactNode; className?: string}> = ({children, className}) => {
  return <div className={`study-caption${className ? ` ${className}` : ''}`}>{children}</div>;
};
