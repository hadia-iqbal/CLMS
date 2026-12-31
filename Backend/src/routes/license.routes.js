// import express from "express";
// import licenseController from "../controllers/license.controller.js";
// import authenticateToken from "../middleware/authenticationtoken.js"
// import requirePermission from "../middleware/requirePermission.js"

const express = require("express");
 const licenseController = require("../controllers/license.controller.js"); 
 const authenticateToken = require("../middleware/authenticateToken.js"); 
 const {requirePermission} = require("../middleware/requirePermission.js");

const router =express.Router();


router.get("/",authenticateToken,requirePermission("licenses.view"),licenseController.get_licenses);
router.post("/",authenticateToken,requirePermission("licenses.create"),licenseController.create_license)
router.get("/:id",authenticateToken,requirePermission("licenses.view"),licenseController.get_license_by_id)
router.put("/:id",authenticateToken,requirePermission("licenses.update"),licenseController.update_license_by_id)
router.delete("/:id",authenticateToken,requirePermission("licenses.delete"),licenseController.delete_license_by_id)


// export default router;
module.exports = router;