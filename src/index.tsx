import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'

const app = new Hono()

app.use('*', cors({ origin: '*', credentials: true }))

// ─── In-Memory Data Store ──────────────────────────────────────────────────
let users: any[] = [
  {
    id: 'admin-001',
    email: 'admin@tradevault.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    balance: 10000,
    demoBalance: 10000,
    level: 20,
    xp: 5500,
    maxXp: 7800,
    rank: 'Master',
    avatar: null,
    referralCode: 'ADMIN001',
    referredBy: null,
    isActive: true,
    isVerified: true,
    createdAt: new Date('2024-01-01').toISOString(),
    totalTrades: 150,
    winRate: 68,
    totalDeposited: 5000,
    totalWithdrawn: 2000,
    boostCubes: 5,
    notifications: 3,
    accountId: '2916909672'
  },
  {
    id: 'user-001',
    email: 'zahir@example.com',
    password: 'user123',
    name: 'Zahir Ali',
    role: 'user',
    balance: 280,
    demoBalance: 10000,
    level: 11,
    xp: 427,
    maxXp: 7800,
    rank: 'Advanced',
    avatar: null,
    referralCode: 'ZAHIR001',
    referredBy: null,
    isActive: true,
    isVerified: true,
    createdAt: new Date('2024-06-01').toISOString(),
    totalTrades: 45,
    winRate: 58,
    totalDeposited: 500,
    totalWithdrawn: 100,
    boostCubes: 2,
    notifications: 13,
    accountId: '130564466'
  }
]

let transactions: any[] = [
  { id: 'txn-001', userId: 'user-001', type: 'deposit', amount: 100, method: 'Easypaisa', status: 'completed', createdAt: new Date('2024-10-01').toISOString(), note: '' },
  { id: 'txn-002', userId: 'user-001', type: 'deposit', amount: 200, method: 'JazzCash', status: 'completed', createdAt: new Date('2024-10-15').toISOString(), note: '' },
  { id: 'txn-003', userId: 'user-001', type: 'withdrawal', amount: 100, method: 'Easypaisa', status: 'pending', createdAt: new Date('2024-11-01').toISOString(), note: '' },
]

let trades: any[] = [
  { id: 'trade-001', userId: 'user-001', asset: 'Asia Composite Index', direction: 'up', amount: 50, timeframe: '1min', openPrice: 5771.86, closePrice: 5773.20, profit: 43.5, status: 'won', openedAt: new Date('2024-11-01T11:40:00').toISOString(), closedAt: new Date('2024-11-01T11:41:00').toISOString(), payout: 87 },
  { id: 'trade-002', userId: 'user-001', asset: 'EUR/USD', direction: 'down', amount: 30, timeframe: '5min', openPrice: 1.0820, closePrice: 1.0815, profit: 26.1, status: 'won', openedAt: new Date('2024-11-01T10:30:00').toISOString(), closedAt: new Date('2024-11-01T10:35:00').toISOString(), payout: 87 },
  { id: 'trade-003', userId: 'user-001', asset: 'BTC/USD', direction: 'up', amount: 25, timeframe: '1min', openPrice: 67500, closePrice: 67480, profit: -25, status: 'lost', openedAt: new Date('2024-11-01T09:00:00').toISOString(), closedAt: new Date('2024-11-01T09:01:00').toISOString(), payout: 87 },
]

let promoCodes: any[] = [
  { id: 'promo-001', code: 'WELCOME50', type: 'deposit_bonus', value: 50, minDeposit: 20, usageLimit: 100, used: 12, isActive: true, expiresAt: new Date('2025-12-31').toISOString() },
  { id: 'promo-002', code: 'BOOST100', type: 'deposit_bonus', value: 100, minDeposit: 50, usageLimit: 50, used: 5, isActive: true, expiresAt: new Date('2025-06-30').toISOString() },
]

let notifications: any[] = [
  { id: 'notif-001', userId: 'user-001', title: 'Deposit Successful', message: 'Your deposit of $200 via JazzCash was processed successfully.', type: 'success', isRead: false, createdAt: new Date('2024-11-01').toISOString() },
  { id: 'notif-002', userId: 'user-001', title: 'Trade Won!', message: 'Your trade on Asia Composite Index won! Profit: +$43.50', type: 'trade_win', isRead: false, createdAt: new Date('2024-11-01').toISOString() },
  { id: 'notif-003', userId: 'user-001', title: 'Level Up!', message: 'Congratulations! You reached Level 11 Advanced.', type: 'level_up', isRead: false, createdAt: new Date('2024-10-30').toISOString() },
]

