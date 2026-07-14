// sidebar.jsx

import React, { useState, useEffect, useCallback } from "react";
import { toast } from 'react-toastify';
import { Link, useNavigate } from "react-router-dom";
import {
  HouseDoorFill,
  BriefcaseFill,
  FileEarmarkText,
  PeopleFill,
  ChevronDown,
  FileEarmarkPost,
  PersonFillLock,
  CalendarEvent,
  FileEarmarkPlus,
  BoxArrowInRight,
  Link45deg,
  FiletypeXlsx,
  PersonCheckFill,
  PersonCheck,
  XCircle,
  Clock,
  FileEarmarkBarGraphFill,
  Whatsapp,
  PersonPlusFill
} from "react-bootstrap-icons";
import "../style/sidebar.css";
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { HiX } from 'react-icons/hi';

// Helper function to create an authenticated Axios client
const createApiClient = () => {
  const token = localStorage.getItem('authToken');
  const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  return axios.create({
    baseURL: VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` }
  });
};

const REPORT_PERMISSION_MAP = {
  //admin
  'Role Based Report Assign': 'reportAssign',
  'Report Creation': 'createReport',
  'Designation Group Creation': 'groupCreation',
  //Recruitment
  'Interview Plan': 'Interviewplan',
  'Master Page': 'MasterPage',
  'Import Candidate': 'CandidateDetails',
  'Candidate List': 'CandidateList',
  'Walkin Registration': 'WalkinRegistration',
  //Recuriment Results
  'Interview Schedule': 'Interviewschedule',
  'Waiting List': 'WaitingList',
  'Selected Candidate': 'SelectedCandidate',
  'Non-Selected Candidate': 'NonSelectedCandidate',
  'Selected Appointed': 'Selectedappointed',
  //Reports
  'Candidate Report': 'CandidateReport',
  'WhatsApp Template': 'WhatsAppTemplate',

  //Designation Group Report
  'Multi-brand designation group': 'multiBrand',
  'Single-brand designation group': 'singleBrand',
  //Business Unit Reports
  'Business Unit Report': 'businessUnit',
  'Excess Report': 'businessUnitExcess',
  'Vacancy Report': 'businessUnitVacancy',
  'Vacancy Designation Report': 'BUVacancyDesigReport',
  //Brand-wise Designation-wise Summary
  'Single Brand Designation Summary': 'BDSummary',
  'Multi Brand Designation Summary': 'multiBDSummary',
  //District Report
  'District Report': 'districtReport',
  //Employee Reports 
  'New-joining Report': 'newJoiningReport',
  'Left Report': 'leftReport',
  'CUG Report': 'CUGReport',
};

const Sidebar = ({ closeSidebar }) => {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(null);

  // --- State for user's permissions ---
  const [userPermissions, setUserPermissions] = useState([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);

  // --- General Filter States ---
  const [allDivisionData, setAllDivisionData] = useState([]);
  const [selectedDivision, setSelectedDivision] = useState("");

  // --- General Dropdown Toggle States (only one parent can be open at a time) ---
  const [openDropdown, setOpenDropdown] = useState(null);
  const [openSubDropdown, setOpenSubDropdown] = useState(null);

  // Designation Group Report (Multi-brand)
  const [multiDesignationGroups, setMultiDesignationGroups] = useState([]);
  const [multiSelectedGroups, setMultiSelectedGroups] = useState([]);

  // Designation Group Report (Single-brand)
  const [singleAllBrands, setSingleAllBrands] = useState([]);
  const [singleAllGroupNames, setSingleAllGroupNames] = useState([]);
  const [singleSelectedBrand, setSingleSelectedBrand] = useState("");
  const [singleSelectedGroups, setSingleSelectedGroups] = useState([]);

  // Business Unit Report (Details - multi-select brands)
  const [buReportBrands, setBuReportBrands] = useState([]);
  const [buReportSelectedBrands, setBuReportSelectedBrands] = useState([]);
  const [buReportBusinessUnits, setBuReportBusinessUnits] = useState([]);
  const [buReportSelectedBusinessUnits, setBuReportSelectedBusinessUnits] = useState([]);
  const [buReportDesignations, setBuReportDesignations] = useState([]);
  const [buReportSelectedDesignations, setBuReportSelectedDesignations] = useState([]);

  // Business Unit Excess Report (single-select brand)
  const [bueReportBrands, setBueReportBrands] = useState([]);
  const [bueReportSelectedBrand, setBueReportSelectedBrand] = useState([]);;
  const [bueReportBusinessUnits, setBueReportBusinessUnits] = useState([]);
  const [bueReportSelectedBusinessUnits, setBueReportSelectedBusinessUnits] = useState([]);


  // Business Unit Vacancy Report (single-select brand)
  const [buvReportBrands, setBuvReportBrands] = useState([]);
  const [buvReportSelectedBrand, setBuvReportSelectedBrand] = useState([]);
  const [buvReportBusinessUnits, setBuvReportBusinessUnits] = useState([]);
  const [buvReportSelectedBusinessUnits, setBuvReportSelectedBusinessUnits] = useState([]);

  // Business Unit Vacancy Designation Report (single-select brand)
  const [buvdReportBrands, setBuvdReportBrands] = useState([]);
  const [buvdReportSelectedBrand, setBuvdReportSelectedBrand] = useState([]);
  const [buvdReportBusinessUnits, setBuvdReportBusinessUnits] = useState([]);
  const [buvdReportSelectedBusinessUnits, setBuvdReportSelectedBusinessUnits] = useState([]);

  // Single Brand Designation Summary Report
  const [bdsSummaryBrands, setBdsSummaryBrands] = useState([]);
  const [bdsSummarySelectedBrand, setBdsSummarySelectedBrand] = useState("");
  const [bdsSummaryBusinessUnits, setBdsSummaryBusinessUnits] = useState([]);
  const [bdsSummarySelectedBusinessUnits, setBdsSummarySelectedBusinessUnits] = useState([]);
  const [bdsSummaryDesignations, setBdsSummaryDesignations] = useState([]);
  const [bdsSummarySelectedDesignations, setBdsSummarySelectedDesignations] = useState([]);

  // Multi Brand Designation Summary Report
  const [mbdsSummaryBrands, setMbdsSummaryBrands] = useState([]);
  const [mbdsSummarySelectedBrands, setMbdsSummarySelectedBrands] = useState([]);
  const [mbdsSummaryDesignations, setMbdsSummaryDesignations] = useState([]);
  const [mbdsSummarySelectedDesignations, setMbdsSummarySelectedDesignations] = useState([]);

  // --- District Report  ---
  const [districtReportAllDistricts, setDistrictReportAllDistricts] = useState([]);
  const [districtReportSelectedDistrict, setDistrictReportSelectedDistrict] = useState([]);;
  const [districtReportBusinessUnits, setDistrictReportBusinessUnits] = useState([]);
  const [districtReportSelectedBusinessUnits, setDistrictReportSelectedBusinessUnits] = useState([]);
  const [districtReportDesignations, setDistrictReportDesignations] = useState([]);
  const [districtReportSelectedDesignations, setDistrictReportSelectedDesignations] = useState([]);

  // --- Helper for permission checking ---
  const hasPermission = useCallback((id) => userPermissions.includes(id), [userPermissions]);

  // --- Centralized Dropdown Toggler ---
  const toggleDropdown = (dropdownName) => {
    setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
    setOpenSubDropdown(null); // Close any sub-dropdowns when a parent is toggled
  };

  const toggleSubDropdown = (subDropdownName) => {
    setOpenSubDropdown(openSubDropdown === subDropdownName ? null : subDropdownName);
  };

  // --- Initial Data Fetch (Permissions, Groups, Divisions, Districts) ---
  useEffect(() => {
    const apiClient = createApiClient();

    const fetchUserPermissions = async () => {
      const token = localStorage.getItem('authToken');
      setIsLoadingPermissions(false);
      if (!token) {
        console.warn('No auth token found.');
        setUserPermissions([]);
        setIsLoadingPermissions(false);
        return;
      }
      try {
        jwtDecode(token); // Validate token
        const res = await apiClient.get('/permissions/get-role-reports');
        if (res.data.success && res.data.content && Array.isArray(res.data.content.reports)) {
          const allowedReportNames = res.data.content.reports.map(report => report.ReportName);
          const allowedReportIds = allowedReportNames.map(name => REPORT_PERMISSION_MAP[name]).filter(Boolean);
          setUserPermissions(allowedReportIds);
        } else {
          setUserPermissions([]);
        }
      } catch (err) {
        console.error('Failed to fetch user permissions or token invalid:', err);
        setUserPermissions([]);
        // Optionally redirect to login if token is invalid
        // navigate('/login');
      } finally {
        setIsLoadingPermissions(false);
      }
    };

    const fetchInitialFilterData = async () => {
      try {
        const [multiGroupRes, singleGroupRes, divRes, districtRes] = await Promise.all([
          apiClient.get(`/design/designation-group`),
          apiClient.get(`/design/designation-group-all`),
          apiClient.get(`/div/division`),
          apiClient.get(`/distwise/districts`),
        ]);

        if (multiGroupRes.data.success) setMultiDesignationGroups(multiGroupRes.data.data || []);
        if (singleGroupRes.data.success) {
          const groupNames = singleGroupRes.data.data.map(g => g.groupName).filter(Boolean);
          setSingleAllGroupNames([...new Set(groupNames)]);
        }
        if (divRes.data.success && Array.isArray(divRes.data.content)) {
          setAllDivisionData(divRes.data.content.map(d => d.trim()));
        }
        // NEW: Set District Data
        if (districtRes.data.success && Array.isArray(districtRes.data.content)) {
          setDistrictReportAllDistricts(districtRes.data.content.map(d => d.trim()));
        }
      } catch (error) {
        console.error("Error fetching initial filter data for sidebar:", error);
        toast.error("Failed to load initial data. Please try again.");
      }
    };

    fetchUserPermissions();
    fetchInitialFilterData();
  }, [navigate]);

  // --- Handle Division Change: Reset all relevant brand/unit/designation states ---
  const handleDivisionChange = (e) => {
    const newDivision = e.target.value;
    setSelectedDivision(newDivision);

    // Reset all brand, business unit, and designation selections across all reports
    const resetStates = [
      setSingleAllBrands, setSingleSelectedBrand, setSingleSelectedGroups,
      setBuReportBrands, setBuReportSelectedBrands, setBuReportBusinessUnits, setBuReportSelectedBusinessUnits, setBuReportDesignations, setBuReportSelectedDesignations,
      setBueReportBrands, setBueReportSelectedBrand, setBueReportBusinessUnits, setBueReportSelectedBusinessUnits,
      setBuvReportBrands, setBuvReportSelectedBrand, setBuvReportBusinessUnits, setBuvReportSelectedBusinessUnits,
      setBuvdReportBrands, setBuvdReportSelectedBrand, setBuvdReportBusinessUnits, setBuvdReportSelectedBusinessUnits,
      setBdsSummaryBrands, setBdsSummarySelectedBrand, setBdsSummaryBusinessUnits, setBdsSummarySelectedBusinessUnits, setBdsSummaryDesignations, setBdsSummarySelectedDesignations,
      setMbdsSummaryBrands, setMbdsSummarySelectedBrands, setMbdsSummaryDesignations, setMbdsSummarySelectedDesignations,
    ];
    resetStates.forEach(setter => setter([])); // Call with empty array for multi-select, empty string for single-select if needed.

    // Specific for single-select brands, reset to empty string
    setSingleSelectedBrand("");
    setBueReportSelectedBrand("");
    setBuvReportSelectedBrand("");
    setBuvdReportSelectedBrand("");
    setBdsSummarySelectedBrand("");

    // NEW: Reset District Report states
    setDistrictReportSelectedDistrict("");
    setDistrictReportBusinessUnits([]);
    setDistrictReportSelectedBusinessUnits([]);
    setDistrictReportDesignations([]);
    setDistrictReportSelectedDesignations([]);
  };


  // --- Centralized Brand Fetching (Memoized) ---
  const fetchBrandsForDivision = useCallback(async (division) => {
    if (!division) return [];
    const apiClient = createApiClient();
    try {
      const res = await apiClient.get(`/bunit/brand/${encodeURIComponent(division)}`);
      if (res.data.success && Array.isArray(res.data.content)) {
        return res.data.content; // Always sort for consistent display
      }
      return [];
    } catch (error) {
      console.error(`Error fetching brands for division ${division}:`, error);
      toast.error(`Failed to load brands for ${division}.`);
      return [];
    }
  }, []);

  // Effect to load brands for ALL relevant report types when division changes
  useEffect(() => {
    const loadAllBrands = async () => {
      const brands = await fetchBrandsForDivision(selectedDivision);
      setSingleAllBrands(brands);
      setBuReportBrands(brands);
      setBueReportBrands(brands);
      setBuvReportBrands(brands);
      setBuvdReportBrands(brands);
      setBdsSummaryBrands(brands);
      setMbdsSummaryBrands(brands);
    };
    loadAllBrands();
  }, [selectedDivision, fetchBrandsForDivision]);

  // --- Dynamic Business Unit and Designation Fetching ---

  // #1: Business Unit Report (Details) - Multi-select Brands, Units, Designations
  useEffect(() => {
    const fetchBuReportBusinessUnits = async () => {
      if (buReportSelectedBrands.length === 0) {
        setBuReportBusinessUnits([]);
        setBuReportSelectedBusinessUnits([]);
        setBuReportDesignations([]);
        setBuReportSelectedDesignations([]);
        return;
      }
      const apiClient = createApiClient();
      try {
        const promises = buReportSelectedBrands.map(brand => apiClient.get(`/bunit/businessunits/${encodeURIComponent(brand)}`));
        const results = await Promise.all(promises);
        const allUnits = new Set();
        results.forEach(r => {
          if (r.data.success && Array.isArray(r.data.content)) {
            r.data.content.forEach(unit => allUnits.add(unit));
          }
        });
        setBuReportBusinessUnits(Array.from(allUnits));
      } catch (error) {
        console.error("Error fetching Business Units for BU Report:", error);
        toast.error("Failed to load Business Units.");
        setBuReportBusinessUnits([]);
      }
    };
    fetchBuReportBusinessUnits();
  }, [buReportSelectedBrands]);

  useEffect(() => {
    const fetchBuReportDesignations = async () => {
      if (buReportSelectedBusinessUnits.length === 0) {
        setBuReportDesignations([]);
        setBuReportSelectedDesignations([]);
        return;
      }
      const apiClient = createApiClient();
      try {
        const promises = buReportSelectedBusinessUnits.map(unit =>
          apiClient.get(`/bunit/designation/${encodeURIComponent(unit)}`)
        );
        const results = await Promise.all(promises);
        const seen = new Set();
        const allDesignations = [];
        results.forEach(r => {
          if (r.data.success && Array.isArray(r.data.content)) {
            r.data.content.forEach(designation => {
              if (!seen.has(designation)) {
                seen.add(designation);
                allDesignations.push(designation);
              }
            });
          }
        });
        setBuReportDesignations(allDesignations);
      } catch (error) {
        console.error("Error fetching designations for BU Report:", error);
        toast.error("Failed to load designations.");
        setBuReportDesignations([]);
      }
    };
    fetchBuReportDesignations();
  }, [buReportSelectedBusinessUnits]);

  // #2: Business Unit Excess Report - Single-select Brand, Multi-select Units
  // useEffect(() => {
  //   const fetchBueReportBusinessUnits = async () => {
  //     if (!bueReportSelectedBrand) {
  //       setBueReportBusinessUnits([]);
  //       setBueReportSelectedBusinessUnits([]);
  //       return;
  //     }
  //     const apiClient = createApiClient();
  //     try {
  //       const res = await apiClient.get(`/bunit/businessunits/${encodeURIComponent(bueReportSelectedBrand)}`);
  //       setBueReportBusinessUnits(res.data.success && Array.isArray(res.data.content) ? res.data.content.sort() : []);
  //     } catch (error) {
  //       console.error("Error fetching Business Units for BUE Report:", error);
  //       toast.error("Failed to load Business Units for Excess Report.");
  //       setBueReportBusinessUnits([]);
  //     }
  //   };
  //   fetchBueReportBusinessUnits();
  // }, [bueReportSelectedBrand]);


  useEffect(() => {
    const fetchBueReportBusinessUnits = async () => {

      // ❌ if empty
      if (!bueReportSelectedBrand || bueReportSelectedBrand.length === 0) {
        setBueReportBusinessUnits([]);
        setBueReportSelectedBusinessUnits([]);
        return;
      }

      const apiClient = createApiClient();

      try {
        // 🔥 convert array → comma string
        const brandParam = Array.isArray(bueReportSelectedBrand)
          ? bueReportSelectedBrand.join(",")
          : bueReportSelectedBrand;

        const res = await apiClient.get(
          `/bunit/businessunits/${encodeURIComponent(brandParam)}`
        );

        const data =
          res.data.success && Array.isArray(res.data.content)
            ? res.data.content
            : [];

        // 🔥 remove duplicates + sort
        const uniqueSorted = [...new Set(data)].sort();

        setBueReportBusinessUnits(uniqueSorted);

      } catch (error) {
        console.error("Error fetching Business Units for BUE Report:", error);
        toast.error("Failed to load Business Units for Excess Report.");
        setBueReportBusinessUnits([]);
      }
    };

    fetchBueReportBusinessUnits();

  }, [bueReportSelectedBrand]);









  // #3: Business Unit Vacancy Report - Single-select Brand, Multi-select Units
  // useEffect(() => {
  //   const fetchBuvReportBusinessUnits = async () => {
  //     if (!buvReportSelectedBrand) {
  //       setBuvReportBusinessUnits([]);
  //       setBuvReportSelectedBusinessUnits([]);
  //       return;
  //     }
  //     const apiClient = createApiClient();
  //     try {
  //       const res = await apiClient.get(`/bunit/businessunits/${encodeURIComponent(buvReportSelectedBrand)}`);
  //       setBuvReportBusinessUnits(res.data.success && Array.isArray(res.data.content) ? res.data.content.sort() : []);
  //     } catch (error) {
  //       console.error("Error fetching Business Units for BUV Report:", error);
  //       toast.error("Failed to load Business Units for Vacancy Report.");
  //       setBuvReportBusinessUnits([]);
  //     }
  //   };
  //   fetchBuvReportBusinessUnits();
  // }, [buvReportSelectedBrand]);


  useEffect(() => {
    const fetchBuvReportBusinessUnits = async () => {

      if (!buvReportSelectedBrand || buvReportSelectedBrand.length === 0) {
        setBuvReportBusinessUnits([]);
        setBuvReportSelectedBusinessUnits([]);
        return;
      }

      const apiClient = createApiClient();

      try {
        const brandParam = buvReportSelectedBrand.join(",");

        const res = await apiClient.get(
          `/bunit/businessunits/${encodeURIComponent(brandParam)}`
        );

        const data =
          res.data.success && Array.isArray(res.data.content)
            ? res.data.content
            : [];

        const uniqueSorted = [...new Set(data)].sort();

        setBuvReportBusinessUnits(uniqueSorted);

      } catch (error) {
        console.error("Error fetching Business Units:", error);
        toast.error("Failed to load Business Units.");
        setBuvReportBusinessUnits([]);
      }
    };

    fetchBuvReportBusinessUnits();

  }, [buvReportSelectedBrand]);



  // #4: Business Unit Vacancy Designation Report - Single-select Brand, Multi-select Units
  // useEffect(() => {
  //   const fetchBuvdReportBusinessUnits = async () => {
  //     if (!buvdReportSelectedBrand) {
  //       setBuvdReportBusinessUnits([]);
  //       setBuvdReportSelectedBusinessUnits([]);
  //       return;
  //     }
  //     const apiClient = createApiClient();
  //     try {
  //       const res = await apiClient.get(`/bunit/businessunits/${encodeURIComponent(buvdReportSelectedBrand)}`);
  //       setBuvdReportBusinessUnits(res.data.success && Array.isArray(res.data.content) ? res.data.content.sort() : []);
  //     } catch (error) {
  //       console.error("Error fetching Business Units for BUVD Report:", error);
  //       toast.error("Failed to load Business Units for Vacancy Designation Report.");
  //       setBuvdReportBusinessUnits([]);
  //     }
  //   };
  //   fetchBuvdReportBusinessUnits();
  // }, [buvdReportSelectedBrand]);

  useEffect(() => {
    const fetchBuvdReportBusinessUnits = async () => {

      if (!buvdReportSelectedBrand || buvdReportSelectedBrand.length === 0) {
        setBuvdReportBusinessUnits([]);
        setBuvdReportSelectedBusinessUnits([]);
        return;
      }

      const apiClient = createApiClient();

      try {
        // 🔥 array → comma string
        const brandParam = buvdReportSelectedBrand.join(",");

        const res = await apiClient.get(
          `/bunit/businessunits/${encodeURIComponent(brandParam)}`
        );

        const data =
          res.data.success && Array.isArray(res.data.content)
            ? res.data.content
            : [];

        // 🔥 remove duplicates + sort
        const uniqueSorted = [...new Set(data)].sort();

        setBuvdReportBusinessUnits(uniqueSorted);

      } catch (error) {
        console.error("Error fetching Business Units:", error);
        toast.error("Failed to load Business Units.");
        setBuvdReportBusinessUnits([]);
      }
    };

    fetchBuvdReportBusinessUnits();

  }, [buvdReportSelectedBrand]);


  // #5: Single Brand Designation Summary Report - Single-select Brand, Multi-select Units, Multi-select Designations
  useEffect(() => {
    const fetchBdsSummaryBusinessUnits = async () => {
      if (!bdsSummarySelectedBrand) {
        setBdsSummaryBusinessUnits([]);
        setBdsSummarySelectedBusinessUnits([]);
        setBdsSummaryDesignations([]);
        setBdsSummarySelectedDesignations([]);
        return;
      }
      const apiClient = createApiClient();
      try {
        const res = await apiClient.get(`/bunit/businessunits/${encodeURIComponent(bdsSummarySelectedBrand)}`);
        setBdsSummaryBusinessUnits(res.data.success && Array.isArray(res.data.content) ? res.data.content.sort() : []);
      } catch (error) {
        console.error("Error fetching Business Units for BDS Summary:", error);
        toast.error("Failed to load Business Units for Single Brand Summary.");
        setBdsSummaryBusinessUnits([]);
      }
    };
    fetchBdsSummaryBusinessUnits();
  }, [bdsSummarySelectedBrand]);

  useEffect(() => {
    const fetchBdsSummaryDesignations = async () => {
      if (bdsSummarySelectedBusinessUnits.length === 0) {
        setBdsSummaryDesignations([]);
        setBdsSummarySelectedDesignations([]);
        return;
      }
      const apiClient = createApiClient();
      try {
        const promises = bdsSummarySelectedBusinessUnits.map(unit =>
          apiClient.get(`/bunit/designation/${encodeURIComponent(unit)}`)
        );
        const results = await Promise.all(promises);
        const seen = new Set();
        const allDesignations = [];
        results.forEach(r => {
          if (r.data.success && Array.isArray(r.data.content)) {
            r.data.content.forEach(designation => {
              if (!seen.has(designation)) {
                seen.add(designation);
                allDesignations.push(designation);
              }
            });
          }
        });
        setBdsSummaryDesignations(allDesignations);
      } catch (error) {
        console.error("Error fetching designations for BDS Summary:", error);
        toast.error("Failed to load designations for Single Brand Summary.");
        setBdsSummaryDesignations([]);
      }
    };
    fetchBdsSummaryDesignations();
  }, [bdsSummarySelectedBusinessUnits]);

  // #6: Multi Brand Designation Summary Report - Multi-select Brands, Multi-select Designations
  useEffect(() => {
    const fetchMbdsSummaryDesignations = async () => {
      if (mbdsSummarySelectedBrands.length === 0) {
        setMbdsSummaryDesignations([]);
        setMbdsSummarySelectedDesignations([]);
        return;
      }
      const apiClient = createApiClient();
      try {
        const promises = mbdsSummarySelectedBrands.map(brand =>
          apiClient.get(`/bunit/designations/${encodeURIComponent(brand)}`)
        );
        const results = await Promise.all(promises);
        const seen = new Set();
        const allDesignations = [];
        results.forEach(r => {
          if (r.data.success && Array.isArray(r.data.content)) {
            r.data.content.forEach(des => {
              if (!seen.has(des)) {
                seen.add(des);
                allDesignations.push(des);
              }
            });
          }
        });
        setMbdsSummaryDesignations(allDesignations);
      } catch (error) {
        console.error("Error fetching designations for MBDS:", error);
        toast.error("Failed to load designations for Multi Brand Summary.");
        setMbdsSummaryDesignations([]);
      }
    };
    fetchMbdsSummaryDesignations();
  }, [mbdsSummarySelectedBrands]);

  // #7: District Report - Multi-select BusinessUnits, Multi-select Designations
  useEffect(() => {
    const fetchDistrictBusinessUnits = async () => {

      // ✅ Correct array check
      if (!districtReportSelectedDistrict || districtReportSelectedDistrict.length === 0) {
        setDistrictReportBusinessUnits([]);
        setDistrictReportSelectedBusinessUnits([]);
        setDistrictReportDesignations([]);
        setDistrictReportSelectedDesignations([]);
        return;
      }

      const apiClient = createApiClient();

      try {
        // ✅ convert array → comma string + encode properly
        const districts = districtReportSelectedDistrict
          .map(d => encodeURIComponent(d.trim()))
          .join(",");

        console.log("Sending districts:", districts); // 🔍 debug

        const res = await apiClient.get(`/distwise/bunits/${districts}`);

        setDistrictReportBusinessUnits(
          res?.data?.success && Array.isArray(res.data.content)
            ? res.data.content
            : []
        );

      } catch (error) {
        console.error("Error fetching Business Units for District Report:", error);
        toast.error("Failed to load Business Units for the selected district.");
        setDistrictReportBusinessUnits([]);
      }
    };

    fetchDistrictBusinessUnits();
  }, [districtReportSelectedDistrict]);

  useEffect(() => {
    const fetchDistrictDesignations = async () => {
      if (districtReportSelectedBusinessUnits.length === 0) {
        setDistrictReportDesignations([]);
        setDistrictReportSelectedDesignations([]);
        return;
      }
      const apiClient = createApiClient();
      try {
        const promises = districtReportSelectedBusinessUnits.map(unit =>
          apiClient.get(`/distwise/designations/${encodeURIComponent(unit)}`)
        );
        const results = await Promise.all(promises);
        const seen = new Set();
        const allDesignations = [];
        results.forEach(r => {
          if (r.data.success && Array.isArray(r.data.content)) {
            r.data.content.forEach(des => {
              if (!seen.has(des)) {
                seen.add(des);
                allDesignations.push(des);
              }
            });
          }
        });
        setDistrictReportDesignations(allDesignations);
      } catch (error) {
        console.error("Error fetching designations for District Report:", error);
        toast.error("Failed to load designations for the selected business units.");
        setDistrictReportDesignations([]);
      }
    };
    fetchDistrictDesignations();
  }, [districtReportSelectedBusinessUnits]);


  //===== Report Generation Handlers =====//

  // --- Multi-Brand Designation Group Summary ---
  const handleGenerateMultiBrandSummaryReport = () => {
    if (!selectedDivision) {
      toast.error("Please select a division.");
      return;
    }
    if (multiSelectedGroups.length === 0) {
      toast.error("Please select at least one designation group.");
      return;
    }
    navigate(`/MultiBrandReport`, {
      state: {
        selectedGroups: multiSelectedGroups,
        division: selectedDivision
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Multi-Brand Designation Group Details ---
  const handleGenerateMultiBrandDetailsReport = () => {
    if (!selectedDivision) {
      toast.error("Please select a division.");
      return;
    }
    if (multiSelectedGroups.length === 0) {
      toast.error("Please select at least one designation group.");
      return;
    }
    navigate('/MultiBrandDetailsReport', {
      state: {
        selectedGroups: multiSelectedGroups,
        division: selectedDivision
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Single-Brand Designation Group ---
  const handleGenerateSingleBrandReport = () => {
    if (!singleSelectedBrand || singleSelectedGroups.length === 0) {
      toast.error("Please select a brand and at least one designation group.");
      return;
    }
    navigate(`/singleDesignation`, {
      state: {
        brand: singleSelectedBrand,
        groups: singleSelectedGroups
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Business Unit Report --- 
  const handleGenerateBusinessUnitReport = () => {
    if (buReportSelectedBrands.length === 0 || buReportSelectedBusinessUnits.length === 0 || buReportSelectedDesignations.length === 0) {
      toast.error("Please select at least one Brand, Business Unit and Designation.");
      return;
    }
    navigate(`/businessUnitReport`, {
      state: {
        brands: buReportSelectedBrands, // Pass selected brands as well for context if needed
        businessUnits: buReportSelectedBusinessUnits,
        designations: buReportSelectedDesignations
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Business Unit Excess Report ---
  const handleGenerateBusinessUnitExcessReport = () => {
    if (!bueReportSelectedBrand || bueReportSelectedBusinessUnits.length === 0) {
      toast.error("Please select a Brand and at least one Business Unit.");
      return;
    }
    navigate(`/businessUnitExcessReport`, {
      state: {
        brand: bueReportSelectedBrand,
        businessUnits: bueReportSelectedBusinessUnits,
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Business Unit Vacancy Report ---
  const handleGenerateBusinessUnitVacancyReport = () => {
    if (!buvReportSelectedBrand || buvReportSelectedBusinessUnits.length === 0) {
      toast.error("Please select a Brand and at least one Business Unit.");
      return;
    }
    navigate(`/businessUnitVacancyReport`, {
      state: {
        brand: buvReportSelectedBrand,
        businessUnits: buvReportSelectedBusinessUnits,
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Business Unit Vacancy designation-wise Report ---
  const handleGenerateBUVacancyDesigReportReport = () => {
    if (!buvdReportSelectedBrand || buvdReportSelectedBusinessUnits.length === 0) {
      toast.error("Please select a Brand and at least one Business Unit.");
      return;
    }
    navigate(`/BUVacancyDesigReport`, {
      state: {
        brand: buvdReportSelectedBrand,
        businessUnits: buvdReportSelectedBusinessUnits,
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Single Brand Designation Summary  ---
  const handleGenerateBDSummaryReport = () => {
    if (!bdsSummarySelectedBrand || bdsSummarySelectedBusinessUnits.length === 0 || bdsSummarySelectedDesignations.length === 0) {
      toast.error("Please select a Brand, at least one Business Unit and at least one Designation.");
      return;
    }
    navigate(`/BDSummaryReport`, {
      state: {
        brand: bdsSummarySelectedBrand,
        businessUnits: bdsSummarySelectedBusinessUnits,
        designations: bdsSummarySelectedDesignations
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- Multi Brand Designation Summary  ---
  const handleGeneratemultiBDSummaryReport = () => {
    if (mbdsSummarySelectedBrands.length === 0 || mbdsSummarySelectedDesignations.length === 0) {
      toast.error("Please select at least one Brand and one Designation.");
      return;
    }
    navigate(`/multiBDSummaryReport`, {
      state: {
        brands: mbdsSummarySelectedBrands,
        designations: mbdsSummarySelectedDesignations
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };

  // --- District Report  ---
  const handleGenerateDistrictReport = () => {
    if (!districtReportSelectedDistrict || districtReportSelectedBusinessUnits.length === 0 || districtReportSelectedDesignations.length === 0) {
      toast.error("Please select a District, at least one Business Unit, and at least one Designation.");
      return;
    }
    navigate(`/districtReport`, {
      state: {
        district: districtReportSelectedDistrict,
        businessUnits: districtReportSelectedBusinessUnits,
        designations: districtReportSelectedDesignations,
      }
    });
    if (window.innerWidth < 992) closeSidebar();
  };


  // Permissions checks for main menu items
  const canShowAdminGroup =
    hasPermission('reportAssign') ||
    hasPermission('groupCreation') ||
    hasPermission('createReport');

  const canShowRecruitmentGroup =
    hasPermission('InterviewSchedule') ||
    hasPermission('CandidateDetails') ||
    hasPermission('CandidateList') ||
    hasPermission('RecruitmentForm') ||
    hasPermission('MasterPage') ||
    hasPermission('Selectedappointed') ||
    hasPermission('WaitingList') ||
    hasPermission('Interviewschedule') ||
    hasPermission('SelectedCandidate') ||
    hasPermission('NonSelectedCandidate') ||
    hasPermission('CandidateReport') ||
    hasPermission('WhatsAppTemplate');
  hasPermission('WalkinRegistration');



  const canShowDesignationGroupReport =
    hasPermission('multiBrand') ||
    hasPermission('singleBrand');

  const canShowBusinessUnitReportsGroup =
    hasPermission('businessUnit') ||
    hasPermission('businessUnitExcess') ||
    hasPermission('businessUnitVacancy') ||
    hasPermission('BUVacancyDesigReport');

  const canShowBDSummaryGroup =
    hasPermission('BDSummary') ||
    hasPermission('multiBDSummary');

  const canShowDistrictReport =
    hasPermission('districtReport');

  const canShowEmployeeReportGroup =
    hasPermission('newJoiningReport') ||
    hasPermission('leftReport') ||
    hasPermission('CUGReport');

  useEffect(() => {
    let userDataSource = null;

    const storedUser = localStorage.getItem("currentUser");
    if (storedUser && storedUser !== "undefined") {
      try {
        userDataSource = JSON.parse(storedUser);
      } catch (error) {
        console.error("Failed to parse stored user:", error);
        localStorage.removeItem("currentUser");
      }
    }

    if (!userDataSource) {
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          const decoded = jwtDecode(token);
          userDataSource = decoded;
        } catch (error) {
          console.error("Invalid token:", error);
          localStorage.removeItem("authToken");
          localStorage.removeItem("currentUser");
          window.location.href = "/";
          return;
        }
      }
    }

    if (userDataSource) {
      setCurrentUser({
        empId: userDataSource.empId || userDataSource.empid || "",
        name: userDataSource.name || "User",
        role: userDataSource.role ? userDataSource.role.trim() : "Unknown",
      });
    }
  }, []);

  // ===== Inline styles =====
  const styles = {
    sidebar: {
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      width: '300px',
      background: 'linear-gradient(90deg, #16a34a 0%, #15803d 100%)',
      color: 'white',
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      boxShadow: '4px 0 24px rgba(0,0,0,0.35)',
      position: 'relative',
      overflowX: 'hidden',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '20px 20px 16px 20px',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      background: 'rgba(0,0,0,0.15)',
      backdropFilter: 'blur(8px)',
      position: 'sticky',
      top: 0,
      zIndex: 10,
    },
    headerTitle: {
      margin: 0,
      fontWeight: 700,
      fontSize: '15px',
      letterSpacing: '0.3px',
      color: '#ffffff',
      lineHeight: 1.3,
    },
    headerSubtitle: {
      fontSize: '11px',
      color: 'rgb(255, 255, 255)',
      fontWeight: 400,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      marginTop: '2px',
    },
    logoIcon: {
      width: '36px',
      height: '36px',
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      marginRight: '12px',
      boxShadow: '0 4px 12px rgba(34,197,94,0.4)',
      flexShrink: 0,
    },
    closeBtn: {
      background: 'rgba(255,255,255,0.1)',
      border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: '8px',
      color: 'white',
      width: '32px',
      height: '32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      padding: 0,
    },
    navContainer: {
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden',
      padding: '12px 0 24px 0',
      scrollbarWidth: 'thin',
      scrollbarColor: 'rgba(255,255,255,0.15) transparent',
    },
    sectionLabel: {
      fontSize: '10px',
      fontWeight: 600,
      letterSpacing: '1.2px',
      textTransform: 'uppercase',
      color: 'rgba(255, 255, 255, 0.65)',
      padding: '16px 20px 6px 20px',
      display: 'block',
    },
    navLink: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '10px 20px',
      color: 'rgb(255, 255, 255)',
      textDecoration: 'none',
      borderRadius: '0',
      transition: 'all 0.2s ease',
      fontSize: '13.5px',
      fontWeight: 500,
      position: 'relative',
      cursor: 'pointer',
      borderLeft: '3px solid transparent',
    },
    navLinkActive: {
      color: '#ffffff',
      background: 'rgba(255,255,255,0.1)',
      borderLeft: '3px solid #4ade80',
    },
    navLinkHover: {
      color: '#ffffff',
      background: 'rgba(255, 255, 255, 0.07)',
    },
    iconWrapper: {
      width: '28px',
      height: '28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '7px',
      background: 'rgba(255,255,255,0.08)',
      flexShrink: 0,
      fontSize: '13px',
    },
    chevron: {
      marginLeft: 'auto',
      transition: 'transform 0.25s ease',
      fontSize: '11px',
      opacity: 0.6,
    },
    chevronOpen: {
      transform: 'rotate(180deg)',
    },
    submenuContainer: {
      background: 'rgba(0,0,0,0.2)',
      borderLeft: '1px solid rgb(255, 255, 255)',
      marginLeft: '20px',
      marginRight: '8px',
      borderRadius: '0 0 8px 8px',
      overflow: 'hidden',
    },
    submenuLink: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '9px 14px',
      color: 'rgba(255, 255, 255, 0.85)',
      textDecoration: 'none',
      fontSize: '12.5px',
      fontWeight: 500,
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      borderBottom: '1px solid rgba(255,255,255,0.04)',
    },
    filterPanel: {
      background: 'rgba(0,0,0,0.25)',
      borderRadius: '10px',
      padding: '14px',
      margin: '4px 10px 8px 10px',
      border: '1px solid rgba(255,255,255,0.07)',
    },
    filterLabel: {
      fontSize: '10.5px',
      fontWeight: 600,
      color: 'rgba(255,255,255,0.45)',
      textTransform: 'uppercase',
      letterSpacing: '0.8px',
      marginBottom: '6px',
      display: 'block',
    },
    select: {
      width: '100%',
      padding: '7px 10px',
      background: 'rgba(255,255,255,0.08)',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '7px',
      color: '#ffffff',
      fontSize: '12px',
      outline: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      appearance: 'auto',
    },
    checkboxList: {
      background: 'rgba(0,0,0,0.2)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '7px',
      padding: '8px',
      // maxHeight: '160px',
      // overflowY: 'auto',
      maxHeight: 'none',     // ❌ remove height limit
      overflowY: 'visible',  // ❌ remove scroll
      scrollbarWidth: 'thin',
      scrollbarColor: 'rgba(255,255,255,0.2) transparent',
    },
    checkboxItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '4px 2px',
      fontSize: '12px',
      color: 'rgba(255,255,255,0.75)',
      cursor: 'pointer',
    },
    checkbox: {
      accentColor: '#4ade80',
      width: '13px',
      height: '13px',
      cursor: 'pointer',
      flexShrink: 0,
    },
    emptyText: {
      color: 'rgba(255,255,255,0.35)',
      fontSize: '11.5px',
      textAlign: 'center',
      padding: '8px 0',
      fontStyle: 'italic',
    },

    topRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "10px",
      marginTop: "8px",
    },

    // selectAllRow: {
    //   display: 'flex',
    //   alignItems: 'center',
    //   gap: '8px',
    //   padding: '4px 2px 8px 2px',
    //   borderBottom: '1px solid rgba(255,255,255,0.08)',
    //   marginBottom: '6px',
    // },
    selectAllRow: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: '6px',
    },
    selectAllLabel: {
      fontSize: '11px',
      color: 'rgba(255,255,255,0.55)',
      fontWeight: 600,
      letterSpacing: '0.3px',
    },
    // btnRow: {
    //   display: 'flex',
    //   gap: '6px',
    //   marginTop: '10px',
    // },
    btnRow: {
      display: "flex",
      marginBottom: '10px',
    },
    btn: {
      flex: 1,
      padding: '7px 10px',
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      border: 'none',
      borderRadius: '7px',
      color: '#fff',
      fontSize: '11.5px',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      letterSpacing: '0.3px',
      boxShadow: '0 2px 8px rgba(34,197,94,0.3)',
    },
    btnDisabled: {
      background: 'rgba(255,255,255,0.1)',
      boxShadow: 'none',
      cursor: 'not-allowed',
      color: 'rgba(255,255,255,0.3)',
    },
    loadingSpinner: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '24px',
      gap: '10px',
      color: 'rgba(255,255,255,0.5)',
      fontSize: '12px',
    },
    divider: {
      height: '1px',
      background: 'rgba(255,255,255,0.06)',
      margin: '6px 16px',
    },
  };

  // Helper: nav link with hover state
  const NavItem = ({ to, icon, label, onClick, isActive }) => {
    const [hovered, setHovered] = useState(false);
    return (
      <li style={{ listStyle: 'none' }}>
        <Link
          to={to}
          style={{
            ...styles.navLink,
            ...(isActive || hovered ? styles.navLinkHover : {}),
          }}
          onClick={onClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <span style={styles.iconWrapper}>{icon}</span>
          <span>{label}</span>
        </Link>
      </li>
    );
  };

  // Helper: parent dropdown item
  const DropdownNavItem = ({ icon, label, dropdownKey, children }) => {
    const isOpen = openDropdown === dropdownKey;
    const [hovered, setHovered] = useState(false);
    return (
      <li style={{ listStyle: 'none' }}>
        <div
          style={{
            ...styles.navLink,
            justifyContent: 'space-between',
            ...(isOpen || hovered ? styles.navLinkHover : {}),
            borderLeft: isOpen ? '3px solid #4ade80' : '3px solid transparent',
          }}
          onClick={() => toggleDropdown(dropdownKey)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ ...styles.iconWrapper, ...(isOpen ? { background: 'rgba(74,222,128,0.15)', color: '#4ade80' } : {}) }}>{icon}</span>
            <span>{label}</span>
          </div>
          <ChevronDown style={{ ...styles.chevron, ...(isOpen ? styles.chevronOpen : {}) }} />
        </div>
        {isOpen && (
          <div style={styles.submenuContainer}>
            {children}
          </div>
        )}
      </li>
    );
  };

  // Helper: sub-dropdown item
  const SubDropdownItem = ({ label, subKey, children }) => {
    const isOpen = openSubDropdown === subKey;
    const [hovered, setHovered] = useState(false);
    return (
      <div>
        <div
          style={{
            ...styles.submenuLink,
            ...(isOpen || hovered ? { color: '#ffffff', background: 'rgba(255,255,255,0.06)' } : {}),
          }}
          onClick={() => toggleSubDropdown(subKey)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: isOpen ? '#4ade80' : 'rgba(255,255,255,0.3)', display: 'inline-block', flexShrink: 0 }} />
            {label}
          </span>
          <ChevronDown style={{ ...styles.chevron, ...(isOpen ? styles.chevronOpen : {}), fontSize: '10px' }} />
        </div>
        {isOpen && children}
      </div>
    );
  };

  // Helper: filter select
  const FilterSelect = ({ label, value, onChange, options, disabled, placeholder }) => (
    <div style={{ marginBottom: '10px' }}>
      <label style={styles.filterLabel}>{label}</label>
      <select style={{ ...styles.select, ...(disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}) }} value={value} onChange={onChange} disabled={disabled}>
        <option value="">{placeholder || `-- Select ${label} --`}</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  // Helper: checkbox list
  const CheckboxList = ({ label, items, selectedItems, onToggle, onSelectAll, selectAllId, disabled, emptyMsg, children }) => (
    <div style={{ marginBottom: '10px' }}>
      <label style={styles.filterLabel}>{label}</label>
      {onSelectAll && (
        <div style={styles.selectAllRow}>
          <input type="checkbox" style={styles.checkbox} id={selectAllId}
            onChange={onSelectAll}
            checked={items.length > 0 && selectedItems.length === items.length}
            disabled={disabled || items.length === 0}
          />
          <label htmlFor={selectAllId} style={styles.selectAllLabel}>Select All</label>
          {children}
        </div>
      )}
      <div style={styles.checkboxList}>
        {items.length > 0 ? items.map(item => (
          <div key={item} style={styles.checkboxItem}>
            <input type="checkbox" style={styles.checkbox} id={`${selectAllId}-item-${item}`}
              checked={selectedItems.includes(item)}
              onChange={onToggle(item)}
            />
            <label htmlFor={`${selectAllId}-item-${item}`} style={{ cursor: 'pointer', flex: 1 }}>{item}</label>
          </div>
        )) : <p style={styles.emptyText}>{emptyMsg}</p>}
      </div>
    </div>
  );

  // Helper: action button
  const ActionBtn = ({ onClick, disabled, children, variant }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.btn,
        ...(disabled ? styles.btnDisabled : {}),
        ...(variant === 'secondary' ? {
          background: disabled ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.12)',
          boxShadow: 'none',
          border: '1px solid rgba(255,255,255,0.1)',
        } : {}),
      }}
    >
      {children}
    </button>
  );

  return (
    <div style={styles.sidebar}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={styles.logoIcon}>🏢</div>
          <div>
            <p style={styles.headerTitle}>Employee Management</p>
            {/* <p style={styles.headerSubtitle}>Admin Portal</p> */}
            <p style={styles.headerSubtitle}>
              {currentUser?.role || "Unknown"} Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          style={styles.closeBtn}
          className="d-md-none"
          onClick={closeSidebar}
          aria-label="Close Sidebar"
        >
          <HiX size={16} />
        </button>
      </div>

      {/* Navigation */}
      <div style={styles.navContainer} className="sidebar-nav-container">
        <span style={styles.sectionLabel}>Main</span>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          <NavItem
            to="/main"
            icon={<HouseDoorFill />}
            label="Dashboard"
            onClick={() => { if (window.innerWidth < 992) closeSidebar(); }}
          />
        </ul>

        {isLoadingPermissions ? (
          <div style={styles.loadingSpinner}>
            <div className="spinner-border spinner-border-sm text-white" role="status" />
            <span>Loading menu…</span>
          </div>
        ) : (
          <>
            {(canShowAdminGroup || canShowRecruitmentGroup || canShowDesignationGroupReport || canShowBusinessUnitReportsGroup || canShowBDSummaryGroup || canShowDistrictReport) && (
              <span style={styles.sectionLabel}>Reports & Admin</span>
            )}

            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>

              {/* ===== Admin Section ===== */}
              {canShowAdminGroup && (
                <DropdownNavItem icon={<i className="bi bi-shield-lock" style={{ fontSize: '13px' }} />} label="Admin" dropdownKey="admin">
                  {hasPermission('reportAssign') && (
                    <NavItem to="/reportAssign" icon={<PersonFillLock />} label="Role Based Report Assign"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('groupCreation') && (
                    <NavItem to="/designGroup" icon={<PeopleFill />} label="Designation Group Creation"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('createReport') && (
                    <NavItem to="/createReport" icon={<FileEarmarkText />} label="Report Creation"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                </DropdownNavItem>
              )}

              {/* ===== Recruitment Section ===== */}
              {canShowRecruitmentGroup && (
                <DropdownNavItem icon={<i className="bi bi-person-lines-fill" style={{ fontSize: '13px' }} />} label="Recruitment" dropdownKey="recruitment">
                  {hasPermission('Interviewplan') && (
                    <NavItem to="/Interviewplan" icon={<Link45deg />} label="Interview Plan"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('MasterPage') && (
                    <NavItem to="/masterPage" icon={<FileEarmarkPlus />} label="Master Page"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('CandidateDetails') && (
                    <NavItem to="/candidateimport" icon={<FiletypeXlsx />} label="Import Candidate"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('CandidateList') && (
                    <NavItem to="/candidateList" icon={<PeopleFill />} label="Candidate List"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('RecruitmentForm') && (
                    <NavItem to="/recruitmentEntry" icon={<FileEarmarkPlus />} label="Recruitment Entry"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }} />
                  )}
                  {hasPermission('WalkinRegistration') && (
                    <NavItem
                      to="/WalkinRegistration"
                      icon={<PersonPlusFill />}
                      label="Walkin Registration"
                      onClick={() => {
                        if (window.innerWidth < 992) closeSidebar();
                      }}
                    />
                  )}

                  {/* Recruitment Results */}
                  {(
                    hasPermission('Interviewschedule') ||
                    hasPermission('SelectedCandidate') ||
                    hasPermission('WaitingList') ||
                    hasPermission('NonSelectedCandidate') ||
                    hasPermission('Selectedappointed')
                  ) && (
                      <>
                        {/* 🔥 Proper Section Divider */}
                        <div style={styles.divider}></div>
                        <span style={styles.sectionLabel}>Recruitment Results</span>

                        {/* Report Items */}
                        {hasPermission('Interviewschedule') && (
                          <NavItem
                            to="/Interviewschedule"
                            icon={<PersonCheck />}
                            label="Interview Schedule"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )}

                        {hasPermission('SelectedCandidate') && (
                          <NavItem
                            to="/selectedCandidate"
                            icon={<PersonCheck />}
                            label="Selected Candidate"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )}

                        {hasPermission('WaitingList') && (
                          <NavItem
                            to="/waitingList"
                            icon={<Clock />}
                            label="Waiting List"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )}

                        {hasPermission('NonSelectedCandidate') && (
                          <NavItem
                            to="/nonSelectedCandidate"
                            icon={<XCircle />}
                            label="Non-Selected Candidate"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )}

                        {/* {hasPermission('Selectedappointed') && (
                          <NavItem
                            to="/Selectedappointed"
                            icon={<PersonCheckFill />}
                            label="Selected Appointed"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )} */}

                        {/* {hasPermission('WalkinRegistration') && (
                          <NavItem
                            to="/WalkinRegistration"
                            icon={<PersonPlusFill />}
                            label="Walkin Registration"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )} */}
                      </>
                    )}
                  {hasPermission('Selectedappointed') && (
                    <NavItem
                      to="/Selectedappointed"
                      icon={<PersonCheckFill />}
                      label="Selected Appointed"
                      onClick={() => {
                        if (window.innerWidth < 992) closeSidebar();
                      }}
                    />
                  )}

                  {/* Reports */}
                  {(
                    hasPermission('CandidateReport') ||
                    hasPermission('WhatsAppTemplate')
                  ) && (
                      <>
                        <div style={styles.divider}></div>
                        <span style={styles.sectionLabel}>Reports</span>

                        {hasPermission('CandidateReport') && (
                          <NavItem
                            to="/candidateReport"
                            icon={<FileEarmarkBarGraphFill />}
                            label="Candidate Report"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )}

                        {hasPermission('WhatsAppTemplate') && (
                          <NavItem
                            to="/whatsapp-template"
                            icon={<Whatsapp />}
                            label="WhatsApp Template"
                            onClick={() => {
                              if (window.innerWidth < 992) closeSidebar();
                            }}
                          />
                        )}
                      </>
                    )}


                </DropdownNavItem>
              )}

              {/* Designation Group Report */}
              {canShowDesignationGroupReport && (
                <DropdownNavItem icon={<BriefcaseFill />} label="Designation Group Report" dropdownKey="designationGroupReport">

                  {hasPermission('multiBrand') && (
                    <SubDropdownItem label="Multi-brand designation group" subKey="multiBrandDesignation">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a division --" />

                        <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateMultiBrandSummaryReport}
                            disabled={!selectedDivision || multiSelectedGroups.length === 0}
                            variant="secondary">Summary</ActionBtn>
                          <ActionBtn onClick={handleGenerateMultiBrandDetailsReport}
                            disabled={!selectedDivision || multiSelectedGroups.length === 0}>Details</ActionBtn>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Designation Groups</label>
                          <div style={styles.selectAllRow}>
                            <input type="checkbox" style={styles.checkbox} id="multi-select-all"
                              onChange={(e) => setMultiSelectedGroups(e.target.checked ? multiDesignationGroups : [])}
                              checked={multiDesignationGroups.length > 0 && multiSelectedGroups.length === multiDesignationGroups.length}
                            />
                            <label htmlFor="multi-select-all" style={styles.selectAllLabel}>Select All</label>
                          </div>
                          <div style={styles.checkboxList}>
                            {multiDesignationGroups.length > 0 ? multiDesignationGroups.map(group => (
                              <div key={group} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`multi-group-${group}`}
                                  checked={multiSelectedGroups.includes(group)}
                                  onChange={(e) => {
                                    if (e.target.checked) setMultiSelectedGroups([...multiSelectedGroups, group]);
                                    else setMultiSelectedGroups(multiSelectedGroups.filter(g => g !== group));
                                  }}
                                />
                                <label htmlFor={`multi-group-${group}`} style={{ cursor: 'pointer', flex: 1 }}>{group}</label>
                              </div>
                            )) : <p style={styles.emptyText}>No designation groups found.</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateMultiBrandSummaryReport}
                            disabled={!selectedDivision || multiSelectedGroups.length === 0}
                            variant="secondary">Summary</ActionBtn>
                          <ActionBtn onClick={handleGenerateMultiBrandDetailsReport}
                            disabled={!selectedDivision || multiSelectedGroups.length === 0}>Details</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}

                  {hasPermission('singleBrand') && (
                    <SubDropdownItem label="Single-brand Designation group" subKey="singleBrandDesignation">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a division --" />
                        <FilterSelect label="Brand" value={singleSelectedBrand}
                          onChange={(e) => setSingleSelectedBrand(e.target.value)}
                          options={singleAllBrands}
                          disabled={!selectedDivision || singleAllBrands.length === 0}
                          placeholder={selectedDivision ? "-- Select a Brand --" : "-- Select Division First --"} />

                        <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateSingleBrandReport}
                            disabled={!singleSelectedBrand || singleSelectedGroups.length === 0}>Load Report</ActionBtn>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Designation Groups</label>
                          <div style={styles.selectAllRow}>
                            <input type="checkbox" style={styles.checkbox} id="single-select-all"
                              onChange={(e) => setSingleSelectedGroups(e.target.checked ? singleAllGroupNames : [])}
                              checked={singleAllGroupNames.length > 0 && singleSelectedGroups.length === singleAllGroupNames.length}
                            />
                            <label htmlFor="single-select-all" style={styles.selectAllLabel}>Select All</label>
                          </div>
                          <div style={styles.checkboxList}>
                            {singleAllGroupNames.length > 0 ? singleAllGroupNames.map(group => (
                              <div key={group} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`single-group-${group}`}
                                  checked={singleSelectedGroups.includes(group)}
                                  onChange={(e) => {
                                    if (e.target.checked) setSingleSelectedGroups([...singleSelectedGroups, group]);
                                    else setSingleSelectedGroups(singleSelectedGroups.filter(g => g !== group));
                                  }}
                                />
                                <label htmlFor={`single-group-${group}`} style={{ cursor: 'pointer', flex: 1 }}>{group}</label>
                              </div>
                            )) : <p style={styles.emptyText}>No designation groups found.</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateSingleBrandReport}
                            disabled={!singleSelectedBrand || singleSelectedGroups.length === 0}>Load Report</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}
                </DropdownNavItem>
              )}

              {/* Business Unit Reports Group */}
              {canShowBusinessUnitReportsGroup && (
                <DropdownNavItem icon={<FileEarmarkPost />} label="Business Unit Reports" dropdownKey="businessUnitReports">

                  {/* 1. Business Unit Report (Details) */}
                  {hasPermission('businessUnit') && (
                    <SubDropdownItem label="Business Unit Report" subKey="buReportDetails">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a division --" />

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Brands</label>
                          <div style={styles.selectAllRow}>
                            <input type="checkbox" style={styles.checkbox} id="bu-details-brand-select-all"
                              onChange={(e) => {
                                setBuReportSelectedBrands(e.target.checked ? buReportBrands : []);
                                setBuReportSelectedBusinessUnits([]);
                                setBuReportSelectedDesignations([]);
                              }}
                              checked={buReportBrands.length > 0 && buReportSelectedBrands.length === buReportBrands.length}
                              disabled={!selectedDivision || buReportBrands.length === 0}
                            />
                            <label htmlFor="bu-details-brand-select-all" style={styles.selectAllLabel}>Select All Brands</label>
                          </div>
                          <div style={styles.checkboxList}>
                            {buReportBrands.length > 0 ? buReportBrands.map(brand => (
                              <div key={`bu-details-brand-${brand}`} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`bu-details-brand-checkbox-${brand}`}
                                  checked={buReportSelectedBrands.includes(brand)}
                                  onChange={(e) => {
                                    const newSelection = e.target.checked
                                      ? [...buReportSelectedBrands, brand]
                                      : buReportSelectedBrands.filter(b => b !== brand);
                                    setBuReportSelectedBrands(newSelection);
                                    setBuReportSelectedBusinessUnits([]);
                                    setBuReportSelectedDesignations([]);
                                  }}
                                />
                                <label htmlFor={`bu-details-brand-checkbox-${brand}`} style={{ cursor: 'pointer', flex: 1 }}>{brand}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{selectedDivision ? "No brands found for this division." : "Select a Division to see brands."}</p>}
                          </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Business Units</label>
                          <div style={styles.selectAllRow}>
                            <input type="checkbox" style={styles.checkbox} id="bu-details-unit-select-all"
                              onChange={(e) => setBuReportSelectedBusinessUnits(e.target.checked ? buReportBusinessUnits : [])}
                              checked={buReportBusinessUnits.length > 0 && buReportSelectedBusinessUnits.length === buReportBusinessUnits.length}
                              disabled={buReportSelectedBrands.length === 0 || buReportBusinessUnits.length === 0}
                            />
                            <label htmlFor="bu-details-unit-select-all" style={styles.selectAllLabel}>Select All</label>
                          </div>
                          <div style={styles.checkboxList}>
                            {buReportBusinessUnits.length > 0 ? buReportBusinessUnits.map(unit => (
                              <div key={unit} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`bu-details-unit-${unit}`}
                                  checked={buReportSelectedBusinessUnits.includes(unit)}
                                  onChange={(e) => {
                                    if (e.target.checked) setBuReportSelectedBusinessUnits([...buReportSelectedBusinessUnits, unit]);
                                    else setBuReportSelectedBusinessUnits(buReportSelectedBusinessUnits.filter(u => u !== unit));
                                    setBuReportSelectedDesignations([]);
                                  }}
                                />
                                <label htmlFor={`bu-details-unit-${unit}`} style={{ cursor: 'pointer', flex: 1 }}>{unit}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{buReportSelectedBrands.length > 0 ? "No units found for selected brands." : "Select Brand(s) to see units."}</p>}
                          </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Designations</label>

                          <div style={styles.topRow}>

                            <div style={styles.selectAllRow}>
                              <input
                                type="checkbox"
                                style={styles.checkbox}
                                id="bu-details-des-select-all"
                                onChange={(e) =>
                                  setBuReportSelectedDesignations(
                                    e.target.checked ? buReportDesignations : []
                                  )
                                }
                                checked={
                                  buReportDesignations.length > 0 &&
                                  buReportSelectedDesignations.length === buReportDesignations.length
                                }
                                disabled={
                                  buReportSelectedBusinessUnits.length === 0 ||
                                  buReportDesignations.length === 0
                                }
                              />
                              <label htmlFor="bu-details-des-select-all" style={styles.selectAllLabel}>
                                Select All
                              </label>
                            </div>

                            <div style={styles.btnRow}>
                              <ActionBtn
                                onClick={handleGenerateBusinessUnitReport}
                                disabled={
                                  buReportSelectedBusinessUnits.length === 0 ||
                                  buReportSelectedDesignations.length === 0
                                }
                              >
                                Load Report
                              </ActionBtn>
                            </div>

                          </div>

                          <div style={styles.checkboxList}>
                            {buReportDesignations.length > 0 ? buReportDesignations.map(des => (
                              <div key={des}
                                style={styles.checkboxItem}>
                                <input
                                  type="checkbox"
                                  style={styles.checkbox}
                                  id={`bu-details-des-${des}`}
                                  checked={buReportSelectedDesignations.includes(des)}
                                  onChange={(e) => {
                                    if (e.target.checked) setBuReportSelectedDesignations([...buReportSelectedDesignations, des]);
                                    else setBuReportSelectedDesignations(buReportSelectedDesignations.filter(d => d !== des));
                                  }}
                                />
                                <label htmlFor={`bu-details-des-${des}`} style={{ cursor: 'pointer', flex: 1 }}>{des}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{buReportSelectedBusinessUnits.length > 0 ? "No designations found for selected units." : "Select Unit(s) to see designations."}</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateBusinessUnitReport}
                            disabled={buReportSelectedBusinessUnits.length === 0 || buReportSelectedDesignations.length === 0}>Load Report</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}

                  {/* 2. Business Unit Excess Report */}
                  {hasPermission('businessUnitExcess') && (
                    <SubDropdownItem label="Excess Report" subKey="buExcessReport">

                      <div style={styles.filterPanel}>

                        {/* Division */}
                        <FilterSelect
                          label="Division"
                          value={selectedDivision}
                          onChange={handleDivisionChange}
                          options={allDivisionData}
                          placeholder="-- Select a division --"
                        />

                        {/*  MULTI BRAND SELECT */}
                        <div style={{ marginBottom: "10px" }}>
                          <label style={styles.filterLabel}>Brand</label>

                          {/* Select All ) */}
                          <div style={styles.topRow}>
                            <div style={styles.selectAllRow}>
                              <input
                                type="checkbox"
                                style={styles.checkbox}
                                id="brand-select-all"
                                checked={
                                  bueReportBrands.length > 0 &&
                                  bueReportSelectedBrand.length === bueReportBrands.length
                                }
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setBueReportSelectedBrand(bueReportBrands); // select all
                                  } else {
                                    setBueReportSelectedBrand([]); // clear all
                                  }

                                  setBueReportSelectedBusinessUnits([]);
                                }}
                                disabled={!selectedDivision || bueReportBrands.length === 0}
                              />
                              <label htmlFor="brand-select-all" style={styles.selectAllLabel}>
                                Select All
                              </label>
                            </div>
                          </div>

                          {/* 🔥 BRAND LIST */}
                          <div style={styles.checkboxList}>
                            {bueReportBrands.length > 0 ? (
                              bueReportBrands.map((brand) => (
                                <div key={brand} style={styles.checkboxItem}>
                                  <input
                                    type="checkbox"
                                    style={styles.checkbox}
                                    id={`brand-${brand}`}
                                    checked={bueReportSelectedBrand.includes(brand)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setBueReportSelectedBrand([
                                          ...bueReportSelectedBrand,
                                          brand,
                                        ]);
                                      } else {
                                        setBueReportSelectedBrand(
                                          bueReportSelectedBrand.filter((b) => b !== brand)
                                        );
                                      }

                                      setBueReportSelectedBusinessUnits([]);
                                    }}
                                  />

                                  <label
                                    htmlFor={`brand-${brand}`}
                                    style={{ cursor: "pointer", flex: 1 }}
                                  >
                                    {brand}
                                  </label>
                                </div>
                              ))
                            ) : (
                              <p style={styles.emptyText}>
                                {selectedDivision
                                  ? "No brands found."
                                  : "Select Division first."}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Business Units */}
                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Business Units</label>

                          <div style={styles.topRow}>

                            {/* Select All */}
                            <div style={styles.selectAllRow}>
                              <input
                                type="checkbox"
                                style={styles.checkbox}
                                id="bu-excess-unit-select-all"
                                onChange={(e) =>
                                  setBueReportSelectedBusinessUnits(
                                    e.target.checked ? bueReportBusinessUnits : []
                                  )
                                }
                                checked={
                                  bueReportBusinessUnits.length > 0 &&
                                  bueReportSelectedBusinessUnits.length === bueReportBusinessUnits.length
                                }
                                disabled={
                                  bueReportSelectedBrand.length === 0 ||
                                  bueReportBusinessUnits.length === 0
                                }
                              />
                              <label htmlFor="bu-excess-unit-select-all" style={styles.selectAllLabel}>
                                Select All
                              </label>
                            </div>

                            {/* Load Report */}
                            <div style={styles.btnRow}>
                              <ActionBtn
                                onClick={handleGenerateBusinessUnitExcessReport}
                                disabled={
                                  bueReportSelectedBrand.length === 0 ||
                                  bueReportSelectedBusinessUnits.length === 0
                                }
                              >
                                Load Report
                              </ActionBtn>
                            </div>

                          </div>

                          {/* Units List */}
                          <div style={styles.checkboxList}>
                            {bueReportBusinessUnits.length > 0 ? (
                              bueReportBusinessUnits.map((unit) => (
                                <div key={unit} style={styles.checkboxItem}>
                                  <input
                                    type="checkbox"
                                    style={styles.checkbox}
                                    id={`bu-excess-unit-${unit}`}
                                    checked={bueReportSelectedBusinessUnits.includes(unit)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setBueReportSelectedBusinessUnits([
                                          ...bueReportSelectedBusinessUnits,
                                          unit,
                                        ]);
                                      } else {
                                        setBueReportSelectedBusinessUnits(
                                          bueReportSelectedBusinessUnits.filter((u) => u !== unit)
                                        );
                                      }
                                    }}
                                  />
                                  <label
                                    htmlFor={`bu-excess-unit-${unit}`}
                                    style={{ cursor: "pointer", flex: 1 }}
                                  >
                                    {unit}
                                  </label>
                                </div>
                              ))
                            ) : (
                              <p style={styles.emptyText}>
                                {bueReportSelectedBrand.length > 0
                                  ? "No units found for selected brand."
                                  : "Select Brand(s) to see units."}
                              </p>
                            )}
                          </div>
                        </div>

                      </div>

                    </SubDropdownItem>
                  )}


                  {/* 3. Business Unit Vacancy Report */}
                  {hasPermission('businessUnitVacancy') && (
                    <SubDropdownItem label="Vacancy Report" subKey="buVacancyReport">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a division --" />
                        <div style={{ marginBottom: "10px" }}>
                          <label style={styles.filterLabel}>Brand</label>

                          {/* Select All */}
                          <div style={styles.selectAllRow}>
                            <input
                              type="checkbox"
                              style={styles.checkbox}
                              id="buv-brand-select-all"
                              checked={
                                buvReportBrands.length > 0 &&
                                buvReportSelectedBrand.length === buvReportBrands.length
                              }
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setBuvReportSelectedBrand(buvReportBrands);
                                } else {
                                  setBuvReportSelectedBrand([]);
                                }
                                setBuvReportSelectedBusinessUnits([]);
                              }}
                              disabled={!selectedDivision || buvReportBrands.length === 0}
                            />
                            <label htmlFor="buv-brand-select-all" style={styles.selectAllLabel}>
                              Select All
                            </label>
                          </div>

                          {/* Brand List */}
                          <div style={styles.checkboxList}>
                            {buvReportBrands.length > 0 ? (
                              buvReportBrands.map((brand) => (
                                <div key={brand} style={styles.checkboxItem}>
                                  <input
                                    type="checkbox"
                                    style={styles.checkbox}
                                    id={`buv-brand-${brand}`}
                                    checked={buvReportSelectedBrand.includes(brand)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setBuvReportSelectedBrand([
                                          ...buvReportSelectedBrand,
                                          brand,
                                        ]);
                                      } else {
                                        setBuvReportSelectedBrand(
                                          buvReportSelectedBrand.filter((b) => b !== brand)
                                        );
                                      }

                                      setBuvReportSelectedBusinessUnits([]);
                                    }}
                                  />

                                  <label htmlFor={`buv-brand-${brand}`}>
                                    {brand}
                                  </label>
                                </div>
                              ))
                            ) : (
                              <p style={styles.emptyText}>
                                {selectedDivision
                                  ? "No brands found."
                                  : "Select Division first."}
                              </p>
                            )}
                          </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Business Units</label>

                          <div style={styles.topRow}>
                            <div style={styles.selectAllRow}>
                              <input type="checkbox" style={styles.checkbox} id="bu-vacancy-unit-select-all"
                                onChange={(e) => setBuvReportSelectedBusinessUnits(e.target.checked ? buvReportBusinessUnits : [])}
                                checked={buvReportBusinessUnits.length > 0 && buvReportSelectedBusinessUnits.length === buvReportBusinessUnits.length}
                                disabled={!buvReportSelectedBrand || buvReportBusinessUnits.length === 0}
                              />
                              <label htmlFor="bu-vacancy-unit-select-all" style={styles.selectAllLabel}>Select All</label>
                            </div>
                            <div style={styles.btnRow}>
                              <ActionBtn onClick={handleGenerateBusinessUnitVacancyReport}
                                disabled={!buvReportSelectedBrand || buvReportSelectedBusinessUnits.length === 0}>Load Report</ActionBtn>
                            </div>
                          </div>
                          <div style={styles.checkboxList}>
                            {buvReportBusinessUnits.length > 0 ? buvReportBusinessUnits.map(unit => (
                              <div key={unit} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`bu-vacancy-unit-${unit}`}
                                  checked={buvReportSelectedBusinessUnits.includes(unit)}
                                  onChange={(e) => {
                                    if (e.target.checked) setBuvReportSelectedBusinessUnits([...buvReportSelectedBusinessUnits, unit]);
                                    else setBuvReportSelectedBusinessUnits(buvReportSelectedBusinessUnits.filter(u => u !== unit));
                                  }}
                                />
                                <label htmlFor={`bu-vacancy-unit-${unit}`} style={{ cursor: 'pointer', flex: 1 }}>{unit}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{buvReportSelectedBrand ? "No units found for selected brand." : "Select a Brand to see units."}</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateBusinessUnitVacancyReport}
                            disabled={!buvReportSelectedBrand || buvReportSelectedBusinessUnits.length === 0}>Load Report</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}

                  {/* 4. Business Unit Vacancy Designation Report */}
                  {hasPermission('BUVacancyDesigReport') && (
                    <SubDropdownItem label="Vacancy Designation Wise Report" subKey="buVacancyDesigReport">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a Division --" />

                        <div style={{ marginBottom: "10px" }}>
                          <label style={styles.filterLabel}>Brand</label>

                          {/* Select All */}
                          <div style={styles.selectAllRow}>
                            <input
                              type="checkbox"
                              style={styles.checkbox}
                              id="buvd-brand-select-all"
                              checked={
                                buvdReportBrands.length > 0 &&
                                buvdReportSelectedBrand.length === buvdReportBrands.length
                              }
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setBuvdReportSelectedBrand(buvdReportBrands);
                                } else {
                                  setBuvdReportSelectedBrand([]);
                                }
                                setBuvdReportSelectedBusinessUnits([]);
                              }}
                              disabled={!selectedDivision || buvdReportBrands.length === 0}
                            />
                            <label htmlFor="buvd-brand-select-all" style={styles.selectAllLabel}>
                              Select All
                            </label>
                          </div>

                          {/* Brand List */}
                          <div style={styles.checkboxList}>
                            {buvdReportBrands.length > 0 ? (
                              buvdReportBrands.map((brand) => (
                                <div key={brand} style={styles.checkboxItem}>
                                  <input
                                    type="checkbox"
                                    style={styles.checkbox}
                                    id={`buvd-brand-${brand}`}
                                    checked={buvdReportSelectedBrand.includes(brand)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setBuvdReportSelectedBrand([
                                          ...buvdReportSelectedBrand,
                                          brand,
                                        ]);
                                      } else {
                                        setBuvdReportSelectedBrand(
                                          buvdReportSelectedBrand.filter((b) => b !== brand)
                                        );
                                      }
                                      setBuvdReportSelectedBusinessUnits([]);
                                    }}
                                  />

                                  <label htmlFor={`buvd-brand-${brand}`}>
                                    {brand}
                                  </label>
                                </div>
                              ))
                            ) : (
                              <p style={styles.emptyText}>
                                {selectedDivision
                                  ? "No brands found."
                                  : "Select Division first."}
                              </p>
                            )}
                          </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Business Units</label>

                          <div style={styles.topRow}>
                            <div style={styles.selectAllRow}>
                              <input type="checkbox" style={styles.checkbox} id="bu-vacancy-desig-unit-select-all"
                                onChange={(e) => setBuvdReportSelectedBusinessUnits(e.target.checked ? buvdReportBusinessUnits : [])}
                                checked={buvdReportBusinessUnits.length > 0 && buvdReportSelectedBusinessUnits.length === buvdReportBusinessUnits.length}
                                disabled={!buvdReportSelectedBrand || buvdReportBusinessUnits.length === 0}
                              />
                              <label htmlFor="bu-vacancy-desig-unit-select-all" style={styles.selectAllLabel}>Select All</label>
                            </div>
                            <div style={styles.btnRow}>
                              <ActionBtn onClick={handleGenerateBUVacancyDesigReportReport}
                                disabled={!buvdReportSelectedBrand || buvdReportSelectedBusinessUnits.length === 0}>Load Report</ActionBtn>
                            </div>
                          </div>

                          <div style={styles.checkboxList}>
                            {buvdReportBusinessUnits.length > 0 ? buvdReportBusinessUnits.map(unit => (
                              <div key={unit} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`bu-vacancy-desig-unit-${unit}`}
                                  checked={buvdReportSelectedBusinessUnits.includes(unit)}
                                  onChange={(e) => {
                                    if (e.target.checked) setBuvdReportSelectedBusinessUnits([...buvdReportSelectedBusinessUnits, unit]);
                                    else setBuvdReportSelectedBusinessUnits(buvdReportSelectedBusinessUnits.filter(u => u !== unit));
                                  }}
                                />
                                <label htmlFor={`bu-vacancy-desig-unit-${unit}`} style={{ cursor: 'pointer', flex: 1 }}>{unit}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{buvdReportSelectedBrand ? "No units found for selected brand." : "Select a Brand to see units."}</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateBUVacancyDesigReportReport}
                            disabled={!buvdReportSelectedBrand || buvdReportSelectedBusinessUnits.length === 0}>Load Report</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}
                </DropdownNavItem>
              )}

              {/* Brand-wise Designation-wise Summary Report */}
              {canShowBDSummaryGroup && (
                <DropdownNavItem icon={<BriefcaseFill />} label="Brand-wise Designation-wise Summary" dropdownKey="bdsSummaryGroup">


                  {hasPermission('BDSummary') && (
                    <SubDropdownItem label="Single Brand Designation Summary" subKey="singleBDSummary">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a division --" />
                        <FilterSelect label="Brand" value={bdsSummarySelectedBrand}
                          onChange={(e) => { setBdsSummarySelectedBrand(e.target.value); setBdsSummarySelectedBusinessUnits([]); setBdsSummarySelectedDesignations([]); }}
                          options={bdsSummaryBrands}
                          disabled={!selectedDivision || bdsSummaryBrands.length === 0}
                          placeholder={selectedDivision ? "-- Select a Brand --" : "-- Select Division First --"} />

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Business Units</label>

                          <div style={styles.selectAllRow}>
                            <input type="checkbox" style={styles.checkbox} id="bds-unit-select-all"
                              onChange={(e) => setBdsSummarySelectedBusinessUnits(e.target.checked ? bdsSummaryBusinessUnits : [])}
                              checked={bdsSummaryBusinessUnits.length > 0 && bdsSummarySelectedBusinessUnits.length === bdsSummaryBusinessUnits.length}
                              disabled={!bdsSummarySelectedBrand || bdsSummaryBusinessUnits.length === 0}
                            />
                            <label htmlFor="bds-unit-select-all" style={styles.selectAllLabel}>Select All</label>
                          </div>

                          <div style={styles.checkboxList}>
                            {bdsSummaryBusinessUnits.length > 0 ? bdsSummaryBusinessUnits.map(unit => (
                              <div key={unit} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`bds-unit-${unit}`}
                                  checked={bdsSummarySelectedBusinessUnits.includes(unit)}
                                  onChange={(e) => {
                                    if (e.target.checked) setBdsSummarySelectedBusinessUnits([...bdsSummarySelectedBusinessUnits, unit]);
                                    else setBdsSummarySelectedBusinessUnits(bdsSummarySelectedBusinessUnits.filter(u => u !== unit));
                                    setBdsSummarySelectedDesignations([]);
                                  }}
                                />
                                <label htmlFor={`bds-unit-${unit}`} style={{ cursor: 'pointer', flex: 1 }}>{unit}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{bdsSummarySelectedBrand ? "No units found for selected brand." : "Select a Brand to see units."}</p>}
                          </div>
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Designations</label>

                          <div style={styles.topRow}>
                            <div style={styles.selectAllRow}>
                              <input type="checkbox" style={styles.checkbox} id="bds-des-select-all"
                                onChange={(e) => setBdsSummarySelectedDesignations(e.target.checked ? bdsSummaryDesignations : [])}
                                checked={bdsSummaryDesignations.length > 0 && bdsSummarySelectedDesignations.length === bdsSummaryDesignations.length}
                                disabled={bdsSummarySelectedBusinessUnits.length === 0 || bdsSummaryDesignations.length === 0}
                              />
                              <label htmlFor="bds-des-select-all" style={styles.selectAllLabel}>Select All</label>
                            </div>
                            <div style={styles.btnRow}>
                              <ActionBtn onClick={handleGenerateBDSummaryReport}
                                disabled={bdsSummarySelectedBusinessUnits.length === 0 || bdsSummarySelectedDesignations.length === 0}>Load Report</ActionBtn>
                            </div>
                          </div>

                          <div style={styles.checkboxList}>
                            {bdsSummaryDesignations.length > 0 ? bdsSummaryDesignations.map(des => (
                              <div key={des} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`bds-des-${des}`}
                                  checked={bdsSummarySelectedDesignations.includes(des)}
                                  onChange={(e) => {
                                    if (e.target.checked) setBdsSummarySelectedDesignations([...bdsSummarySelectedDesignations, des]);
                                    else setBdsSummarySelectedDesignations(bdsSummarySelectedDesignations.filter(d => d !== des));
                                  }}
                                />
                                <label htmlFor={`bds-des-${des}`} style={{ cursor: 'pointer', flex: 1 }}>{des}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{bdsSummarySelectedBusinessUnits.length > 0 ? "No designations found for selected units." : "Select Unit(s) to see designations."}</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateBDSummaryReport}
                            disabled={bdsSummarySelectedBusinessUnits.length === 0 || bdsSummarySelectedDesignations.length === 0}>Load Report</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}

                  {hasPermission('multiBDSummary') && (
                    <SubDropdownItem label="Multi Brand Designation Summary" subKey="multiBDSummary">
                      <div style={styles.filterPanel}>
                        <FilterSelect label="Division" value={selectedDivision} onChange={handleDivisionChange}
                          options={allDivisionData} placeholder="-- Select a division --" />

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Brands</label>

                          <div style={styles.selectAllRow}>
                            <input type="checkbox" style={styles.checkbox} id="mbds-brand-select-all"
                              onChange={(e) => { setMbdsSummarySelectedBrands(e.target.checked ? mbdsSummaryBrands : []); setMbdsSummarySelectedDesignations([]); }}
                              checked={mbdsSummaryBrands.length > 0 && mbdsSummarySelectedBrands.length === mbdsSummaryBrands.length}
                              disabled={mbdsSummaryBrands.length === 0}
                            />
                            <label htmlFor="mbds-brand-select-all" style={styles.selectAllLabel}>Select All</label>
                          </div>

                          <div style={styles.checkboxList}>
                            {mbdsSummaryBrands.length > 0 ? mbdsSummaryBrands.map(brand => (
                              <div key={brand} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`mbds-brand-${brand}`}
                                  checked={mbdsSummarySelectedBrands.includes(brand)}
                                  onChange={(e) => {
                                    if (e.target.checked) setMbdsSummarySelectedBrands([...mbdsSummarySelectedBrands, brand]);
                                    else setMbdsSummarySelectedBrands(mbdsSummarySelectedBrands.filter(b => b !== brand));
                                    setMbdsSummarySelectedDesignations([]);
                                  }}
                                />
                                <label htmlFor={`mbds-brand-${brand}`} style={{ cursor: 'pointer', flex: 1 }}>{brand}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{selectedDivision ? "No brands found for this division." : "Select a Division to see brands."}</p>}
                          </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={styles.filterLabel}>Designations</label>

                          <div style={styles.topRow}>
                            <div style={styles.selectAllRow}>
                              <input type="checkbox" style={styles.checkbox} id="mbds-des-select-all"
                                onChange={(e) => setMbdsSummarySelectedDesignations(e.target.checked ? mbdsSummaryDesignations : [])}
                                checked={mbdsSummaryDesignations.length > 0 && mbdsSummarySelectedDesignations.length === mbdsSummaryDesignations.length}
                                disabled={mbdsSummarySelectedBrands.length === 0 || mbdsSummaryDesignations.length === 0}
                              />
                              <label htmlFor="mbds-des-select-all" style={styles.selectAllLabel}>Select All</label>
                            </div>
                            <div style={styles.btnRow}>
                              <ActionBtn onClick={handleGeneratemultiBDSummaryReport}
                                disabled={mbdsSummarySelectedBrands.length === 0 || mbdsSummarySelectedDesignations.length === 0}>Load Report</ActionBtn>
                            </div>
                          </div>

                          <div style={styles.checkboxList}>
                            {mbdsSummaryDesignations.length > 0 ? mbdsSummaryDesignations.map(des => (
                              <div key={des} style={styles.checkboxItem}>
                                <input type="checkbox" style={styles.checkbox} id={`mbds-des-${des}`}
                                  checked={mbdsSummarySelectedDesignations.includes(des)}
                                  onChange={(e) => {
                                    if (e.target.checked) setMbdsSummarySelectedDesignations([...mbdsSummarySelectedDesignations, des]);
                                    else setMbdsSummarySelectedDesignations(mbdsSummarySelectedDesignations.filter(d => d !== des));
                                  }}
                                />
                                <label htmlFor={`mbds-des-${des}`} style={{ cursor: 'pointer', flex: 1 }}>{des}</label>
                              </div>
                            )) : <p style={styles.emptyText}>{mbdsSummarySelectedBrands.length > 0 ? "No designations found for selected brands." : "Select Brand(s) to see designations."}</p>}
                          </div>
                        </div>

                        {/* <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGeneratemultiBDSummaryReport}
                            disabled={mbdsSummarySelectedBrands.length === 0 || mbdsSummarySelectedDesignations.length === 0}>Load Report</ActionBtn>
                        </div> */}
                      </div>
                    </SubDropdownItem>
                  )}
                </DropdownNavItem>
              )}

              {/* District Report */}
              {canShowDistrictReport && (
                <DropdownNavItem icon={<FileEarmarkText />} label="District Report" dropdownKey="districtReportParent">
                  <div style={styles.filterPanel}>

                    <div style={{ marginBottom: '10px' }}>
                      <label style={styles.filterLabel}>District</label>

                      {/* Select All */}
                      <div style={styles.selectAllRow}>
                        <input
                          type="checkbox"
                          style={styles.checkbox}
                          id="district-select-all"
                          onChange={(e) => {
                            setDistrictReportSelectedDistrict(
                              e.target.checked ? districtReportAllDistricts : []
                            );
                            setDistrictReportSelectedBusinessUnits([]);
                            setDistrictReportSelectedDesignations([]);
                          }}
                          checked={
                            districtReportAllDistricts.length > 0 &&
                            districtReportSelectedDistrict.length === districtReportAllDistricts.length
                          }
                        />
                        <label htmlFor="district-select-all" style={styles.selectAllLabel}>
                          Select All
                        </label>
                      </div>

                      {/* District List */}
                      <div style={styles.checkboxList}>
                        {districtReportAllDistricts.length > 0 ? (
                          districtReportAllDistricts.map((district) => (
                            <div key={district} style={styles.checkboxItem}>
                              <input
                                type="checkbox"
                                style={styles.checkbox}
                                id={`district-${district}`}
                                checked={districtReportSelectedDistrict.includes(district)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setDistrictReportSelectedDistrict([
                                      ...districtReportSelectedDistrict,
                                      district,
                                    ]);
                                  } else {
                                    setDistrictReportSelectedDistrict(
                                      districtReportSelectedDistrict.filter((d) => d !== district)
                                    );
                                  }

                                  // Reset dependent filters
                                  setDistrictReportSelectedBusinessUnits([]);
                                  setDistrictReportSelectedDesignations([]);
                                }}
                              />
                              <label
                                htmlFor={`district-${district}`}
                                style={{ cursor: 'pointer', flex: 1 }}
                              >
                                {district}
                              </label>
                            </div>
                          ))
                        ) : (
                          <p style={styles.emptyText}>No districts available.</p>
                        )}
                      </div>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={styles.filterLabel}>Business Units</label>
                      <div style={styles.selectAllRow}>
                        <input type="checkbox" style={styles.checkbox} id="district-bu-select-all"
                          onChange={(e) => { setDistrictReportSelectedBusinessUnits(e.target.checked ? districtReportBusinessUnits : []); setDistrictReportSelectedDesignations([]); }}
                          checked={districtReportBusinessUnits.length > 0 && districtReportSelectedBusinessUnits.length === districtReportBusinessUnits.length}
                          disabled={!districtReportSelectedDistrict || districtReportBusinessUnits.length === 0}
                        />
                        <label htmlFor="district-bu-select-all" style={styles.selectAllLabel}>Select All</label>
                      </div>
                      <div style={styles.checkboxList}>
                        {districtReportBusinessUnits.length > 0 ? districtReportBusinessUnits.map(unit => (
                          <div key={unit} style={styles.checkboxItem}>
                            <input type="checkbox" style={styles.checkbox} id={`district-bu-${unit}`}
                              checked={districtReportSelectedBusinessUnits.includes(unit)}
                              onChange={(e) => {
                                if (e.target.checked) setDistrictReportSelectedBusinessUnits([...districtReportSelectedBusinessUnits, unit]);
                                else setDistrictReportSelectedBusinessUnits(districtReportSelectedBusinessUnits.filter(u => u !== unit));
                                setDistrictReportSelectedDesignations([]);
                              }}
                            />
                            <label htmlFor={`district-bu-${unit}`} style={{ cursor: 'pointer', flex: 1 }}>{unit}</label>
                          </div>
                        )) : <p style={styles.emptyText}>{districtReportSelectedDistrict ? "No business units found for this district." : "Select a District to see business units."}</p>}
                      </div>
                    </div>

                    <div style={{ marginBottom: '10px' }}>
                      <label style={styles.filterLabel}>Designations</label>

                      <div style={styles.topRow}>
                        <div style={styles.selectAllRow}>
                          <input type="checkbox" style={styles.checkbox} id="district-des-select-all"
                            onChange={(e) => setDistrictReportSelectedDesignations(e.target.checked ? districtReportDesignations : [])}
                            checked={districtReportDesignations.length > 0 && districtReportSelectedDesignations.length === districtReportDesignations.length}
                            disabled={districtReportSelectedBusinessUnits.length === 0 || districtReportDesignations.length === 0}
                          />
                          <label htmlFor="district-des-select-all" style={styles.selectAllLabel}>Select All</label>
                        </div>
                        <div style={styles.btnRow}>
                          <ActionBtn onClick={handleGenerateDistrictReport}
                            disabled={districtReportSelectedBusinessUnits.length === 0 || districtReportSelectedDesignations.length === 0}>Load Report</ActionBtn>
                        </div>
                      </div>

                      <div style={styles.checkboxList}>
                        {districtReportDesignations.length > 0 ? districtReportDesignations.map(des => (
                          <div key={des} style={styles.checkboxItem}>
                            <input type="checkbox" style={styles.checkbox} id={`district-des-${des}`}
                              checked={districtReportSelectedDesignations.includes(des)}
                              onChange={(e) => {
                                if (e.target.checked) setDistrictReportSelectedDesignations([...districtReportSelectedDesignations, des]);
                                else setDistrictReportSelectedDesignations(districtReportSelectedDesignations.filter(d => d !== des));
                              }}
                            />
                            <label htmlFor={`district-des-${des}`} style={{ cursor: 'pointer', flex: 1 }}>{des}</label>
                          </div>
                        )) : <p style={styles.emptyText}>{districtReportSelectedBusinessUnits.length > 0 ? "No designations found for selected units." : "Select Business Unit(s) to see designations."}</p>}
                      </div>
                    </div>

                    {/* <div style={styles.btnRow}>
                      <ActionBtn onClick={handleGenerateDistrictReport}
                        disabled={districtReportSelectedBusinessUnits.length === 0 || districtReportSelectedDesignations.length === 0}>Load Report</ActionBtn>
                    </div> */}
                  </div>
                </DropdownNavItem>
              )}


              {/* ===== Employee Reports Section ===== */}
              {canShowEmployeeReportGroup && (
                <DropdownNavItem
                  icon={<i className="bi bi-person-workspace" style={{ fontSize: '13px' }} />}
                  label="Employee Reports"
                  dropdownKey="employeeReports"
                >

                  {/* 🔹 New Joining Report */}
                  {hasPermission('newJoiningReport') && (
                    <NavItem
                      to="/new-joining-report"
                      icon={<i className="bi bi-person-plus-fill"></i>}
                      label="New Joining Report"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }}
                    />
                  )}

                  {/* 🔹 Left Report */}
                  {hasPermission('leftReport') && (
                    <NavItem
                      to="/left-employee-report"
                      icon={<i className="bi bi-person-dash-fill"></i>}
                      label="Left Employee Report"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }}
                    />
                  )}
                  {/* 🔹 CUG Report */}
                  {hasPermission('CUGReport') && (
                    <NavItem
                      to="/cug-report"
                      icon={<i className="bi bi-person-vcard-fill"></i>}
                      label="CUG Report"
                      onClick={() => { if (window.innerWidth < 992) closeSidebar(); }}
                    />
                  )}

                </DropdownNavItem>
              )}

            </ul>
          </>
        )}
      </div>

      {/* Footer accent */}
      <div style={{
        padding: '12px 20px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 6px #4ade80', flexShrink: 0 }} />
        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.3px' }}>System Active</span>
      </div>

      <style>{`
        .sidebar-nav-container::-webkit-scrollbar { width: 4px; }
        .sidebar-nav-container::-webkit-scrollbar-track { background: transparent; }
        .sidebar-nav-container::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 4px; }
        .sidebar-nav-container::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }
        select option { background: #1a3a25; color: #fff; }
      `}</style>
    </div>
  );
};

export default Sidebar;