import { useState } from 'react';
import './AdminPage.css'



interface AdminDataProps{
    id: number
    title: string,
    value: number

}


type Status = "Booked" | "Cancelled";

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
     {id: 1, employeeName: "Sara", employeeEmail: "saraharenemail@email.com", bookingDate: "10 Oktober", startTime: "12:00", endTime: "13:00", resourceBooked: "Hot Desk #4", status: "Booked" },
     {id: 2, employeeName: "Bigfot", employeeEmail: "Bigfotharenemail@email.com", bookingDate: "13 September", startTime: "13:00", endTime: "14:00", resourceBooked: "Hot Desk #4", status: "Booked" },
     {id: 3, employeeName: "Dracula", employeeEmail: "Draculaharenemail@email.com", bookingDate: "22 November", startTime: "10:00", endTime: "13:00", resourceBooked: "Hot Desk #4", status: "Booked" },
     {id: 4, employeeName: "Bengt", employeeEmail: "Bengtharenemail@email.com", bookingDate: "21 November", startTime: "17:00", endTime: "19:00", resourceBooked: "Hot Desk #4", status: "Booked" },
     {id: 5, employeeName: "Bamse", employeeEmail: "Bamseharenemail@email.com", bookingDate: "10 December", startTime: "12:00", endTime: "15:00", resourceBooked: "Hot Desk #4", status: "Cancelled" },
     {id: 6, employeeName: "Gerd", employeeEmail: "Gerdharenemail@email.com", bookingDate: "24 December", startTime: "09:00", endTime: "11:00", resourceBooked: "Hot Desk #4", status: "Booked" },
    ])

    const [summary,setSummary] = useState<AdminDataProps[]>([
    {id: 1, title: "Total Bookings Today", value: 12},
    {id: 2, title: "Cancelled Bookings", value: 12}
    ]);


    function handleDelete(id: number) {
        setBookingRow(bookingRow.filter(booking => booking.id !== id))
    }


  return (
    <div className='summaryContent'>
       <h2>System Activity Summary</h2>
       <div>{summary.map(item => ( 
        <div key={item.id} className='summaryCard'>
            <p>{item.title}</p>
            <h3>{item.value}</h3>
        </div>
       ))}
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
            {bookingRow.map(booking => (
                <tr key={booking.id}>
                <td>{booking.employeeName} <br />{booking.employeeEmail}</td>
                <td>{booking.bookingDate}</td>
                <td>{booking.startTime} - {booking.endTime}</td>
                <td>{booking.resourceBooked}</td>
                <td>{booking.status}</td>
                </tr>
            ))}
        </tbody>
       </table>
       {/*
       <div className='bookingSummary'>
        <div className='bookingInformation'>
            <p>Employee</p>
            <p>Booking Date</p>
            <p>Time Slot</p>
            <p>Resource Booked</p>
            <p>Status</p>
            <p>Actions</p>
        </div>
        <div className='slot'>
            <p>{name}</p>
            <p>{date}</p>
            <p>{time}</p>
            <p>{resource}</p>
            <p>{status}</p>
            <p>{action}</p>
            <button>Delete</button>

        </div>

       </div>
*/}
    </div>
  )
}