let assets: any[] = [
  { id: 'asset-001', name: 'Asia Composite Index', symbol: 'ASIA', category: 'index', payout: 89, isActive: true },
  { id: 'asset-002', name: 'EUR/USD', symbol: 'EURUSD', category: 'forex', payout: 87, isActive: true },
  { id: 'asset-003', name: 'BTC/USD', symbol: 'BTCUSD', category: 'crypto', payout: 85, isActive: true },
  { id: 'asset-004', name: 'Gold', symbol: 'XAUUSD', category: 'commodity', payout: 86, isActive: true },
  { id: 'asset-005', name: 'S&P 500', symbol: 'SPX500', category: 'index', payout: 88, isActive: true },
  { id: 'asset-006', name: 'GBP/USD', symbol: 'GBPUSD', category: 'forex', payout: 87, isActive: true },
  { id: 'asset-007', name: 'ETH/USD', symbol: 'ETHUSD', category: 'crypto', payout: 84, isActive: true },
  { id: 'asset-008', name: 'Oil (WTI)', symbol: 'WTIUSD', category: 'commodity', payout: 85, isActive: true },
]

let supportTickets: any[] = []

const sessions: Record<string, any> = {}

// ─── Helper Functions ─────────────────────────────────────────────────────
function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

function generateToken() {
  return Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2)
}

function getUser(token: string) {
  return sessions[token] ? users.find(u => u.id === sessions[token]) : null
}

function getXpForLevel(level: number) {
  const xpTable: Record<number, number> = { 1: 100, 2: 300, 3: 600, 4: 1000, 5: 1500, 6: 2100, 7: 2800, 8: 3600, 9: 4500, 10: 5500, 11: 7800, 12: 10000, 13: 13000, 14: 16000, 15: 20000, 16: 25000, 17: 31000, 18: 38000, 19: 46000, 20: 55000 }
  return xpTable[level] || level * 1000
}

function getRankForLevel(level: number) {
  if (level <= 3) return 'Beginner'
  if (level <= 7) return 'Intermediate'
  if (level <= 12) return 'Advanced'
  if (level <= 17) return 'Expert'
  return 'Master'
}

function simulateTradeOutcome(direction: string, payout: number, amount: number): { won: boolean, profit: number, closePrice: number, openPrice: number } {
  const openPrice = 5771 + Math.random() * 10
  const won = Math.random() > 0.45
  const priceChange = (Math.random() * 0.8 + 0.1) * (won ? (direction === 'up' ? 1 : -1) : (direction === 'up' ? -1 : 1))
  const closePrice = openPrice + priceChange
  const profit = won ? (amount * payout / 100) : -amount
  return { won, profit, closePrice, openPrice }
}

// ─── Auth Routes ──────────────────────────────────────────────────────────
app.post('/api/auth/register', async (c) => {
  const body = await c.req.json()
  const { email, password, name, referralCode } = body
  if (!email || !password || !name) return c.json({ error: 'All fields required' }, 400)
  if (users.find(u => u.email === email)) return c.json({ error: 'Email already exists' }, 400)
  const newUser: any = {
    id: 'user-' + generateId(),
    email, password, name,
    role: 'user',
    balance: 0,
    demoBalance: 10000,
    level: 1, xp: 0, maxXp: 100,
    rank: 'Beginner',
    avatar: null,
    referralCode: name.replace(/\s/g, '').toUpperCase().substring(0, 6) + Math.floor(Math.random() * 900 + 100),
    referredBy: referralCode || null,
    isActive: true, isVerified: false,
    createdAt: new Date().toISOString(),
    totalTrades: 0, winRate: 0,
    totalDeposited: 0, totalWithdrawn: 0,
    boostCubes: 0, notifications: 0,
    accountId: Math.floor(Math.random() * 9000000000 + 1000000000).toString()
  }
  users.push(newUser)
  const token = generateToken()
  sessions[token] = newUser.id
  const { password: _, ...safeUser } = newUser
  return c.json({ token, user: safeUser })
})

app.post('/api/auth/login', async (c) => {
  const body = await c.req.json()
  const { email, password } = body
  const user = users.find(u => u.email === email && u.password === password)
  if (!user) return c.json({ error: 'Invalid credentials' }, 401)
  if (!user.isActive) return c.json({ error: 'Account suspended' }, 403)
  const token = generateToken()
  sessions[token] = user.id
  const { password: _, ...safeUser } = user
  return c.json({ token, user: safeUser })
})

