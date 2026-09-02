import './Sidebar.css';
import logo from '../assets/logo.svg'
import { useState } from 'react';

export default function SideBar() {


    const [active, setActive] = useState("Dashboard");



  return (
        <div className="sidebar">
            <img src={logo} alt="Innovia Hub" className='siderbarLogo' />
            <nav >
                {/* Länkar till Calender och Dashboard här */}
                <ul>
                    <li className={active === "Dashboard" ? "sidebar-link sidebar-link--active" : "sidebar-link"} onClick={() => setActive("Dashboard")}>Dashboard</li>
                    <li className={active === "Calendar" ? "sidebar-link sidebar-link--active" : "sidebar-link"} onClick={() => setActive("Calendar")}>Calendar</li>
                </ul>
            </nav>
            <div className='sidebarUser'>
                <h3>user lastname</h3>
            </div>
            
        </div>
  )
}
