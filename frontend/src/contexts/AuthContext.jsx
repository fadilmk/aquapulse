import { createContext, useContext, useState, useEffect, useRef } from 'react'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../services/firebase'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [role, setRole] = useState(null) // 'admin' | 'authority' | 'consumer'
  const [status, setStatus] = useState(null) // 'active' | 'pending' | 'rejected' | 'revoked'
  const [loading, setLoading] = useState(true)

  const unsubProfileRef = useRef(null)

  // Demo fallback state for /demo/* routes testing
  const [demoRole, setDemoRole] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false)
      return
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user)
        try {
          const tokenResult = await user.getIdTokenResult(true)
          const claimsRole = tokenResult.claims.role || 'consumer'
          const claimsStatus = tokenResult.claims.status || 'pending'
          
          setRole(claimsRole)
          setStatus(claimsStatus)

          const userDocRef = doc(db, 'users', user.uid)
          if (unsubProfileRef.current) unsubProfileRef.current()

          unsubProfileRef.current = onSnapshot(userDocRef, (docSnap) => {
            if (docSnap.exists()) {
              setUserProfile(docSnap.data())
            } else {
              setUserProfile({
                uid: user.uid,
                email: user.email,
                fullName: user.displayName || 'User',
                role: claimsRole,
                status: claimsStatus,
              })
            }
            setLoading(false)
          }, (err) => {
            if (!auth?.currentUser) return
            console.error('Error listening to user profile:', err)
            setLoading(false)
          })
        } catch (error) {
          console.error('Error fetching auth claims:', error)
          setLoading(false)
        }
      } else {
        if (unsubProfileRef.current) {
          unsubProfileRef.current()
          unsubProfileRef.current = null
        }
        setCurrentUser(null)
        setUserProfile(null)
        setRole(null)
        setStatus(null)
        setLoading(false)
      }
    })

    return () => {
      if (unsubProfileRef.current) unsubProfileRef.current()
      unsubscribeAuth()
    }
  }, [])

  const login = async (email, password) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase is not configured. Please set up .env.local or use demo mode.')
    }
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const tokenResult = await cred.user.getIdTokenResult(true)
    const claimsRole = tokenResult.claims.role || 'consumer'
    const claimsStatus = tokenResult.claims.status || 'pending'
    setRole(claimsRole)
    setStatus(claimsStatus)
    return { user: cred.user, role: claimsRole, status: claimsStatus }
  }

  const registerConsumer = async (formData, password) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase is not configured. Please set up .env.local or use demo mode.')
    }
    const cred = await createUserWithEmailAndPassword(auth, formData.email, password)
    const user = cred.user

    await updateProfile(user, { displayName: formData.fullName })

    const fullPhoneNumber = `${formData.countryCode || '+91'}${formData.phoneDigits || formData.phone || ''}`
    const requestRef = doc(db, 'consumerRegistrationRequests', user.uid)
    await setDoc(requestRef, {
      uid: user.uid,
      fullName: formData.fullName,
      email: formData.email,
      phone: fullPhoneNumber,
      organisation: formData.organisation || '',
      location: formData.location || '',
      consentAccepted: true,
      status: 'pending',
      createdAt: serverTimestamp(),
    })

    return user
  }

  const resetPassword = async (email) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase is not configured.')
    }
    await sendPasswordResetEmail(auth, email)
  }

  const logout = async () => {
    if (unsubProfileRef.current) {
      unsubProfileRef.current()
      unsubProfileRef.current = null
    }
    if (isFirebaseConfigured && auth) {
      await signOut(auth)
    }
    setCurrentUser(null)
    setUserProfile(null)
    setRole(null)
    setStatus(null)
    setDemoRole(null)
  }

  const refreshClaims = async () => {
    if (currentUser) {
      const tokenResult = await currentUser.getIdTokenResult(true)
      setRole(tokenResult.claims.role || 'consumer')
      setStatus(tokenResult.claims.status || 'pending')
    }
  }

  const demoLogin = (r) => {
    setDemoRole(r)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        role: demoRole || role,
        status: demoRole ? 'active' : status,
        loading,
        isFirebaseConfigured,
        login,
        registerConsumer,
        resetPassword,
        logout,
        refreshClaims,
        demoLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

