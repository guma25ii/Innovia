import SideBar from "../components/SideBar"
import Header from "../components/Header"
import './DashboardPage.css'
import OverviewCard from "../components/OverviewCard"
import ResourcesCard from "../components/ResourceCard"
import hotDesksImg from '../assets/hot-desks.jpg';
import boardroomImg from '../assets/boardroom.jpg';
import vrHeadsetImg from '../assets/vr-headset.jpg';
import aiServerImg from '../assets/ai-server.jpg'


export default function DashboardPage() {
  return (
    <div className="dashboardmain">
        <SideBar/>
            <div className="maincontent">
            <Header/>
            <div className="bookingoverview">
                <h2>Booking Overview</h2>
                <div className="OverviewCards" >
                    <OverviewCard title="Available Desks" value={12} subtitle="of 15 Available" ></OverviewCard>
                    <OverviewCard title="Meeting Rooms" value={2} subtitle="of 4 Available" ></OverviewCard>
                    <OverviewCard title="VR Headsets" value={3} subtitle="of 4 Available" ></OverviewCard>
                    <OverviewCard title="AI Server Instance" value={1} subtitle="of 1 Available" ></OverviewCard>
                </div>
            </div>
            <div className="exploreresources">
                <h2>Explore All Resources</h2>
                    <div className="RecourceCards" >
                        <ResourcesCard image={hotDesksImg}  title="Dedicated Hot Deks" totalValue={15} freeValue={12} available={"Available"}></ResourcesCard>
                        <ResourcesCard image={boardroomImg} title="Collaborative Boardroom"  totalValue={4} freeValue={2} available={"Limited Space"}></ResourcesCard>
                        <ResourcesCard image={vrHeadsetImg} title="VR Headset" totalValue={4} freeValue={3} available={"Available"}></ResourcesCard>
                        <ResourcesCard image={aiServerImg} title="AI Server" totalValue={1} freeValue={0} available={"Fully Booked"}></ResourcesCard>
                </div>
            </div>
            <div className="mybookings">
                <h2>My Bookings</h2>
            </div>
        </div>
    </div>
  )
}