app.post('/api/auth/logout', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  if (token) delete sessions[token]
  return c.json({ success: true })
})

// ─── User Routes ──────────────────────────────────────────────────────────
app.get('/api/user/me', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { password: _, ...safeUser } = user
  return c.json(safeUser)
})

app.put('/api/user/profile', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json()
  const idx = users.findIndex(u => u.id === user.id)
  if (body.name) users[idx].name = body.name
  if (body.avatar !== undefined) users[idx].avatar = body.avatar
  const { password: _, ...safeUser } = users[idx]
  return c.json(safeUser)
})

app.put('/api/user/password', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { currentPassword, newPassword } = await c.req.json()
  if (user.password !== currentPassword) return c.json({ error: 'Current password incorrect' }, 400)
  const idx = users.findIndex(u => u.id === user.id)
  users[idx].password = newPassword
  return c.json({ success: true })
})

// ─── Notifications ────────────────────────────────────────────────────────
app.get('/api/notifications', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const userNotifs = notifications.filter(n => n.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return c.json(userNotifs)
})

app.post('/api/notifications/read-all', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  notifications = notifications.map(n => n.userId === user.id ? { ...n, isRead: true } : n)
  const idx = users.findIndex(u => u.id === user.id)
  users[idx].notifications = 0
  return c.json({ success: true })
})

// ─── Assets Routes ────────────────────────────────────────────────────────
app.get('/api/assets', async (c) => {
  return c.json(assets.filter(a => a.isActive))
})

app.get('/api/assets/:id/price', async (c) => {
  const asset = assets.find(a => a.id === c.req.param('id'))
  if (!asset) return c.json({ error: 'Not found' }, 404)
  const basePrices: Record<string, number> = { 'ASIA': 5771, 'EURUSD': 1.082, 'BTCUSD': 67500, 'XAUUSD': 2340, 'SPX500': 5200, 'GBPUSD': 1.265, 'ETHUSD': 3400, 'WTIUSD': 78 }
  const base = basePrices[asset.symbol] || 100
  const price = base + (Math.random() - 0.5) * base * 0.002
  return c.json({ price: parseFloat(price.toFixed(asset.symbol === 'BTCUSD' || asset.symbol === 'ETHUSD' ? 0 : asset.symbol === 'EURUSD' || asset.symbol === 'GBPUSD' ? 4 : 2)), timestamp: Date.now() })
})

// ─── Trading Routes ───────────────────────────────────────────────────────
app.post('/api/trade/place', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { assetId, direction, amount, timeframe, isDemo } = await c.req.json()
  if (!assetId || !direction || !amount || !timeframe) return c.json({ error: 'Missing fields' }, 400)
  const asset = assets.find(a => a.id === assetId)
  if (!asset) return c.json({ error: 'Asset not found' }, 404)
  const balanceKey = isDemo ? 'demoBalance' : 'balance'
  const idx = users.findIndex(u => u.id === user.id)
  if (users[idx][balanceKey] < amount) return c.json({ error: 'Insufficient balance' }, 400)
  users[idx][balanceKey] -= amount
  const timeMs: Record<string, number> = { '5s': 5000, '10s': 10000, '15s': 15000, '20s': 20000, '30s': 30000, '1min': 60000, '5min': 300000 }
  const duration = timeMs[timeframe] || 60000
  const { won, profit, closePrice, openPrice } = simulateTradeOutcome(direction, asset.payout, amount)
  const trade: any = {
    id: 'trade-' + generateId(),
    userId: user.id, assetId, asset: asset.name, direction, amount, timeframe,
    openPrice, closePrice: null, profit: null, status: 'open',
    isDemo: !!isDemo, payout: asset.payout,
    openedAt: new Date().toISOString(), closedAt: null
  }
  trades.push(trade)
  // Simulate trade resolution
  setTimeout(() => {
    const tIdx = trades.findIndex(t => t.id === trade.id)
    const uIdx = users.findIndex(u => u.id === user.id)
    if (tIdx !== -1) {
      trades[tIdx].status = won ? 'won' : 'lost'
      trades[tIdx].closePrice = closePrice
      trades[tIdx].profit = profit
      trades[tIdx].closedAt = new Date().toISOString()
      if (won) {
        users[uIdx][balanceKey] += amount + Math.abs(profit)
      }
      users[uIdx].totalTrades += 1
      const totalWins = trades.filter(t => t.userId === user.id && t.status === 'won').length
      users[uIdx].winRate = Math.round((totalWins / users[uIdx].totalTrades) * 100)
      // XP gain
      const xpGain = won ? 25 : 10
      users[uIdx].xp += xpGain
      if (users[uIdx].xp >= users[uIdx].maxXp) {
        users[uIdx].level += 1
        users[uIdx].xp = users[uIdx].xp - users[uIdx].maxXp
        users[uIdx].maxXp = getXpForLevel(users[uIdx].level)
        users[uIdx].rank = getRankForLevel(users[uIdx].level)
        notifications.push({ id: 'notif-' + generateId(), userId: user.id, title: 'Level Up!', message: `You reached Level ${users[uIdx].level}!`, type: 'level_up', isRead: false, createdAt: new Date().toISOString() })
        users[uIdx].notifications += 1
      }
      if (won) {
        notifications.push({ id: 'notif-' + generateId(), userId: user.id, title: 'Trade Won!', message: `Your ${direction.toUpperCase()} trade on ${asset.name} won! Profit: +$${Math.abs(profit).toFixed(2)}`, type: 'trade_win', isRead: false, createdAt: new Date().toISOString() })
        users[uIdx].notifications += 1
      }
    }
  }, duration)
  return c.json({ trade, closesAt: new Date(Date.now() + duration).toISOString(), duration })
})

