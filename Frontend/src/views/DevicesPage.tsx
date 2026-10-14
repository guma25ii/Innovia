import { useEffect, useState } from "react"
import { getDevices } from "../ts/apiCalls/Resource";
import type { DeviceDto } from "../ts/dto/DeviceDto";
import type { MeasurementDto } from "../ts/dto/MeasurementDto";

import { startTelemetryConnection, telemetryConnection } from "../ts/telemetrySignalr";


export default function DevicesPage() {

    const [devices, setDevices] = useState<DeviceDto[]>([]);
    const [latestValue, setLatestValue] = useState<Record<string, { temperature?: number; co2?: number }>>({});

    useEffect(() => {
        getDevices().then(setDevices).catch(console.error);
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
        <div>
            <ul>
                {devices.map((device) => (
                    <li key={device.id}>
                        {device.serial} {device.model} {device.status} {latestValue[device.id]?.temperature?.toFixed(1)} {latestValue[device.id]?.co2?.toFixed(0)}
                    </li>
                ))}
            </ul>
        </div>
    )
}
