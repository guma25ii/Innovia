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
import type { CalendarEventExternal } from "@schedule-x/calendar";
import '@schedule-x/theme-default/dist/index.css'

import './CSS/CallenderView.css'
import { createEventModalPlugin } from "@schedule-x/event-modal";
import BookingModal from "../components/BookingModal";
import { apiGetAllBookings, apiGetMyBookings } from "../ts/apiCalls/Booking";
import { toZonedDateTime, toZonedDateTimeFromStrings } from "../ts/dateUtils";
import { useBookingEvents } from "../ts/useBookingEvents";
import { useAuth } from "../ts/types/AuthContext";
import type { BookingDto } from "../ts/dto/BookingDto";
import { createCalendarControlsPlugin } from "@schedule-x/calendar-controls";


interface CategoryProps {
  selectedResource: string,
  selectedDate: Temporal.PlainDate | null
}

// TODO: byt mot inloggad användare när frontend-token-issuen är klar (samma som i App.tsx)
const CURRENT_USER_ID = '1'
const CURRENT_USER_IS_ADMIN = true

function toCalendarEvent(b: BookingDto): CalendarEventExternal {


    return {
        id: b.id,
        title: b.resourceName || `Resurs ${b.resourceId}`,
        start: globalThis.Temporal.ZonedDateTime.from(toZonedDateTimeFromStrings(b.date, b.startTime)),
        end: globalThis.Temporal.ZonedDateTime.from(toZonedDateTimeFromStrings(b.date, b.endTime)),
    }
}

export default function CalenderView({selectedResource, selectedDate}: CategoryProps){
    const authContext = useAuth();

    const eventsService = useState(() => createEventsServicePlugin())[0]
    const [calendarControls] = useState(() => createCalendarControlsPlugin());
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
                /*createViewWeek(),
                createViewMonthGrid(),
                createViewMonthAgenda()*/
            ],

        events: [],
        plugins: [eventsService, eventModal, calendarControls]
    })

    useEffect(() => {
        calendarControls.setDate(selectedDate ?? Temporal.Now.plainDateISO())
    }, [selectedDate, calendarControls])
    

    useEffect(() => {
        if(authContext.userRole === "Admin"){
            apiGetAllBookings()
            .then(bookings => {
                const filtered = bookings.filter(b => b.resourceName === selectedResource)
                eventsService.set(filtered.map(b => toCalendarEvent(b)))
            })
            .catch(console.error)
        }

        if(authContext.userRole === "User"){
            apiGetMyBookings()
            .then(bookings => {
                const filtered = bookings.filter(b => b.resourceName === selectedResource)
                eventsService.set(filtered.map(b => toCalendarEvent(b)))
            })
        }
    }, [selectedResource]);

    useBookingEvents({
        onCreated: (b) => eventsService.add(toCalendarEvent(b)),
        onCancelled: (b) => eventsService.remove(b.id),
        onDeleted: (b) => eventsService.remove(b.id),
    }, CURRENT_USER_ID, CURRENT_USER_IS_ADMIN)

    return(
        <div>
            <ScheduleXCalendar
            calendarApp={calendar}
            customComponents={customComponents} />
        </div>
    )
}
