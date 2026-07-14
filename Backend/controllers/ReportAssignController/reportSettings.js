import ReportPermissions from "../../models/ReportPermissions.js";
import ReportsMaster from "../../models/ReportsMaster.js";
import { successResponse, errorResponse } from "../../helper/helper.js";


// Create new permission
const createPermission = async (req, res) => {
  try {
    const { RoleName, ReportID, status } = req.body;

    if (!RoleName || !ReportID) {
      return errorResponse(res, "RoleName and ReportID are required", 400);
    }

    // 🔎 Check if permission already exists
    const existingPermission = await ReportPermissions.findOne({
      where: { RoleName, ReportID }
    });

    if (existingPermission) {
      if (existingPermission.status === false || existingPermission.status === 0) {
        // 🔄 Update existing inactive permission to active
        existingPermission.status = true;
        await existingPermission.save();

        return successResponse(
          res,
          "Permission re-activated successfully",
          existingPermission
        );
      } else {
        // 🚫 Already active
        return errorResponse(
          res,
          "Permission already exists for this role and report",
          409
        );
      }
    }

    // ✅ Create new with default status = true
    const newPermission = await ReportPermissions.create({
      RoleName,
      ReportID,
      status: status ?? true
    });

    return successResponse(res, "Permission created successfully", newPermission);
  } catch (error) {
    console.error("Error creating assign report:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return errorResponse(res, "Permission already exists", 409);
    }

    return errorResponse(
      res,
      "Internal server error while creating assign report",
      500
    );
  }
};

// Get all permissions
const getPermissions = async (req, res) => {
  try {
    const permissions = await ReportPermissions.findAll({
      include: [
        {
          model: ReportsMaster,
          attributes: ["ReportID", "ReportName"]
        }
      ],
      order: [["ID", "ASC"]],
    });

    return successResponse(res, "Permissions fetched successfully", permissions);
  } catch (error) {
    console.error("Error fetching permissions:", error);
    return errorResponse(res, "Internal server error while fetching permissions", 500);
  }
};

// get token role reports
// const getRoleReports = async (req, res) => {
//   try {
//     const rawUserRole = req.user?.role; // Get role from auth middleware

//     if (!rawUserRole) {
//       return errorResponse(res, "Role not found in token", 401);
//     }

//     const role = rawUserRole.trim();

//     // STEP 1: Fetch permissions for the user's role
//     const permissions = await ReportPermissions.findAll({
//       where: { 
//         RoleName: role, 
//         status: true // Only get permissions that are active
//       },
//       // STEP 2: JOIN with the ReportsMaster table to get the string ID
//       include: [
//         { 
//           model: ReportsMaster,
//           // We need the STRING ReportID from this table
//           attributes: ["ReportID", "ReportName"], 
//           required: true // This makes it an INNER JOIN
//         }
//       ]
//     });
    
//     // At this point, 'permissions' is an array of objects that looks like this:
//     // [
//     //   {
//     //     ID: 1, RoleName: 'Admin', ReportID: 5, status: true,
//     //     ReportsMaster: { ReportID: 'businessUnit', ReportName: 'Business Unit Report' }
//     //   },
//     //   {
//     //     ID: 2, RoleName: 'Admin', ReportID: 3, status: true,
//     //     ReportsMaster: { ReportID: 'multiBrand', ReportName: 'Multi-brand designation group' }
//     //   }
//     // ]

//     // STEP 3: Extract the necessary data for the frontend
//     const allowedReports = permissions.map(p => ({
//         // The frontend needs the STRING ID from the JOINED table
//         ReportID: p.ReportsMaster.ReportID,
//         // The frontend also needs the user-friendly name
//         ReportName: p.ReportsMaster.ReportName
//     }));

//     // STEP 4: Send the correctly formatted response
//     return successResponse(res, "Allowed reports fetched", {
//       role: role,
//       reports: allowedReports
//     });

//   } catch (error) {
//     console.error("Error fetching role reports:", error);
//     return errorResponse(res, "Internal server error while fetching reports", 500);
//   }
// };
const getRoleReports = async (req, res) => {
  try {
    const rawUserRole = req.user?.role;

    if (!rawUserRole) {
      return errorResponse(res, "Role not found in token", 401);
    }

    const role = rawUserRole.trim();

    // STEP 0: SUPER ADMIN → return ALL reports
    if (role.toUpperCase() === "SUPER ADMIN") {
      const allReports = await ReportsMaster.findAll({
        attributes: ["ReportID", "ReportName"]
      });

      return successResponse(res, "All reports for Super Admin", {
        role: role,
        reports: allReports
      });
    }

    // ✅ STEP 1: Fetch permissions for normal roles
    const permissions = await ReportPermissions.findAll({
      where: { 
        RoleName: role, 
        status: true
      },
      include: [
        { 
          model: ReportsMaster,
          attributes: ["ReportID", "ReportName"], 
          required: true
        }
      ]
    });

    // ✅ STEP 2: Format response
    const allowedReports = permissions.map(p => ({
      ReportID: p.ReportsMaster.ReportID,
      ReportName: p.ReportsMaster.ReportName
    }));

    // ✅ STEP 3: Send response
    return successResponse(res, "Allowed reports fetched", {
      role: role,
      reports: allowedReports
    });

  } catch (error) {
    console.error("Error fetching role reports:", error);
    return errorResponse(res, "Internal server error while fetching reports", 500);
  }
};


