import React from 'react';

const KPICard = ({ title, value, subtext, icon: Icon, colorClass }) => {
  return (
    <div className={`kpi-card relative overflow-hidden bg-gradient-to-br ${colorClass} rounded-lg sm:rounded-xl md:rounded-2xl shadow-lg p-3 sm:p-4 md:p-6 hover:shadow-xl transition-all hover:scale-105`}>
      <div className="relative z-10">
        <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-1">
          {value}
        </p>
        <p className="text-[10px] sm:text-xs md:text-sm text-white/90 font-medium leading-tight">
          {title}
        </p>
        
        <div className="flex items-center gap-1 mt-2 sm:mt-3 md:mt-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-1">
            <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white" />
          </div>
          <span className="text-[9px] sm:text-[10px] md:text-xs text-white/80">Active</span>
        </div>
      </div>
      
      <div className="absolute -right-3 sm:-right-4 md:-right-6 -bottom-3 sm:-bottom-4 md:-bottom-6 opacity-10">
        <Icon className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 text-white" />
      </div>
    </div>
  );
};

export default KPICard;