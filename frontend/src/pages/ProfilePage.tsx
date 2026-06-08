import React from 'react'
import { Settings, HelpCircle, Lock, LogOut } from 'lucide-react'
import QRCode from 'qrcode.react'
import { Header, BottomNavigation, MobileContainer } from '../layout'
import { Card, Button } from '../common'

export const ProfilePage: React.FC = () => {
  const userProfile = {
    name: 'Nishant Kumar',
    username: '@nishant_spendzz',
    avatar: 'https://via.placeholder.com/120',
    upiId: 'upi@spendzz',
  }

  const menuItems = [
    { label: 'Account Settings', icon: Settings, onClick: () => {} },
    { label: 'Support', icon: HelpCircle, onClick: () => {} },
    { label: 'Privacy', icon: Lock, onClick: () => {} },
  ]

  return (
    <MobileContainer>
      <div className="flex flex-col h-screen pb-24">
        <Header title="Profile" />

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 space-y-6">
            {/* Profile Card */}
            <Card className="text-center space-y-4">
              <div className="w-24 h-24 rounded-full overflow-hidden mx-auto border-4 border-accent">
                <img src={userProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">{userProfile.name}</h2>
                <p className="text-gray-400">{userProfile.username}</p>
              </div>
            </Card>

            {/* QR Code Card */}
            <Card className="flex flex-col items-center space-y-4">
              <p className="text-white font-semibold">My Spendzz QR Code</p>
              <div className="bg-white p-4 rounded-lg">
                <QRCode value={userProfile.upiId} size={200} level="H" includeMargin={true} />
              </div>
              <p className="text-sm text-gray-400 text-center">Scan to send money instantly</p>
            </Card>

            {/* Menu Items */}
            <div className="space-y-3">
              {menuItems.map((item, i) => {
                const Icon = item.icon
                return (
                  <Card
                    key={i}
                    variant="interactive"
                    className="flex items-center justify-between"
                    onClick={item.onClick}
                  >
                    <div className="flex items-center gap-4">
                      <Icon size={24} className="text-gray-400" />
                      <span className="font-semibold text-white">{item.label}</span>
                    </div>
                    <span className="text-gray-400">›</span>
                  </Card>
                )
              })}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Transactions', value: '24' },
                { label: 'Total Sent', value: '₹45K' },
                { label: 'Total Received', value: '₹86K' },
              ].map((stat, i) => (
                <Card key={i} className="text-center space-y-2">
                  <p className="text-sm text-gray-400">{stat.label}</p>
                  <p className="text-lg font-bold text-white">{stat.value}</p>
                </Card>
              ))}
            </div>

            {/* Logout Button */}
            <Button variant="secondary" size="lg" fullWidth className="mt-4">
              <LogOut size={20} />
              Sign Out
            </Button>

            {/* Terms */}
            <p className="text-xs text-gray-500 text-center">
              Terms & Conditions | Privacy Policy
            </p>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </MobileContainer>
  )
}
