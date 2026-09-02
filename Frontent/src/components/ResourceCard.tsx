import './ResourceCard.css';

export type Available = "Available" | "Limited Space" | "Fully Booked"

interface RecourceCardProps{
  image: string,
  title: string,
  totalValue: number,
  freeValue: number
  available: Available
}



function getStatusClass(status: Available){
  if(status === "Available") return "status-available"
  if(status === "Limited Space") return "status-limited"
  if(status === "Fully Booked") return "status-fullyBooked"
  
}




export default function ResourceCard({image, title,  totalValue, freeValue, available}: RecourceCardProps) {
  return (
     <div className='ResourceCard'>
        <img src={image} alt={title} className='ResourceCardImage'/>
        <div className='CardContent'>
          <div className='CardHeader'>
            <h3 className='ResourceCardTitle'>{title}</h3>
            <p className={`ResourceCardAvailable ${getStatusClass(available)}`}>{available}</p> 
          </div>
            <div className='CardStats'>
              <div className='StatGroup'>
                <p className='StatLabel'>Total Units</p>
                <p className='ResourceCardTotalValue'>{totalValue}</p>
                </div>
              <div className='StatGroup'>
            <p className='StatLabel'>Current Free</p>
            <p className='ResourceCardFreeValue'>{freeValue}</p>
          </div>
        </div>
      </div>
    </div>
  )
} 
