import axios from "axios";


export interface ResourceDto  {
    id: number,
    name: string,
    type: string

}

export async function apiGetAllResources(): Promise<ResourceDto[]>{
    const token = localStorage.getItem("token");

    const response = await axios.get<ResourceDto[]>("/api/resourcecontroller/resources", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
return response.data
}