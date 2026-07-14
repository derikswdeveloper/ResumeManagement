const { Sequelize, Op,QueryTypes } = require('sequelize'); 
const sequelize = require('../../config/db');


const { successResponse, errorResponse } = require('../../helper/helper.js');

const districtBUnitsMap = {
  KK: [
    'HONDA-GS-NGL-BU', 'HONDA-GS-MDM-BU', 'TVS-OZHU-BU', 'TVS-DJ-BU',
    'HYUNDAI-NGL-BU', 'HYUNDAI-MDM-BU', 'HONDA-NGL-BU', 'HONDA-MDM-BU',
    'MAHINDRA-PERSONAL-NGL-BU', 'MAHINDRA-PERSONAL-MDM-BU',
    'MAHINDRA-PROSPER-NGL-BU', 'MAHINDRA-PROSPER-MDM-BU',
    'TATA-NGL-BU', 'TATA-MDM-BU'
  ],
  TEN: [
    'HONDA-TEN-BU', 'MAHINDRA-PERSONAL-TEN-BU', 'MAHINDRA-PROSPER-TEN-BU', 'TATA-TEN-BU'
  ],
  TUT: [
    'HONDA-TUT-BU', 'MAHINDRA-PERSONAL-TUT-BU', 'MAHINDRA-PROSPER-TUT-BU',
    'TATA-TUT-BU', 'TATA-THIRU-BU', 'TATA-KOV-BU'
  ],
  TVL: [
    'HONDA-TVL-BU', 'TATA-VALLIYUR-BU', 'TATA-TVL-BU',
    'MAHINDRA-PROSPER-KOV-BU', 'MAHINDRA-PROSPER-TVL-BU',
    'MAHINDRA-PERSONAL-KOV-BU', 'MAHINDRA-PERSONAL-TVL-BU'
  ],
  TVM: [
    'TATA-TVM-BU','TATA-PARA-BU','TATA-PMG-BU','TATA-ATI-BU',
    'TATA-NEDU-BU','TATA-BODYSHOP-BU','TATA-TVM-SERVICE-BU'
  ]
};


const getDistrict = async (req, res) => {
  try {

    const query = `
      SELECT DISTINCT LTRIM(RTRIM(District)) AS District
      FROM Com_7_Location_Master
      WHERE District IS NOT NULL
        AND LTRIM(RTRIM(District)) <> ''
      ORDER BY District;
    `;

    const results = await sequelize.query(query, {
      type: QueryTypes.SELECT,
    });

    // 🔥 convert to simple array
    const districtList = results.map(item => item.District);

    return successResponse(
      res,
      "Districts fetched successfully.",
      districtList
    );

  } catch (error) {
    console.error("Error fetching districts:", error);
    return errorResponse(
      res,
      "Server error: Unable to fetch districts.",
      500
    );
  }
};


// const getDistrictByBUnit = async (req, res) => {
//   try {
//     const { District } = req.params;

//     if (!District || !districtBUnitsMap[District.toUpperCase()]) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid or missing District.'
//       });
//     }

//     const bunitList = districtBUnitsMap[District.toUpperCase()];

//     return successResponse(res, `BUnits for District ${District} fetched successfully.`, bunitList);
//   } catch (error) {
//     console.error('Error fetching BUnits by district:', error);
//     return errorResponse(res, 'Server error while fetching BUnits.', 500);
//   }
// };

// const getDistrictByBUnit = async (req, res) => {
//   try {
//     const { District } = req.params;

//     if (!District) {
//       return errorResponse(res, "District is required.", 400);
//     }

//     const query = `
//       SELECT DISTINCT bu.Business_unit
//       FROM Com_7_Location_Master lm
//       INNER JOIN Com_198_Business_Unit bu
//         ON lm.Unit = bu.Unit
//       WHERE 
//         lm.District = :District
//         AND lm.District IS NOT NULL
//         AND LTRIM(RTRIM(lm.District)) <> ''
//       ORDER BY bu.Business_unit;
//     `;

//     const results = await sequelize.query(query, {
//       replacements: { District },
//       type: QueryTypes.SELECT,
//     });

//     const bunitList = results.map(item => item.Business_unit);

//     return successResponse(
//       res,
//       `Business Units for District '${District}' fetched successfully.`,
//       bunitList
//     );

//   } catch (error) {
//     console.error("Error fetching BUnits by district:", error);
//     return errorResponse(res, "Server error while fetching BUnits.", 500);
//   }
// };

const getDistrictByBUnit = async (req, res) => {
  try {
    const { Districts } = req.params;

    if (!Districts) {
      return errorResponse(res, "At least one District is required.", 400);
    }

    // ✅ clean + normalize
    const districtArray = Districts.split(",").map(d => d.trim());

    console.log("District Array:", districtArray); // 🔍 debug

    const query = `
      SELECT DISTINCT bu.Business_unit
      FROM Com_7_Location_Master lm
      INNER JOIN Com_198_Business_Unit bu
        ON lm.Unit = bu.Unit
      WHERE 
        UPPER(LTRIM(RTRIM(lm.District))) IN (:Districts)
        AND lm.District IS NOT NULL
        AND LTRIM(RTRIM(lm.District)) <> ''
      ORDER BY bu.Business_unit;
    `;

    const results = await sequelize.query(query, {
      replacements: { Districts: districtArray.map(d => d.toUpperCase()) },
      type: QueryTypes.SELECT,
    });

    const bunitList = results.map(item => item.Business_unit);

    return successResponse(res, "Business Units fetched successfully.", bunitList);

  } catch (error) {
    console.error("Error fetching BUnits by district:", error);
    return errorResponse(res, "Server error while fetching BUnits.", 500);
  }
};



const getBunitDesignation = async (req, res) => {
  try {
    const { businessUnit } = req.params;

    if (!businessUnit) {
      return errorResponse(res, "Business unit is required.", 400);
    }

    const query = `

SELECT 
    dp.Designation,
    dp.BUnit,
    dp.Rowid
FROM [DerikDB].[dbo].[Hr_120_Designation_Plan] AS dp
WHERE dp.BUnit = :businessUnit
GROUP BY 
    dp.Designation,
    dp.BUnit,
    dp.Rowid
ORDER BY dp.Rowid;

    `;

    const results = await sequelize.query(query, {
      replacements: { businessUnit },
      type: sequelize.QueryTypes.SELECT,
    });

    // Extract only designation values into array
    const designations = results.map(r => r.Designation);

    return successResponse(
      res,
      `Designations for business unit '${businessUnit}' fetched successfully.`,
      designations
    );
  } catch (error) {
    console.error("Error fetching designations by business unit:", error);
    return errorResponse(res, "Server error: Unable to fetch designations.", 500);
  }
};


module.exports = {
    getDistrict,
    getDistrictByBUnit,
    getBunitDesignation
};
