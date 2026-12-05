import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { adminAuth, adminDb } from '../src/config/firebaseAdmin.js'
import { logAudit } from '../src/services/auditLogger.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const serviceKeyPath = path.resolve(__dirname, '../serviceAccountKey.json')

if (!fs.existsSync(serviceKeyPath) && !process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.FIREBASE_PRIVATE_KEY) {
  console.error('❌ ERROR: serviceAccountKey.json not found in backend/ directory and environment credentials are not set.')
  console.error('Please download your Firebase service account JSON, save it as backend/serviceAccountKey.json, and try again.')
  process.exit(1)
}

// Parse CLI arguments
const args = process.argv.slice(2)
const getArg = (name) => {
  const match = args.find(arg => arg.startsWith(`--${name}=`))
  return match ? match.split('=')[1] : null
}

const email = getArg('email')
const password = getArg('password')
const name = getArg('name') || 'Super Admin'
const force = args.includes('--force')

if (!email || !password) {
  console.error('❌ Usage: node scripts/bootstrapAdmin.js --email="admin@aquapulse.demo" --password="SecurePassword123!" [--name="Super Admin"] [--force]')
  process.exit(1)
}

async function bootstrap() {
  try {
    console.log(`🚀 Checking for existing active admin in Firestore...`)
    const usersRef = adminDb.collection('users')
    const adminQuery = await usersRef.where('role', '==', 'admin').where('status', '==', 'active').get()

    if (!adminQuery.empty && !force) {
      console.log('⚠️ An active admin already exists in Firestore. Use --force to bootstrap an additional admin or overwrite.')
      process.exit(0)
    }

    let uid
    let userRecord
    try {
      userRecord = await adminAuth.getUserByEmail(email)
      uid = userRecord.uid
      console.log(`ℹ️ Existing Auth user found for ${email} (${uid}). Updating claims and profile...`)
    } catch (err) {
      userRecord = await adminAuth.createUser({
        email,
        password,
        displayName: name,
        emailVerified: true,
      })
      uid = userRecord.uid
      console.log(`✨ Created new Firebase Auth user for ${email} (${uid}).`)
    }

    // Set Custom Claims { role: 'admin', status: 'active' }
    await adminAuth.setCustomUserClaims(uid, { role: 'admin', status: 'active' })

    // Write user doc in Firestore
    await usersRef.doc(uid).set({
      uid,
      email,
      fullName: name,
      role: 'admin',
      status: 'active',
      assignedDevices: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true })

    // Write audit log
    await logAudit({
      actorUid: uid,
      actorRole: 'admin',
      action: 'INITIAL_ADMIN_BOOTSTRAP',
      targetId: uid,
      metadata: { email, name },
      ipAddress: '127.0.0.1',
    })

    console.log(`✅ SUCCESS: Super Admin bootstrapped successfully!`)
    console.log(`   Email: ${email}`)
    console.log(`   UID: ${uid}`)
    console.log(`   Custom Claims: { role: 'admin', status: 'active' }`)
    process.exit(0)
  } catch (error) {
    console.error('❌ Bootstrap failed:', error)
    process.exit(1)
  }
}

import admin from 'firebase-admin'

bootstrap()
