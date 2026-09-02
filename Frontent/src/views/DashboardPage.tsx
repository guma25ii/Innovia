import SideBar from "../components/SideBar"
import Header from "../components/Header"
import './DashboardPage.css'
import OverviewCard from "../components/OverviewCard"
import ResourcesCard from "../components/ResourceCard"
import hotDesksImg from '../assets/hot-desks.jpg';
import boardroomImg from '../assets/boardroom.jpg';
import vrHeadsetImg from '../assets/vr-headset.jpg';
import aiServerImg from '../assets/ai-server.jpg'
import BookingCard from "../components/BookingCard"
import { useState } from "react"
import type { Available } from "../components/ResourceCard"


type BookingProps = {
    id: number,
    title:string,
    date: string,
    startTime: string,
    endTime: string
    }

type OverviewData = {
    id: number,
    title: string,
    total: number,
    available: number
}

type ResourceData = {
    id: number,
    image: string,
    title: string,
    totalValue: number,
    freeValue: number,
    available: Available
}



export default function DashboardPage() {

    const [bookings, setBookings] = useState<BookingProps[]>([
    {id: 1, title: "Meeting Room", date: "10-11-2026", startTime: "11:00", endTime: "12:00" },
    {id: 2, title: "Collaborative Boardroom", date: "14-10-2026", startTime: "18:00", endTime: "20:00" },
    {id: 3, title: "VR Headset", date: "01-12-2026", startTime: "18:00", endTime: "19:00" },
    {id: 4, title: "AI Server", date: "24-12-2026", startTime: "14:00", endTime: "15:00" }
    ])


    const [overviewData, setOverviewData] = useState<OverviewData[]>([
    { id: 1, title: "Available Desks", total: 15, available: 12 },
    { id: 2, title: "Meeting Rooms", total: 4, available: 2 },
    { id: 3, title: "VR Headsets", total: 4, available: 3 },
    { id: 4, title: "AI Server Instance", total: 1, available: 1 },
    ]);

    const [resourceData, setResourceData] = useState<ResourceData[]>([
        { id: 1, image: hotDesksImg, title: "Dedicated Hot Desks", totalValue: 15, freeValue: 12, available: "Available" },
        { id: 2, image: boardroomImg, title: "Collaborative Boardroom", totalValue: 4, freeValue: 2, available: "Limited Space" },
        { id: 3, image: vrHeadsetImg, title: "VR Headset", totalValue: 4, freeValue: 3, available: "Available" },
        { id: 4, image: aiServerImg, title: "AI Server", totalValue: 1, freeValue: 0, available: "Fully Booked" }
    ])

    function handleCancel(id: number){
        setBookings(bookings.filter(booking => booking.id !== id))
    }

  return (
    <div className="dashboardmain">
        <SideBar/>
            <div className="maincontent">
            <Header/>
            <div className="bookingoverview">
                <h2>Booking Overview</h2>
                <div className="OverviewCards" >
                    {overviewData.map(item => (
                       <OverviewCard
                       key={item.id}
                       title={item.title}
                       value={item.available}
                       subtitle={`of ${item.total} Available`}
                       />
                    ))}
                </div>
            </div>
            <div className="contentRow">
            <div className="exploreresources">
                <h2>Explore All Resources</h2>
                    <div className="RecourceCards" >
                        {resourceData.map(item => (
                            <ResourcesCard
                            key={item.id}
                            image={item.image}
                            title={item.title}
                            totalValue={item.totalValue}
                            freeValue={item.freeValue}
                            available={item.available}
                            />
                        ))}
                </div>
            </div>
            <div className="mybookings">
                <h2>My Bookings</h2>
                {bookings.map(booking => (
                    <BookingCard 
                    key={booking.id}
                    id={booking.id}
                    title={booking.title}
                    date={booking.date}
                    startTime={booking.startTime}
                    endTime={booking.endTime}
                    onCancel={handleCancel}
                    />
                ))}
  
                </div>
            </div>
        </div>
    </div>
  )
}
