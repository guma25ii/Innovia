import SideBar from "../components/SideBar"
import Header from "../components/Header"
import './DashboardPage.css'

export default function DashboardPage() {
  return (
    <div className="dashboardmain">
        <SideBar/>
            <div className="maincontent">
            <Header/>
            <div className="bookingoverview">
                <h2>Booking Overview</h2>
                <h3>Availible Desks</h3>
                <h3>Meeting Rooms</h3>
                <h3>VR Headsets</h3>
                <h3>AI Server instance</h3>
            </div>
            <div className="exploreresources">
                <h2>Explore All Resources</h2>
                <div>Dedicated Hot Desks</div>
                <div>Collaborative Boardroom</div>
                <div>VR Headset</div>
                <div>AI Server</div>
            </div>
            <div className="mybookings">
                <h2>My Bookings</h2>
            </div>
        </div>
    </div>
  )
}
