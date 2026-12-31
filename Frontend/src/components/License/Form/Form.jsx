import { useEffect, useState } from "react";
import "./Form.css"
import {API_BASE} from "../../../config"



function Form({license,onClose,onSaved}){
    const [error,setError]=useState(false)
    

    const [formData,setFormData]=useState({
        softwareName:"",
        vendorId:"",
        version:"",
        licenseType:"",
        quantity:"",
        startDate:"",
        expiryDate:"",
        cost:"",
        currency:"",
        status:"Active"
    })


    useEffect(()=>{
        if(license){
            setFormData({
                softwareName:license.softwareName || "",
                vendorId:license.vendorId || "",
                version:license.version || "",
                licenseType:license.licenseType || "",
                quantity:license.quantity || "",

                startDate:license.startDate ? license.startDate.substring(0,10) : "",
                expiryDate:license.expiryDate ? license.expiryDate.substring(0,10) : "",
                cost:license.cost || "",
                currency:license.currency || "",
                status:license.status || "Active",


            })
        }

        else{
            setFormData({
                softwareName:"",
                vendorId:"",
                version:"",
                licenseType:"",
                quantity:"",
                startDate:"",
                expiryDate:"",
                cost:"",
                currency:"",
                status:"Active"
            })
        }
        setError("")
    
    },[license])



    function calculate_status(expiryDate){

        if(!expiryDate){
            return "Active";
        }
        const today=new Date();
        const expiry=new Date(expiryDate);
        const days_remaining=Math.ceil((expiry-today)/(1000*60*60*24));


        if(days_remaining<0){
            return "Expired"
        }

        if(days_remaining<=30){
            return "Expiring"
        }
        

        return "Active"
        
    }

    function handle_change(e){
       setFormData({
        ...formData,
        [e.target.name]:e.target.value
       })
    }

    async function handle_submit(e){
        e.preventDefault();
        setError("");
         if(formData.startDate && formData.expiryDate){
                const start=new Date(formData.startDate);
                const expiry=new Date(formData.expiryDate);
                if(expiry<start){
                    alert("Expiry date cannot be before start date");
                    return;
                }
            }


            const correct_status=calculate_status(formData.expiryDate);
            if(formData.status!==correct_status){
                alert(`Selected status is not correct based on expiry date. Please select correct one ${correct_status}`)
                return;
            }

        try{

            const payload={
                ...formData,
                vendorId:Number(formData.vendorId),
                quantity:Number(formData.quantity),
                cost:Number(formData.cost)
            }

           
            const url=license ? `${API_BASE}/licenses/${license.id}`: `${API_BASE}/licenses`;
            const method=license ? "PUT" : "POST";
            const res=await fetch(url,{
            method:method,
            credentials:"include",
            headers:{
                "Content-Type":"application/json",
            },
            body:JSON.stringify(payload)
        })

        const result=await res.json();

        if(!res.ok){
            alert(result.message || "Failed to create license")
            return
        }
        alert(license ? "License updated successfully" : "License Created successfully")

        onSaved();
        onClose();

        }

        catch(err){
            console.error(err)
            alert("Failed to connect backend")
        }
        

    }

    return(
        <div className="form_overlay">

            <div className="form_container">
        <form action="" onSubmit={handle_submit}>
            <h2>
                {
                    license ? "Edit License" : "Add License"
                }
            </h2>
            <div className="form_field">
                 <label htmlFor="name">SoftwareName *</label>
            <input type="text" name="softwareName" id="name"  value={formData.softwareName}
            onChange={handle_change} required/>


            </div>
           
           <div className="form_field">
            <label htmlFor="vendorid">VendorId *</label>
            <input type="number" name="vendorId" id="vendorid" value={formData.vendorId}
            onChange={handle_change} required/>

           </div>


            <div className="form_field">
                 <label htmlFor="">Version</label>
            <input type="text" name="version" value={formData.version} onChange={handle_change}  />

            </div>

            <div className="form_field">
                <label htmlFor="licensetype">LicenseType *</label>
            <input type="text" name="licenseType" id="licensetype" value={formData.licenseType}
            onChange={handle_change} required/>

            </div>

            <div className="form_field">
                <label htmlFor="">Quantity *</label>
            <input type="number" name="quantity" id="" value={formData.quantity}  onChange={handle_change} />

            </div>


           <div className="form_field">
            <label htmlFor="">StartDate *</label>
            <input type="date" name="startDate" id="" value={formData.startDate} onChange={handle_change} required />

           </div>


           <div className="form_field">
            <label htmlFor="">ExpiryDate *</label>
            <input type="date" name="expiryDate" id="" value={formData.expiryDate} onChange={handle_change} required />
            
           </div>

           <div className="form_field">
            <label htmlFor="">Cost *</label>
            <input type="number" name="cost" id="" value={formData.cost}  onChange={handle_change} required/>

           </div>

           <div className="form_field">
            <label htmlFor="">Currency *</label>
            <input type="text" name="currency" id="" value={formData.currency} onChange={handle_change} required />

           </div>


           <div className="form_field">


            <label htmlFor="" >Status</label>
            <select name="status" id="" 
             onChange={handle_change} value={formData.status}>
                <option value="Active" >Active</option>
                <option value="Expiring" >Expiring</option>
                <option value="Expired" >Expired</option>
            </select>

           </div>


           <div className="form_buttons">

            <button type="submit" className="save_btn">
                {license ? "Update" : "Save"}
            </button>
            <button type="button" onClick={onClose} className="cancel_btn">Cancel</button>


           </div>
           
           
           </form>


    </div>

        </div>

    
    )
}


export default Form;