
import React from 'react';

const Spinner: React.FC = () => {
  return (
    <div className="flex items-center space-x-2">
      <div className="w-3 h-3 rounded-full bg-amber-400 animate-pulse [animation-delay:-0.3s]"></div>
      <div className="w-3 h-3 rounded-full bg-amber-400 animate-pulse [animation-delay:-0.15s]"></div>
      <div className="w-3 h-3 rounded-full bg-amber-400 animate-pulse"></div>
      <span className="text-sm text-slate-400 ml-2 font-serif">El Maestro está pensando...</span>
    </div>
  );
};

export default Spinner;
