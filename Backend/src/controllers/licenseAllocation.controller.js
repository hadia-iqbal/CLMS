const prisma = require("../prisma/client");
const createAuditLog = require('../utils/auditlog.util');


const get_license_allocation=async(req,res)=>{
    try{
        const license_id=Number(req.params.id);
        const allocations=await prisma.licenseAllocation.findMany({
            where:{
                licenseId:license_id,
                revokedAt:null
            },
            include:{
                user:true
            }
        });

        res.status(200).json({
            success:true,
            data:allocations
        })
    }

    catch(err){
        console.error(err);
        res.status(500).json({
            success:false,
            message:"Failed to fetch allocations"
        })
    }
}


const create_license_allocation=async(req,res)=>{
    try{

        const license_id=Number(req.params.id);
        const {userId,notes}=req.body;


        const user=await prisma.user.findUnique({
            where:{
                id:Number(userId)
            }
        })
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        if(!user.isActive){
            return res.status(400).json({
                success:false,
                message:"Cannot allocate license to inactive user"
            })
        }
        const license=await prisma.license.findUnique({
            where:{
                id:license_id
            }
        })

        if(!license){
            return res.status(404).json({
                success:false,
                message:"License not found"
            })
        }



        const today=new Date();

        if(new Date(license.expiryDate) <today){
            return res.status(400).json({
                success:false,
                message:"Cannot allocate an expired license"
            })
        }

        const active_allocation=await prisma.licenseAllocation.count({
            where:{
                licenseId:license_id,
                revokedAt:null
            }
        })

        if(active_allocation >=license.quantity){
            return res.status(400).json({
                success:false,
                message:"Cannot allocate, all licensed seats are already in use"
            })
        }



        const existing_allocation=await prisma.licenseAllocation.findFirst({
            where:{
                licenseId:license_id,
                userId:Number(userId),
                revokedAt:null
            }
        })

        if(existing_allocation){
            return res.status(409).json({
                success:false,
                message:"This user has already an active allocation for this license"
            })
        }



        const allocation=await prisma.licenseAllocation.create({
            data:{
                licenseId:license_id,
                userId:Number(userId),
                assignedAt:new Date(),
                notes
            }
        })


        await createAuditLog({
            userId:req.user.id,
            action:"ALLOCATE",
            entityType:"License",
            entityId:license.id,
            details:`License ${license.softwareName}  allocated to user ${userId}`,
            ipAddress:req.ip
        })



        res.status(201).json({
            success:true,
            data:allocation
        })
    }
    catch(err){

        console.error(err);
        res.status(500).json({
            success:false,
            message:"Failed to assign license"
        })
    }
}




const revoke_license_allocation=async(req,res)=>{
    try{

        const allocation_id=Number(req.params.id);

        const existing_allocation=await prisma.licenseAllocation.findUnique({
            where:{
                id:allocation_id
            }
        })
        if(!existing_allocation){
            return res.status(404).json({
                success:false,
                message:"Allocation not found"
            })
        }

        if(existing_allocation.revokedAt!==null){
            return res.status(400).json({
                success:false,
                message:"License allocation already revoked"
            })
        }


        const allocation=await prisma.licenseAllocation.update({
            where:{
                id:allocation_id
            },
            data:{
                revokedAt:new Date()
            }
        })

        await createAuditLog({
            userId:req.user.id,
            action:"REVOKE",
            entityType:"License",
            entityId:existing_allocation.licenseId,
            details:`Licenseallocation  ${allocation_id}  revoked`,
            ipAddress:req.ip
        })



        res.status(200).json({
            success:true,
            data:allocation
        })
    }

    catch(err){
        console.error(err);
         res.status(500).json({
            success:false,
            message:"Failed to revoke license"
        })


    }
}


module.exports= {get_license_allocation,create_license_allocation,revoke_license_allocation}