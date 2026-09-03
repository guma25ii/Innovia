export default function BookingModal({ calendarEvent }: { calendarEvent: any }){
    return (
      <div
        style={{
          padding: "40px",
          background: "yellow",
          color: "black",
          borderRadius: "24px",
          border: "1px solid black",
          fontSize: "24px",
          fontWeight: "bold",
        }}
      >
        {calendarEvent.title}
      </div>
    );
}