import SideBar from "../components/Sidebar";
import Header from "../components/Header"
import DashboardPage from "./DashboardPage"
import AdminPage from "./AdminPage";
import './MainLayout.css';



export default function MainLayout() {
    const userName = "Sara Connor"


  return (
    <div className="dashboardMain">
        <SideBar userName={userName} />
        <div className="mainContent">
            <Header userName={userName}/>
            <AdminPage/>
        </div>

    </div>
  )
}
