import { useEffect, useState } from "react"
import { getDevices } from "../ts/apiCalls/Resource";
import type { DeviceDto } from "../ts/dto/DeviceDto";


export default function DevicesPage() {

    const [devices, setDevices] = useState<DeviceDto[]>([]);

    useEffect(() => {
        getDevices().then(setDevices).catch(console.error);
    }, [])
    return (
        <div>
            <ul>
                {devices.map((device) => (
                    <li key={device.id}>
                        {device.serial} {device.model} {device.status}
                    </li>
                ))}
            </ul>
        </div>
    )
}
