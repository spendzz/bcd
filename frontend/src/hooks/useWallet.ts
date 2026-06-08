import { useState, useCallback, useEffect } from 'react'
import { Wallet, walletAPI, ApiResponse } from '../services/api'

export interface UseWalletResult {
  wallet: Wallet | null
  loading: boolean
  error: string | null
  fetchWallet: (userId: string) => Promise<void>
  createWallet: (userId: string, currency: string, balance?: number) => Promise<void>
  refetch: () => Promise<void>
}

export const useWallet = (initialUserId?: string): UseWalletResult => {
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState(initialUserId || '')

  const fetchWallet = useCallback(async (userId: string) => {
    if (!userId) {
      setError('User ID is required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await walletAPI.getWallet(userId)
      if (response.data.success) {
        setWallet(response.data.data)
        setCurrentUserId(userId)
      } else {
        setError(response.data.message)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch wallet'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  const createWallet = useCallback(async (userId: string, currency: string, balance?: number) => {
    setLoading(true)
    setError(null)

    try {
      const response = await walletAPI.createWallet(userId, currency, balance)
      if (response.data.success) {
        setWallet(response.data.data)
        setCurrentUserId(userId)
      } else {
        setError(response.data.message)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create wallet'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const refetch = useCallback(async () => {
    if (currentUserId) {
      await fetchWallet(currentUserId)
    }
  }, [currentUserId, fetchWallet])

  useEffect(() => {
    if (initialUserId) {
      fetchWallet(initialUserId)
    }
  }, [initialUserId])

  return {
    wallet,
    loading,
    error,
    fetchWallet,
    createWallet,
    refetch,
  }
}

export interface UseTransferResult {
  loading: boolean
  error: string | null
  success: boolean
  transfer: (senderUserId: string, receiverUserId: string, amount: number) => Promise<void>
  reset: () => void
}

export const useTransfer = (): UseTransferResult => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const transfer = useCallback(async (senderUserId: string, receiverUserId: string, amount: number) => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await walletAPI.transfer({
        senderUserId,
        receiverUserId,
        amount,
        currency: 'INR',
      })

      if (response.data.success) {
        setSuccess(true)
      } else {
        setError(response.data.message)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Transfer failed'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setError(null)
    setSuccess(false)
  }, [])

  return {
    loading,
    error,
    success,
    transfer,
    reset,
  }
}
