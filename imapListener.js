// // imapListener.js
// import Imap from "imap";
// import { simpleParser } from "mailparser";
// import EmailApiConfig from "./Model/EmailApiModel.js"; // adjust if path differs
// import ReplyModel from "./Model/ReplyModel.js"; // you need to define this schema

// async function listenToRepliesForAllDepartments() {
//   const configs = await EmailApiConfig.find(); // Get all department configs

//   configs.forEach((config) => {
//       const imap = new Imap({
//         user: config.username,
//         password: config.password,
//         host: config.provider === "Gmail" ? "imap.gmail.com" : config.host,
//         port: config.provider === "Gmail" ? 993 : config.port,
//         tls: true,
//         tlsOptions: {
//           rejectUnauthorized: false, // ✅ allows self-signed certs
//         },
//       });


//     function openInbox(cb) {
//       imap.openBox("INBOX", false, cb);
//     }

//     imap.once("ready", function () {
//       openInbox(function (err, box) {
//         if (err) throw err;
//         imap.on("mail", function () {
//           const fetch = imap.seq.fetch(`${box.messages.total}:*`, {
//             bodies: "",
//             struct: true,
//           });

//           fetch.on("message", function (msg) {
//             msg.on("body", function (stream) {
//               simpleParser(stream, async (err, parsed) => {
//                 if (parsed.inReplyTo) {
//                   // Save to DB
//                   await ReplyModel.create({
//                     department: config.department,
//                     subject: parsed.subject,
//                     from: parsed.from.text,
//                     date: parsed.date,
//                     body: parsed.text,
                    
//                   });
//                 }
//               });
//             });
//           });

//           fetch.once("end", function () {
//             console.log("Done fetching reply emails.");
//           });
//         });
//       });
//     });

//     imap.once("error", function (err) {
//       console.log(`IMAP error for ${config.username}: `, err);
//     });

//     imap.once("end", function () {
//       console.log(`IMAP connection closed for ${config.username}`);
//     });

//     imap.connect();
//   });
// }

// export default listenToRepliesForAllDepartments;

// imapListener.js
import Imap from "imap";
import { simpleParser } from "mailparser";
import EmailApiConfig from "./Model/EmailApiModel.js";
import ReplyModel from "./Model/ReplyModel.js";
import EmailModel from "./Model/Inquiry.js"; // To fetch sent email using Message-ID

async function listenToRepliesForAllDepartments() {
  const configs = await EmailApiConfig.find();

  configs.forEach((config) => {
    const imap = new Imap({
      user: config.username,
      password: config.password,
      host: config.provider === "Gmail" ? "imap.gmail.com" : config.host,
      port: config.provider === "Gmail" ? 993 : config.port,
      tls: true,
      tlsOptions: {
        rejectUnauthorized: false,
      },
    });

    function openInbox(cb) {
      imap.openBox("INBOX", false, cb);
    }

    imap.once("ready", function () {
      openInbox(function (err, box) {
        if (err) throw err;

        imap.on("mail", function () {
          const fetch = imap.seq.fetch(`${box.messages.total}:*`, {
            bodies: "",
            struct: true,
          });

          fetch.on("message", function (msg) {
            msg.on("body", function (stream) {
              simpleParser(stream, async (err, parsed) => {
                if (err) {
                  console.error("❌ Mail parsing failed:", err);
                  return;
                }

                try {
                  const { inReplyTo, subject, from, date, text } = parsed;

                  if (!inReplyTo) {
                    console.log("📭 No In-Reply-To header, skipping...");
                    return;
                  }

                  // 🔍 Find original sent email using In-Reply-To
                  const originalEmail = await EmailModel.findOne({
                    "messageId": inReplyTo.trim(), // if you're storing Message-ID during sending
                  });

                  if (!originalEmail) {
                    console.log("❗ Original email not found for:", inReplyTo);
                    return;
                  }

                  // ✅ Save reply with correct enquiryId
                  await ReplyModel.create({
                    department: config.department,
                    subject,
                    from: from.text,
                    date: date || new Date(),
                    body: text,
                    enquiryId: originalEmail.enquiryId, // Assign correctly
                  });

                  console.log("✅ Reply saved for enquiryId:", originalEmail.enquiryId);
                } catch (err) {
                  console.error("❌ Error saving reply:", err.message);
                }
              });
            });
          });

          fetch.once("end", function () {
            console.log("📬 Done fetching new email(s).");
          });
        });
      });
    });

    imap.once("error", function (err) {
      console.log(`❌ IMAP error for ${config.username}: `, err);
    });

    imap.once("end", function () {
      console.log(`📴 IMAP connection closed for ${config.username}`);
    });

    imap.connect();
  });
}

export default listenToRepliesForAllDepartments;
