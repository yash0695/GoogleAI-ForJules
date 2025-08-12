
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'warn';
  children: React.ReactNode;
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  children, 
  className = '', 
  isLoading = false,
  disabled,
  ...props 
}) => {
  const baseStyles = 'px-4 py-2 rounded-md font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:shadow-md';
  
  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-green-600 focus:ring-primary',
    secondary: 'border border-primary text-primary bg-transparent hover:bg-primary/10 focus:ring-primary',
    accent: 'bg-accent text-text-primary hover:bg-orange-500 focus:ring-accent',
    warn: 'border border-error text-error bg-transparent hover:bg-error/10 focus:ring-error',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <img src="/loader.gif" alt="" className="h-5 w-5" />}
      {children}
    </button>
  );
};

export default Button;