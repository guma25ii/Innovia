import { useEffect, useState } from 'react'
import './ReserveCard.css'
import type { BookingDataProps } from '../views/DashboardPage'

interface ResourceOptionsProps  {
    id: number,
    title: string,
}

export default function ReserveCard() {


    const resourceOptions: ResourceOptionsProps[] = [
        {id: 1, title: "Hot Desk #1" },
        {id: 2, title: "Hot Desk #2" },
        {id: 3, title: "Hot Desk #3" },
        {id: 4, title: "BoardRoom #1" },
        {id: 5, title: "BoardRoom #2" },
        {id: 6, title: "VR Headset #1" },
        {id: 7, title: "AI Server"}
    ]

    const [selectedResource, setSelectedResource] = useState<string>("");
    const [date, setDate] = useState<string>("");
    const [startTime, setStartTime] = useState<string>("");
    const [endTime, setEndTime] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [successMessage, setSuccessMessage] = useState<string>("");

    useEffect(() => {
        if(successMessage !== ""){
            const timerSuccess = setTimeout(() => (setSuccessMessage("")),3000)
            return () => {
                clearTimeout(timerSuccess)
            }
        }
        if(errorMessage !== ""){
            const timerError = setTimeout(() => (setErrorMessage("")),3000)
            return () => {
                clearTimeout(timerError)
            }
        }

    },[successMessage, errorMessage])

function handleConfirm(){
    if(date === "" || startTime === "" || endTime === ""){
        setErrorMessage("Please fill in all fields")
        setSuccessMessage("");
        return 
    }

    const newBooking: BookingDataProps = {
        id: Date.now(),
        title: selectedResource,
        date: date,
        startTime: startTime,
        endTime: endTime
    }
    setDate("");
    setStartTime("");
    setEndTime("");
    setErrorMessage("");
    setSuccessMessage("Booking Confirmed");
    console.log(newBooking);
}


  return (
    <div className='reserveCard'>
        <label htmlFor="resourceType">Resource type</label>
        <select id='resourceType' className='selectValue' value={selectedResource} onChange={(e) => setSelectedResource(e.target.value)}>
         {resourceOptions.map(item => ( 
            <option 
            key={item.id}
            title={item.title}>
            {item.title}</option>
         ))}
        </select>
        <label htmlFor="dateValue">Date</label>
        <input id='dateValue' type="date" className='timeValue' value={date} onChange={(e) => setDate(e.target.value)}/>
        <div className='timeContent'>
            <div className='timeGroup'>
                <label htmlFor="startTime">Start Time</label> 
                <input id='startTime' type="time" className='timeValue' value={startTime} onChange={(e) => setStartTime(e.target.value)}/>
            </div>
            <div className='timeGroup'>
                <label htmlFor="endTime">End Time</label>
                <input id='endTime' type="time" className='timeValue' value={endTime} onChange={(e) => setEndTime(e.target.value)}/>
            </div>
        </div>
        <div className='confirmContent'>
        <button type='button' className='confirmBtn' onClick={handleConfirm}>+ Confirm Booking</button>
        </div>
        {(successMessage || errorMessage) && (
        <div className='toast'>
            {errorMessage && <p className='errorText'>{errorMessage}</p>}
            {successMessage && <p className='successText'>{successMessage}</p>}
        </div>
        )}
    </div>
  )
}
