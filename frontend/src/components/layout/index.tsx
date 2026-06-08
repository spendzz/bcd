import React from 'react'
import { Bell, Home, TrendingUp, Wallet, User } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import clsx from 'clsx'

interface HeaderProps {
  title?: string
  showNotification?: boolean
  onNotificationClick?: () => void
  profileImage?: string
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showNotification = false,
  onNotificationClick,
  profileImage,
}) => {
  const navigate = useNavigate()

  return (
    <header className="bg-dark-0 px-6 pt-4 pb-6 flex items-center justify-between gap-4">
      <div className="flex-1">
        {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
      </div>
      <div className="flex items-center gap-3">
        {profileImage && (
          <button
            onClick={() => navigate('/profile')}
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-dark-300 hover:border-accent transition-colors"
          >
            <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
          </button>
        )}
        {showNotification && (
          <button
            onClick={onNotificationClick}
            className="w-10 h-10 rounded-full bg-dark-100 border border-dark-300 flex items-center justify-center hover:border-accent transition-colors"
          >
            <Bell size={20} />
          </button>
        )}
      </div>
    </header>
  )
}

export const BottomNavigation: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const tabs = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Invest', path: '/invest', icon: TrendingUp },
    { label: 'My Spendzz', path: '/spendzz', icon: Wallet },
    { label: 'Profile', path: '/profile', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-dark-0 border-t border-dark-300 px-6 py-3">
      <div className="max-w-md mx-auto grid grid-cols-4 gap-4">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = location.pathname === tab.path
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={clsx(
                'flex flex-col items-center justify-center gap-1 py-2 transition-colors duration-200',
                isActive ? 'text-accent' : 'text-dark-400 hover:text-white',
              )}
            >
              <Icon size={24} />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export const MobileContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-dark-0 flex items-center justify-center">
      <div className="w-full max-w-md bg-dark-0 flex flex-col">
        {children}
      </div>
    </div>
  )
}
