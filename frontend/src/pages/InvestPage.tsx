import React, { useState } from 'react'
import { Header, BottomNavigation, MobileContainer } from '../layout'
import { Tabs, Card, Button } from '../common'

export const InvestPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('explore')

  const insuranceOptions = [
    { label: 'Health', icon: '🏥' },
    { label: 'Life', icon: '❤️' },
    { label: 'Vehicles', icon: '🚗' },
  ]

  return (
    <MobileContainer>
      <div className="flex flex-col h-screen pb-24">
        <Header title="Invest" />

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 space-y-6">
            {/* Tabs */}
            <Tabs
              tabs={[
                { label: 'Explore', value: 'explore' },
                { label: 'Portfolio', value: 'portfolio' },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
            />

            {/* Insurance Section */}
            <Card className="space-y-6">
              <h3 className="text-2xl font-bold text-white">Insurance</h3>
              <p className="text-gray-400">what to secure yours and family life?</p>

              <div className="flex gap-3">
                {insuranceOptions.map((option) => (
                  <button
                    key={option.label}
                    className="px-4 py-2 rounded-full bg-dark-200 text-white font-semibold hover:bg-dark-300 transition-colors"
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <Button variant="primary" size="lg" fullWidth>
                let's go →
              </Button>
            </Card>

            {/* Growth Section */}
            <Card className="space-y-4">
              <h3 className="text-2xl font-bold text-white">Growth</h3>
              <p className="text-gray-400">
                Still learning about how spends mapping works and want to grow with us?
              </p>

              <Button variant="primary" size="lg" fullWidth>
                Take a tour →
              </Button>
            </Card>

            {/* Featured Investments */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">Featured</h3>

              {[
                { name: 'Index Funds', return: '+12.5%', change: 'up' },
                { name: 'Blue Chip Stocks', return: '+8.3%', change: 'up' },
                { name: 'Bonds', return: '+3.2%', change: 'up' },
              ].map((investment, i) => (
                <Card key={i} variant="interactive" className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">{investment.name}</p>
                  </div>
                  <p className="font-semibold text-accent">{investment.return}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </MobileContainer>
  )
}
