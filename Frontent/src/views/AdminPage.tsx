import { useState } from 'react';
import './AdminPage.css'
import SummaryCard from '../components/SummaryCard';
import BookingSummary from '../components/BookingSummary';

interface AdminDataProps{
    id: number
    title: string,
    value: number

}

export type Status = "Booked" | "Cancelled";

type FilterData = "All" | "Booked" | "Cancelled";

type BookingRowDataProps = {
    id: number,
    employeeName: string,
    employeeEmail: string,
    bookingDate: string,
    startTime: string,
    endTime: string,
    resourceBooked: string,
    status: Status
}



export default function AdminPage() {
    const [bookingRow, setBookingRow] = useState<BookingRowDataProps[]>([
     {id: 1, employeeName: "Sara", employeeEmail: "saraharenemail@email.com", bookingDate: "2026-09-19", startTime: "12:00", endTime: "13:00", resourceBooked: "Hot Desk #4", status: "Booked" },
     {id: 2, employeeName: "Bigfot", employeeEmail: "Bigfotharenemail@email.com", bookingDate: "2026-08-14", startTime: "13:00", endTime: "14:00", resourceBooked: "Meeting Room", status: "Booked" },
     {id: 3, employeeName: "Dracula", employeeEmail: "Draculaharenemail@email.com", bookingDate: "2026-09-10", startTime: "10:00", endTime: "13:00", resourceBooked: "VR Headset", status: "Booked" },
     {id: 4, employeeName: "Bengt", employeeEmail: "Bengtharenemail@email.com", bookingDate: "2026-09-12", startTime: "17:00", endTime: "19:00", resourceBooked: "Hot Desk #1", status: "Booked" },
     {id: 5, employeeName: "Bamse", employeeEmail: "Bamseharenemail@email.com", bookingDate: "2026-11-09", startTime: "12:00", endTime: "15:00", resourceBooked: "Boardroom", status: "Cancelled" },
     {id: 6, employeeName: "Gerd", employeeEmail: "Gerdharenemail@email.com", bookingDate: "2026-12-24", startTime: "09:00", endTime: "11:00", resourceBooked: "AI Server", status: "Booked" },
    ])

    const [summary,setSummary] = useState<AdminDataProps[]>([
    {id: 1, title: "Total Bookings Today", value: 12},
    {id: 2, title: "Cancelled Bookings", value: 12}
    ]);

    const [filterStatus, setFilterStatus] = useState<FilterData>("All");

    const [searchTerm, setSearchTerm] = useState("");

    const [endDate, setEndDate] = useState<string>();

    const [startDate, setStartDate] = useState<string>();






const filteredBookings = bookingRow.filter(booking => {
    const matchSearch = booking.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.resourceBooked.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === "All" || booking.status === filterStatus;
    const matchDates = (!startDate || booking.bookingDate >= startDate) && (!endDate || booking.bookingDate <= endDate);
    return matchSearch && matchStatus && matchDates;


})
    function handleDelete(id: number){
        setBookingRow(bookingRow.filter(booking => booking.id !== id))
    }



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
                employeeName={booking.employeeName}
                employeeEmail={booking.employeeEmail}
                bookingDate={booking.bookingDate}
                startTime={booking.startTime}
                endTime={booking.endTime}
                resourceBooked={booking.resourceBooked}
                status={booking.status}
                onDelete={handleDelete}
                />
            ))}
        </tbody>
       </table>
    </div>
  )
}
