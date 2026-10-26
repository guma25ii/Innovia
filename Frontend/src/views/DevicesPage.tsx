import './CSS/DevicesPage.css';
import { useEffect, useState } from "react"
import { apiGetAllResources, getDevices } from "../ts/apiCalls/Resource";
import type { DeviceDto } from "../ts/dto/DeviceDto";
import type { MeasurementDto } from "../ts/dto/MeasurementDto";

import { startTelemetryConnection, telemetryConnection } from "../ts/telemetrySignalr";
import type { ResourceDto } from "../ts/dto/ResourceDTO";
import SensorCard from "../components/SensorCard";
import type { AlertDto } from '../ts/dto/Alertdto';


export default function DevicesPage() {

    const [devices, setDevices] = useState<DeviceDto[]>([]);
    const [latestValue, setLatestValue] = useState<Record<string, { temperature?: number; co2?: number }>>({});
    const [resources, setResources] = useState<ResourceDto[]>([]);
    const [alerts, setAlerts] = useState<Record<string, AlertDto>>({});
    const [iotError, setIotError] = useState<boolean>(false);

    useEffect(() => {
        getDevices().then(setDevices).catch((err) => {
            console.error(err);
            setIotError(true);
        });
        apiGetAllResources().then(setResources).catch(console.error);

    }, [])


    useEffect(() => {
        const handleAlert = (a: AlertDto) => setAlerts(prev => ({ ...prev, [a.deviceId]: a }));
        telemetryConnection.on("alertRaised", handleAlert)



        const handleMeasurement = (m: MeasurementDto) => setLatestValue(prev => ({ ...prev, [m.deviceId]: { ...prev[m.deviceId], [m.type]: m.value } }));
        telemetryConnection.on("measurementReceived", handleMeasurement)
        startTelemetryConnection()
            .catch((err) => {
                console.error(err);
                setIotError(true);
            });
        return () => {
            telemetryConnection.off("measurementReceived", handleMeasurement)
            telemetryConnection.off("alertRaised", handleAlert)
        }
    }, [])

    function handleDismiss(deviceId: string) {
        setAlerts(prev => {
            const copy = { ...prev };
            delete copy[deviceId];
            return copy;
        });
    }

    return (
        <div className="devicesContent">
            <h2>Sensors</h2>
            {iotError ? (
                <div className="iotErrorMessage">
                    Sensor service is currently unavailable. Please try again later.
                </div>
            ) : (
                <div className="sensorContent">
                    {devices.map((device) => (
                        <SensorCard
                            key={device.id}
                            title={resources.find(r => r.sensorSerial === device.serial)?.name ?? "Ej placerad"}
                            serial={device.serial}
                            status={device.status}
                            temperature={latestValue[device.id]?.temperature}
                            co2={latestValue[device.id]?.co2}
                            alert={alerts[device.id]}
                            onDismiss={() => handleDismiss(device.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