app.get('/api/trade/active', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const activeTrades = trades.filter(t => t.userId === user.id && t.status === 'open')
  return c.json(activeTrades)
})

app.get('/api/trade/history', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const userTrades = trades.filter(t => t.userId === user.id && t.status !== 'open').sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())
  return c.json(userTrades)
})

app.get('/api/trade/:id', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const trade = trades.find(t => t.id === c.req.param('id') && t.userId === user.id)
  if (!trade) return c.json({ error: 'Not found' }, 404)
  return c.json(trade)
})

// ─── Deposit Routes ───────────────────────────────────────────────────────
app.post('/api/deposit', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { amount, method, promoCode } = await c.req.json()
  if (!amount || !method) return c.json({ error: 'Amount and method required' }, 400)
  if (amount < 10) return c.json({ error: 'Minimum deposit is $10' }, 400)
  let bonusAmount = 0
  if (promoCode) {
    const promo = promoCodes.find(p => p.code === promoCode && p.isActive && amount >= p.minDeposit)
    if (promo) {
      bonusAmount = promo.value
      const pIdx = promoCodes.findIndex(p => p.id === promo.id)
      promoCodes[pIdx].used += 1
    }
  }
  const txn: any = {
    id: 'txn-' + generateId(),
    userId: user.id, type: 'deposit', amount: parseFloat(amount),
    bonusAmount, method, status: 'pending',
    createdAt: new Date().toISOString(), note: ''
  }
  transactions.push(txn)
  notifications.push({ id: 'notif-' + generateId(), userId: user.id, title: 'Deposit Requested', message: `Your deposit request of $${amount} via ${method} is being processed.`, type: 'info', isRead: false, createdAt: new Date().toISOString() })
  const idx = users.findIndex(u => u.id === user.id)
  users[idx].notifications += 1
  return c.json({ transaction: txn, message: 'Deposit request submitted' })
})

// ─── Withdrawal Routes ────────────────────────────────────────────────────
app.post('/api/withdraw', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { amount, method, accountDetails } = await c.req.json()
  if (!amount || !method) return c.json({ error: 'Amount and method required' }, 400)
  if (amount < 10) return c.json({ error: 'Minimum withdrawal is $10' }, 400)
  const idx = users.findIndex(u => u.id === user.id)
  if (users[idx].balance < amount) return c.json({ error: 'Insufficient balance' }, 400)
  users[idx].balance -= amount
  const txn: any = {
    id: 'txn-' + generateId(),
    userId: user.id, type: 'withdrawal', amount: parseFloat(amount),
    method, accountDetails, status: 'pending',
    createdAt: new Date().toISOString(), note: ''
  }
  transactions.push(txn)
  notifications.push({ id: 'notif-' + generateId(), userId: user.id, title: 'Withdrawal Requested', message: `Your withdrawal of $${amount} via ${method} has been submitted.`, type: 'info', isRead: false, createdAt: new Date().toISOString() })
  users[idx].notifications += 1
  return c.json({ transaction: txn, message: 'Withdrawal request submitted' })
})

