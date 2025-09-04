import React from 'react';

interface FallbackImageProps {
  className?: string;
  alt?: string;
  size?: 'small' | 'medium' | 'large';
}

const FallbackImage: React.FC<FallbackImageProps> = ({ 
  className = '', 
  alt = 'Imagem não disponível',
  size = 'medium' 
}) => {
  const sizeClasses = {
    small: 'w-20 h-20',
    medium: 'w-full h-48',
    large: 'w-full h-64'
  };

  return (
    <div className={`${sizeClasses[size]} ${className} bg-gray-100 flex items-center justify-center rounded-lg`}>
      <div className="text-center">
        <svg 
          className="w-12 h-12 text-gray-400 mx-auto mb-2" 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
        <p className="text-xs text-gray-500 text-center px-2">
          {alt}
        </p>
      </div>
    </div>
  );
};

export default FallbackImage; 