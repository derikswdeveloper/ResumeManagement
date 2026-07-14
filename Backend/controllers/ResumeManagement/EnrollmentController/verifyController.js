const { encrypt, decrypt } = require('../../../utils/encryption');
const axios = require('axios');
const Candidate = require('../../../models/Recruitment_Models/Ems_002_CandidateProfile'); // adjust path to your model

// ------------------------------
// POST /api/whatsapp/send-joining-link
// ------------------------------
// const sendWhatsAppJoiningLink = async (req, res) => {
//   try {
//     const { phone, candidateName, campaignId } = req.body;

//     // Validate input
//     if (!phone || !candidateName) {
//       return res.status(400).json({ success: false, error: 'Missing required fields' });
//     }

//     // Create payload with 24h expiry
//     const payload = {
//       phone,
//       exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours from now
//     };
//     const encryptedToken = encrypt(JSON.stringify(payload));

//     // Build frontend link (URL encode the token)
//     const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
// const link = `${frontendUrl}/capture-image?token=${encodeURIComponent(encryptedToken)}`;

//     // WhatsApp credentials
//     const accessToken = process.env.VITE_WHATSAPP_ACCESS_TOKEN;
//     const phoneNumberId = process.env.VITE_WHATSAPP_PHONE_NUMBER_ID;
//     if (!accessToken || !phoneNumberId) {
//       throw new Error('WhatsApp credentials not configured');
//     }

//     // Format phone number for WhatsApp
//     const rawPhone = String(phone).replace(/\D/g, '');
//     const recipient = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

//     // Send WhatsApp message using Facebook API
//     await axios.post(
//       `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
//       {
//         messaging_product: 'whatsapp',
//         to: recipient,
//         type: 'template',
//         template: {
//           name: 'employee_image_capture', // your template name
//           language: { code: 'en' },
//           components: [
//             {
//               type: 'body',
//               parameters: [
//                 { type: 'text', text: candidateName },
//                 { type: 'text', text: link },
//               ],
//             },
//           ],
//         },
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//           'Content-Type': 'application/json',
//         },
//       }
//     );

//     res.json({ success: true, message: 'WhatsApp sent with encrypted link' });
//   } catch (error) {
//     console.error('WhatsApp send error:', error.response?.data || error.message);
//     res.status(500).json({ success: false, error: 'Failed to send WhatsApp message' });
//   }
// };


const sendWhatsAppJoiningLink = async (req, res) => {
  try {
    const { phone, candidateName, campaignId } = req.body;

    // 1. Validate input
    if (!phone || !candidateName) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // 2. Create encrypted token (expires in 24h)
    const payload = {
      phone,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    };
    let encryptedToken;
    try {
      encryptedToken = encrypt(JSON.stringify(payload));
    } catch (err) {
      console.error('Encryption error:', err);
      return res.status(500).json({ success: false, error: 'Failed to generate secure link' });
    }

    // 3. Build frontend link (query parameter)
    const frontendUrl = process.env.FRONTEND_URL;
    const link = `${frontendUrl}/capture-image/${encodeURIComponent(encryptedToken)}`;

    // 4. WhatsApp credentials (use non-VITE variables on backend)
    const accessToken = process.env.VITE_WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.VITE_WHATSAPP_PHONE_NUMBER_ID;
    if (!accessToken || !phoneNumberId) {
      console.error('WhatsApp credentials missing');
      return res.status(500).json({ success: false, error: 'WhatsApp not configured on server' });
    }

    // 5. Format phone number (India: 91 + 10 digits)
    const rawPhone = String(phone).replace(/\D/g, '');
    if (rawPhone.length < 10) {
      return res.status(400).json({ success: false, error: 'Invalid phone number' });
    }
    const recipient = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

    // 6. Send WhatsApp template message
    const metaResponse = await axios.post(
      `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: 'employee_image_capture',
          language: { code: 'en' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: candidateName },
                { type: 'text', text: link },
              ],
            },
          ],
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // 7. Log success (optional, for debugging)
    console.log('WhatsApp sent successfully:', metaResponse.data?.messages?.[0]?.id);

    res.json({ success: true, message: 'WhatsApp sent with encrypted link' });
  } catch (error) {
    // Log the exact error from Meta (if any)
    const metaError = error.response?.data;
    console.error('WhatsApp send error:', metaError || error.message);
    // Return a user-friendly error
    res.status(500).json({
      success: false,
      error: metaError?.error?.message || 'Failed to send WhatsApp message',
    });
  }
};

// ------------------------------
// GET /api/candidate/by-token
// ------------------------------
const getCandidateByToken = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ error: 'Missing token' });
    }

    // Decrypt the token
    let decryptedPayload;
    try {
      const decryptedString = decrypt(decodeURIComponent(token));
      decryptedPayload = JSON.parse(decryptedString);
    } catch (err) {
      return res.status(400).json({ error: 'Invalid or corrupted token' });
    }

    const { phone, exp } = decryptedPayload;

    // Check expiry
    if (Date.now() > exp) {
      return res.status(401).json({ error: 'Link has expired. Please request a new one.' });
    }

    // Fetch candidate from database by phone number
    const candidate = await Candidate.findOne({ PhoneNo: phone });
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Return only the fields needed by the frontend form
    res.json({
      success: true,
      content: [
        {
          _id: candidate._id,
          PhoneNo: candidate.PhoneNo,
          CandidateName: candidate.CandidateName,
          EmailId: candidate.EmailId,
          Designation: candidate.Designation,
          TotalYearsOfExperience: candidate.TotalYearsOfExperience,
          RelevantYearsOfExperience: candidate.RelevantYearsOfExperience,
          CurrentCompany: candidate.CurrentCompany,
          CurrentLocation: candidate.CurrentLocation,
          PreferredJobLocation: candidate.PreferredJobLocation,
          NoticePeriod: candidate.NoticePeriod,
          CurrentSalary: candidate.CurrentSalary,
          ExpectedSalary: candidate.ExpectedSalary,
          District: candidate.District,
          Gender: candidate.Gender,
          Department: candidate.Department,
          Photo: candidate.Photo,
        },
      ],
    });
  } catch (error) {
    console.error('Token processing error:', error);
    res.status(500).json({ error: 'Server error while processing token' });
  }
};


module.exports = {
  sendWhatsAppJoiningLink,
  getCandidateByToken,
};