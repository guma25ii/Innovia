export type DeviceDto = {
    id: string,
    tenantId: string,
    roomId: string | null,
    model: string,
    serial: string,
    status: string,
}