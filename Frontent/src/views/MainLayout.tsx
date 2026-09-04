import SideBar from "../components/SideBar"
import Header from "../components/Header"
import DashboardPage from "./DashboardPage"
import './MainLayout.css';



export default function MainLayout() {
    const userName = "Sara Connor"


  return (
    <div className="dashboardMain">
        <SideBar userName={userName} />
        <div className="mainContent">
            <Header userName={userName}/>
            <DashboardPage/>
        </div>

    </div>
  )
}
