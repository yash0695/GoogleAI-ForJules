
import React from 'react';
import UserProfileMenu from './UserProfileMenu';

interface HeaderProps {
  title: string;
  children?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, children }) => {
  return (
    <header className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold text-text-primary">{title}</h1>
      <div className="flex items-center gap-4">
        {children}
        <UserProfileMenu />
      </div>
    </header>
  );
};

export default Header;