import axios from "axios";

export interface BookingDto {
  id: number
  resourceId: number
  userId: string
  resourceName: string
  date: string
  startTime: string
  endTime: string
}

export interface CreateBookingDto {
  resourceId: number
  name: string
  date: string
  startTime: string
  endTime: string
}

export interface WeeklyTimeDto {
  dayNumber: number
  availableDate: string
  availableTime: string
}

export async function apiGetAllBookings(): Promise<BookingDto[]> {
    const token = localStorage.getItem("token");

    const response = await axios.get<BookingDto[]>("/api/booking/all", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
}

export async function apiGetMyBookings(): Promise<BookingDto[]> {
    const token = localStorage.getItem("token");

    const response = await axios.get<BookingDto[]>("/api/booking", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
}

export async function apiGetBooking(id: number): Promise<BookingDto> {
    const token = localStorage.getItem("token");

    const response = await axios.get<BookingDto>(`/api/booking/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
}

export async function apiCreateBooking(dto: CreateBookingDto): Promise<BookingDto> {
    const token = localStorage.getItem("token");

    const response = await axios.post<BookingDto>("/api/booking", dto, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
}

export async function apiDeleteBooking(id: number) {
    const token = localStorage.getItem("token");
    await axios.delete(`/api/booking/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
}

export async function apiGetWeeklyTimes(date: string): Promise<WeeklyTimeDto[]> {
    const token = localStorage.getItem("token");

    const response = await axios.get<WeeklyTimeDto[]>(`/api/booking/weekly-times?date=${date}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
}