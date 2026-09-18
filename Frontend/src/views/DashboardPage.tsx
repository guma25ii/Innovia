import './CSS/DashboardPage.css'
import OverviewCard from "../components/OverviewCard"
import ResourcesCard from "../components/ResourceCard"
import hotDesksImg from '../assets/hot-desks.jpg';
import boardroomImg from '../assets/boardroom.jpg';
import vrHeadsetImg from '../assets/vr-headset.jpg';
import aiServerImg from '../assets/ai-server.jpg'
import BookingCard from "../components/BookingCard"
import { useState, useEffect } from "react"
import { apiGetMyBookings, apiDeleteBooking } from "../ts/apiCalls/Booking"
import { apiGetResourceAvailability } from "../ts/apiCalls/Resource"
import type { BookingDto } from "../ts/dto/BookingDto"
import type { ResourceAvailabilityDto } from "../ts/dto/ResourceAvailabilityDto"

const RESOURCE_TYPE_INFO: Record <string, { title: string; image: string }> = {
    Desk: { title: "Dedicated Hot Desks", image: hotDesksImg },
    MeetingRoom: { title: "Collaborative Boardroom", image: boardroomImg },
    VRHeadset: { title: "VR Headset", image: vrHeadsetImg },
    AIServer: { title: "AI Server", image: aiServerImg },
}

function getAvailabilityStatus(available: number, total: number) {
    if (available === 0) return "Fully Booked"
    if (available <= total * 0.3) return "Limited Space"
    return "Available"
}


export default function DashboardPage() {

    const [bookings, setBookings] = useState<BookingDto[]>([]);
    const [availability, setAvailability] = useState<ResourceAvailabilityDto[]>([]);

    useEffect(() => {
        apiGetMyBookings().then(setBookings).catch(console.error);
        apiGetResourceAvailability().then(setAvailability).catch(console.error);
    }, []);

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
