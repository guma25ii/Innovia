import { useEffect, useState } from 'react'
import './CSS/ReserveCard.css'
import type { BookingDataProps } from '../views/DashboardPage'
import type { ReserveModel } from '../views/CalendarPage'
import type { ResourceDto } from '../ts/dto/ResourceDTO'



interface CategoryProps {
    reserveModel: ReserveModel
    setReserveModel: React.Dispatch<React.SetStateAction<ReserveModel>>
    categoryOptions: string[],
    filteredCategory: ResourceDto[]
}


export default function ReserveCard({categoryOptions, filteredCategory, reserveModel, setReserveModel}: CategoryProps) {



    
    /*const [date, setDate] = useState<string>("");
    const [startTime, setStartTime] = useState<string>("");
    const [endTime, setEndTime] = useState<string>("");*/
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
    if(reserveModel.selectedDate === null || reserveModel.selectedStartTime === null || reserveModel.selectedEndTime === null){
        setErrorMessage("Please fill in all fields")
        setSuccessMessage("");
        return
    }

    const newBooking: BookingDataProps = {
        id: Date.now(),
        title: reserveModel.selectedResource,
        date: reserveModel.selectedDate.toString(), //Could posibly switch to temporal instead of using string!!!
        startTime: reserveModel.selectedStartTime.toString(),
        endTime: reserveModel.selectedEndTime.toString()
    }
    setReserveModel({
        ...reserveModel,
        selectedDate: null,
        selectedEndTime: null,
        selectedStartTime: null
    })
    setErrorMessage("");
    setSuccessMessage("Booking Confirmed");
    console.log(newBooking);
}


  return (
    <div className='reserveCard'>
        <label htmlFor="categoryType">Category</label>
        <select id="categoryType" className='selectValue' value={reserveModel.selectedCategory} onChange={(e) => setReserveModel({
            ...reserveModel,
            selectedCategory: e.target.value
        })}>
            {categoryOptions.map(cat => (
                <option 
                key={cat}
                value={cat}>{cat}</option>
            ))}
        </select>

        <label htmlFor="resourceType">Resource</label>
        <select id='resourceType' className='selectValue' value={reserveModel.selectedResource} onChange={(e) => setReserveModel({
            ...reserveModel,
            selectedResource: e.target.value
        })}>
         {filteredCategory.map(item => (
            <option
            key={item.id}
            value={item.name}
            title={item.name}>
            {item.name}</option>
         ))}
        </select>

        <label htmlFor="dateValue">Date</label>
        <input id='dateValue' type="date" className='timeValue' value={reserveModel.selectedDate?.toString() ?? ''} onChange={(e) => setReserveModel({
            ...reserveModel,
            selectedDate: Temporal.PlainDate.from(e.target.value)
        })}/>
        <div className='timeContent'>
            <div className='timeGroup'>
                <label htmlFor="startTime">Start Time</label>
                <input id='startTime' type="time" className='timeValue' value={reserveModel.selectedStartTime?.toString() ?? ''} onChange={(e) => setReserveModel({
                    ...reserveModel,
                    selectedStartTime: Temporal.PlainTime.from(e.target.value)
                })}/>
            </div>
            <div className='timeGroup'>
                <label htmlFor="endTime">End Time</label>
                <input id='endTime' type="time" className='timeValue' value={reserveModel.selectedEndTime?.toString() ?? ''} onChange={(e) => setReserveModel({
                    ...reserveModel,
                    selectedEndTime: Temporal.PlainTime.from(e.target.value)
                })}/>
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