app.get('/api/transactions', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const userTxns = transactions.filter(t => t.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return c.json(userTxns)
})

// ─── Promo Codes ──────────────────────────────────────────────────────────
app.post('/api/promo/validate', async (c) => {
  const { code, amount } = await c.req.json()
  const promo = promoCodes.find(p => p.code === code && p.isActive)
  if (!promo) return c.json({ valid: false, error: 'Invalid promo code' })
  if (amount < promo.minDeposit) return c.json({ valid: false, error: `Minimum deposit $${promo.minDeposit} required` })
  if (promo.used >= promo.usageLimit) return c.json({ valid: false, error: 'Promo code exhausted' })
  return c.json({ valid: true, bonus: promo.value, type: promo.type })
})

// ─── Support ──────────────────────────────────────────────────────────────
app.post('/api/support', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { subject, message } = await c.req.json()
  const ticket: any = {
    id: 'ticket-' + generateId(),
    userId: user.id, userName: user.name,
    subject, message, status: 'open',
    createdAt: new Date().toISOString(), replies: []
  }
  supportTickets.push(ticket)
  return c.json({ ticket, message: 'Ticket submitted' })
})

// ─── ADMIN Routes ─────────────────────────────────────────────────────────
function requireAdmin(c: any) {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = getUser(token || '')
  if (!user || user.role !== 'admin') return null
  return user
}

app.get('/api/admin/stats', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const totalUsers = users.filter(u => u.role === 'user').length
  const activeUsers = users.filter(u => u.role === 'user' && u.isActive).length
  const totalDeposited = transactions.filter(t => t.type === 'deposit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0)
  const totalWithdrawn = transactions.filter(t => t.type === 'withdrawal' && t.status === 'completed').reduce((s, t) => s + t.amount, 0)
  const pendingDeposits = transactions.filter(t => t.type === 'deposit' && t.status === 'pending').length
  const pendingWithdrawals = transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending').length
  const totalTrades = trades.length
  const wonTrades = trades.filter(t => t.status === 'won').length
  const totalVolume = trades.reduce((s, t) => s + t.amount, 0)
  const revenue = trades.filter(t => t.status === 'lost').reduce((s, t) => s + t.amount, 0) - trades.filter(t => t.status === 'won').reduce((s, t) => s + t.profit, 0)
  return c.json({ totalUsers, activeUsers, totalDeposited, totalWithdrawn, pendingDeposits, pendingWithdrawals, totalTrades, wonTrades, totalVolume, revenue: parseFloat(revenue.toFixed(2)), openTickets: supportTickets.filter(t => t.status === 'open').length })
})

app.get('/api/admin/users', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  return c.json(users.filter(u => u.role === 'user').map(({ password: _, ...u }) => u))
})

app.get('/api/admin/users/:id', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const user = users.find(u => u.id === c.req.param('id'))
  if (!user) return c.json({ error: 'Not found' }, 404)
  const { password: _, ...safeUser } = user
  const userTrades = trades.filter(t => t.userId === user.id)
  const userTxns = transactions.filter(t => t.userId === user.id)
  return c.json({ user: safeUser, trades: userTrades, transactions: userTxns })
})

app.put('/api/admin/users/:id', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const idx = users.findIndex(u => u.id === c.req.param('id'))
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  if (body.balance !== undefined) users[idx].balance = parseFloat(body.balance)
  if (body.isActive !== undefined) users[idx].isActive = body.isActive
  if (body.level !== undefined) users[idx].level = parseInt(body.level)
  if (body.boostCubes !== undefined) users[idx].boostCubes = parseInt(body.boostCubes)
  const { password: _, ...safeUser } = users[idx]
  return c.json(safeUser)
})

app.delete('/api/admin/users/:id', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const idx = users.findIndex(u => u.id === c.req.param('id'))
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  users.splice(idx, 1)
  return c.json({ success: true })
})

app.get('/api/admin/transactions', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const sorted = [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return c.json(sorted)
})

