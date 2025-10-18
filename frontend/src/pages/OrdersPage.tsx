import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { createOrder, listOrders, Order } from '../api/orders'
import StatusBadge from '../components/StatusBadge'

const statuses: Order['status'][] = ['new','assigned','in_progress','completed','rejected']

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState()
  const [filter, setFilter] = useState('')

  const [form, setForm] = useState({ title: '', description: '', geo_lat: '', geo_lng: '' })
  const [submitMsg, setSubmitMsg] = useState()

  const filtered = useMemo(() => orders.filter(o => !filter || o.status === filter), [orders, filter])

  async function load() {
    try {
      setLoading(true)
      const data = await listOrders()
      setOrders(data)
    } catch (e:any) {
      setError(e?.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function onCreate(e) {
    e.preventDefault()
    setSubmitMsg(undefined)
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        geo_lat: Number(form.geo_lat),
        geo_lng: Number(form.geo_lng)
      }
      const created = await createOrder(payload)
      setSubmitMsg(`Created order #${created.id}`)
      setForm({ title: '', description: '', geo_lat: '', geo_lng: '' })
      await load()
    } catch (e:any) {
      setSubmitMsg(e?.response?.data?.error || e.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Management</h1>
          <p className="text-gray-600">Create and manage service orders</p>
        </div>

        {/* Create Order Section */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Create New Order</h2>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={onCreate}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter order title" 
                value={form.title} 
                onChange={e=>setForm({...form,title:e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter description" 
                value={form.description} 
                onChange={e=>setForm({...form,description:e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Latitude *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter latitude" 
                value={form.geo_lat} 
                onChange={e=>setForm({...form,geo_lat:e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Longitude *</label>
              <input 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                placeholder="Enter longitude" 
                value={form.geo_lng} 
                onChange={e=>setForm({...form,geo_lng:e.target.value})} 
                required 
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-4">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                Create Order
              </button>
              {submitMsg && (
                <div className="px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700">{submitMsg}</p>
                </div>
              )}
            </div>
          </form>
        </section>

        {/* Orders List Section */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 sm:mb-0">Orders</h2>
            <div className="flex items-center gap-3">
              <select 
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-colors" 
                value={filter} 
                onChange={e=>setFilter(e.target.value as any)}
              >
                <option value=''>All Statuses</option>
                {statuses.map(s=> <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}</option>)}
              </select>
              <button 
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors" 
                onClick={load}
              >
                Refresh
              </button>
            </div>
          </div>
          
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading orders...</span>
            </div>
          )}
          
          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg mb-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((o, index) => (
                  <tr key={o.id} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{o.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{o.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link 
                        to={`/orders/${o.id}`}
                        className="inline-flex items-center px-3 py-1.5 border border-blue-300 text-xs font-medium rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filtered.length === 0 && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">No orders found</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}


