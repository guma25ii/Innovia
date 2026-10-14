import './CSS/SensorCard.css';

interface SensorCardProps {
    title: string,
    serial: string,
    temperature?: number,
    co2?: number,
    status: string
}

export default function SensorCard({ title, serial, temperature, co2, status }: SensorCardProps) {
    return (
        <div className='sensorCard'>
            <p className='sensorCardTitle'>{title}</p>

            <div className='sensorCardStats'>
                <div className='sensorStat'>
                    <p className='sensorStatLabel'>Temperatur</p>
                    <h3 className='sensorStatValue'>
                        {temperature?.toFixed(1) ?? '–'}
                        <span className='sensorStatUnit'>°C</span>
                    </h3>
                </div>
                <div className='sensorStat'>
                    <p className='sensorStatLabel'>CO₂</p>
                    <h3 className='sensorStatValue'>
                        {co2?.toFixed(0) ?? '–'}
                        <span className='sensorStatUnit'>ppm</span>
                    </h3>
                </div>
            </div>

            <div className='sensorCardFooter'>
                <p className='sensorCardSerial'>{serial}</p>
                <span className={status === 'active' ? 'sensorStatus sensorStatusActive' : 'sensorStatus sensorStatusInactive'}>
                    {status}
                </span>
            </div>
        </div>
    )
}
