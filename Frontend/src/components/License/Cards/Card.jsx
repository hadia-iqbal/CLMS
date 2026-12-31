import "./Card.css"
import { useState,useEffect } from "react";

const ICONS = {
  products: { icon: "bi-box-seam", color: "primary" },
  entitlements: { icon: "bi-key", color: "info" },
  allocated: { icon: "bi-diagram-3", color: "success" },
  available: { icon: "bi-battery-half", color: "warning" },
};

import {API_BASE} from "../../../config"


function Card({refresh}){
    const [licenses,setLicenses]=useState([]);
    const [loading,setLoading]=useState(true);
    async function load_licenses(){
        try{
            setLoading(true);
            const res=await fetch(`${API_BASE}/licenses`,
                {
                    credentials:"include"
                }
            )

            const result=await res.json();

            if(!res.ok){
                console.error(result);
                return;
            }
            setLicenses(result.data);
        }
        catch(err){
            console.error("Failed to load licenses: ",err)
        }
        finally{
            setLoading(false)
        }
    }

    useEffect(()=>{
        load_licenses();
    },[refresh])


    const product=licenses.length;

    const entitlement=licenses.reduce(
        (total,license)=>
            total+Number(license.quantity || 0),0
    )


    const allocated=licenses.reduce(
        (total,license)=>
            total+Number(license.licenseallocations?.length || 0),0
    )



    const available=entitlement-allocated;


    if(loading){
        return <div>Loading...</div>
    }


     const cards = [
    { key: "products", label: "Products", value: product },
    { key: "entitlements", label: "Entitlements", value: entitlement },
    { key: "allocated", label: "Allocated", value: allocated },
    { key: "available", label: "Available", value: available },
  ];


    return(
        <div className="card_container">
      {cards.map((card) => {
        const { icon, color } = ICONS[card.key];
        return (
          <div className="box" key={card.key}>
            <div className={`box_icon box_icon-${color}`}>
              <i className={`bi ${icon}`}></i>
            </div>
            <div>
              <h5>{card.label}</h5>
              <h2>{card.value}</h2>
            </div>
          </div>
        );
      })}
    </div>

    )
}


export default Card;