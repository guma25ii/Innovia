import { useEffect, useState } from 'react'
import './CSS/ReserveCard.css'
import type { BookingDataProps } from '../views/DashboardPage'

interface ResourceOptionsProps  {
    id: number,
    name: string,
    type: string
}

export default function ReserveCard() {

    const categoryOptions = ["Desk", "MeetingRoom", "VRHeadset", "AiServer"];

    const [selectedCategory, setSelectedCategory] = useState<string>("Desk")


    const resourceOptions: ResourceOptionsProps[] = [
        {id: 1, name: "Hot Desk #1", type: "Desk"},
        {id: 2, name: "Hot Desk #2", type: "Desk" },
        {id: 3, name: "Hot Desk #3", type: "Desk" },
        {id: 4, name: "Boardroom #1", type: "MeetingRoom" },
        {id: 5, name: "Boardroom #2", type: "MeetingRoom"  },
        {id: 6, name: "Boardroom #3", type: "MeetingRoom"  },
        {id: 7, name: "Boardroom #4", type: "MeetingRoom"  },
        {id: 8, name: "VR Headset #1", type: "VrHeadset" },
        {id: 9, name: "VR Headset #2", type: "VrHeadset"  },
        {id: 10, name: "VR Headset #3", type: "VrHeadset"  },
        {id: 11, name: "VR Headset #4", type: "VrHeadset"  },
        {id: 12, name: "AI Server #1", type: "AiServer"}
    ]

    const [selectedResource, setSelectedResource] = useState<string>("");
    const [date, setDate] = useState<string>("");
    const [startTime, setStartTime] = useState<string>("");
    const [endTime, setEndTime] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [successMessage, setSuccessMessage] = useState<string>("");

    const filteredResources = resourceOptions.filter(r => r.type === selectedCategory);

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
        <label htmlFor="categoryType">Category</label>
        <select id="categoryType" className='selectValue' value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            {categoryOptions.map(cat => (
                <option 
                key={cat}
                value={cat}>{cat}</option>
            ))}
        </select>

        <label htmlFor="resourceType">Resource</label>
        <select id='resourceType' className='selectValue' value={selectedResource} onChange={(e) => setSelectedResource(e.target.value)}>
         {filteredResources.map(item => (
            <option
            key={item.id}
            value={item.name}
            title={item.name}>
            {item.name}</option>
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