// Get reports by role (passed from request)
const getReportsByRole = async (req, res) => {
  try {
    // Role can come from body, query, or params → pick one
    const role = (req.body.role || req.query.role || req.params.role || "").trim();

    if (!role) {
      return errorResponse(res, "Role is required", 400);
    }

    // Fetch active permissions for that role
    const permissions = await ReportPermissions.findAll({
      where: {
        RoleName: role,
        status: true
      },
      include: [
        {
          model: ReportsMaster,
          attributes: ["ReportID", "ReportName"],
          required: true
        }
      ],
      order: [[ReportsMaster, "ReportName", "ASC"]] // optional, sorted by name
    });

    // Format response for frontend
    const allowedReports = permissions.map(p => ({
      ReportID: p.ReportsMaster.ReportID,
      ReportName: p.ReportsMaster.ReportName
    }));

    return successResponse(res, `Reports for role: ${role}`, {
      role,
      reports: allowedReports
    });

  } catch (error) {
    console.error("Error fetching reports by role:", error);
    return errorResponse(res, "Internal server error while fetching role reports", 500);
  }
};

// // Get reports by role (passed from request)
// const getReportsByRole = async (req, res) => {
//   try {
//     // Role can come from body, query, or params → pick one
//     const role = (req.body.role || req.query.role || req.params.role || "").trim();

//     if (!role) {
//       return errorResponse(res, "Role is required", 400);
//     }

//     // Fetch active permissions for that role
//     const permissions = await ReportPermissions.findAll({
//       where: {
//         RoleName: role,
//         status: true
//       },
//       include: [
//         {
//           model: ReportsMaster,
//           attributes: ["ReportID", "ReportName"],
//           required: true
//         }
//       ],
//       order: [[ReportsMaster, "ReportName", "ASC"]] // optional, sorted by name
//     });

//     // Format response for frontend
//     let allowedReports = permissions.map(p => ({
//       ReportID: p.ReportsMaster.ReportID,
//       ReportName: p.ReportsMaster.ReportName
//     }));

//     // ✅ Always add default reports for admin role
//     if (role.toLowerCase() === "Admin") {
//       const adminDefaults = [
//         // { ReportName: "Create Report" },
//         { ReportName: "Role based assign report" }
//       ];

//       // Avoid duplicates → merge
//       const existingNames = new Set(allowedReports.map(r => r.ReportName));
//       adminDefaults.forEach(def => {
//         if (!existingNames.has(def.ReportName)) {
//           allowedReports.push(def);
//         }
//       });
//     }

//     return successResponse(res, `Reports for role: ${role}`, {
//       role,
//       reports: allowedReports
//     });

//   } catch (error) {
//     console.error("Error fetching reports by role:", error);
//     return errorResponse(res, "Internal server error while fetching role reports", 500);
//   }
// };






// Update permission by ID


const updatePermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { RoleName, ReportID, status } = req.body;

    const permission = await ReportPermissions.findByPk(id);
    if (!permission) {
      return errorResponse(res, "Permission not found", 404);
    }

    // 👉 FINAL VALUES after update (important)
    const finalRoleName = RoleName ?? permission.RoleName;
    const finalReportID = ReportID ?? permission.ReportID;

    // 🚫 BLOCK: Admin + ReportID = 1 → status cannot be 0
    if (
      finalRoleName === "Admin" &&
      finalReportID === 1 &&
      status === 0
    ) {
      return errorResponse(
        res,
        "Admin with ReportID 1 cannot be disabled",
        400
      );
    }

    // Duplicate check
    if (
      (RoleName && RoleName !== permission.RoleName) ||
      (ReportID && ReportID !== permission.ReportID)
    ) {
      const existing = await ReportPermissions.findOne({
        where: {
          RoleName: finalRoleName,
          ReportID: finalReportID
        }
      });

      if (existing && existing.ID !== parseInt(id)) {
        return errorResponse(
          res,
          "Permission already exists for this role and report",
          409
        );
      }
    }

    // Apply updates
    permission.RoleName = finalRoleName;
    permission.ReportID = finalReportID;

    if (status !== undefined) {
      permission.status = status;
    }

    await permission.save();

    return successResponse(res, "Permission updated successfully", permission);
  } catch (error) {
    console.error("Error updating permission:", error);
    return errorResponse(res, "Internal server error while updating permission", 500);
  }
};


// const updatePermission = async (req, res) => {
//   try {
//     const { id } = req.params; // Permission ID from URL
//     const { RoleName, ReportID, status } = req.body;

//     // Find existing permission
//     const permission = await ReportPermissions.findByPk(id);
//     if (!permission) {
//       return errorResponse(res, "Permission not found", 404);
//     }

//     // If RoleName or ReportID is being changed, check duplicates
//     if ((RoleName && RoleName !== permission.RoleName) ||
//         (ReportID && ReportID !== permission.ReportID)) {
//       const existing = await ReportPermissions.findOne({
//         where: { RoleName: RoleName ?? permission.RoleName, ReportID: ReportID ?? permission.ReportID }
//       });

//       if (existing && existing.ID !== parseInt(id)) {
//         return errorResponse(res, "Permission already exists for this role and report", 409);
//       }
//     }

//     // Apply updates
//     permission.RoleName = RoleName ?? permission.RoleName;
//     permission.ReportID = ReportID ?? permission.ReportID;
//     if (status !== undefined) {
//       permission.status = status;
//     }

//     await permission.save();

//     return successResponse(res, "Permission updated successfully", permission);
//   } catch (error) {
//     console.error("Error updating permission:", error);
//     return errorResponse(res, "Internal server error while updating permission", 500);
//   }
// };

export { 
  createPermission, 
  getPermissions, 
  getRoleReports,
  getReportsByRole, 
  updatePermission
 };
