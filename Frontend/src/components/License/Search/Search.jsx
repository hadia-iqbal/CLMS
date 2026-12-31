import "./Search.css"

function Search({search,setSearch,status,setStatus}){


    function handle_clear(){
        setSearch("");
        setStatus("");
    }


    
    return(
    <div className="search_container">
        {/* <h1>Serach</h1> */}
        <div className="search_box">
            <i className="bi bi-search"></i>
            <input type="text" name="" id="" 
            placeholder="Search software,or vendor"
            value={search}
            onChange={(e)=>setSearch(e.target.value)}/>
        </div>

        <select name="" id=""
        value={status}
        onChange={(e)=>setStatus(e.target.value)}
        >
            <option value="">All status</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Expiring">Expiring</option>

        </select>
        <button type="button"
        onClick={handle_clear}>Clear</button>
    </div>
    )
}


export default Search;