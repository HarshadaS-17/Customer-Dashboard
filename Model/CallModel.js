// // 📁 models/VoiceCallModel.js
// import mongoose from "mongoose";

// const voiceCallSchema = new mongoose.Schema(
//   {
//     to: {
//       type: String,
//       required: true,
//     },
//     enquiryId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "EnquiryList",
//       default: null,
//     },
//     callType: {
//       type: String,
//       enum: ["incoming", "outgoing"],
//       default: "outgoing",
//     },
//   },
//   {
//     timestamps: true, // Adds createdAt & updatedAt fields
//   }
// );

// // Exporting model with consistent name
// const VoiceCall = mongoose.model("VoiceCall", voiceCallSchema);
// export default VoiceCall;

// models/Call.js
import mongoose from "mongoose";

const callSchema = new mongoose.Schema(
  {
    to: { type: String, required: true },
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EnquiryList",
      default: null,
    },
    callType: {
      type: String,
      enum: ["incoming", "outgoing"],
      default: "outgoing",
    },
    duration: { type: Number },
  },
  { timestamps: true }
);

const Call = mongoose.model("Call", callSchema);
export default Call;
