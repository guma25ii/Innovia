import './Sidebar.css';
import logo from '../assets/logo.svg'

export default function SideBar() {
  return (
        <div className="sidebar">
            <img src={logo} alt="Innovia Hub" className='siderbarLogo' />
            <nav >
                {/* Länkar till Calender och Dashboard här */}
                <ul>
                    <li className="sidebar-link sidebar-link--active">Dashboard</li>
                    <li className="sidebar-link">Calendar</li>
                </ul>
            </nav>
            <div className='sidebarUser'>
                <h3>user lastname</h3>
            </div>
            
        </div>
  )
}
