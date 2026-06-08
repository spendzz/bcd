import React, { useState, useEffect } from 'react'
import { Send, Download, Share2, TrendingUp } from 'lucide-react'
import { Header, BottomNavigation, MobileContainer } from '../layout'
import { Button, Card } from '../common'
import { formatCurrency, getMerchantInfo, SAMPLE_TRANSACTIONS } from '../../utils/helpers'
import { useWallet } from '../../hooks/useWallet'
import { useNavigate } from 'react-router-dom'

const DEFAULT_USER_ID = 'user_john_001'

export const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [userId, setUserId] = useState(DEFAULT_USER_ID)
  const { wallet, loading, error, fetchWallet } = useWallet(userId)
  const [profileImage] = useState('https://via.placeholder.com/80')

  useEffect(() => {
    fetchWallet(userId)
  }, [userId])

  const recentContacts = [
    { name: 'Mom', amount: 5000, image: 'https://via.placeholder.com/80' },
    { name: 'Anya', amount: 300, image: 'https://via.placeholder.com/80' },
  ]

  return (
    <MobileContainer>
      <div className="flex flex-col h-screen pb-24">
        <Header title="Hi Nishant!" showNotification={true} profileImage={profileImage} />

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 space-y-6">
            {/* Greeting Section */}
            <div className="space-y-2">
              <p className="text-gray-400">Welcome to your wallet</p>
            </div>

            {/* Balance Section */}
            {loading ? (
              <div className="text-center py-8">Loading wallet...</div>
            ) : error ? (
              <div className="text-red-500 text-center py-8">{error}</div>
            ) : wallet ? (
              <>
                <div className="space-y-4">
                  <div className="inline-block px-4 py-2 rounded-full bg-dark-100 border border-dark-300">
                    <span className="text-sm font-semibold text-dark-400">💹 {wallet.currency}</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-6xl font-bold text-white font-mono">
                      ₹{wallet.balance.toLocaleString('en-IN')}
                    </p>
                    <p className="text-2xl font-bold text-accent">↗ +257%</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="bg-gray-100 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={() => navigate('/transfer')}
                      className="flex-1 bg-white rounded-full py-3 px-4 flex items-center justify-center gap-2 font-semibold text-black hover:bg-gray-200 transition-colors"
                    >
                      <Send size={20} />
                      Send
                    </button>
                    <button className="w-16 h-16 rounded-full bg-black flex items-center justify-center hover:bg-gray-800 transition-colors">
                      <Share2 size={24} className="text-white" />
                    </button>
                    <button className="flex-1 bg-white rounded-full py-3 px-4 flex items-center justify-center gap-2 font-semibold text-black hover:bg-gray-200 transition-colors">
                      <Download size={20} />
                      Request
                    </button>
                  </div>
                </div>

                {/* Send Again Section */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white">Send Again</h3>
                  <div className="grid grid-cols-5 gap-3">
                    {recentContacts.map((contact, i) => (
                      <div
                        key={i}
                        className="space-y-2 text-center hover:opacity-80 transition-opacity cursor-pointer"
                        onClick={() =>
                          navigate(`/transfer?recipient=${contact.name.toLowerCase()}`)
                        }
                      >
                        <div className="w-16 h-16 rounded-full overflow-hidden mx-auto border-2 border-dark-300 hover:border-accent transition-colors">
                          <img src={contact.image} alt={contact.name} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-sm font-semibold text-white">{contact.name}</p>
                        <p className="text-xs text-dark-400">₹{contact.amount.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white">Recent Activity</h3>

                  <Card variant="interactive" className="relative">
                    <div className="absolute top-4 right-4 bg-dark-200 rounded-full px-4 py-2 text-sm font-semibold">
                      13 Jun 2026
                    </div>
                    <div className="space-y-2">
                      <p className="text-gray-400 text-sm">₹4,650 spent</p>
                      <div className="inline-block px-3 py-1 bg-accent rounded-full text-black text-xs font-semibold">
                        Very high
                      </div>
                    </div>
                  </Card>

                  {SAMPLE_TRANSACTIONS.map((tx) => {
                    const merchant = getMerchantInfo(tx.merchant)
                    return (
                      <Card key={tx.id} variant="interactive" className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                            style={{ backgroundColor: merchant.color }}
                          >
                            {tx.merchant.substring(0, 1)}
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-white">{tx.merchant}</p>
                            <p className="text-sm text-dark-400">
                              {tx.date.toLocaleDateString('en-IN', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-bold text-lg ${
                              tx.amount > 0 ? 'text-accent' : 'text-red-500'
                            }`}
                          >
                            {tx.amount > 0 ? '+' : '-'}
                            ₹{Math.abs(tx.amount).toLocaleString()}
                          </p>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <BottomNavigation />
    </MobileContainer>
  )
}
