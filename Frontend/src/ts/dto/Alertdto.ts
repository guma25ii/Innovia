
export type AlertDto = {
    ruleId: string,
    tenantSlug: string,
    deviceId: string,
    type: string,
    value: number,
    time: string,
    operator: string,
    threshold: number
}
