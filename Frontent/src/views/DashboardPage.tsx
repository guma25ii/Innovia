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


export type BookingDataProps = {
    id: number,
    title:string,
    date: string,
    startTime: string,
    endTime: string
    }

type OverviewDataProps = {
    id: number,
    title: string,
    total: number,
    available: number
}

type ResourceDataProps = {
    id: number,
    image: string,
    title: string,
    totalValue: number,
    freeValue: number,
    available: Available
}



export default function DashboardPage() {

    const [bookings, setBookings] = useState<BookingDataProps[]>([
    {id: 1, title: "Meeting Room", date: "2025-10-11", startTime: "11:00", endTime: "12:00" },
    {id: 2, title: "Collaborative Boardroom", date: "2026-11-11", startTime: "18:00", endTime: "20:00" },
    {id: 3, title: "VR Headset", date: "2026-09-14", startTime: "18:00", endTime: "19:00" },
    {id: 4, title: "AI Server", date: "2002-11-02", startTime: "14:00", endTime: "15:00" },
    {id: 5, title: "Meeting Room", date: "2025-10-11", startTime: "11:00", endTime: "12:00" },
    {id: 6, title: "Collaborative Boardroom", date: "2027-02-11", startTime: "18:00", endTime: "20:00" },
    {id: 7, title: "VR Headset", date: "2027-09-14", startTime: "18:00", endTime: "19:00" },
    {id: 8, title: "AI Server", date: "2025-12-10", startTime: "14:00", endTime: "15:00" }
    ])


    const [overviewData, setOverviewData] = useState<OverviewDataProps[]>([
    { id: 1, title: "Available Desks", total: 15, available: 12 },
    { id: 2, title: "Meeting Rooms", total: 4, available: 2 },
    { id: 3, title: "VR Headsets", total: 4, available: 3 },
    { id: 4, title: "AI Server Instance", total: 1, available: 1 },
    ]);

    const [resourceData, setResourceData] = useState<ResourceDataProps[]>([
        { id: 1, image: hotDesksImg, title: "Dedicated Hot Desks", totalValue: 15, freeValue: 12, available: "Available" },
        { id: 2, image: boardroomImg, title: "Collaborative Boardroom", totalValue: 4, freeValue: 2, available: "Limited Space" },
        { id: 3, image: vrHeadsetImg, title: "VR Headset", totalValue: 4, freeValue: 3, available: "Available" },
        { id: 4, image: aiServerImg, title: "AI Server", totalValue: 1, freeValue: 0, available: "Fully Booked" }
    ])



    const today = new Date().toISOString().split("T")[0];

    const upcomingBookings = bookings.filter(b => b.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    const pastBookings = bookings.filter(b => b.date < today).sort((a, b) => b.date.localeCompare(a.date));

    function handleCancel(id: number){
        setBookings(bookings.filter(booking => booking.id !== id))
    }

  return (
    <div className="dashboardContent">
        <div className="bookingOverview">
            <h2>Booking Overview</h2>
            <div className="overviewCards" >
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
        <div className="exploreResources">
            <h2>Explore All Resources</h2>
                <div className="recourceCards" >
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
        <div className='bookingsColumn'>
        <div className="myBookings">
            <h2>My Bookings</h2>
            {upcomingBookings.map(booking => (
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
            <div className='pastBookings'>
                <h2>Past Bookings</h2>
                {pastBookings.map(booking => (
                    <BookingCard
                    key={booking.id}
                    id={booking.id}
                    title={booking.title}
                    date={booking.date}
                    startTime={booking.startTime}
                    endTime={booking.endTime}
                    onCancel={handleCancel}
                    buttonText='Delete'
                    />
                ))}
                </div>
            </div>
        </div>
</div>
  )
}
