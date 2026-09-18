import axios from "axios";
import type { ResourceDto } from "../dto/ResourceDTO";

export async function apiGetAllResources(): Promise<ResourceDto[]>{
    const token = localStorage.getItem("token");

    const response = await axios.get<ResourceDto[]>("/api/Resource", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
return response.data
}