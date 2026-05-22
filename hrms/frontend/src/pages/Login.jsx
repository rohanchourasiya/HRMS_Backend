import React from 'react'

const Login = () => {
  return (
    <div className='min-h-screen grid place-items-center bg-linear-to-br from-slate-900 to-slate-100'>
      <div className='w-full max-w-md bg-white/20 backdrop-blur-lg p-8 rounded-2xl shadow-2xl'>
        <h2 className='text-2xl font-bold text-white mb-6 text-center'>HRMS Login</h2>
        <input className='w-full mb-4 p-3 rounded-lg bg-white/20 text-white outline-none' type="email" placeholder='Email' />
        <input className='w-full mb-6 p-3 rounded-lg bg-white/20 text-white outline-none' type="password" placeholder='Password' />
        <button className='w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition'>Login</button>
      </div>
    </div>
  )
}

export default Login
