import './ReserveCard.css'

export default function ReserveCard() {
  return (
    <div className='reserveCard'>
        <label htmlFor="resourceType">Resource type</label>
        <select id='resourceType' className='selectValue'>
            <option value="HotDesk">Hot Desk</option>
            <option value="BoardRoom">Boardroom</option>
            <option value="VRHeadset">VR Headset</option>
            <option value="AIServer">AI Server </option>
        </select>
        <label htmlFor="dateValue">Date</label>
        <input id='dateValue' type="date" className='timeValue'/>
        <div className='timeContent'>
            <div className='timeGroup'>
                <label htmlFor="startTime">Start Time</label> 
                <input id='startTime' type="time" className='timeValue'/>
            </div>
            <div className='timeGroup'>
                <label htmlFor="endTime">End Time</label>
                <input id='endTime' type="time" className='timeValue'/>
            </div>
        </div>
        <div className='confirmContent'>
        <button className='confirmBtn'>+ Confirm Booking</button>
        </div>
    </div>
  )
}
