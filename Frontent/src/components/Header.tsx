import './Header.css';

export default function Header() {
  return (
        <header className='header'>
            <h1>Welcome, hörredudu</h1>
            <div className='headerBtn'>
                {/* Lägg till länk till Calendern */}
                <a href='#' className='BookingBtn'>+ New Booking</a>
            </div>
        </header>
  )
}
