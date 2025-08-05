import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const makeCall = async (req, res) => {
  const { toNumber } = req.body;

  console.log("=== EXOTEL AUTH CHECK ===");
  console.log("SID      :", process.env.EXOTEL_SID);
  console.log("API KEY  :", process.env.EXOTEL_API_KEY);
  console.log("API TOKEN:", process.env.EXOTEL_API_TOKEN);

  try {
    const response = await axios.post(
      `https://api.exotel.com/v1/Accounts/${process.env.EXOTEL_SID}/Calls/connect.json`,
      new URLSearchParams({
        From: toNumber,
        To: "02248934065", // Your Exophone
        CallerId: "02248934065", // Same Exophone
        CallType: "trans",
      }),
      {
        auth: {
          username: process.env.EXOTEL_API_KEY,
          password: process.env.EXOTEL_API_TOKEN,
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    res.status(200).json({ success: true, data: response.data });
  } catch (error) {
    console.error("💥 API ERROR:", error.response?.data || error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};
