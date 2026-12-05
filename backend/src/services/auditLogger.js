import { adminDb } from '../config/firebaseAdmin.js'

export async function logAudit({ actorUid, actorRole, action, targetId, metadata = {}, ipAddress = 'unknown' }) {
  try {
    await adminDb.collection('auditLogs').add({
      actorUid: actorUid || 'system',
      actorRole: actorRole || 'system',
      action,
      targetId: targetId || null,
      metadata,
      ipAddress,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    })
  } catch (error) {
    console.error('Failed to write audit log:', error)
  }
}

import admin from 'firebase-admin'
