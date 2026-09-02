import { createEventsServicePlugin } from "@schedule-x/events-service";
import { ScheduleXCalendar, useCalendarApp } from "@schedule-x/react";
import { useEffect, useState } from "react";
import { Temporal } from "temporal-polyfill";
import {
  createViewDay,
  createViewWeekAgenda,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from '@schedule-x/calendar'
import '@schedule-x/theme-default/dist/index.css'

import './CallenderView.css'

type ValuePiece = Date | null;

type Value = ValuePiece | [ValuePiece, ValuePiece];

export default function CalenderView(){
    const eventsService = useState(() => createEventsServicePlugin())[0]
    const [value, onChange] = useState<Value>(new Date());
    
    const calendar = useCalendarApp({
        views: [createViewDay(), createViewWeekAgenda(), createViewWeek(), createViewMonthGrid(), createViewMonthAgenda()],
        events: [
        {
            id: '1',
            title: 'Event 1',
            start: Temporal.PlainDate.from('2023-12-16'),
            end: Temporal.PlainDate.from('2023-12-16'),
        },
        ],
        plugins: [eventsService]
    })

    useEffect(() => {
        // get all events
        eventsService.getAll()
    }, [])

    return(
        <div>
            <ScheduleXCalendar calendarApp={calendar} />
        </div>
    )
}