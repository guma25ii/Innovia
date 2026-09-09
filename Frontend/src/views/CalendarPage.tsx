import ReserveCard from "../components/ReserveCard"
import './CSS/CalendarPage.css'

export default function CalendarPage() {
  return (
    <div className="calendarContent">
      <div>
        <h1>KalenderSidan</h1>
        <p>kalenderkomponent här</p>
        </div>
        <div className="reserveContent">
          <h3 className="reserveTitle">Reserve Resource</h3>
          <ReserveCard/>
        </div>
    </div>
  )
}
