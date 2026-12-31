
const prisma = require("../prisma/client");
const createAuditLog = require('../utils/auditlog.util');



function calculate_status(expiryDate){
    const today=new Date();
    const expiry=new Date(expiryDate);
    const days_remaining=Math.ceil((expiry-today)/(1000*60*60*24))

    if(days_remaining<0){
        return "Expired"
    }
    if(days_remaining<=30){
        return "Expiring"
    }
    return "Active"
}

const get_licenses=async(req,res)=>{
    try{

        const {search,vendorId,licenseType,status,page=1,limit=10}=req.query;


        const pg_number=Math.max(Number(page),1);
        const limit_number=Math.max(Number(limit),1);
        const skip=(pg_number-1)*limit_number;

        const where={
            deletedAt:null
        }


        if(search){
            where.OR=[
                {
                    softwareName:{
                        contains:search
                    }
                },
                {
                    version:{
                        contains:search
                    }
                },
                {
                 vendor:{
                    name:{
                        contains:search
                    }
                }
            }
            ]
        }


        if(vendorId){
            where.vendorId=Number(vendorId)
        }


        if(licenseType){
            where.licenseType=licenseType
        }

        if(status){
            where.status=status
        }

        const [licenses,total]=await Promise.all([
            prisma.license.findMany({
                where,
            include:{
                vendor:true,
                licenseallocations:{
                    where:{
                        revokedAt:null
                    }
                }
            },
            skip,
            take:limit_number,
            orderBy:{
                id:"desc"
            }
        }),

        prisma.license.count({
            where
        })
        ]);


        for( const l of licenses){
            const correct_status=calculate_status(l.expiryDate);
            if(l.status !==correct_status){
                await prisma.license.update({
                    where:{
                        id:l.id
                    },
                    data:{
                        status:correct_status
                    }
                })
                l.status=correct_status
            }

        }

        const formatted_licenses=licenses.map((l)=>{
            const allocated=l.licenseallocations.length;
            const available=Math.max(l.quantity-allocated,0)

            const percentage=l.quantity>0 ? Math.round((allocated/l.quantity)*100):0

            return {
                ...l,
                allocated,available,percentage
            }
        })

        const total_pages=Math.ceil(total/limit_number);


     

        res.status(200).json({
            success:true,
            data:formatted_licenses,
            pagination:{
                page:pg_number,
                limit:limit_number,
                totalRecords:total,
                totalPages:total_pages,
                nextPage:pg_number< total_pages,
                previousPage:pg_number>1

            }
        })
    }
    catch(err){
        console.error(err);

        res.status(500).json({
            success:false,
            message:"Failed to fetch licenses"
        })
    }
}




const get_license_by_id=async(req,res)=>{
    try{


        const license_id=Number(req.params.id);
        const license=await prisma.license.findUnique({
            where:{
                id:license_id
            }
        })

        if(!license){
            return res.status(404).json({
                message:"License not found"
            })
        }

        return res.status(200).json({
            success:true,
            data:license
        })
    }
    catch(err){
        console.error(err);

        res.status(500).json({
            success:false,
            message:"Failed to get license"
        })
    }
}





const create_license=async(req,res)=>{
    try{


       
        const{softwareName,vendorId,version,licenseType,quantity,startDate,expiryDate,cost,currency,status}=req.body;

        if(!softwareName || !vendorId || !licenseType || quantity ===undefined ||
            !startDate || !expiryDate || cost===undefined || !currency || !status
        )
        res.status(400).json({
            success:false,
            message:"All fields are required"
        })

        const license_qty=Number(quantity);
        if(!Number.isInteger(license_qty) || license_qty<=0){
            return res.status(400).json({
                success:false,
                message:"Quantity must be a +ve integer"
            })

        }

        const start_date=new Date(startDate);
        const expiry_date=new Date(expiryDate);

        if(Number.isNaN(start_date.getTime()) ||  Number.isNaN(expiry_date.getTime())){
            return res.status(400).json({
                success:false,
                message:"Invalid start or expiry date"
            })
            
        }
        if(expiry_date < start_date){
            return res.status(400).json({
                success:false,
                message:"Expiry date cannot be before start date"
            })
        }


        const vendor=await prisma.vendor.findUnique({
            where:{
                id:Number(vendorId)
            }
        })

        if(!vendor){
            return res.status(400).json({
                success:false,
                message:"Vendor noy found"
            })
        }

        const license_cost=Number(cost);
        if(Number.isNaN(license_cost) || license_cost <0){
            return res.status(400).json({
                success:false,
                message:"Cost must be a valid positive Number"
            })
        }

        const license=await prisma.license.create({
            data:{
                softwareName,
                vendorId:Number(vendorId),
                version,
                licenseType,
                quantity:license_qty,
                startDate:start_date,
                expiryDate:expiry_date,
                cost:license_cost,
                currency,
                status
            }
        });




        await createAuditLog({
            userId:req.user.id,
            action:"CREATE",
            entityType:"License",
            entityId:license.id,
            details:`License ${license.softwareName}  created`,
            ipAddress:req.ip
        })




        res.status(201).json({
            success:true,
            message:"License created successfully",
            data:license
        })

    }

    catch(err){

         console.error(err);

        res.status(500).json({
            success:false,
            message:"Failed to create license"
        })


    }
}





