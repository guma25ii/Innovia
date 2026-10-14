import {
  HubConnectionBuilder,
  HubConnectionState,
  type HubConnection,
} from '@microsoft/signalr'

export const telemetryConnection: HubConnection = new HubConnectionBuilder()
  .withUrl('/hubs/telemetry') 
  .withAutomaticReconnect()
  .build()

let starting: Promise<void> | null = null

export function startTelemetryConnection(): Promise<void> {
  if (telemetryConnection.state === HubConnectionState.Connected) return Promise.resolve()
  if (!starting) {
    starting = telemetryConnection.start().catch((err) => {
      starting = null
      throw err
    })
  }
  return starting
}
