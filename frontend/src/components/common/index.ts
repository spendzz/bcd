import React from 'react'
import clsx from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  loading?: boolean
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  className,
  children,
  disabled,
  ...props
}) => {
  const baseStyles = 'font-semibold rounded-full transition-colors duration-200 flex items-center justify-center gap-2'

  const variants = {
    primary: 'bg-white text-black hover:bg-gray-100 disabled:bg-gray-300',
    secondary: 'bg-dark-100 text-white hover:bg-dark-200 border border-dark-300 disabled:opacity-50',
    accent: 'bg-accent text-black hover:brightness-110 disabled:opacity-50',
    ghost: 'text-white hover:bg-dark-200 disabled:opacity-50',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  return (
    <button
      className={clsx(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        (loading || disabled) && 'opacity-60 cursor-not-allowed',
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  )
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Input: React.FC<InputProps> = ({ label, error, helperText, className, ...props }) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium mb-2 text-white">{label}</label>}
      <input
        className={clsx(
          'w-full bg-dark-50 text-white px-4 py-3 rounded-lg border border-dark-300 focus:border-accent focus:outline-none transition-colors duration-200 placeholder:text-dark-400',
          error && 'border-red-500 focus:border-red-500',
          className,
        )}
        {...props}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      {helperText && <p className="text-dark-400 text-sm mt-1">{helperText}</p>}
    </div>
  )
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'interactive'
}

export const Card: React.FC<CardProps> = ({ variant = 'default', className, children, ...props }) => {
  return (
    <div
      className={clsx(
        'bg-dark-100 rounded-2xl p-6 border border-dark-300',
        variant === 'interactive' && 'hover:border-dark-400 transition-colors duration-200 cursor-pointer',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'danger' | 'warning' | 'info'
  size?: 'sm' | 'md'
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'info', size = 'md', className, children, ...props }) => {
  const variants = {
    success: 'bg-accent text-black',
    danger: 'bg-red-500 text-white',
    warning: 'bg-yellow-500 text-black',
    info: 'bg-blue-500 text-white',
  }

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  }

  return (
    <span className={clsx('font-semibold rounded-full', variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  )
}

interface TabsProps {
  tabs: Array<{ label: string; value: string }>
  activeTab: string
  onChange: (value: string) => void
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="flex gap-4 rounded-full bg-dark-100 p-1 w-full">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={clsx(
            'flex-1 px-6 py-3 rounded-full font-semibold transition-all duration-200',
            activeTab === tab.value ? 'bg-dark-200 text-white' : 'text-dark-400 hover:text-white',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
