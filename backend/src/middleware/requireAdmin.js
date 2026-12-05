import { adminAuth } from '../config/firebaseAdmin.js'

export async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid Authorization header' })
    }

    const idToken = authHeader.split('Bearer ')[1]
    const decodedToken = await adminAuth.verifyIdToken(idToken, true)

    if (decodedToken.role !== 'admin' || decodedToken.status !== 'active') {
      return res.status(403).json({ error: 'Forbidden: Admin privileges required and account must be active' })
    }

    req.user = decodedToken
    next()
  } catch (error) {
    console.error('Auth verification error:', error)
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' })
  }
}
