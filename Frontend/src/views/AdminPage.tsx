import { useEffect, useState } from 'react';
import './CSS/AdminPage.css'
import SummaryCard from '../components/SummaryCard';
import BookingSummary from '../components/BookingSummary';
import { apiDeleteBooking, apiGetAllBookings } from '../ts/apiCalls/Booking';




interface AdminDataProps{
    id: number
    title: string,
    value: number

}

export type Status = "Booked" | "Cancelled";

type FilterData = "All" | "Booked" | "Cancelled";

type BookingRowDataProps = {
    id: number,
    userId: string,
    date: string,
    startTime: string,
    endTime: string,
    resourceName: string,
    status: Status
}



export default function AdminPage() {

    
    const [bookingRow, setBookingRow] = useState<BookingRowDataProps[]>([]);

    const [summary] = useState<AdminDataProps[]>([
    {id: 1, title: "Total Bookings Today", value: 12},
    {id: 2, title: "Cancelled Bookings", value: 12}
    ]);
    const [filterStatus, setFilterStatus] = useState<FilterData>("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [endDate, setEndDate] = useState<string>();
    const [startDate, setStartDate] = useState<string>();

const filteredBookings = bookingRow.filter(booking => {
    const matchSearch = booking.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.resourceName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === "All" || booking.status === filterStatus;
    const matchDates = (!startDate || booking.date >= startDate) && (!endDate || booking.date <= endDate);
    return matchSearch && matchStatus && matchDates;

})
    async function handleDelete(id: number){
        try{
            await apiDeleteBooking(id);
            setBookingRow(bookingRow.filter(booking => booking.id !== id))


        }catch{
            console.error("Failed to delete booking")
        }
        

    }




    useEffect(() => {
        async function fetchBookings() {
            const data = await  apiGetAllBookings();
            const withStatus = data.map(booking => ({
                ...booking, status: "Booked" as Status
            }));
            
                setBookingRow(withStatus)
        }
        fetchBookings();

    },[])


  return (
    <div className='summaryContent'>
       <h2>System Activity Summary</h2>
       <div className='summaryCardContent'>
        {summary.map(item => ( 
        <SummaryCard 
        key={item.id}
        title={item.title}
        value={item.value}/>
        ))}
        </div>
       <div className='filterStatus'>
        <input type="text" className='filterControl'  placeholder='Search Employee or Room' value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as FilterData)} className='filterControl'>
            <option value="All">All Statuses</option>
            <option value="Booked">Booked</option>
            <option value="Cancelled">Cancelled</option>
        </select>
        <input type="date" value={startDate ?? ""} onChange={(e) => setStartDate(e.target.value)} className='filterControl'/>
        <input type="date" value={endDate ?? ""} onChange={(e) => setEndDate(e.target.value)} className='filterControl'/>
       </div>
       <table>
        <thead>
            <tr>
            <th>EMPLOYEE</th>
            <th>BOOKING DATE</th>
            <th>TIME SLOT</th>
            <th>RESOURCE BOOKED</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
            </tr>
        </thead>
        <tbody>
            {filteredBookings.map(booking => (
                <BookingSummary
                key={booking.id}
                id={booking.id}
                userId={booking.userId}
                date={booking.date}
                startTime={booking.startTime}
                endTime={booking.endTime}
                resourceName={booking.resourceName}
                status={booking.status}
                onDelete={handleDelete}
                />
            ))}
        </tbody>
       </table>
    </div>
  )
}
