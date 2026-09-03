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
  viewMonthGrid,
} from '@schedule-x/calendar'
import '@schedule-x/theme-default/dist/index.css'

import './CallenderView.css'

export default function CalenderView(){
    const eventsService = useState(() => createEventsServicePlugin())[0]
    
    const calendar = useCalendarApp({
        isDark: false,

        weekOptions: {
            nDays: 5
        },

        locale: 'sv-SE',

        dayBoundaries: {
            start: '06:00',
            end: '18:00'
        },

        defaultView: viewMonthGrid.name,

        views: [
                createViewDay(), 
                createViewWeekAgenda(), 
                createViewWeek(), 
                createViewMonthGrid(), 
                createViewMonthAgenda()
            ],
        
        events: [
        {
            id: '1',
            description: 'test',
            people: ['p1', 'p2'],
            title: 'Event 1',
            start: Temporal.PlainDate.from('2026-09-16'),
            end: Temporal.PlainDate.from('2026-09-17'),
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