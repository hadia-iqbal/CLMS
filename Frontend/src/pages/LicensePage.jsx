import "./LicensePage.css"
import PageHeader from "../components/PageHeader/PageHeader.jsx";
import Card from "../components/License/Cards/Card.jsx";
import Table from "../components/License/Table/Table.jsx";
import Search from "../components/License/Search/Search.jsx";
import Form from "../components/License/Form/Form.jsx";
import { useState } from "react";
function LicensePage(){


  const [showForm,setShowForm]=useState(false)
  const [refresh,setRefresh]=useState(0);

  const [search,setSearch]=useState("");
  const [status,setStatus]=useState("");

  const [edit,setEdit]=useState(null);

  function handle_save(){
    setRefresh(prev=>prev+1)

  }

  function handle_edit(license){
    setEdit(license);
    setShowForm(true)

  }
    return(
        <div className="license_container">
           
            <PageHeader title="License Management"  subtitle="Entitlements, utilization, cost and expiry tracking"
            action={
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setEdit(null);
                      setShowForm(true)}}
                  >
                    <i className="bi bi-plus-lg me-1"></i>
                    Add License
                  </button>
                }
                />
                <Search
                search={search}
                setSearch={setSearch}
                status={status}
                setStatus={setStatus}
                />
            
            <Card refresh={refresh}/>

            <Table refresh={refresh}
            search={search}
            status={status}
            onEdit={handle_edit}
            onAllocated={()=>setRefresh(prev=>prev+1)}/>


            {showForm && (<Form
            license={edit}
            onClose={()=>{
              setShowForm(false);
              setEdit(null)
            }}
            onSaved={handle_save}
            />)}
        </div>
    )
}
export default LicensePage;