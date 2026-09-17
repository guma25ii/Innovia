// Date = YYYYMMDD (t.ex. 20260911), time = HHmm (t.ex. 900, 1330)
export function toZonedDateTime(dateInt: number, timeInt: number): string {
    const year = Math.floor(dateInt / 10000)
    const month = Math.floor((dateInt % 10000) / 100)
    const day = dateInt % 100

    const hour = Math.floor(timeInt / 100)
    const minute = timeInt % 100

    const pad = (n: number) => n.toString().padStart(2, '0')

    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+02:00[Europe/Stockholm]`
}

/**
 * Converts backend DateOnly (YYYY-MM-DD) and TimeOnly (HH:mm:ss) strings 
 * into a Temporal compatible ZonedDateTime string.
 */
export function toZonedDateTimeFromStrings(dateStr: string, timeStr: string): string {
    // dateStr: "2026-09-17"
    // timeStr: "10:00:00" or "10:00"
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hour, minute] = timeStr.split(':').map(Number);

    const pad = (n: number) => n.toString().padStart(2, '0');

    console.log(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+02:00[Europe/Stockholm]`);
    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+02:00[Europe/Stockholm]`;
}