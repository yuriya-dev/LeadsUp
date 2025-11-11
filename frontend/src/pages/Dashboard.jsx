import React, { useEffect, useState } from 'react'
import axios from 'axios'

import { MOCK_DATA } from '../constants'

export default function Dashboard() {
  const [customers, setCustomers] = useState(MOCK_DATA)

  useEffect(() => {
    // example: fetch prioritized customers from backend
    const fetchCustomers = async () => {
      try {
        // this endpoint will be created later; for now we keep mock data
        // const res = await axios.get('/api/customers')
        // setCustomers(res.data.customers)
      } catch (err) {
        // ignore and use mock
      }
    }
    fetchCustomers()
  }, [])

  return (
  <div>
    <h2 className="text-2xl font-semibold mb-4">Prioritized customers</h2>
    <div className="grid gap-4">
      {customers.map((c) => (
        <div key={c.id} className="p-4 bg-white rounded shadow flex justify-between items-center">
          <div>
            <div className="font-medium">{c.name}</div>
            <div className="text-sm text-slate-500">{c.job} · Age {c.age}</div>
          </div>
          <div className="text-right">
            <div className="text-xl font-semibold">{Math.round(c.probability * 100)}%</div>
            <div className="text-xs text-slate-500">probability</div>
          </div>
        </div>
      ))}
    </div>
    </div>
  )
}
