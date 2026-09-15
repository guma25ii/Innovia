import { useEffect, useState } from "react";
import ReserveCard from "../components/ReserveCard"
import CalenderView from "./CalenderView"
import './CSS/CalendarPage.css'
import { apiGetAllResources, type ResourceDto } from "../ts/apiCalls/Resource";




export default function CalendarPage() {
      const [selectedCategory, setSelectedCategory] = useState<string>("Desk");
      const [selectedResource, setSelectedResource] = useState<string>("");
      const [allresources, setAllResources] = useState<ResourceDto[]>([])
      const categoryFilter = allresources.map((c) => c.type)
      const categoryOptions =[...new Set(categoryFilter)]
      

      useEffect(() => {
        async function fetchResources() {
          const data =  await apiGetAllResources();
          setAllResources(data)
        }
        fetchResources()
        
      },[])

      const filteredCategory = allresources.filter(c => c.type === selectedCategory);




  return (
    <div className="calendarContent">
      <div className="calendarWrapper">
      <CalenderView 
      selectedResource={selectedResource} />
      </div>
        <div className="reserveContent">
          <h3 className="reserveTitle">Reserve Resource</h3>
          <ReserveCard 
          categoryOptions={categoryOptions} 
          selectedCategory={selectedCategory} 
          setSelectedCategory={setSelectedCategory}
          selectedResource={selectedResource}
          setSelectedResource={setSelectedResource}
          filteredCategory={filteredCategory} />
        </div>
    </div>
  )
}
