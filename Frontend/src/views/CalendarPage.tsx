import ReserveCard from "../components/ReserveCard"
import CalenderView from "./CalenderView"
import './CSS/CalendarPage.css'

export default function CalendarPage() {
  return (
    <div className="calendarContent">
      <div className="calendarWrapper">
      <CalenderView/>
      </div>
        <div className="reserveContent">
          <h3 className="reserveTitle">Reserve Resource</h3>
          <ReserveCard/>
        </div>
    </div>
  )
}
