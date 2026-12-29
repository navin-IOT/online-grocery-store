import React from 'react';
import appLogoImg from '../../assets/images/frutgo_app_logo_1786091530331.jpg';
import { useApp } from '../../context/AppContext';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({ 
  size = 'md', 
  className = '',
  showText = false 
}) => {
  const { storeConfig } = useApp();
  const sizeClasses = {
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-14 h-14 rounded-2xl',
    xl: 'w-24 h-24 rounded-3xl'
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`${sizeClasses[size]} overflow-hidden shadow-sm border border-[#e5e2e1] bg-white flex items-center justify-center shrink-0 p-0.5`}>
        <img
          src={storeConfig.brand.logoImage || appLogoImg}
          alt={`${storeConfig.brand.name} Logo`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-md"
        />
      </div>
      {showText && (
        <div>
          <span className="font-extrabold text-lg text-[#006a3b] tracking-tight block leading-tight">
            {storeConfig.brand.name}
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-[#3f4941] uppercase block">
            {storeConfig.brand.tagline}
          </span>
        </div>
      )}
    </div>
  );
};
