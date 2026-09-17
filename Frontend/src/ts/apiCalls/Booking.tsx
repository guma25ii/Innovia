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

export async function apiGetAllBookings(): Promise<BookingDto[]> {
    const token = localStorage.getItem("token");

    const response = await axios.get<BookingDto[]>("/api/booking/all", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
}
export async function apiDeleteBooking(id: number){
    const token = localStorage.getItem("token");
    const response = await axios.delete(`/api/booking/${id}`,{
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,

    });
return response.data
}