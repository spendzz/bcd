export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  const currencySymbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
  }

  const symbol = currencySymbols[currency] || currency

  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export const formatCurrencyShort = (amount: number, currency: string = 'INR'): string => {
  const currencySymbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
  }

  const symbol = currencySymbols[currency] || currency

  if (amount >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(1)}M`
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`
  }
  return `${symbol}${amount.toFixed(0)}`
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }

  return date.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  })
}

export const formatTime = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const formatBalance = (amount: number): string => {
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M`
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}K`
  }
  return amount.toFixed(0)
}

export const getMerchantInfo = (
  merchantName: string,
): { color: string; initials: string; icon?: string } => {
  const merchants: Record<string, { color: string; icon: string }> = {
    zomato: { color: '#EF4F5F', icon: '🍔' },
    paytm: { color: '#0066FF', icon: '📱' },
    bookmyshow: { color: '#FF6B35', icon: '🎬' },
    airtel: { color: '#FF0000', icon: '📡' },
    uber: { color: '#000000', icon: '🚗' },
    amazon: { color: '#FF9900', icon: '📦' },
    flipkart: { color: '#0066FF', icon: '🛍️' },
    swiggy: { color: '#F46837', icon: '🍽️' },
  }

  const lowerName = merchantName.toLowerCase()
  const merchant = merchants[lowerName] || {
    color: '#808080',
    icon: '💳',
  }

  return {
    ...merchant,
    initials: merchantName.substring(0, 2).toUpperCase(),
  }
}

export const generateTransactionId = (): string => {
  return `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`
}

export const validateAmount = (amount: string): { valid: boolean; error?: string } => {
  const num = parseFloat(amount)

  if (isNaN(num)) {
    return { valid: false, error: 'Invalid amount' }
  }
  if (num <= 0) {
    return { valid: false, error: 'Amount must be greater than 0' }
  }
  if (num > 99999999.99) {
    return { valid: false, error: 'Amount exceeds maximum limit' }
  }

  return { valid: true }
}

export const SAMPLE_CONTACTS = [
  { name: 'Mom', amount: 5000, id: 'mom', image: 'https://via.placeholder.com/80' },
  { name: 'Anya', amount: 300, id: 'anya', image: 'https://via.placeholder.com/80' },
  { name: 'Samantha Jones', amount: 2000, id: 'samantha', image: 'https://via.placeholder.com/80' },
  { name: 'Rahul', amount: 1500, id: 'rahul', image: 'https://via.placeholder.com/80' },
  { name: 'Priya', amount: 800, id: 'priya', image: 'https://via.placeholder.com/80' },
]

export const SAMPLE_TRANSACTIONS = [
  {
    id: 1,
    merchant: 'Zomato',
    amount: -1200,
    date: new Date(Date.now() - 86400000),
    status: 'completed',
  },
  {
    id: 2,
    merchant: 'Paytm',
    amount: 16000,
    date: new Date(),
    status: 'completed',
  },
  {
    id: 3,
    merchant: 'BookMyShow',
    amount: -1200,
    date: new Date(Date.now() - 86400000),
    status: 'completed',
  },
  {
    id: 4,
    merchant: 'Airtel Bill',
    amount: -300,
    date: new Date(),
    status: 'completed',
  },
]
