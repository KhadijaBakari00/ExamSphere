import React from 'react'
import {Outlet} from 'react-router-dom'
import Adminnavbar from './Adminnavbar'
import AdminDashboard from './AdminDashboard'


function Admin() {
  return (
    <div className="flex">
    <Adminnavbar />
    <Outlet />
  

    </div>
  )
}

export default Admin