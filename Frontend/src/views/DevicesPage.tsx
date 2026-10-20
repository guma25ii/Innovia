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
    // alla enheter från backend
    const [devices, setDevices] = useState<DeviceDto[]>([]);
    // nyckeln = enhetens id värde eller senaste temp och co2
    const [latestValue, setLatestValue] = useState<Record<string, { temperature?: number; co2?: number }>>({});
    // alla rum och resurser
    const [resources, setResources] = useState<ResourceDto[]>([]);
    // nyckeln = enhetens Id, värde är senaste larmet
    const [alerts, setAlerts] = useState<Record<string, AlertDto>>({})


    // hämtar enheter och resurser från backend 
    useEffect(() => {
        getDevices().then(setDevices).catch(console.error);
        apiGetAllResources().then(setResources).catch(console.error);
    }, [])


    useEffect(() => {
        // tar emot larmet och sparar det i alerts under enhetens id
        const handleAlert = (a: AlertDto) => setAlerts(prev => ({ ...prev, [a.deviceId]: a }));
        // När eventet "alertRaised" kommer in från backend (RealtimeListener.cs) körs handleAlert.
        // Anslutningen till backend skapas i telemetrySignalr.ts.
        telemetryConnection.on("alertRaised", handleAlert)


        // tar emot värdet och sparar det i latsetvalue under enhetens id och typ
        const handleMeasurement = (m: MeasurementDto) => setLatestValue(prev => ({ ...prev, [m.deviceId]: { ...prev[m.deviceId], [m.type]: m.value } }));
        telemetryConnection.on("measurementReceived", handleMeasurement)
        //startar anslutningen till hubben
        startTelemetryConnection()
            .catch(console.error)

        return () => {
            // cleanupp funktion som react kör när man lämnar sidan, off tar bort 
            // lyssnarna annars blir det dubbla lyssningar nästa gång sidan öppnas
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
            <div className="sensorContent">
                {devices.map((device) => (
                    <SensorCard
                        key={device.id}
                        // kollar att sensor och rum matchar, serial mot resursen
                        title={resources.find(r => r.sensorSerial === device.serial)?.name ?? "Ej placerad"}
                        serial={device.serial}
                        status={device.status}
                        //senaste värdet från signalR ? gör att inget krashar
                        temperature={latestValue[device.id]?.temperature}
                        co2={latestValue[device.id]?.co2}
                        alert={alerts[device.id]}
                        onDismiss={() => handleDismiss(device.id)}
                    />
                ))}
            </div>
        </div>
    )
}
