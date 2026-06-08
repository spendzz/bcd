import React, { useState } from 'react'
import { Header, BottomNavigation, MobileContainer } from '../layout'
import { Tabs, Card, Button } from '../common'
import { getMerchantInfo } from '../../utils/helpers'

export const MySpendzPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('transactions')

  const transactions = [
    {
      id: 1,
      merchant: 'Zomato',
      amount: -1200,
      stock: 'Eternal Ltd.',
      price: '₹242.65',
      youReturn: '+2.45%',
      momReturn: '+5.67%',
      date: 'Yesterday',
    },
    {
      id: 2,
      merchant: 'Paytm',
      amount: 16000,
      stock: 'One 97 Comm.',
      price: '₹1,023.40',
      youReturn: '+8.75%',
      momReturn: '+12.34%',
      date: 'Today',
    },
    {
      id: 3,
      merchant: 'BookMyShow',
      amount: -1200,
      stock: 'PVR INOX',
      price: '₹1,456.10',
      youReturn: '-1.25%',
      momReturn: '+3.21%',
      date: 'Yesterday',
    },
    {
      id: 4,
      merchant: 'Airtel Bill',
      amount: -300,
      stock: 'Bharti Airtel',
      price: '₹890.50',
      youReturn: '+4.12%',
      momReturn: '+6.78%',
      date: 'Today',
    },
  ]

  const brokers = [
    { name: 'Zerodha', icon: '//', connected: true },
    { name: 'Angel One', icon: '^', connected: false },
    { name: 'Dhan', icon: '◻', connected: false },
    { name: 'Groww', icon: '◉', connected: false },
  ]

  return (
    <MobileContainer>
      <div className="flex flex-col h-screen pb-24">
        <Header title="my spendzz" />

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 space-y-6">
            {/* Subtitle */}
            <div className="space-y-2">
              <p className="text-gray-400 text-sm">Mission to map your transactions with stocks listed in Indian market.</p>
            </div>

            {/* Tabs */}
            <Tabs
              tabs={[
                { label: 'Transactions', value: 'transactions' },
                { label: 'Holdings', value: 'holdings' },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />

            {activeTab === 'transactions' ? (
              <>
                {/* Broker Connection */}
                <Card className="space-y-4">
                  <h3 className="font-bold text-white">Connect your broker to start investing</h3>
                  <p className="text-sm text-gray-400">Secure · Fast · Seamless</p>
                  <Button variant="primary" size="lg" fullWidth>
                    Connect Broker →
                  </Button>

                  <div className="grid grid-cols-4 gap-3 mt-4">
                    {brokers.map((broker) => (
                      <div key={broker.name} className="text-center">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 text-lg font-bold transition-colors ${
                            broker.connected
                              ? 'bg-blue-500 text-white'
                              : 'bg-dark-200 text-dark-400'
                          }`}
                        >
                          {broker.icon}
                        </div>
                        <p className="text-xs font-semibold text-white">{broker.name}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Transactions List */}
                {transactions.map((tx) => {
                  const merchant = getMerchantInfo(tx.merchant)
                  return (
                    <Card key={tx.id} variant="interactive" className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                            style={{ backgroundColor: merchant.color }}
                          >
                            {tx.merchant.substring(0, 1)}
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-white">{tx.merchant}</p>
                            <p className="text-sm text-dark-400">{tx.date}</p>
                          </div>
                        </div>
                        <Button variant="secondary" size="sm">
                          Invest
                        </Button>
                      </div>

                      <div className="flex justify-between text-sm gap-4">
                        <div>
                          <p className="text-xs text-dark-400">Amount</p>
                          <p
                            className={`font-semibold ${
                              tx.amount > 0 ? 'text-accent' : 'text-red-500'
                            }`}
                          >
                            {tx.amount > 0 ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-dark-300 pt-3 space-y-2">
                        <div className="grid grid-cols-4 gap-2 text-xs">
                          <div>
                            <p className="text-dark-400">Mapped Stock</p>
                            <p className="font-semibold text-white">{tx.stock}</p>
                          </div>
                          <div>
                            <p className="text-dark-400">LTP</p>
                            <p className="font-semibold text-white">{tx.price}</p>
                          </div>
                          <div>
                            <p className="text-dark-400">You Return</p>
                            <p className="font-semibold text-accent">{tx.youReturn}</p>
                          </div>
                          <div>
                            <p className="text-dark-400">MoM Return</p>
                            <p className="font-semibold text-accent">{tx.momReturn}</p>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </>
            ) : (
              <Card className="text-center py-8">
                <p className="text-gray-400">No holdings yet. Connect a broker to get started.</p>
              </Card>
            )}
          </div>
        </div>
      </div>

      <BottomNavigation />
    </MobileContainer>
  )
}
