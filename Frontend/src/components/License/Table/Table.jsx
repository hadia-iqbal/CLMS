
import { useEffect, useState } from "react"
import "./Table.css"
import Allocation from "../Allocation/Allocation.jsx";
import {API_BASE} from "../../../config.js"




function Table({refresh,onAllocated,status,search,onEdit}){

    const [licenses,setLicenses]=useState([]);
    const [loading,setLoading]=useState(true);
    const [showAllocation,setShowAllocation]=useState(false);
    const [selectedLicense,setSelectedLicense]=useState(null);
    const [page,setPage]=useState(1);
    const [pagination,setPagination]=useState({
        page:1,
        limit:7,
        totalRecords:0,
        totalPages:0,
        nextPage:false,
        previousPage:false
    })
    const [showDelete,setShowDelete]=useState(false);
    const [selectDelete,setSelectDelete]=useState(null);




    function handle_delete(license){

        setSelectDelete(license);
        setShowDelete(true)

    }


    function handle_allocation(license){
        setSelectedLicense(license);
        setShowAllocation(true);
    }


    async function handle_delete_confirm(){
        try{

            const res=await fetch(`${API_BASE}/licenses/${selectDelete.id}`,{
                method:"DELETE",
                credentials:"include"
            })

            const result=await res.json();

            if(!res.ok){
                alert(result.message);
                setShowDelete(false)
                return;
            }

            alert("License deleted successfully");
            setShowDelete(false)
            load_licenses();
            onAllocated();
        }
        catch(err){
            console.error("Failed to delete license",err)
            alert("Failed to delete license")

        }
    }
    async function load_licenses(){
        try{
            setLoading(true);
            const params=new URLSearchParams;
            params.append("page",page);
            params.append("limit",7)
            if(search){
                params.append("search",search)
            }
            if(status){
                params.append("status",status)
            }
            const res=await fetch(`${API_BASE}/licenses?${params.toString()}`,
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
            setPagination(result.pagination)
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
    },[refresh,search,status,page])


    useEffect(()=>{
        setPage(1)
    },[search,status])
    
    return(
        <div className="table_container">
            
            <table className="tb">
                <thead>
                    <tr>
                        <th>Software</th>
                        <th>Vendor</th>
                        <th>Allocation</th>
                        <th>Expiry</th>
                        <th>Cost</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan="7">Loading...</td>
                        </tr>
                    ):
                        (licenses.map((x)=>{

                            const allocated=x.licenseallocations?.length ??0;
                            

                            const percentage=x.quantity >0 ? Math.round((allocated/x.quantity) *100) :0;

                            return(
                        <tr key={x.id}>

                            <td>
                                
                                <span className="software_name">{x.softwareName}</span>
                               <span className="license_type">{x.licenseType}</span>
                            </td>
                           
                           
                            
                            <td>{x.vendor?.name}</td>
                            <td>
                            <div className="allocation_progress">
                                <div className="info">
                                    <span className="count">
                                        {allocated}/{x.quantity}
                                    </span>
                                    <span className="percent">
                                        {percentage}%
                                        
                                    </span>
                                </div>
                                
                                <div className="progress_bar_container" style={{"--progress": `${percentage}%`}}>
                                    <div className="progress_bar_fill"></div>
                                </div>


                            </div>
                            </td>
                           
                            <td>
                                {new Date(x.expiryDate).toLocaleDateString()}
                            </td>
                            <td>
                                {x.currency} {x.cost}
                            </td>
                            <td>
                                <span className={`status_badge status_${x.status.toLowerCase()}`}>
                                    {x.status}
                                </span>
                            </td>

                            <td>
                                <div className="btns">

                                    <button
                                onClick={()=>onEdit(x)}
                                className="edit_btn">
                                    <i className="bi bi-pencil"></i>
                                    
                                </button>
                                <button onClick={()=>handle_allocation(x)} className="table_allocate_btn">
                                    <i className="bi bi-person-plus"></i>
                                    
                                </button>

                                <button onClick={()=>handle_delete(x)} className="delete_btn">
                                    <i className="bi bi-trash"></i>
                                    
                                </button>

                                </div>
                                
                            </td>
                            
                            
                        </tr>

                    )
                    
                }
            )
        )
    }
    
                </tbody>
            
            </table>

            <div className="pagination">
                <button
                disabled={!pagination.previousPage}
                onClick={()=>setPage(prev=>prev-1)}
                >
                    Previous
                </button>

               

                <button
                disabled={!pagination.nextPage}
                onClick={()=>setPage(prev=>prev+1)}
                >
                    Next
                    
                </button>
            </div>


            {showAllocation && (
                <Allocation
                license={selectedLicense}
                onClose={()=>setShowAllocation(false)}
                onAllocated={onAllocated}/>
            )}



            {showDelete && (
                <div className="allocation_overlay">
                    <div className="allocation_popup">
                        <h3>Delete License</h3>
                        <p>Are u sure u want to delete "{selectDelete?.softwareName}"</p>

                        {/* alert(`Are u sure u want to delete ${selectDelete?.softwareName}`) */}

                        <div className="popup_actions">

                            <button onClick={()=>setShowDelete(false)} className="cancel_btn">
                                Cancel
                            </button>

                            <button onClick={handle_delete_confirm}  className="delete_popup_btn">
                                Delete
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>    
    )
}
export default  Table