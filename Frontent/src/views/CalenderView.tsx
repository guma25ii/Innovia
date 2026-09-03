import { createEventsServicePlugin } from "@schedule-x/events-service";
import { ScheduleXCalendar, useCalendarApp } from "@schedule-x/react";
import { useEffect, useState } from "react";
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
import { createEventModalPlugin } from "@schedule-x/event-modal";
import BookingModal from "../components/BookingModal";

export default function CalenderView(){
    const eventsService = useState(() => createEventsServicePlugin())[0]
    
    const eventModal = createEventModalPlugin()

    const customComponents = {
        eventModal: BookingModal
    }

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
            title: 'Event 1',
            start: globalThis.Temporal.PlainDate.from('2026-09-16'),
            end: globalThis.Temporal.PlainDate.from('2026-09-17'),
        },

        {
            id: '2',
            title: 'Event 2',
            start: globalThis.Temporal.PlainDate.from('2026-09-16'),
            end: globalThis.Temporal.PlainDate.from('2026-09-17'),
        },

        {
            id: '3',
            title: 'Event 3',
            start: globalThis.Temporal.PlainDate.from('2026-09-16'),
            end: globalThis.Temporal.PlainDate.from('2026-09-17'),
        },
        ],
        plugins: [eventsService, eventModal]
    })

    useEffect(() => {
        // get all events
        eventsService.getAll()
    }, [])

    return(
        <div>
            <ScheduleXCalendar 
            calendarApp={calendar} 
            customComponents={customComponents} />
        </div>
    )
}