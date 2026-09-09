import './CSS/BookingSummary.css'
import type { Status } from '../views/AdminPage'

interface BookingSummaryProps{
    id: number,
    employeeName: string,
    employeeEmail: string,
    bookingDate: string,
    startTime: string,
    endTime: string,
    resourceBooked: string,
    status: Status,
    onDelete: (id: number) => void;
}


export default function BookingSummary({id, employeeName, employeeEmail, bookingDate, startTime, endTime, resourceBooked, status, onDelete}: BookingSummaryProps) {
    
    function getStatusClass(status: Status){
       if(status === "Booked") return "statusBooked"
       if(status === "Cancelled") return "statusCancelled"
    }
  
    return (
        <tr className='SummaryCard'>
            <td>    
                <div className="employeeName">{employeeName}</div>
                <div className="employeeEmail">{employeeEmail}</div></td>
            <td>{bookingDate}</td>
            <td>{startTime} - {endTime}</td>
            <td>
                <span className='resourceBooked'>{resourceBooked}</span></td>
            <td>
                <span className={getStatusClass(status)}>{status}</span>
            </td>
            <td><button type='button' onClick={() => onDelete(id)} className='deleteBtn'>Delete</button></td>
        </tr>

  )
}
