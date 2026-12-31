import { useEffect, useState } from "react";
import "./Allocation.css";
import {API_BASE} from "../../../config"



function Allocation({ license, onClose,onAllocated }) {
    const [users,setUsers]=useState([]);
    const [userId,setUserId]=useState("");
    const [notes,setNotes]=useState("");
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("")
    const [allocations,setAllocations]=useState([]);




    useEffect(()=>{
        load_users();
    },[])

    useEffect(()=>{
        loadAllocations();
    },[license.id])




    async function load_users(){
        try{
            const res=await fetch(`${API_BASE}/users`,{
                credentials:"include"
            });

            const result=await res.json();

            if(!res.ok){
                console.error(result);
                return;
            }

            const active_users=result.data.filter(
                (user)=>user.isActive
            )

            setUsers(active_users)
        }
        catch(err){

            console.error("Failed to load users",err)
        }
    }



    async function handle_allocate(){
        setError("");
        if(!userId){
            setError("Please select a user");
            return;
        }

        const active_count=allocations.filter(
            (a)=>!a.revokedAt).length;
        
        const available=license.quantity-active_count;
        if(available<=0){
            alert("No licenses available for allocation")
            return;
        }

        try{
            setLoading(true);
            const res=await fetch(`${API_BASE}/licenses/${license.id}/allocations`,
                {
                    method:"POST",
                    headers:{
                        "Content-Type":"application/json"
                    },
                    credentials:"include",
                    body:JSON.stringify({
                        userId:Number(userId),
                        notes:notes || null
                    })
                }
            )

            const result =await res.json();


            if(!res.ok){
                alert(result.message);
                return;
            }

            alert("License allocation successfully");
            setUserId("");
            setNotes("");
            await loadAllocations();
            if(onAllocated){

                await onAllocated();
            }
            
           
        }

        catch(err){
            console.error("Allocation failed",err);
            setError(err.message)
        }
        finally{
            setLoading(false)
        }
    }


    async function handle_revoke(allocationId){
        const confirm_revoke=window.confirm("Are you sure you want to revoke this allocation?")

        if(!confirm_revoke) return;

        try{
            const res=await fetch(`${API_BASE}/allocations/${allocationId}/revoke`,
                {
                    method:"PATCH",
                    credentials:"include"
                }
            )
            const result=await res.json();

            if(!res.ok){
                alert(result.message || "Failed to revoke allocation");
                return;
            }
            alert("License allocation revoked successfully");

            loadAllocations();

            if(onAllocated){
                onAllocated();
            }
        }
        catch(err){
            console.error("Revoke error ",err)
        }
    }


    async function loadAllocations(){
        try {
        const res = await fetch(
            `${API_BASE}/licenses/${license.id}/allocations`,
            {
                credentials: "include"
            }
        );

        const result = await res.json();

        if (!res.ok) {
            console.error(result);
            return;
        }

        setAllocations(result.data);

    } catch (err) {
        console.error("Failed to load allocations:", err);
    }
    }

    
    return (
        <div className="allocation_overlay">

            <div className="allocation_popup">

                
                

                <label>Select User</label>

                <select
                value={userId}
                onChange={(e)=>setUserId(e.target.value)}
                >
                    <option value="">Select User</option>
                    {
                        users.map((user)=>(
                            <option value={user.id} key={user.id}>
                                {user.name} 
                            </option>
                        )
                    )
                    }
                    
                </select>

                <label>Notes</label>

                <textarea
                    
                    value={notes}
                    onChange={(e)=>setNotes(e.target.value)}
                />

                {error && (
                    <p className="allocation_error">{error}</p>
                )}

                <div className="allocation_buttons">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button type="button" 
                    className="allocate_btn"
                    onClick={handle_allocate}
                    disabled={loading}>
                        Allocate
                    </button>
                    </div>

                    {allocations.length > 0 && (
                        <div className="allocated_users">
                            <h4>Allocated Users</h4>

                            {allocations.map((allocation)=>(
                                <div className={`allocated_user ${allocation.revokedAt ? "revoked" : ""}`} key={allocation.id}>
                                    <div>
                                        <strong>
                                            {allocation.user?.name}
                                        </strong>
                                        <p>{allocation.user?.email}</p>
                                    </div>

                                    {allocation.revokedAt ? (
                                        <span className="revoked_badge">
                                            Revoked {new Date(allocation.revokedAt).toLocaleDateString()}
                                        </span>
                                    ):(

                                        <button
                                    type="button"
                                    className="revoke_btn"
                                    onClick={()=>handle_revoke(allocation.id)}>Revoke</button>
                                    )}

                                    
                                </div>


))}
                        </div>
                    )}

                    </div>
                    </div>

               
        
    );
}

export default Allocation;