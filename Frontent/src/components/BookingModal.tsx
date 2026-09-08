import type { CalendarEventExternal } from "@schedule-x/calendar";

export default function BookingModal({ calendarEvent }: { calendarEvent: CalendarEventExternal }){
  const handleBooking = () => {
    //Booking logic
  } 
  
  const handleCancelBooking = () => {
    //Cancel Booking logic
  }
  
  return (
      <div
        style={{
          padding: "40px",
          color: "black",
          borderRadius: "24px",
          border: "1px solid black",
          fontSize: "24px",
          fontWeight: "bold",
        }}
      >
        <h3>
          {calendarEvent.title}
        </h3>
        <p>
          {calendarEvent.description}
        </p>
        <p>
          {calendarEvent.start.toString()} - {calendarEvent.end.toString()}
        </p>
        {
          //Booked Conditional
          true?
          <button onClick={handleBooking}>book</button>
          :
          <button onClick={handleCancelBooking}>Cancel</button>
        }
      </div>
    );
}