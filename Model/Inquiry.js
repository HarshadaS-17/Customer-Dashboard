
// import { Schema, model } from "mongoose";

// const inquirySchema = new Schema(
//   {
//     email: { type: String, required: true },
//     subject: { type: String, required: true },
//     body: { type: String, required: true },
//     enquiryId: {
//       type: Schema.Types.ObjectId,
//       ref: "EnquiryList", // Yeh model ka naam hai jise aap refer kar rahe ho
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// const Email = model("Email", inquirySchema);

// export default Email;


import { Schema, model } from "mongoose";

const inquirySchema = new Schema(
  {
    email: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "EnquiryList", // Reference to the enquiry this email belongs to
    },
    messageId: {
      type: String,
      unique: true,
      sparse: true, // allows null values while enforcing uniqueness when present
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department", // If you're using departments
      required: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

const Email = model("Email", inquirySchema);
export default Email;
