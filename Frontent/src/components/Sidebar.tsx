import './Sidebar.css';
import logo from '../assets/logo.svg'
import { useState } from 'react';


interface SideBarProps {
    userName: string;
}

export default function SideBar({userName}: SideBarProps) {

    const [active, setActive] = useState("Dashboard");

  return (
        <div className="sidebar">
            <img src={logo} alt="Innovia Hub" className='sidebarLogo' />
            <nav >

                <ul>
                    <li className={active === "Dashboard" ? "sidebarLink sidebarLinkActive" : "sidebarLink"} onClick={() => setActive("Dashboard")}>Dashboard</li>
                    <li className={active === "Calendar" ? "sidebarLink sidebarLinkActive" : "sidebarLink"} onClick={() => setActive("Calendar")}>Calendar</li>
                    <li className={active === "Bookings" ? "sidebarLink sidebarLinkActive" : "sidebarLink"} onClick={() => setActive("Bookings")}>Bookings</li>
                </ul>
            </nav>
            <div className='sidebarUser'>
                <h3>{userName}</h3>
            </div>
        </div>
  )
}
