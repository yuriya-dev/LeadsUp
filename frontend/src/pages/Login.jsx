import React from 'react'

export default function Login() {
  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Login</h2>
      <form className="bg-white p-6 rounded shadow">
        <label className="block mb-2 text-sm">Email</label>
        <input className="w-full p-2 border rounded mb-4" type="email" />
        <label className="block mb-2 text-sm">Password</label>
        <input className="w-full p-2 border rounded mb-4" type="password" />
        <button className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
      </form>
    </div>
  )
}
