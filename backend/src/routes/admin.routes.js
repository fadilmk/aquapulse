import express from 'express'
import { z } from 'zod'
import crypto from 'crypto'
import admin from 'firebase-admin'
import { adminAuth, adminDb } from '../config/firebaseAdmin.js'
import { requireAdmin } from '../middleware/requireAdmin.js'
import { logAudit } from '../services/auditLogger.js'

const router = express.Router()
router.use(requireAdmin)

router.post('/consumers/:uid/approve', async (req, res) => {
  try {
    const { uid } = req.params
    const { fullName, email, phone, location, organisation, assignedDevices = [] } = req.body
    const requestRef = adminDb.collection('consumerRegistrationRequests').doc(uid)
    const requestSnap = await requestRef.get()
    if (!requestSnap.exists) return res.status(404).json({ error: 'Request not found' })

    const reqData = requestSnap.data() || {}
    let authUser = null
    try { authUser = await adminAuth.getUser(uid) } catch (e) {}

    const fName = fullName || reqData.fullName || authUser?.displayName || 'Consumer'
    const eMail = email || reqData.email || authUser?.email || ''
    const fPhone = phone || reqData.phone || ''
    const fLoc = location || reqData.location || ''
    const fOrg = organisation || reqData.organisation || ''

    await adminAuth.setCustomUserClaims(uid, { role: 'consumer', status: 'active' })
    await requestRef.update({ status: 'approved', approvedAt: admin.firestore.FieldValue.serverTimestamp() })

    await adminDb.collection('users').doc(uid).set({
      uid,
      fullName: fName,
      email: eMail,
      phone: fPhone,
      location: fLoc,
      organisation: fOrg,
      role: 'consumer',
      status: 'active',
      assignedDevices,
      approvedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true })

    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'APPROVE_CONSUMER', targetId: uid, metadata: { assignedDevices, email: eMail }, ipAddress: req.ip })
    return res.json({ success: true, message: 'Consumer approved successfully' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

router.post('/consumers/backfill', async (req, res) => {
  try {
    const usersSnap = await adminDb.collection('users').where('role', '==', 'consumer').get()
    let count = 0

    for (const docSnap of usersSnap.docs) {
      const uId = docSnap.id
      const uData = docSnap.data() || {}

      if (!uData.fullName || !uData.email) {
        const reqSnap = await adminDb.collection('consumerRegistrationRequests').doc(uId).get()
        const reqData = reqSnap.exists ? reqSnap.data() || {} : {}
        let authUser = null
        try { authUser = await adminAuth.getUser(uId) } catch (e) {}

        const fName = uData.fullName || reqData.fullName || authUser?.displayName || 'Consumer'
        const eMail = uData.email || reqData.email || authUser?.email || ''
        const fPhone = uData.phone || reqData.phone || ''
        const fLoc = uData.location || reqData.location || ''
        const fOrg = uData.organisation || reqData.organisation || ''

        await adminDb.collection('users').doc(uId).set({
          fullName: fName,
          email: eMail,
          phone: fPhone,
          location: fLoc,
          organisation: fOrg,
        }, { merge: true })
        count++
      }
    }

    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'BACKFILL_CONSUMERS', targetId: 'batch', metadata: { updatedCount: count }, ipAddress: req.ip })
    return res.json({ success: true, updatedCount: count, message: `Backfilled ${count} consumer profiles successfully` })
  } catch (error) {
    console.error('Backfill error:', error)
    return res.status(500).json({ error: error.message })
  }
})

router.delete('/consumers/:uid', async (req, res) => {
  try {
    const { uid } = req.params
    try { await adminAuth.deleteUser(uid) } catch (e) {}
    await adminDb.collection('users').doc(uid).delete().catch(() => {})
    await adminDb.collection('consumerRegistrationRequests').doc(uid).delete().catch(() => {})

    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'DELETE_CONSUMER', targetId: uid, ipAddress: req.ip })
    return res.json({ success: true, message: 'Consumer deleted successfully' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

router.patch('/authorities/:uid', async (req, res) => {
  try {
    const { uid } = req.params
    const { fullName, assignedDevices, status } = req.body

    const userRef = adminDb.collection('users').doc(uid)
    const snap = await userRef.get()
    if (!snap.exists) return res.status(404).json({ error: 'Authority user not found' })

    const updates = { updatedAt: admin.firestore.FieldValue.serverTimestamp() }
    if (typeof fullName === 'string' && fullName.trim()) {
      updates.fullName = fullName.trim()
      updates.organisation = fullName.trim()
    }
    if (Array.isArray(assignedDevices)) {
      updates.assignedDevices = assignedDevices
    }
    if (status === 'active' || status === 'revoked') {
      updates.status = status
      await adminAuth.setCustomUserClaims(uid, { role: 'authority', status })
      await adminAuth.updateUser(uid, { disabled: status === 'revoked' }).catch(() => {})
      if (status === 'revoked') {
        await adminAuth.revokeRefreshTokens(uid).catch(() => {})
      }
    }

    await userRef.set(updates, { merge: true })
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'UPDATE_AUTHORITY', targetId: uid, metadata: updates, ipAddress: req.ip })

    return res.json({ success: true, message: 'Water Authority updated successfully' })
  } catch (error) {
    console.error('Update authority error:', error)
    return res.status(500).json({ error: error.message })
  }
})

router.post('/consumers/:uid/reject', async (req, res) => {
  try {
    const { uid } = req.params
    const requestRef = adminDb.collection('consumerRegistrationRequests').doc(uid)
    await adminAuth.setCustomUserClaims(uid, { role: 'consumer', status: 'rejected' })
    await requestRef.update({ status: 'rejected' })
    await adminDb.collection('users').doc(uid).set({ status: 'rejected' }, { merge: true })
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'REJECT_CONSUMER', targetId: uid, ipAddress: req.ip })
    return res.json({ success: true, message: 'Consumer registration rejected' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

router.post('/consumers/:uid/assign-devices', async (req, res) => {
  try {
    const { uid } = req.params
    const { assignedDevices } = req.body
    if (!Array.isArray(assignedDevices)) return res.status(400).json({ error: 'assignedDevices must be an array' })
    await adminDb.collection('users').doc(uid).set({ assignedDevices }, { merge: true })
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'ASSIGN_DEVICES', targetId: uid, metadata: { assignedDevices }, ipAddress: req.ip })
    return res.json({ success: true, message: 'Devices assigned successfully' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

const authoritySchema = z.object({
  authorityName: z.string().min(2, 'Authority name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

router.post('/authorities', async (req, res) => {
  try {
    const parsed = authoritySchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid request payload' })
    }
    const { authorityName, email, password } = parsed.data

    // Check for existing account (409 Conflict)
    try {
      await adminAuth.getUserByEmail(email)
      return res.status(409).json({ error: 'An account with this email already exists' })
    } catch (lookupErr) {
      // ignore auth/user-not-found — proceed to create
    }

    const userRecord = await adminAuth.createUser({ email, password, displayName: authorityName })
    const uid = userRecord.uid
    await adminAuth.setCustomUserClaims(uid, { role: 'authority', status: 'active' })
    // Store authorityName in both fullName and organisation for backward compatibility
    await adminDb.collection('users').doc(uid).set({
      uid,
      fullName: authorityName,
      organisation: authorityName,
      email,
      role: 'authority',
      status: 'active',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'CREATE_AUTHORITY', targetId: uid, metadata: { email, authorityName }, ipAddress: req.ip })
    return res.status(201).json({ success: true, uid, message: 'Water Authority account created successfully' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

router.patch('/users/:uid/status', async (req, res) => {
  try {
    const { uid } = req.params
    const { status } = req.body
    if (!['active', 'revoked', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' })
    const userRef = adminDb.collection('users').doc(uid)
    const snap = await userRef.get()
    if (!snap.exists) return res.status(404).json({ error: 'User not found' })
    const role = snap.data().role || 'consumer'
    await adminAuth.setCustomUserClaims(uid, { role, status })
    await userRef.update({ status })
    if (status === 'revoked' || status === 'rejected') await adminAuth.revokeRefreshTokens(uid)
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'UPDATE_USER_STATUS', targetId: uid, metadata: { status }, ipAddress: req.ip })
    return res.json({ success: true, message: `User status updated to ${status}` })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

const stationSchema = z.object({
  deviceId: z.string().min(2),
  name: z.string().min(2),
  locationName: z.string().optional(),
  waterBodyType: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  address: z.string().optional(),
})

router.post('/stations', async (req, res) => {
  try {
    const parsed = stationSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid request payload' })
    const data = parsed.data
    const deviceId = data.deviceId
    const name = data.name
    const lat = data.latitude !== undefined ? data.latitude : data.lat
    const lng = data.longitude !== undefined ? data.longitude : data.lng
    const address = data.locationName || data.address || 'Wayanad, Kerala'
    const waterBodyType = data.waterBodyType || 'River / Surface Water'

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'Latitude and longitude are required' })
    }

    const devRef = adminDb.collection('devices').doc(deviceId)
    const devSnap = await devRef.get()
    if (devSnap.exists) return res.status(400).json({ error: 'Device ID already exists' })

    const rawApiKey = crypto.randomBytes(32).toString('hex')
    const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex')
    const apiKeyPrefix = rawApiKey.substring(0, 8)

    const deviceObj = {
      deviceId,
      name,
      locationName: address,
      waterBodyType,
      location: { lat, lng, address },
      status: 'offline',
      apiKeyHash,
      apiKeyPrefix,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    }

    await devRef.set(deviceObj)
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'CREATE_STATION', targetId: deviceId, metadata: { name }, ipAddress: req.ip })
    return res.status(201).json({
      success: true,
      device: { id: deviceId, name, locationName: address, waterBodyType, latitude: lat, longitude: lng },
      rawApiKey,
      message: 'Station created successfully. Save API key securely.',
    })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

router.patch('/stations/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params
    const { name, lat, lng, latitude, longitude, address, locationName, waterBodyType, status } = req.body
    const devRef = adminDb.collection('devices').doc(deviceId)
    const devSnap = await devRef.get()
    if (!devSnap.exists) return res.status(404).json({ error: 'Station not found' })

    const existingData = devSnap.data() || {}
    const updates = {}
    if (name) updates.name = name
    if (locationName) updates.locationName = locationName
    if (waterBodyType) updates.waterBodyType = waterBodyType

    const targetLat = latitude !== undefined ? latitude : lat
    const targetLng = longitude !== undefined ? longitude : lng
    const targetAddress = locationName || address || existingData.location?.address || 'Wayanad, Kerala'

    if (targetLat !== undefined && targetLng !== undefined) {
      updates.location = { lat: Number(targetLat), lng: Number(targetLng), address: targetAddress }
    } else if (address || locationName) {
      updates['location.address'] = targetAddress
    }
    if (status) updates.status = status

    await devRef.update(updates)
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'UPDATE_STATION', targetId: deviceId, metadata: updates, ipAddress: req.ip })
    return res.json({ success: true, message: 'Station updated' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

router.patch('/consumers/:uid', async (req, res) => {
  try {
    const { uid } = req.params
    const { fullName, phone, location, organisation, assignedDevices, status } = req.body

    const userRef = adminDb.collection('users').doc(uid)
    const snap = await userRef.get()
    if (!snap.exists) return res.status(404).json({ error: 'Consumer user not found' })

    const updates = {}
    if (fullName) updates.fullName = fullName
    if (phone) updates.phone = phone
    if (location !== undefined) updates.location = location
    if (organisation !== undefined) updates.organisation = organisation
    if (Array.isArray(assignedDevices)) updates.assignedDevices = assignedDevices
    if (status && ['active', 'revoked', 'rejected', 'pending'].includes(status)) {
      updates.status = status
      await adminAuth.setCustomUserClaims(uid, { role: 'consumer', status })
      if (status === 'revoked' || status === 'rejected') {
        await adminAuth.revokeRefreshTokens(uid)
      }
    }

    await userRef.set(updates, { merge: true })
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'UPDATE_CONSUMER', targetId: uid, metadata: updates, ipAddress: req.ip })

    return res.json({ success: true, message: 'Consumer updated successfully' })
  } catch (error) {
    console.error('Update consumer error:', error)
    return res.status(500).json({ error: error.message })
  }
})

router.delete('/stations/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params
    const devRef = adminDb.collection('devices').doc(deviceId)
    const devSnap = await devRef.get()
    if (!devSnap.exists) return res.status(404).json({ error: 'Station not found' })
    await devRef.delete()
    await logAudit({ actorUid: req.user.uid, actorRole: 'admin', action: 'DELETE_STATION', targetId: deviceId, ipAddress: req.ip })
    return res.json({ success: true, message: 'Station deleted' })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
})

export default router
