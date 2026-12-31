// import expres from "express"
// import licenseAllocationController from "../controllers/licenseAllocation.controller.js"
// import authenticateToken from "../middleware/authenticationtoken.js"
// import requirePermission from "../middleware/requirePermission.js"

const express = require("express");
 const licenseAllocationController = require("../controllers/licenseAllocation.controller.js"); 
 const authenticateToken = require("../middleware/authenticateToken.js"); 
 const {requirePermission} = require("../middleware/requirePermission.js");

// const router=expres.Router();
const router =express.Router();

router.get("/licenses/:id/allocations",authenticateToken,requirePermission("licenses.view"),licenseAllocationController.get_license_allocation)
router.post("/licenses/:id/allocations",authenticateToken,requirePermission("licenses.allocate"),licenseAllocationController.create_license_allocation)
router.patch("/allocations/:id/revoke",authenticateToken,requirePermission("licenses.revoke"),licenseAllocationController.revoke_license_allocation)


// export default router;
module.exports = router;