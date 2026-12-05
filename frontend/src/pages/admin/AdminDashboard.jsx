import { BarChart3, AlertCircle, TrendingUp, FileText, Plus, Settings, Copy, Check, Edit, Trash2 } from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import WqiInteractiveMap from '../../components/map/WqiInteractiveMap'
import StatusBadge from '../../components/common/StatusBadge'
import { DEMO_STATIONS } from '../../data/demoStations'
import { useAuth } from '../../contexts/AuthContext'
import SettingsPanel from '../../components/common/SettingsPanel'
import { apiClient } from '../../services/apiClient'
import { db, isFirebaseConfigured } from '../../services/firebase'

export default function AdminDashboard() {
  const location = useLocation()
  const path = location.pathname
  const isDemo = location.pathname.startsWith('/demo')
  const { pendingConsumers = [], approveConsumer, rejectConsumer, activeAuthorities = [], createAuthority } = useAuth() || {}

  const [alertTab, setAlertTab] = useState('All')
  const [showPassword, setShowPassword] = useState(false)
  const [authForm, setAuthForm] = useState({ authorityName: '', email: '', password: '' })
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authSuccess, setAuthSuccess] = useState('')
  const [copiedCreds, setCopiedCreds] = useState(false)
  const [assignDeviceMap, setAssignDeviceMap] = useState({})

  const copyCredentials = () => {
    navigator.clipboard.writeText(`Email: ${authForm.email}\nPassword: ${authForm.password}`)
    setCopiedCreds(true)
    setTimeout(() => setCopiedCreds(false), 2000)
  }

  // Live state
  const [liveAuthorities, setLiveAuthorities] = useState([])
  const [liveConsumerRequests, setLiveConsumerRequests] = useState([])
  const [liveDevices, setLiveDevices] = useState([])
  const [allLiveUsers, setAllLiveUsers] = useState([])
  const [liveAlerts, setLiveAlerts] = useState([])
  const [liveAuditLogs, setLiveAuditLogs] = useState([])

  // Toast & Confirm Modal state
  const [toast, setToast] = useState(null)
  const [confirmModal, setConfirmModal] = useState({ open: false, title: '', message: '', confirmLabel: 'Confirm', variant: 'primary', onConfirm: null })
  const [approvingUid, setApprovingUid] = useState(null)
  const [rejectingUid, setRejectingUid] = useState(null)

  // Station modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [newStation, setNewStation] = useState({ id: 'AP-WYD-007', name: '', lat: 11.8250, lng: 75.9850, address: 'Mananthavady, Wayanad' })
  const [pickModeAdd, setPickModeAdd] = useState(false)
  const [creatingStation, setCreatingStation] = useState(false)
  const [stationError, setStationError] = useState('')

  const [editStationModal, setEditStationModal] = useState(false)
  const [editingStation, setEditingStation] = useState(null)
  const [pickModeEdit, setPickModeEdit] = useState(false)

  // Consumer modal
  const [editConsumerModal, setEditConsumerModal] = useState(false)
  const [editingConsumer, setEditingConsumer] = useState(null)
  const [consumerEditError, setConsumerEditError] = useState('')
  const [savingConsumer, setSavingConsumer] = useState(false)

  // API Key modal
  const [apiKeyModal, setApiKeyModal] = useState({ open: false, deviceId: '', apiKey: '' })
  const [copiedApiKey, setCopiedApiKey] = useState(false)

  // Authority modal state
  const [editingAuthority, setEditingAuthority] = useState(null)
  const [savingAuthority, setSavingAuthority] = useState(false)
  const [revokingAuthorityUid, setRevokingAuthorityUid] = useState(null)

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  useEffect(() => {
    if (!isFirebaseConfigured || !db || isDemo) return

    const unsubAuth = onSnapshot(query(collection(db, 'users'), where('role', '==', 'authority')), (snap) => {
      setLiveAuthorities(snap.docs.map(d => ({ id: d.id, ...d.data() })) || [])
    }, (err) => console.error('Auth err:', err))

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setAllLiveUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })) || [])
    }, (err) => console.error('Users err:', err))

    const unsubReqs = onSnapshot(collection(db, 'consumerRegistrationRequests'), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() })) || []
      list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
      setLiveConsumerRequests(list)
    }, (err) => console.error('Reqs err:', err))

    const unsubDevs = onSnapshot(collection(db, 'devices'), (snap) => {
      setLiveDevices(snap.docs.map(d => ({ id: d.id, ...d.data() })) || [])
    }, (err) => console.error('Devs err:', err))

    const unsubAlerts = onSnapshot(collection(db, 'alerts'), (snap) => {
      setLiveAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() })) || [])
    }, (err) => console.error('Alerts err:', err))

    const unsubLogs = onSnapshot(collection(db, 'auditLogs'), (snap) => {
      const logs = snap.docs.map(d => ({ id: d.id, ...d.data() })) || []
      logs.sort((a, b) => (b.timestamp?.toMillis?.() || 0) - (a.timestamp?.toMillis?.() || 0))
      setLiveAuditLogs(logs)
    }, (err) => console.error('Logs err:', err))

    return () => { unsubAuth(); unsubUsers(); unsubReqs(); unsubDevs(); unsubAlerts(); unsubLogs() }
  }, [isDemo])

  const stationsList = isDemo ? DEMO_STATIONS : liveDevices
  const approvedConsumersList = isDemo 
    ? [{ id: 'cons_001', uid: 'cons_001', fullName: 'Amit Singh', email: 'amit.singh@example.com', phone: '+919999911111', status: 'active', assignedDevices: ['AP-WYD-006'], location: 'Kochi, Kerala', organisation: 'Community' }]
    : allLiveUsers.filter(u => u.role === 'consumer')

  const stats = useMemo(() => ({
    totalStations: stationsList.length,
    activeStations: stationsList.filter(s => (s.status || 'online') === 'online' || s.status === 'active').length,
    alertsTriggered: stationsList.filter(s => (s.wqi || s.latestReadings?.wqi || 75) < 60).length,
    avgWqi: stationsList.length ? Math.round(stationsList.reduce((sum, s) => sum + (s.wqi || s.latestReadings?.wqi || 75), 0) / stationsList.length) : 0
  }), [stationsList])

  const subpath = location.pathname.replace(/^(\/demo)?\/admin\/?/, '').replace(/\/+$/, '')
  const isOverview = subpath === '' || subpath === 'overview' || subpath === 'map'
  const isStations = subpath === 'stations'
  const isAuthorities = subpath === 'authorities'
  const isConsumers = subpath === 'consumers' || subpath === 'approvals'
  const isAlerts = subpath === 'alerts'
  const isLogs = subpath === 'logs'

  if (subpath === 'settings') return <SettingsPanel role="admin" />

  const generatePassword = () => {
    const pwd = Math.random().toString(36).slice(-10) + 'Aa1!9'
    setAuthForm(prev => ({ ...prev, password: pwd }))
  }

  const handleLiveApprove = async (reqObj) => {
    const uid = reqObj.id || reqObj.uid
    if (!uid) {
      showToast('error', 'Invalid consumer request ID')
      return
    }
    const selectedDev = assignDeviceMap[uid]
    const assignedDevices = selectedDev ? [selectedDev] : (reqObj.assignedDevices || [])

    if (!window.confirm(`Approve consumer ${reqObj.fullName || reqObj.email} and activate account?`)) {
      return
    }

    setApprovingUid(uid)
    try {
      if (isDemo) {
        approveConsumer?.(uid)
        showToast('success', 'Consumer approved in demo mode!')
      } else {
        await apiClient.post(`/admin/consumers/${uid}/approve`, {
          fullName: reqObj.fullName || '',
          email: reqObj.email || '',
          phone: reqObj.phone || '',
          location: reqObj.location || '',
          organisation: reqObj.organisation || '',
          assignedDevices,
        })
        showToast('success', 'Consumer approved and activated successfully!')
      }
    } catch (err) {
      console.error('Approve error:', err)
      showToast('error', err?.response?.data?.error || err.message || 'Approval request failed')
    } finally {
      setApprovingUid(null)
    }
  }

  const handleLiveReject = async (reqObj) => {
    const uid = reqObj.id || reqObj.uid
    if (!uid) {
      showToast('error', 'Invalid consumer request ID')
      return
    }

    if (!window.confirm(`Are you sure you want to decline registration for ${reqObj.fullName || reqObj.email}?`)) {
      return
    }

    setRejectingUid(uid)
    try {
      if (isDemo) {
        rejectConsumer?.(uid)
        showToast('success', 'Consumer registration rejected in demo mode')
      } else {
        await apiClient.post(`/admin/consumers/${uid}/reject`)
        showToast('success', 'Consumer registration rejected.')
      }
    } catch (err) {
      console.error('Reject error:', err)
      showToast('error', err?.response?.data?.error || err.message || 'Reject request failed')
    } finally {
      setRejectingUid(null)
    }
  }

  const handleEditAuthoritySubmit = async (e) => {
    e.preventDefault()
    if (!editingAuthority) return
    const uid = editingAuthority.id || editingAuthority.uid
    setConfirmModal({
      open: true,
      title: 'Update Authority',
      message: `Save changes for authority ${editingAuthority.fullName || editingAuthority.name}?`,
      confirmLabel: 'Save Changes',
      variant: 'primary',
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, open: false }))
        if (isDemo) {
          showToast('success', 'Authority updated in demo mode')
          setEditAuthorityModal(false)
          return
        }
        try {
          await apiClient.patch(`/admin/authorities/${uid}`, {
            fullName: editingAuthority.fullName || editingAuthority.name,
            assignedDevices: editingAuthority.assignedDevices || [],
            status: editingAuthority.status || 'active',
          })
          setEditAuthorityModal(false)
          showToast('success', 'Authority updated successfully!')
        } catch (err) {
          showToast('error', err.message || 'Failed to update authority')
        }
      }
    })
  }

  const acknowledgeAlert = (id) => {
    setAlertsList(alertsList.map(a => a.id === id ? { ...a, acknowledged: true } : a))
    showToast('success', 'Alert acknowledged successfully')
  }

  const handleCreateAuthority = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSuccess('')

    if (isDemo) {
      createAuthority?.(authForm)
      setAuthSuccess('Demo authority account created!')
      setAuthForm({ authorityName: '', email: '', password: '' })
      showToast('success', 'Demo authority account created')
      return
    }

    setAuthLoading(true)
    try {
      const res = await apiClient.post('/admin/authorities', {
        authorityName: authForm.authorityName,
        email: authForm.email,
        password: authForm.password,
      })
      setAuthSuccess('Water Authority account created successfully!')
      setAuthForm({ authorityName: '', email: '', password: '' })
      showToast('success', 'Water authority account created successfully')
    } catch (err) {
      setAuthError(err.message || 'Failed to create authority')
      showToast('error', err.message || 'Failed to create authority')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleToggleAuthorityStatus = async (authorityObj) => {
    const targetUid = authorityObj.uid || authorityObj.id
    const nextStatus = authorityObj.status === 'revoked' ? 'active' : 'revoked'
    if (!window.confirm(`Are you sure you want to ${nextStatus === 'active' ? 'reactivate' : 'revoke'} authority ${authorityObj.fullName || authorityObj.name || authorityObj.email}?`)) {
      return
    }

    setRevokingAuthorityUid(targetUid)
    try {
      if (isDemo) {
        showToast('success', `Authority status changed to ${nextStatus} in demo mode`)
      } else {
        await apiClient.patch(`/admin/users/${targetUid}/status`, { status: nextStatus })
        showToast('success', `Authority account ${nextStatus === 'active' ? 'reactivated' : 'revoked'} successfully!`)
      }
    } catch (err) {
      console.error('Toggle authority error:', err)
      showToast('error', err?.response?.data?.error || err.message || 'Failed to update authority status')
    } finally {
      setRevokingAuthorityUid(null)
    }
  }

  const handleSaveAuthorityEdit = async (e) => {
    e.preventDefault()
    if (!editingAuthority) return
    const targetUid = editingAuthority.uid || editingAuthority.id
    setSavingAuthority(true)
    try {
      if (isDemo) {
        showToast('success', 'Authority updated in demo mode!')
        setEditingAuthority(null)
      } else {
        await apiClient.patch(`/admin/authorities/${targetUid}`, {
          fullName: (editingAuthority.fullName || editingAuthority.name || '').trim(),
          status: editingAuthority.status || 'active',
          assignedDevices: Array.isArray(editingAuthority.assignedDevices) ? editingAuthority.assignedDevices : [],
        })
        setEditingAuthority(null)
        showToast('success', 'Water Authority & station visibility updated successfully!')
      }
    } catch (err) {
      console.error('Failed to update authority:', err)
      showToast('error', err?.response?.data?.error || err.message || 'Failed to save changes')
    } finally {
      setSavingAuthority(false)
    }
  }

  const handleAddStationSubmit = async (e) => {
    e.preventDefault()
    setStationError('')

    if (!newStation.id || !newStation.name || newStation.lat === undefined || newStation.lng === undefined) {
      setStationError('Please fill in Device ID, Station Name, Latitude, and Longitude.')
      return
    }

    setCreatingStation(true)
    try {
      if (isDemo) {
        showToast('success', 'Station registered in demo mode')
        setShowAddModal(false)
        return
      }

      const payload = {
        deviceId: (newStation.id || '').trim().toUpperCase(),
        name: (newStation.name || '').trim(),
        locationName: (newStation.address || newStation.name || '').trim(),
        waterBodyType: 'River / Surface Water',
        latitude: Number(newStation.lat),
        longitude: Number(newStation.lng),
      }

      const res = await apiClient.post('/admin/stations', payload)
      setShowAddModal(false)
      const returnedKey = res.data?.rawApiKey || res.rawApiKey || res.apiKey
      const returnedId = res.data?.device?.id || res.device?.id || res.deviceId || payload.deviceId
      setApiKeyModal({ open: true, deviceId: returnedId, apiKey: returnedKey })
      showToast('success', 'Station registered successfully!')
    } catch (err) {
      console.error('Failed to create station:', err)
      const errMessage = err?.response?.data?.error || err.message || 'Failed to register station'
      setStationError(errMessage)
      showToast('error', errMessage)
    } finally {
      setCreatingStation(false)
    }
  }

  const handleEditStationSubmit = (e) => {
    e.preventDefault()
    if (!editingStation) return
    const devId = editingStation.deviceId || editingStation.id
    setConfirmModal({
      open: true,
      title: 'Update Station',
      message: `Save changes for station ${devId}?`,
      confirmLabel: 'Save Changes',
      variant: 'primary',
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, open: false }))
        if (isDemo) {
          showToast('success', 'Station updated in demo mode')
          setEditStationModal(false)
          return
        }
        try {
          await apiClient.patch(`/admin/stations/${devId}`, {
            name: editingStation.name,
            lat: Number(editingStation.location?.lat || editingStation.lat),
            lng: Number(editingStation.location?.lng || editingStation.lng),
            address: editingStation.location?.address || editingStation.address,
            status: editingStation.status || 'online',
          })
          setEditStationModal(false)
          showToast('success', 'Station updated successfully!')
        } catch (err) {
          showToast('error', err.message || 'Failed to update station')
        }
      }
    })
  }

  const handleDeleteStation = (station) => {
    const devId = station.deviceId || station.id
    setConfirmModal({
      open: true,
      title: 'Delete Station',
      message: `Are you sure you want to permanently delete station ${devId} (${station.name})?`,
      confirmLabel: 'Delete Station',
      variant: 'danger',
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, open: false }))
        if (isDemo) {
          showToast('success', 'Station deleted in demo mode')
          return
        }
        try {
          await apiClient.delete(`/admin/stations/${devId}`)
          showToast('success', 'Station deleted successfully!')
        } catch (err) {
          showToast('error', err.message || 'Failed to delete station')
        }
      }
    })
  }

  const handleEditConsumerSubmit = async (e) => {
    e.preventDefault()
    setConsumerEditError('')
    if (!editingConsumer) return
    const targetUid = editingConsumer?.uid || editingConsumer?.id
    if (!targetUid) {
      setConsumerEditError('Missing consumer UID')
      return
    }

    setSavingConsumer(true)
    try {
      if (isDemo) {
        showToast('success', 'Consumer updated in demo mode!')
        setEditConsumerModal(false)
        setEditingConsumer(null)
      } else {
        await apiClient.patch(`/admin/consumers/${targetUid}`, {
          fullName: (editingConsumer.fullName || '').trim(),
          phone: (editingConsumer.phone || '').trim(),
          location: (editingConsumer.location || '').trim(),
          organisation: (editingConsumer.organisation || '').trim(),
          status: editingConsumer.status || 'active',
          assignedDevices: Array.isArray(editingConsumer.assignedDevices) ? editingConsumer.assignedDevices : [],
        })
        setEditConsumerModal(false)
        setEditingConsumer(null)
        showToast('success', 'Consumer profile & assigned devices updated!')
      }
    } catch (err) {
      console.error('Failed to update consumer:', err)
      setConsumerEditError(err?.response?.data?.error || err.message || 'Failed to save changes')
    } finally {
      setSavingConsumer(false)
    }
  }

  // ============ OVERVIEW / MAP VIEW ============
  if (isOverview) {
    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1><p className="text-slate-400">System overview and network management</p></div>
        <div className="grid md:grid-cols-4 gap-4">
          {[{l:'Total Stations',v:stats.totalStations,i:BarChart3},{l:'Active',v:stats.activeStations,i:TrendingUp},{l:'Alerts',v:stats.alertsTriggered,i:AlertCircle},{l:'Avg WQI',v:stats.avgWqi,i:BarChart3}].map((s,i)=>(<div key={i} className="card p-6"><s.i size={24} className="text-sky-400 mb-2"/><p className="text-slate-400 text-sm">{s.l}</p><p className="text-3xl font-bold text-slate-50 tabular-nums mt-2">{s.v}</p></div>))}
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-[440px]"><div className="card p-4 h-full"><h2 className="text-lg font-bold mb-4 text-sky-400">Live Station Map (Wayanad Basin)</h2><WqiInteractiveMap stations={stationsList} /></div></div>
          <div className="card p-6"><h2 className="text-lg font-bold mb-4 text-sky-400">Recent Alerts</h2><div className="space-y-3">{stationsList.filter(s=>(s.wqi || s.latestReadings?.wqi || 75)<60).map(s=>(<div key={s.id || s.deviceId} className="p-3 bg-slate-800/50 border border-red-500/30 rounded-xl"><p className="text-sm font-semibold text-slate-200">{s.name}</p><p className="text-xs text-slate-400 mt-1">WQI: {s.wqi || s.latestReadings?.wqi}/100</p></div>))}</div></div>
        </div>
      </div>
    )
  }

  // ============ STATIONS VIEW ============
  if (isStations) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div><h1 className="text-4xl font-bold mb-2">Station Management</h1><p className="text-slate-400">Manage all monitoring stations & interactive map</p></div>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18}/>Add New Station</button>
        </div>

        <div className="card p-4">
          <h2 className="text-lg font-bold mb-4 text-sky-400">Network Stations Map (Wayanad Basin)</h2>
          <div className="h-[420px] w-full rounded-xl overflow-hidden border border-white/10">
            <WqiInteractiveMap stations={stationsList} />
          </div>
        </div>

        {/* Add Station Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card p-6 w-full max-w-2xl bg-slate-900 border border-white/20 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-50">Add New Monitoring Station</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">✕</button>
              </div>

              {/* Mini Map Picker */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Pick Location on Map</label>
                  <button type="button" onClick={() => setPickModeAdd(!pickModeAdd)} className={`px-3 py-1 text-xs rounded-lg font-semibold border transition-colors ${pickModeAdd ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-slate-800 text-sky-400 border-sky-500/30'}`}>
                    {pickModeAdd ? '🎯 Click Map to Place Pin' : 'Enable Drop-Pin Mode'}
                  </button>
                </div>
                <div className="h-[220px] w-full rounded-xl overflow-hidden border border-white/10">
                  <WqiInteractiveMap
                    pickMode={pickModeAdd}
                    pickedCoords={{ lat: Number(newStation.lat), lng: Number(newStation.lng) }}
                    onPickLocation={(coords) => setNewStation(prev => ({ ...prev, lat: coords.lat, lng: coords.lng }))}
                  />
                </div>
              </div>

              <form onSubmit={handleAddStationSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Device ID</label>
                    <input type="text" value={newStation.id} onChange={e => setNewStation({...newStation, id: e.target.value})} className="w-full text-sm font-mono" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Station Name</label>
                    <input type="text" placeholder="e.g., Kabini Stream Checkpoint" value={newStation.name} onChange={e => setNewStation({...newStation, name: e.target.value})} className="w-full text-sm" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Latitude</label>
                    <input type="number" step="0.0001" value={newStation.lat} onChange={e => setNewStation({...newStation, lat: +e.target.value})} className="w-full text-sm tabular" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Longitude</label>
                    <input type="number" step="0.0001" value={newStation.lng} onChange={e => setNewStation({...newStation, lng: +e.target.value})} className="w-full text-sm tabular" required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Address / Watershed Description</label>
                  <input type="text" value={newStation.address} onChange={e => setNewStation({...newStation, address: e.target.value})} className="w-full text-sm" required />
                </div>
                {stationError && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400">{stationError}</div>}
                <div className="flex gap-2 justify-end pt-4 border-t border-white/10">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-outline">Cancel</button>
                  <button type="submit" disabled={creatingStation} className="btn-primary disabled:opacity-50">{creatingStation ? 'Registering...' : 'Register & Generate API Key'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Station Modal */}
        {editStationModal && editingStation && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card p-6 w-full max-w-2xl bg-slate-900 border border-white/20 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-50">Edit Station — {editingStation.deviceId || editingStation.id}</h3>
                <button onClick={() => setEditStationModal(false)} className="text-slate-400 hover:text-slate-200">✕</button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Update Location on Map</label>
                  <button type="button" onClick={() => setPickModeEdit(!pickModeEdit)} className={`px-3 py-1 text-xs rounded-lg font-semibold border transition-colors ${pickModeEdit ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-slate-800 text-sky-400 border-sky-500/30'}`}>
                    {pickModeEdit ? '🎯 Click Map to Move Pin' : 'Enable Drop-Pin Mode'}
                  </button>
                </div>
                <div className="h-[220px] w-full rounded-xl overflow-hidden border border-white/10">
                  <WqiInteractiveMap
                    pickMode={pickModeEdit}
                    pickedCoords={{ lat: Number(editingStation.location?.lat || editingStation.lat || 11.825), lng: Number(editingStation.location?.lng || editingStation.lng || 75.985) }}
                    onPickLocation={(coords) => setEditingStation(prev => ({ ...prev, location: { ...(prev.location || {}), lat: coords.lat, lng: coords.lng } }))}
                  />
                </div>
              </div>

              <form onSubmit={handleEditStationSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Station Name</label>
                    <input type="text" value={editingStation.name || ''} onChange={e => setEditingStation({...editingStation, name: e.target.value})} className="w-full text-sm" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Status</label>
                    <select value={editingStation.status || 'online'} onChange={e => setEditingStation({...editingStation, status: e.target.value})} className="w-full text-sm">
                      <option value="online">Online / Active</option>
                      <option value="offline">Offline / Maintenance</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Latitude</label>
                    <input type="number" step="0.0001" value={editingStation.location?.lat || editingStation.lat || 0} onChange={e => setEditingStation({...editingStation, location: { ...(editingStation.location || {}), lat: +e.target.value }})} className="w-full text-sm tabular" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Longitude</label>
                    <input type="number" step="0.0001" value={editingStation.location?.lng || editingStation.lng || 0} onChange={e => setEditingStation({...editingStation, location: { ...(editingStation.location || {}), lng: +e.target.value }})} className="w-full text-sm tabular" required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Address / Watershed Description</label>
                  <input type="text" value={editingStation.location?.address || editingStation.address || ''} onChange={e => setEditingStation({...editingStation, location: { ...(editingStation.location || {}), address: e.target.value }})} className="w-full text-sm" required />
                </div>
                <div className="flex gap-2 justify-end pt-4 border-t border-white/10">
                  <button type="button" onClick={() => setEditStationModal(false)} className="btn-outline">Cancel</button>
                  <button type="submit" className="btn-primary">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Station Directory Table */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4 text-sky-400">Station Directory ({stationsList.length})</h2>
          {stationsList.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No stations registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/10">
                  <tr className="text-slate-400">
                    <th className="text-left py-3">Device ID</th>
                    <th className="text-left py-3">Waterbody Name</th>
                    <th className="text-left py-3">Coordinates</th>
                    <th className="text-center py-3">Status</th>
                    <th className="text-center py-3">WQI</th>
                    <th className="text-right py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stationsList.map((s) => {
                    const devId = s.deviceId || s.id
                    const lat = s.location?.lat || s.lat || 0
                    const lng = s.location?.lng || s.lng || 0
                    const wqi = s.wqi || s.latestReadings?.wqi || 75
                    const status = s.status || 'online'
                    return (
                      <tr key={devId} className="border-b border-white/5 hover:bg-slate-800/40">
                        <td className="py-3 font-mono text-sky-400 font-bold">{devId}</td>
                        <td className="py-3 font-medium text-slate-200">{s.name}</td>
                        <td className="py-3 text-slate-400 tabular">{lat.toFixed(4)}, {lng.toFixed(4)}</td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${status === 'online' || status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                            {status}
                          </span>
                        </td>
                        <td className="py-3 text-center"><StatusBadge wqi={wqi} size="sm" /></td>
                        <td className="py-3 text-right space-x-2">
                          <button onClick={() => { setEditingStation({ ...s }); setEditStationModal(true); }} className="px-2.5 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/30 rounded text-xs font-semibold hover:bg-sky-500/20">Edit</button>
                          <button onClick={() => handleDeleteStation(s)} className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/30 rounded text-xs font-semibold hover:bg-red-500/20">Delete</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============ AUTHORITIES VIEW ============
  if (isAuthorities) {
    const displayAuth = isDemo ? (activeAuthorities || []) : liveAuthorities
    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Authority Accounts</h1><p className="text-slate-400">Create and manage Authority accounts</p></div>
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4 text-sky-400">Create Authority</h2>
            {authError && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-400">{authError}</div>}
            {authSuccess && <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-sm text-emerald-400">{authSuccess}</div>}
            <form onSubmit={handleCreateAuthority} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase tracking-wider">Authority / Department Name</label>
                <input type="text" name="authority_name_field" autoComplete="off" placeholder="e.g., Kerala Water Authority — Mananthavady Division" value={authForm.authorityName} onChange={e => setAuthForm({ ...authForm, authorityName: e.target.value })} className="w-full text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase tracking-wider">Official Email</label>
                <input type="email" name="authority_login_email" autoComplete="off" placeholder="officer@agency.gov.in" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} className="w-full text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase tracking-wider">Initial Password (min 8 chars)</label>
                <div className="flex gap-2">
                  <input type={showPassword ? 'text' : 'password'} name="authority_initial_password" autoComplete="new-password" placeholder="Min 8 characters" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} className="flex-1 text-sm" minLength={8} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="btn-outline px-3 text-xs">{showPassword ? 'Hide' : 'Show'}</button>
                  <button type="button" onClick={generatePassword} className="btn-secondary text-xs">Generate</button>
                </div>
              </div>
              {authForm.password && authForm.email && !isDemo && (
                <button type="button" onClick={copyCredentials} className="btn-outline w-full text-xs" disabled={copiedCreds}>
                  {copiedCreds ? <Check size={14} className="mr-1 inline" /> : <Copy size={14} className="mr-1 inline" />}{copiedCreds ? 'Copied to Clipboard!' : 'Copy Credentials'}
                </button>
              )}
              <button type="submit" className="btn-primary w-full text-sm font-semibold" disabled={authLoading}>
                {authLoading ? 'Creating...' : 'Create Water Authority Account'}
              </button>
            </form>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4 text-sky-400">Active Authorities ({displayAuth.length})</h2>
            <div className="space-y-3">
              {displayAuth.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No water authority accounts created yet.</p>
              ) : (
                displayAuth.map(a => {
                  const targetUid = a.uid || a.id
                  const assigned = a.assignedDevices || []
                  const status = a.status || 'active'
                  return (
                    <div key={targetUid} className="p-4 bg-slate-800/40 border border-white/10 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-200">{a.fullName || a.organisation || a.name}</p>
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                            {status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{a.email}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {assigned.length === 0 ? (
                            <span className="text-xs text-slate-500">No stations assigned</span>
                          ) : (
                            assigned.map(id => <span key={id} className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20 text-xs font-mono">{id}</span>)
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingAuthority(a)}
                          className="px-3 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/30 rounded-lg text-xs font-semibold hover:bg-sky-500/20"
                        >
                          Edit / Stations
                        </button>
                        {!isDemo && (
                          <button
                            onClick={() => handleToggleAuthorityStatus(a)}
                            disabled={revokingAuthorityUid === targetUid}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors border disabled:opacity-50 ${
                              status === 'active'
                                ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                            }`}
                          >
                            {revokingAuthorityUid === targetUid ? 'Updating...' : (status === 'active' ? 'Revoke' : 'Activate')}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============ CONSUMERS VIEW (Pending Requests & Approved Consumers) ============
  if (isConsumers) {
    const displayRequests = isDemo ? (pendingConsumers || []) : liveConsumerRequests
    const pendingQueue = displayRequests.filter(c => !c.status || c.status === 'pending')

    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Consumer Management</h1><p className="text-slate-400">Approve pending registrations and manage approved consumer accounts</p></div>
        
        {/* Pending Requests Queue */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4 text-amber-400">Pending Approval Queue ({pendingQueue.length})</h2>
          {pendingQueue.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No pending consumer requests</p>
          ) : (
            <div className="space-y-4">
              {pendingQueue.map(c => {
                const reqUid = c.id || c.uid
                const selectedDevs = assignDeviceMap[reqUid] || []
                return (
                  <div key={reqUid} className="p-4 bg-slate-800/50 border border-amber-500/30 rounded-xl space-y-3">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                      <div>
                        <p className="font-bold text-slate-100 text-base">{c.fullName}</p>
                        <p className="text-sm text-sky-400">{c.email} • {c.phone}</p>
                        {c.location && <p className="text-xs text-slate-400 mt-0.5">Location: {c.location}</p>}
                        {c.organisation && <p className="text-xs text-slate-400">Org: {c.organisation}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => isDemo ? approveConsumer(reqUid) : handleLiveApprove(c)} disabled={approvingUid === reqUid} className="px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 rounded-lg text-sm font-semibold hover:bg-emerald-500/30 disabled:opacity-50">
                          {approvingUid === reqUid ? 'Approving...' : 'Approve'}
                        </button>
                        <button onClick={() => isDemo ? rejectConsumer(reqUid) : handleLiveReject(c)} disabled={rejectingUid === reqUid} className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg text-sm font-semibold hover:bg-red-500/30 disabled:opacity-50">
                          {rejectingUid === reqUid ? 'Rejecting...' : 'Reject'}
                        </button>
                      </div>
                    </div>
                    {!isDemo && (
                      <div className="pt-3 border-t border-white/10">
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Assign Device / Well Sensor (Optional)</label>
                        <select
                          value={assignDeviceMap[reqUid] || ''}
                          onChange={(e) => setAssignDeviceMap({ ...assignDeviceMap, [reqUid]: e.target.value })}
                          className="w-full text-sm bg-slate-800 text-slate-100 border border-slate-700 rounded-lg px-3 py-2"
                        >
                          <option value="">-- All / No Sensor Yet --</option>
                          {stationsList.map(d => {
                            const devId = d.deviceId || d.id
                            return <option key={devId} value={devId}>{devId} ({d.name})</option>
                          })}
                        </select>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Approved Consumers Directory */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4 text-sky-400">Approved Consumers Directory ({approvedConsumersList.length})</h2>
          {approvedConsumersList.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No approved consumers found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/10">
                  <tr className="text-slate-400">
                    <th className="text-left py-3">Consumer Name</th>
                    <th className="text-left py-3">Email</th>
                    <th className="text-left py-3">Phone</th>
                    <th className="text-left py-3">Assigned Devices</th>
                    <th className="text-center py-3">Status</th>
                    <th className="text-right py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedConsumersList.map(cons => {
                    const consUid = cons.id || cons.uid
                    const assigned = cons.assignedDevices || []
                    const status = cons.status || 'active'
                    return (
                      <tr key={consUid} className="border-b border-white/5 hover:bg-slate-800/40">
                        <td className="py-3 font-semibold text-slate-200">{cons.fullName}</td>
                        <td className="py-3 text-sky-400 font-mono text-xs">{cons.email}</td>
                        <td className="py-3 text-slate-300">{cons.phone || '—'}</td>
                        <td className="py-3">
                          <div className="flex flex-wrap gap-1">
                            {assigned.length === 0 ? <span className="text-xs text-slate-500">None assigned</span> : assigned.map(id => <span key={id} className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20 text-xs font-mono">{id}</span>)}
                          </div>
                        </td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                            {status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button onClick={() => { setEditingConsumer({ ...cons }); setEditConsumerModal(true); }} className="px-3 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/30 rounded text-xs font-semibold hover:bg-sky-500/20">Edit / Assign</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Edit Consumer Modal */}
        {editConsumerModal && editingConsumer && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card p-6 w-full max-w-lg bg-slate-900 border border-white/20 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-50">Edit Consumer — {editingConsumer.fullName}</h3>
                <button onClick={() => setEditConsumerModal(false)} className="text-slate-400 hover:text-slate-200">✕</button>
              </div>

              <form onSubmit={handleEditConsumerSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Full Name</label>
                  <input type="text" value={editingConsumer.fullName || ''} onChange={e => setEditingConsumer({...editingConsumer, fullName: e.target.value})} className="w-full text-sm" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Phone Number</label>
                    <input type="text" value={editingConsumer.phone || ''} onChange={e => setEditingConsumer({...editingConsumer, phone: e.target.value})} className="w-full text-sm" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Account Status</label>
                    <select value={editingConsumer.status || 'active'} onChange={e => setEditingConsumer({...editingConsumer, status: e.target.value})} className="w-full text-sm">
                      <option value="active">Active</option>
                      <option value="revoked">Revoked</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Location</label>
                    <input type="text" value={editingConsumer.location || ''} onChange={e => setEditingConsumer({...editingConsumer, location: e.target.value})} className="w-full text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 uppercase">Organisation</label>
                    <input type="text" value={editingConsumer.organisation || ''} onChange={e => setEditingConsumer({...editingConsumer, organisation: e.target.value})} className="w-full text-sm" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Assigned Well Sensors / Devices</label>
                  <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-800/60 border border-white/5">
                    {stationsList.map(d => {
                      const devId = d.deviceId || d.id
                      const assigned = editingConsumer.assignedDevices || []
                      const isChecked = assigned.includes(devId)
                      return (
                        <label key={devId} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border cursor-pointer transition-colors ${isChecked ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600'}`}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const newArr = e.target.checked ? [...assigned, devId] : assigned.filter(id => id !== devId)
                              setEditingConsumer({ ...editingConsumer, assignedDevices: newArr })
                            }}
                            className="hidden"
                          />
                          <span>{devId} ({d.name})</span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-4 border-t border-white/10">
                  <button type="button" onClick={() => setEditConsumerModal(false)} className="btn-outline">Cancel</button>
                  <button type="submit" disabled={savingConsumer} className="btn-primary disabled:opacity-50">{savingConsumer ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ============ ALERTS VIEW ============
  if (isAlerts) {
    const thresholds = ['pH Level', 'Turbidity (NTU)', 'TDS (mg/L)', 'EC (µS/cm)']
    const alertsToDisplay = isDemo ? alertsList : liveAlerts
    const filteredAlerts = alertsToDisplay.filter(a => {
      if (alertTab === 'All') return true
      if (alertTab === 'Critical') return a.severity === 'critical'
      if (alertTab === 'Warning') return a.severity === 'warning'
      if (alertTab === 'Offline') return a.severity === 'offline'
      if (alertTab === 'Unacknowledged') return !a.acknowledged
      return true
    })

    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Alerts & Thresholds</h1><p className="text-slate-400">Network alerts feed and global thresholds</p></div>
        <div className="card p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-lg font-bold text-sky-400">Network Alerts Feed</h2>
            <div className="flex flex-wrap gap-1 bg-slate-900 p-1 rounded-lg border border-white/10">
              {['All', 'Critical', 'Warning', 'Offline', 'Unacknowledged'].map(tab => (
                <button key={tab} onClick={() => setAlertTab(tab)} className={`px-3 py-1.5 text-xs font-semibold rounded-md ${alertTab === tab ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40' : 'text-slate-400'}`}>{tab}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-white/10"><tr className="text-slate-400"><th className="text-left py-3">Station</th><th className="text-left py-3">Type</th><th className="text-left py-3">Parameter & Value</th><th className="text-left py-3">Time</th><th className="text-center py-3">Severity</th><th className="text-center py-3">Status</th><th className="text-right py-3">Action</th></tr></thead>
              <tbody>
                {filteredAlerts.length === 0 ? (
                  <tr><td colSpan="7" className="text-center py-8 text-slate-400">No alerts match the selected filter</td></tr>
                ) : (
                  filteredAlerts.map(a => (
                    <tr key={a.id} className="border-b border-white/5 hover:bg-slate-800/40">
                      <td className="py-3 font-medium text-slate-200">{a.stationId || a.deviceId} — {a.stationName || 'Sensor Node'}</td>
                      <td className="py-3 text-sky-300 font-mono text-xs">{a.type || 'THRESHOLD_BREACH'}</td>
                      <td className="py-3 text-slate-300 tabular">{a.param || 'WQI'}: <strong>{a.value || a.wqi}</strong></td>
                      <td className="py-3 text-slate-400 tabular">{a.timestamp?.toDate ? a.timestamp.toDate().toLocaleTimeString() : (a.timestamp instanceof Date ? a.timestamp.toLocaleTimeString() : 'Recent')}</td>
                      <td className="py-3 text-center"><span className={`px-2 py-0.5 rounded text-xs uppercase ${a.severity === 'critical' ? 'bg-red-500/10 text-red-400' : a.severity === 'warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-300'}`}>{a.severity || 'warning'}</span></td>
                      <td className="py-3 text-center">{a.acknowledged ? <span className="text-emerald-400 text-xs">Acknowledged</span> : <span className="text-amber-400 text-xs">Unacknowledged</span>}</td>
                      <td className="py-3 text-right">{!a.acknowledged ? <button onClick={() => acknowledgeAlert(a.id)} className="px-3 py-1 bg-sky-500/20 text-sky-400 border border-sky-500/50 rounded text-xs hover:bg-sky-500/30">Acknowledge</button> : <span className="text-xs text-slate-500">—</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card p-6"><h2 className="text-lg font-bold mb-4 text-sky-400">Global Threshold Settings</h2><div className="grid md:grid-cols-2 gap-4">{thresholds.map((p,idx)=><div key={idx} className="p-4 bg-slate-800/40 rounded-xl border border-white/5"><p className="font-medium text-slate-200 mb-3">{p}</p><div className="grid grid-cols-2 gap-4 text-sm"><div><p className="text-slate-400 text-xs">Warning</p><input type="number" className="w-full mt-1" defaultValue={idx===0?6.5:idx===1?5:idx===2?500:1000}/></div><div><p className="text-slate-400 text-xs">Critical</p><input type="number" className="w-full mt-1" defaultValue={idx===0?5.5:idx===1?10:idx===2?1000:2000}/></div></div></div>)}</div><button className="btn-primary mt-6">Save Global Thresholds</button></div>
      </div>
    )
  }

  // ============ LOGS VIEW ============
  if (isLogs) {
    const logsToDisplay = isDemo ? [
      {timestamp:new Date(), actorUid:'admin@aquapulse.demo', actorRole:'admin', action:'CREATE_STATION', metadata:{name:'Thalappuzha Bridge'}},
      {timestamp:new Date(Date.now()-3600000), actorUid:'admin@aquapulse.demo', actorRole:'admin', action:'APPROVE_CONSUMER', targetId:'cons_001'},
    ] : liveAuditLogs

    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Audit Logs</h1><p className="text-slate-400">Immutable security and administrative activity log</p></div>
        <div className="card p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-white/10"><tr className="text-slate-400"><th className="text-left py-3">Timestamp</th><th className="text-left py-3">Actor / UID</th><th className="text-left py-3">Action</th><th className="text-left py-3">Target ID</th><th className="text-left py-3">Metadata</th></tr></thead>
              <tbody>
                {logsToDisplay.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-8 text-slate-400">No audit logs recorded yet.</td></tr>
                ) : (
                  logsToDisplay.map((l, i) => (
                    <tr key={l.id || i} className="border-b border-white/5 hover:bg-slate-800/40">
                      <td className="py-3 text-slate-400 tabular">{l.timestamp?.toDate ? l.timestamp.toDate().toLocaleString() : (l.timestamp instanceof Date ? l.timestamp.toLocaleString() : 'Recent')}</td>
                      <td className="py-3 text-sky-400 font-mono text-xs">{l.actorUid}</td>
                      <td className="py-3 text-slate-200 font-bold">{l.action}</td>
                      <td className="py-3 text-slate-400 font-mono text-xs">{l.targetId || '—'}</td>
                      <td className="py-3 text-slate-400 font-mono text-xs">{JSON.stringify(l.metadata || {})}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification Banner */}
      {toast && (
        <div className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-3 text-sm font-semibold transition-all ${toast.type === 'success' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-red-500/15 border-red-500/40 text-red-300'}`}>
          {toast.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-md bg-slate-900 border border-white/20 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-slate-50">{confirmModal.title}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{confirmModal.message}</p>
            <div className="flex gap-2 justify-end pt-4 border-t border-white/10">
              <button onClick={() => setConfirmModal(prev => ({ ...prev, open: false }))} className="btn-outline">Cancel</button>
              <button onClick={confirmModal.onConfirm} className={`px-4 py-2 rounded-lg font-medium text-white shadow-sm ${confirmModal.variant === 'danger' ? 'bg-red-600 hover:bg-red-500' : 'bg-sky-600 hover:bg-sky-500'}`}>{confirmModal.confirmLabel}</button>
            </div>
          </div>
        </div>
      )}

      {/* API Key Modal */}
      {apiKeyModal.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-lg bg-slate-900 border border-sky-500/40 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-emerald-400">
              <Check size={28} className="p-1 rounded-full bg-emerald-500/20" />
              <div>
                <h3 className="text-lg font-bold text-slate-50">Station Registered Successfully!</h3>
                <p className="text-xs text-slate-400">Device ID: <span className="font-mono text-sky-400">{apiKeyModal.deviceId}</span></p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">⚠️ ESP32 Device API Key (Show Once)</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(apiKeyModal.apiKey)
                    setCopiedApiKey(true)
                    setTimeout(() => setCopiedApiKey(false), 2000)
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30 flex items-center gap-1"
                >
                  {copiedApiKey ? <Check size={14} /> : <Copy size={14} />}
                  {copiedApiKey ? 'Copied API Key!' : 'Copy Key'}
                </button>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg font-mono text-xs text-sky-300 break-all border border-white/5 select-all">
                {apiKeyModal.apiKey}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Flash this secret API key into your ESP32 / IoT firmware. For security reasons, this key cannot be retrieved again from the database.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setApiKeyModal({ open: false, deviceId: '', apiKey: '' })} className="btn-primary w-full">I have stored this API key securely</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
