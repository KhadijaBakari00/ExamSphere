import React from 'react'
import { Outlet } from 'react-router-dom'
import Adminnavbar from './Adminnavbar'
import '../Dashboard.css'  

function Admin() {
  return (
    <div className="es-layout">
      <Adminnavbar />
      <div className="es-main">
        <Outlet />
      </div>
    </div>
  )
}

export default Admin
