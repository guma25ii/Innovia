import './CSS/DevicesPage.css';
import { useEffect, useState } from "react"
import { apiGetAllResources, getDevices } from "../ts/apiCalls/Resource";
import type { DeviceDto } from "../ts/dto/DeviceDto";
import type { MeasurementDto } from "../ts/dto/MeasurementDto";

import { startTelemetryConnection, telemetryConnection } from "../ts/telemetrySignalr";
import type { ResourceDto } from "../ts/dto/ResourceDTO";
import SensorCard from "../components/SensorCard";


export default function DevicesPage() {

    const [devices, setDevices] = useState<DeviceDto[]>([]);
    const [latestValue, setLatestValue] = useState<Record<string, { temperature?: number; co2?: number }>>({});
    const [resources, setResources] = useState<ResourceDto[]>([]);

    useEffect(() => {
        getDevices().then(setDevices).catch(console.error);
        apiGetAllResources().then(setResources).catch(console.error);
    }, [])


    useEffect(() => {
        const handleMeasurement = (m: MeasurementDto) => setLatestValue(prev => ({ ...prev, [m.deviceId]: { ...prev[m.deviceId], [m.type]: m.value } }));
        telemetryConnection.on("measurementReceived", handleMeasurement)
        startTelemetryConnection()
            .catch(console.error)

        return () => {
            telemetryConnection.off("measurementReceived", handleMeasurement)
        }


    }, [])

    return (
        <div className="devicesContent">
            <h2>Sensorer</h2>
            <div className="sensorContent">
                {devices.map((device) => (
                    <SensorCard
                        key={device.id}
                        title={resources.find(r => r.sensorSerial === device.serial)?.name ?? "Ej placerad"}
                        serial={device.serial}
                        status={device.status}
                        temperature={latestValue[device.id]?.temperature}
                        co2={latestValue[device.id]?.co2}
                    />
                ))}
            </div>
        </div>
    )
}
