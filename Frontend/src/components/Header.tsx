import './Header.css';


interface HeaderProps {
    userName: string;
}



export default function Header({userName}: HeaderProps) {

  return (
        <header className='header'>
            <h1>Welcome, {userName}</h1>
            <div className='headerBtn'>
                <a href='#' className='bookingBtn'>+ New Booking</a>
            </div>
        </header>
  )
}
