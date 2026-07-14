const express = require("express");
const router = express.Router();

const {
  getRoleList,
  createRole,
  updateRole,
  deleteRole,
} = require("../../../controllers/ResumeManagement/summary/rolemaster");


// Get All Roles
router.get("/get_Roles", getRoleList);
// Create Role
router.post("/create_Role", createRole);
// Update Role
router.put("/update_Role/:id", updateRole);
// Delete Role
router.delete("/delete_Role/:id", deleteRole);




module.exports = router;