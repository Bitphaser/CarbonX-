import jwt from 'jsonwebtoken'

export function signAccessToken(userId) {
  return jwt.sign({ sub: userId, type: 'access' }, process.env.JWT_SECRET || 'change-me', { expiresIn: '15m' })
}

export function signRefreshToken(userId) {
  return jwt.sign({ sub: userId, type: 'refresh' }, process.env.REFRESH_TOKEN_SECRET || 'change-me-too', { expiresIn: '30d' })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'change-me')
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET || 'change-me-too')
}
