import { useEffect, useState } from "react";
import ReminderCards from "../components/Reminders/Cards/ReminderCards";
import "./ReminderPage.css"
import {API_BASE} from "../config"

function ReminderPage(){
    const [items,setItems]=useState([]);
    const [loading,setLoading]=useState(true);
    const [summary,setSummary]=useState({
        expired:0,
        "0-30":0,
        "31-60":0,
        "61-90":0
    });
    const [activeFilter,setActiveFilter]=useState("all")

    useEffect(()=>{
        fetchReminders();
    },[])


    async function fetchReminders(){
        setLoading(true);
        const res=await fetch(`${API_BASE}/reminders`,{
            credentials:"include"
        });

        const result=await res.json();

        if(result.success){
            setItems(result.data);
            setSummary(result.summary)
        
        }
        setLoading(false)
    }

    const filters=[
        {key:"all",label:"All",count:items.length},
        {key:"expired",label:"Expired",count:summary.expired},
        {key:"0-30",label:"Due in 0-30 Days",count:summary["0-30"]},
        {key:"31-60",label:"Due in 0-60 Days",count:summary["31-60"]},
        {key:"61-90",label:"Due in 0-90 Days",count:summary["61-90"]},

    ]


    const filtered_items=activeFilter==="all"? items: items.filter((item)=>item.bucket===activeFilter)
    


    

    return(
    <div className="reminders_page">

        <div className="reminder_filters">
            {filters.map((f)=>(
                <button
                    key={f.key}
                    type="button"
                    className={`reminder_filter_btn ${activeFilter===f.key ? "active" : ""}`}
                    onClick={()=>setActiveFilter(f.key)}
                >
                    {f.label}
                    
                </button>
            ))}
        </div>



        <ReminderCards
        items={filtered_items}
        loading={loading}
        activeFilter={activeFilter}
        />

       
    </div>
)
}


export default ReminderPage;