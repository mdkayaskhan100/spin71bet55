import React, { useState, useEffect, useRef } from 'react';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  placeholder?: string;
  containerClassName?: string;
}

const LazyImage: React.FC<LazyImageProps> = ({ 
  src, 
  alt, 
  className, 
  placeholder, 
  containerClassName = "",
  ...props 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (imgRef.current) {
            observer.unobserve(imgRef.current);
          }
        }
      },
      {
        rootMargin: '200px', // Load well before they come into view
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current);
      }
    };
  }, []);

  return (
    <div 
      ref={imgRef} 
      className={`relative overflow-hidden ${containerClassName}`}
    >
      {isVisible ? (
        <img
          src={src}
          alt={alt}
          className={`${className || ''} transition-opacity duration-500`}
          {...props}
        />
      ) : (
        <div className={`w-full h-full bg-neutral-800/50 animate-pulse flex items-center justify-center ${className || ''}`}>
          {placeholder ? (
            <img src={placeholder} alt="Loading..." className="w-1/2 h-1/2 object-contain opacity-20" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-white/5 to-transparent" />
          )}
        </div>
      )}
    </div>
  );
};

export default LazyImage;
