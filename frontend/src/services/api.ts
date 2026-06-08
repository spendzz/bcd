import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/spendzz/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface Wallet {
  id: number
  userId: string
  balance: number
  currency: string
  version: number
  createdAt: string
  updatedAt: string
}

export interface Transaction {
  id: number
  senderWalletId: number
  receiverWalletId: number
  amount: number
  currency: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED'
  description: string
  timestamp: string
  referenceId: string
}

export interface TransferRequest {
  senderUserId: string
  receiverUserId: string
  amount: number
  currency: string
  description?: string
  referenceId?: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
  errorCode?: string
}

// Wallet API
export const walletAPI = {
  getWallet: (userId: string) =>
    api.get<ApiResponse<Wallet>>(`/wallets/${userId}`),

  createWallet: (userId: string, currency: string, initialBalance?: number) =>
    api.post<ApiResponse<Wallet>>('/wallets', null, {
      params: {
        userId,
        currency,
        ...(initialBalance && { initialBalance }),
      },
    }),

  transfer: (request: TransferRequest) =>
    api.post<ApiResponse<Wallet>>('/wallets/transfer', request),
}

// Transaction API
export const transactionAPI = {
  getTransaction: (id: number) =>
    api.get<ApiResponse<Transaction>>(`/transactions/${id}`),

  getTransactionByReference: (referenceId: string) =>
    api.get<ApiResponse<Transaction>>(`/transactions/reference/${referenceId}`),
}

export default api
