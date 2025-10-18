import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { assignOrder, attachAdl, cancelOrder, completeOrder, getOrder, updateStatus } from '../api/orders'
import StatusBadge from '../components/StatusBadge'

export default function OrderDetailsPage() {
  const { id } = useParams()
  const orderId = Number(id)
  const [data, setData] = useState()
  const [msg, setMsg] = useState()
  const [adl, setAdl] = useState({ type: 'photo', url: '', gps_lat: '', gps_lng: '', capturedAt: '' })

  async function load() {
    const o = await getOrder(orderId)
    setData(o)
  }

  useEffect(() => { if (orderId) load() }, [orderId])

  async function onAssign() {
    try { await assignOrder(orderId); setMsg('Assigned'); await load() } catch (e:any) { setMsg(e?.response?.data?.error || e.message) }
  }
  async function onComplete() {
    try { await completeOrder(orderId); setMsg('Completed'); await load() } catch (e:any) { setMsg(e?.response?.data?.error || e.message) }
  }
  async function onReject() {
    try { await cancelOrder(orderId); setMsg('Rejected'); await load() } catch (e:any) { setMsg(e?.response?.data?.error || e.message) }
  }
  async function onAdl(e) {
    e.preventDefault()
    try {
      await attachAdl(orderId, {
        type: adl.type as any,
        url: adl.url,
        gps_lat: Number(adl.gps_lat),
        gps_lng: Number(adl.gps_lng),
        capturedAt: adl.capturedAt
      })
      setMsg('ADL uploaded')
      setAdl({ type: 'photo', url: '', gps_lat: '', gps_lng: '', capturedAt: '' })
      await load()
    } catch (e:any) { setMsg(e?.response?.data?.error || e.message) }
  }

  async function onMarkInProgress() {
    try { await updateStatus(orderId, 'in_progress'); setMsg('Marked in_progress'); await load() } catch (e:any) { setMsg(e?.response?.data?.error || e.message) }
  }

  if (!data) return <p>Loading...</p>

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order #{data.id}</h1>
              <p className="text-gray-600 mt-1">{data.title}</p>
            </div>
            <Link 
              to="/" 
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              ← Back to Orders
            </Link>
          </div>
        </div>

        {/* Status Message */}
        {msg && (
          <div className="px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-700">{msg}</p>
          </div>
        )}

        {/* Order Details */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">{data.title}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <div><StatusBadge status={data.status} /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Master</label>
              <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {data.master ? `${data.master.name} (#${data.master.id})` : 'Not assigned'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {data.geo_lat}, {data.geo_lng}
              </div>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Actions</h2>
          <div className="flex flex-wrap gap-3">
            <button 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" 
              onClick={onAssign}
            >
              Assign Master
            </button>
            <button 
              className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-medium transition-colors focus:ring-2 focus:ring-gray-500 focus:ring-offset-2" 
              onClick={onMarkInProgress}
            >
              Mark In Progress
            </button>
            <button 
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors focus:ring-2 focus:ring-green-500 focus:ring-offset-2" 
              onClick={onComplete}
            >
              Complete Order
            </button>
            <button 
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors focus:ring-2 focus:ring-red-500 focus:ring-offset-2" 
              onClick={onReject}
            >
              Reject Order
            </button>
          </div>
        </section>

        {/* Upload ADL */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Upload ADL (Additional Data Link)</h2>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={onAdl}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Media Type</label>
              <select 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                value={adl.type} 
                onChange={e=>setAdl({...adl, type: e.target.value})}
              >
                <option value="photo">Photo</option>
                <option value="video">Video</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Media URL *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter media URL" 
                value={adl.url} 
                onChange={e=>setAdl({...adl,url:e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">GPS Latitude *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter GPS latitude" 
                value={adl.gps_lat} 
                onChange={e=>setAdl({...adl,gps_lat:e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">GPS Longitude *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter GPS longitude" 
                value={adl.gps_lng} 
                onChange={e=>setAdl({...adl,gps_lng:e.target.value})} 
                required 
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Captured At (ISO) *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="2025-01-01T10:00:00.000Z" 
                value={adl.capturedAt} 
                onChange={e=>setAdl({...adl,capturedAt:e.target.value})} 
                required 
              />
            </div>
            <div className="md:col-span-2">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                Upload ADL
              </button>
            </div>
          </form>
        </section>

        {/* ADL Entries */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">ADL Entries</h2>
          {data.adl && data.adl.length > 0 ? (
            <div className="space-y-4">
              {data.adl.map((a:any) => (
                <div key={a.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {a.type.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600">{a.capturedAt}</span>
                    </div>
                    <a 
                      href={a.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1.5 border border-blue-300 text-xs font-medium rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                    >
                      View Media
                    </a>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    GPS: {a.gps_lat}, {a.gps_lng}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No ADL entries uploaded yet</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}


