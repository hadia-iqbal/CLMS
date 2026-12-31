const prisma = require("../prisma/client");


function get_bucket(remaining_days){
    if(remaining_days<0){
        return "expired";
    }
    if(remaining_days <=30){
        return "0-30"
    }

    if(remaining_days<=60){
        return "31-60"
    }

    return "61-90"
}


function get_severity(bucket){
    if(bucket==="expired"){
        return "critical"
    }

    if(bucket==="0-30"){
        return "high"
    }

    if(bucket==="31-60"){
        return "medium"
    }
    return "low"
}



const get_reminders=async(req,res)=>{
    try{

        const today=new Date();
        const ninety_days_later=new Date();
        ninety_days_later.setDate(today.getDate()+90)






        const user_permissions=req.user.permissions || [];
        const contract_viewer=user_permissions.includes("contracts.view");
        const license_viewer=user_permissions.includes("licenses.view");


        const items=[];

        if(contract_viewer){
            const contracts=await prisma.contract.findMany({
            where:{
                endDate:{
                    lte:ninety_days_later
                },
                status:{not:"Cancelled"}
            },
            include:{
                vendor:true
            }
        })

         contracts.forEach((c)=>{
            const remaining_days=Math.ceil((c.endDate-today)/(1000*60*60*24));
            const bucket=get_bucket(remaining_days);

            items.push({
                type:"Contract",
                id:c.id,
                name:c.contractName,
                vendor:c.vendor?.name || "-",
                date:c.endDate,
                daysRemaining:remaining_days,
                bucket,
                severity:get_severity(bucket)
            })
        })

        }
        
       



        if(license_viewer){

            const licenses=await prisma.license.findMany({
            where:{
                expiryDate:{
                    lte:ninety_days_later
                },
                deletedAt:null
                
            },
            include:{
                vendor:true
            }
        })

        licenses.forEach((l)=>{
            const remaining_days=Math.ceil((l.expiryDate-today)/(1000*60*60*24));
            const bucket=get_bucket(remaining_days);

            items.push({
                type:"License",
                id:l.id,
                name:l.softwareName,
                vendor:l.vendor?.name || "-",
                date:l.expiryDate,
                daysRemaining:remaining_days,
                bucket,
                severity:get_severity(bucket)
            })
        })


        }


        


        


        


        

        items.sort((a,b)=>a.daysRemaining-b.daysRemaining);


        const summary={
            expired:items.filter(i=>i.bucket==="expired").length,
            "0-30":items.filter(i=>i.bucket==="0-30").length,
            "31-60":items.filter(i=>i.bucket==="31-60").length,
            "61-90":items.filter(i=>i.bucket==="61-90").length

        }

        res.status(200).json({
            success:true,
            data:items,
            summary
        })
    }
    catch(err){

        console.error(err);
        res.status(500).json({
            success:false,
            message:"Failed to fetch reminders"
        })

    }
}

module.exports={get_reminders}