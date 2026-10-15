import './CSS/SensorCard.css';
import type { AlertDto } from '../ts/dto/Alertdto';

interface SensorCardProps {
    title: string,
    serial: string,
    temperature?: number,
    co2?: number,
    status: string,
    alert?: AlertDto,
    onDismiss?: () => void
}

export default function SensorCard({ title, serial, temperature, co2, status, alert, onDismiss }: SensorCardProps) {
    return (
        <div className={alert ? 'sensorCard sensorCardAlert' : 'sensorCard'}>
            <p className='sensorCardTitle'>{title}</p>

            {alert && (
                <div className='sensorAlertBanner'>
                    <span className='sensorAlertIcon'>⚠</span>
                    <span>
                        Larm: {alert.type === 'temperature' ? 'Temperatur' : alert.type} {alert.value.toFixed(1)} {alert.operator} {alert.threshold}
                    </span>
                    <span className='sensorAlertTime'>
                        {new Date(alert.time).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {onDismiss && (
                        <button className='sensorAlertDismiss' onClick={onDismiss} title='Kvittera larm'>
                            Kvittera
                        </button>
                    )}
                </div>
            )}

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
