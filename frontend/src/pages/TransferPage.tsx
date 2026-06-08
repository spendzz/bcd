import React, { useState } from 'react'
import { ArrowLeft, Settings } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Input, Card } from '../common'
import { BottomNavigation, MobileContainer } from '../layout'
import { useTransfer, useWallet } from '../../hooks/useWallet'
import { validateAmount } from '../../utils/helpers'

const DEFAULT_SENDER = 'user_john_001'

export const TransferPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { transfer: performTransfer, loading, error, success } = useTransfer()
  const { wallet } = useWallet(DEFAULT_SENDER)

  const [amount, setAmount] = useState('')
  const [recipient, setRecipient] = useState(searchParams.get('recipient') || '')
  const [amountError, setAmountError] = useState('')

  const PRESET_AMOUNTS = [100, 500, 1000, 5000, 10000]

  const handleAmountChange = (value: string) => {
    setAmount(value)
    setAmountError('')
  }

  const handleAmountPress = (num: number) => {
    setAmount(String(num))
    setAmountError('')
  }

  const handleTransfer = async () => {
    const validation = validateAmount(amount)
    if (!validation.valid) {
      setAmountError(validation.error)
      return
    }

    if (!recipient) {
      setAmountError('Please select a recipient')
      return
    }

    try {
      await performTransfer(DEFAULT_SENDER, recipient, parseFloat(amount))
      if (success) {
        setTimeout(() => {
          navigate('/')
        }, 1500)
      }
    } catch (err) {
      setAmountError('Transfer failed. Please try again.')
    }
  }

  return (
    <MobileContainer>
      <div className="flex flex-col h-screen pb-24">
        {/* Header */}
        <div className="bg-dark-0 px-6 pt-4 pb-6 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-dark-100 border border-dark-300 flex items-center justify-center hover:border-accent transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-white">Sent To</h1>
          <button className="w-10 h-10 rounded-full bg-dark-100 border border-dark-300 flex items-center justify-center hover:border-accent transition-colors">
            <Settings size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Amount Display */}
          <div className="text-center space-y-4">
            <p className="text-6xl font-bold text-white font-mono">₹{amount || '0'},00</p>
          </div>

          {/* Recipient Selection */}
          <div className="space-y-3">
            <Card variant="interactive" className="flex items-center justify-between py-4 px-6">
              <div>
                <p className="font-semibold text-white">{recipient || 'Select Recipient'}</p>
                <p className="text-sm text-dark-400">2766 •••• •••</p>
              </div>
              <div className="text-gray-400">›</div>
            </Card>
          </div>

          {/* Quick Amounts */}
          <div className="space-y-2">
            <p className="text-sm text-dark-400">Quick amounts</p>
            <div className="grid grid-cols-5 gap-2">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  onClick={() => handleAmountPress(preset)}
                  className={`py-2 px-3 rounded-lg font-semibold text-sm transition-colors ${
                    amount === String(preset)
                      ? 'bg-accent text-black'
                      : 'bg-dark-100 text-white hover:bg-dark-200'
                  }`}
                >
                  ₹{(preset / 1000).toFixed(0)}K
                </button>
              ))}
            </div>
          </div>

          {/* Manual Amount Input */}
          <div className="space-y-2">
            <Input
              type="number"
              placeholder="Enter custom amount"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              error={amountError}
            />
          </div>

          {/* Total Balance */}
          <div className="bg-dark-100 rounded-full px-4 py-3 text-center">
            <span className="text-dark-400">Total Balance: </span>
            <span className="font-bold text-white">
              ₹{wallet?.balance.toLocaleString('en-IN') || '0'}
            </span>
          </div>

          {/* Recipient List */}
          <div className="space-y-3">
            <p className="text-sm text-dark-400">Recent Recipients</p>
            {['Mom', 'Anya', 'Samantha'].map((name) => (
              <Card
                key={name}
                variant="interactive"
                className="flex items-center justify-between py-4 px-6"
                onClick={() => setRecipient(name.toLowerCase())}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-dark-200" />
                  <p className="font-semibold text-white">{name}</p>
                </div>
                <div className="text-gray-400">›</div>
              </Card>
            ))}
          </div>

          {/* Error Message */}
          {error && <p className="text-red-500 text-center">{error}</p>}

          {/* Success Message */}
          {success && (
            <div className="bg-accent rounded-lg p-4 text-center text-black font-semibold">
              Transfer successful! 🎉
            </div>
          )}

          {/* Transfer Button */}
          <Button
            variant="accent"
            size="lg"
            fullWidth
            onClick={handleTransfer}
            loading={loading}
            disabled={!amount || !recipient}
          >
            {loading ? 'Processing...' : 'Send Money'}
          </Button>
        </div>
      </div>

      <BottomNavigation />
    </MobileContainer>
  )
}
