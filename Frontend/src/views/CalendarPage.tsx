import { useEffect, useState } from "react";
import ReserveCard from "../components/ReserveCard"
import CalenderView from "./CalenderView"
import './CSS/CalendarPage.css'
import { apiGetAllResources } from "../ts/apiCalls/Resource";
import type { ResourceDto } from "../ts/dto/ResourceDTO";

export type ReserveModel = {
  selectedCategory: string,
  selectedResource: string,
  selectedDate: Temporal.PlainDate | null,
  selectedStartTime: Temporal.PlainTime | null,
  selectedEndTime: Temporal.PlainTime | null
}


export default function CalendarPage() {
      const [reserveModel, setReserveModel] = useState<ReserveModel>({
        selectedCategory: '',
        selectedDate: Temporal.Now.plainDateISO(),
        selectedEndTime: null,
        selectedStartTime: null,
        selectedResource: ''
      });

      console.log(reserveModel);

      /*const [selectedCategory, setSelectedCategory] = useState<string>("Desk");
      const [selectedResource, setSelectedResource] = useState<string>("");*/
      const [allresources, setAllResources] = useState<ResourceDto[]>([])
      /*const [selectedDate, setSelectedDate] = useState<Temporal.PlainDate>(Temporal.Now.plainDateISO());*/

      useEffect(() => {
        async function fetchResources() {
          const data =  await apiGetAllResources();
          setAllResources(data)
        }
        fetchResources()
        
      },[])

      const categoryFilter = allresources.map((c) => c.type)
      const categoryOptions =[...new Set(categoryFilter)]
      const filteredCategory = allresources.filter(c => c.type === reserveModel.selectedCategory);

      


  return (
    <div className="calendarContent">
      <div className="calendarWrapper">
      <CalenderView 
        selectedResource={reserveModel.selectedResource} 
        selectedDate={reserveModel.selectedDate}
      />
      </div>
        <div className="reserveContent">
          <h3 className="reserveTitle">Reserve Resource</h3>
          <ReserveCard 
          reserveModel={reserveModel}
          setReserveModel={setReserveModel}
          categoryOptions={categoryOptions} 
          filteredCategory={filteredCategory} />
        </div>
    </div>
  )
}
