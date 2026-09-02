import './BookingCard.css'

interface BookingProps{
    id: number
    title: string,
    date: string,
    startTime: string
    endTime: string
    onCancel: (id: number) => void;
}




export default function BookingCard({id, title, date, startTime, endTime, onCancel}: BookingProps) {


  return (
    <div className="BookingCard">
        <div>
            <h3 className="BookingTitle">{title}</h3>
            <p className="BookingTime">{date} {startTime} - {endTime}</p>
        </div>
            <button type="button" className="CancelBtn" onClick={() => onCancel(id)}>Cancel</button>
    </div>
  )
}
