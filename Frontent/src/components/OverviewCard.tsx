import './OverviewCard.css';

interface OverviewCardProps{
    title: string;
    value: number;
    subtitle: string;
}

export default function OverviewCard({title, value, subtitle}: OverviewCardProps) {
  return (
    <div className='OverviewCard'>
        <p className='OverviewCardTitle'>{title}</p>
        <h3 className='OverviewCardValue'>{value}</h3>
        <p className='OverviewCardSubtitle' >{subtitle}</p>
    </div>
  )
}
