import dotenv from 'dotenv'
import admin from 'firebase-admin'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let credential = undefined

const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(__dirname, '../../serviceAccountKey.json')
const absoluteCredPath = path.isAbsolute(credPath) ? credPath : path.resolve(__dirname, '../../', credPath)

if (fs.existsSync(absoluteCredPath)) {
  const serviceAccount = JSON.parse(fs.readFileSync(absoluteCredPath, 'utf8'))
  credential = admin.credential.cert(serviceAccount)
} else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
  credential = admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  })
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: credential || admin.credential.applicationDefault(),
  })
}

export const adminAuth = admin.auth()
export const adminDb = admin.firestore()
export default admin
