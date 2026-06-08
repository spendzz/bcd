# Spendzz Frontend - React TypeScript

A modern, responsive mobile-first fintech wallet frontend built with React 18, TypeScript, and Tailwind CSS. Fully integrated with the Spring Boot backend API.

## 🚀 Features

- **Dashboard (Home)**: Real-time wallet balance, recent transactions, quick contacts
- **Send Money**: Secure balance transfers with form validation and error handling
- **Invest**: Browse investment opportunities and insurance options
- **My Spendzz**: Track transactions mapped to Indian stocks
- **Profile**: User profile, QR code, account settings
- **Dark Theme**: Modern dark UI matching the design specifications
- **Real-time Backend Integration**: Connected to Spendzz Java backend

## 📋 Tech Stack

- **React 18** - UI Library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **React Router v6** - Navigation
- **Axios** - HTTP client
- **Lucide React** - Icons
- **QRCode.react** - QR code generation

## 🛠 Setup & Installation

### Prerequisites

- Node.js 18+ or latest LTS
- npm or yarn package manager
- Backend running at `http://localhost:8080/spendzz`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file (if not exists)
cp .env.local .env.local

# Update backend URL if needed
# Edit .env.local and set VITE_API_URL
```

### Development

```bash
# Start development server
npm run dev

# Server runs at http://localhost:3000
# Auto-reload enabled on file changes
```

### Build

```bash
# Create production build
npm run build

# Output goes to dist/

# Preview production build
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   └── index.ts          # Button, Input, Card, Badge, Tabs
│   │   └── layout/
│   │       └── index.tsx          # Header, BottomNavigation, MobileContainer
│   ├── pages/
│   │   ├── HomePage.tsx           # Dashboard/Home screen
│   │   ├── TransferPage.tsx       # Send money screen
│   │   ├── InvestPage.tsx         # Investment screen
│   │   ├── MySpendzPage.tsx       # Transaction mapping screen
│   │   └── ProfilePage.tsx        # User profile screen
│   ├── hooks/
│   │   └── useWallet.ts           # Wallet and transfer hooks
│   ├── services/
│   │   └── api.ts                 # API client with types
│   ├── utils/
│   │   └── helpers.ts             # Utility functions
│   ├── App.tsx                    # Main app with routing
│   ├── main.tsx                   # React entry point
│   └── index.css                  # Global styles
├── index.html                     # HTML template
├── vite.config.ts                # Vite configuration
├── tailwind.config.ts            # Tailwind configuration
├── postcss.config.js             # PostCSS configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies
└── .env.local                    # Environment variables
```

## 🎨 Design System

### Colors

- **Background**: `#000000` (Dark Black)
- **Card**: `#1a1d2e` (Dark Navy)
- **Accent**: `#61DA0F` (Lime Green)
- **Text**: `#FFFFFF` (White)
- **Secondary Text**: `#888888` (Gray)

### Components

All reusable components are in `src/components/common/`:
- `Button` - Multiple variants (primary, secondary, accent, ghost)
- `Input` - Text input with validation
- `Card` - Rounded container with border
- `Badge` - Status/tag components
- `Tabs` - Tab navigation

### Layout

- `Header` - Top navigation with profile/notifications
- `BottomNavigation` - Mobile-style bottom tabs
- `MobileContainer` - Responsive mobile viewport

## 🔌 API Integration

### Wallet API

```typescript
// Get wallet balance
const wallet = await walletAPI.getWallet(userId)

// Create new wallet
const newWallet = await walletAPI.createWallet(userId, 'INR', 10000)

// Transfer money
const result = await walletAPI.transfer({
  senderUserId: 'user1',
  receiverUserId: 'user2',
  amount: 500,
  currency: 'INR',
  description: 'Payment for Zomato'
})
```

### Using Hooks

```typescript
// In a component
const { wallet, loading, error, fetchWallet } = useWallet('user_id')

// Use transfer hook
const { transfer, loading, error, success } = useTransfer()

await transfer('sender_id', 'receiver_id', 1000)
```

## 🎯 Features & Functionality

### Home Page
- ✅ Display real wallet balance from backend
- ✅ Show currency (INR)
- ✅ Recent activity list with transactions
- ✅ Quick access contacts
- ✅ Send money button
- ✅ Request money button

### Transfer Page
- ✅ Amount input with validation
- ✅ Recipient selection
- ✅ Quick amount presets (₹100, ₹500, ₹1K, ₹5K, ₹10K)
- ✅ Numeric keypad
- ✅ Send confirmation
- ✅ Error handling & messages
- ✅ Success feedback

### Invest Page
- ✅ Tab navigation (Explore/Portfolio)
- ✅ Insurance options (Health, Life, Vehicles)
- ✅ Investment categories
- ✅ Featured investments list

### My Spendzz Page
- ✅ Transaction history
- ✅ Stock mapping visualization
- ✅ Broker connection UI
- ✅ Return calculations
- ✅ Transaction details with metrics

### Profile Page
- ✅ User information display
- ✅ QR code generation
- ✅ Account settings menu
- ✅ Statistics (transactions, total sent/received)
- ✅ Sign out button

## 📱 Mobile First

The application is designed for mobile devices (375px - 768px width). It includes:
- Responsive layout
- Touch-friendly buttons (min 44x44px)
- Safe area padding
- Mobile viewport meta tags
- iOS web app support

## 🔒 Security

- Type-safe API calls with TypeScript
- Input validation on transfers
- Error boundary handling
- Secure token storage ready
- Environment variables for API URLs
- CORS-aware API client

## 🧪 Testing

```bash
# Type checking
npm run type-check

# Build verification
npm run build
```

## 🚀 Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

### Environment Variables for Production

```env
VITE_API_URL=https://api.spendzz.com/spendzz
```

## 📝 Available Scripts

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run type-check   # Run TypeScript type check
```

## 🐛 Troubleshooting

### Backend Connection Issues

```bash
# Verify backend is running
curl http://localhost:8080/spendzz/actuator/health

# Check CORS settings in backend
# Ensure frontend URL is whitelisted
```

### API Errors

- **404**: Wallet not found - create wallet first via POST /api/v1/wallets
- **429**: Rate limit exceeded - wait before retrying
- **400**: Validation error - check amount, currency, user IDs

### Port Already in Use

```bash
# Kill process on port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
npm run dev -- --port 3001
```

## 📚 Documentation

- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Guide](https://vitejs.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Test locally
4. Submit pull request

## 📄 License

Proprietary - Spendzz Inc.

## 🆘 Support

For issues or questions:
- Check API documentation
- Review backend logs
- Test with Postman/curl
- Check browser console for errors