const update_license_by_id=async(req,res)=>{
    try{
        
        const license_id=Number(req.params.id);
        const{softwareName,vendorId,version,licenseType,quantity,startDate,expiryDate,cost,currency,status}=req.body;



        const existing=await prisma.license.findUnique({
            where:{
                id:license_id
            }
        })
        if(!existing){
            return res.status(404).json({
                success:false,
                message:"License not found"
            })
        }

        const new_start=startDate? new Date(startDate):existing.startDate;
        const new_expiry=expiryDate? new Date(expiryDate):existing.expiryDate;

        if(new_expiry< new_start){
            return res.status(400).json({
                success:false,
                message:"Expiry date cannot be before start date"
            })
        }



        const new_qty=quantity!==undefined ?Number(quantity) : existing.quantity;
        if(!Number.isInteger(new_qty) || new_qty<=0){
            return res.status(400).json({
                success:false,
                message:"Qunatity must be positive integer"
            })
        }

        const active_allocations=await prisma.licenseAllocation.count({
            where:{
                licenseId:license_id,
                revokedAt:null
            }
        })


        if(new_qty < active_allocations){
            return res.status(400).json({
                success:false,
                message: `Qunatity cannot be less than active allocation ${active_allocations}`
            })
        }



        let new_cost=existing.cost;
        if(cost!==undefined){
            new_cost=Number(cost)
            if(Number.isNaN(new_cost) || new_cost <0){
            return res.status(400).json({
                success:false,
                message:"Cost must be a valid positive Number"
            })
        }
        }
        



        const license=await prisma.license.update({
            where:{
                id: license_id
            },
            data:{
                softwareName:softwareName!==undefined ? softwareName: existing.softwareName,
                vendorId:vendorId!==undefined ? Number(vendorId): existing.vendorId,
                version:version!==undefined ? version : existing.version,
                licenseType: licenseType!==undefined ? licenseType : existing.licenseType,
                quantity:new_qty,
                startDate: startDate!==undefined? new Date(startDate):existing.startDate,
                expiryDate: expiryDate!==undefined ? new Date(expiryDate): existing.expiryDate,
                cost:new_cost,
                currency:currency!==undefined ? currency : existing.currency,
                status:status!==undefined ? status :existing.status
            }
        });


        await createAuditLog({
            userId:req.user.id,
            action:"UPDATE",
            entityType:"License",
            entityId:license.id,
            details:`License ${license.softwareName}  updated`,
            ipAddress:req.ip
        })



        res.status(200).json({
            message:"License updated successfully",
            data:license
        })

    }

     catch(err){

        console.error(err);

        res.status(500).json({
            success:false,
            message:"Failed to update license"
        })


    }
}



const delete_license_by_id=async(req,res)=>{
    try{

        const license_id=Number(req.params.id);

        const existing=await prisma.license.findUnique({
            where:{
                id:license_id
            }
        })

        if(!existing || existing.deletedAt){
            return res.status(404).json({
                success:false,
                message:"License not found"
            })
        }


        const active_allocations = await prisma.licenseAllocation.count({
            where: {
                licenseId: license_id,
                revokedAt: null
            }
        });


        if (active_allocations > 0) {
            return res.status(409).json({
                success: false,
                message: `Cannot delete license. It has ${active_allocations} active allocation(s)`
            });
        }
        
        const license=await prisma.license.update({
            where:{
                id:license_id
            },
            data:{
                deletedAt:new Date()
            }
        })

        await createAuditLog({
            userId:req.user.id,
            action:"DELETE",
            entityType:"License",
            entityId:license.id,
            details:`License ${existing.softwareName} deleted`,
            ipAddress:req.ip
        })


        return res.status(200).json({
            message:"License deleted successfully",
            data:license
        })


    }
    catch(err){
        console.error(err);

        res.status(500).json({
            success:false,
            message:"Failed to delete license"
        })

    }
}
module.exports= {get_licenses,create_license,get_license_by_id,update_license_by_id,delete_license_by_id}