app.put('/api/admin/transactions/:id', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const { status, note } = await c.req.json()
  const idx = transactions.findIndex(t => t.id === c.req.param('id'))
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const prev = transactions[idx].status
  transactions[idx].status = status
  if (note) transactions[idx].note = note
  const uIdx = users.findIndex(u => u.id === transactions[idx].userId)
  if (uIdx !== -1) {
    if (transactions[idx].type === 'deposit' && status === 'completed' && prev !== 'completed') {
      users[uIdx].balance += transactions[idx].amount + (transactions[idx].bonusAmount || 0)
      users[uIdx].totalDeposited += transactions[idx].amount
      notifications.push({ id: 'notif-' + generateId(), userId: users[uIdx].id, title: 'Deposit Approved!', message: `Your deposit of $${transactions[idx].amount} has been approved.`, type: 'success', isRead: false, createdAt: new Date().toISOString() })
      users[uIdx].notifications += 1
    }
    if (transactions[idx].type === 'withdrawal' && status === 'completed' && prev !== 'completed') {
      users[uIdx].totalWithdrawn += transactions[idx].amount
    }
    if (transactions[idx].type === 'withdrawal' && status === 'rejected' && prev !== 'rejected') {
      users[uIdx].balance += transactions[idx].amount
      notifications.push({ id: 'notif-' + generateId(), userId: users[uIdx].id, title: 'Withdrawal Rejected', message: `Your withdrawal of $${transactions[idx].amount} was rejected. ${note || ''}`, type: 'error', isRead: false, createdAt: new Date().toISOString() })
      users[uIdx].notifications += 1
    }
  }
  return c.json(transactions[idx])
})

app.get('/api/admin/trades', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const sorted = [...trades].sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())
  return c.json(sorted)
})

app.get('/api/admin/promo', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  return c.json(promoCodes)
})

app.post('/api/admin/promo', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const promo: any = { id: 'promo-' + generateId(), ...body, used: 0, isActive: true }
  promoCodes.push(promo)
  return c.json(promo)
})

app.put('/api/admin/promo/:id', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const idx = promoCodes.findIndex(p => p.id === c.req.param('id'))
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  promoCodes[idx] = { ...promoCodes[idx], ...body }
  return c.json(promoCodes[idx])
})

app.get('/api/admin/assets', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  return c.json(assets)
})

app.put('/api/admin/assets/:id', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const idx = assets.findIndex(a => a.id === c.req.param('id'))
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  assets[idx] = { ...assets[idx], ...body }
  return c.json(assets[idx])
})

app.post('/api/admin/assets', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const newAsset: any = { id: 'asset-' + generateId(), ...body, isActive: true }
  assets.push(newAsset)
  return c.json(newAsset)
})

app.get('/api/admin/support', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  return c.json(supportTickets)
})

app.post('/api/admin/support/:id/reply', async (c) => {
  if (!requireAdmin(c)) return c.json({ error: 'Forbidden' }, 403)
  const { message, closeTicket } = await c.req.json()
  const idx = supportTickets.findIndex(t => t.id === c.req.param('id'))
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  supportTickets[idx].replies.push({ message, by: 'Admin', at: new Date().toISOString() })
  if (closeTicket) supportTickets[idx].status = 'closed'
  return c.json(supportTickets[idx])
})

// ─── Static / HTML Routes ─────────────────────────────────────────────────
app.use('/static/*', serveStatic({ root: './' }))
app.use('/app/*', serveStatic({ root: './' }))

app.get('/', (c) => {
  return c.redirect('/app/login.html')
})

app.get('/app/login', (c) => c.redirect('/app/login.html'))
app.get('/app/terminal', (c) => c.redirect('/app/terminal.html'))
app.get('/app/profile', (c) => c.redirect('/app/profile.html'))
app.get('/app/deposit', (c) => c.redirect('/app/deposit.html'))
app.get('/app/withdraw', (c) => c.redirect('/app/withdraw.html'))
app.get('/app/trades', (c) => c.redirect('/app/trades.html'))
app.get('/app/market', (c) => c.redirect('/app/market.html'))
app.get('/app/rewards', (c) => c.redirect('/app/rewards.html'))
app.get('/app/help', (c) => c.redirect('/app/help.html'))
app.get('/app/transactions', (c) => c.redirect('/app/transactions.html'))
app.get('/app/notifications', (c) => c.redirect('/app/notifications.html'))
app.get('/app/referral', (c) => c.redirect('/app/referral.html'))
app.get('/app/admin', (c) => c.redirect('/app/admin.html'))
app.get('/app/boost', (c) => c.redirect('/app/rewards.html'))

app.get('/favicon.ico', (c) => {
  return c.body(null, 204)
})
app.get('/favicon.svg', (c) => {
  return c.html('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#00e676"/><text y=".9em" font-size="80" x="10">📈</text></svg>', 200, {'Content-Type':'image/svg+xml'})
})

export default app
