const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

let serviceAccount;
if (process.env.SERVICE_ACCOUNT_JSON) {
  serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_JSON);
} else {
  serviceAccount = require("./serviceAccountKey.json");
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Call_me Push Server is running");
});

app.post("/notify", async (req, res) => {
  try {
    const { token, title, body, callerEmail, callId } = req.body || {};
    if (!token) {
      return res.status(400).json({ ok: false, error: "missing token" });
    }

    const message = {
      token,
      notification: {
        title: title || "مكالمة صوتية واردة - Call_me",
        body: body || `اتصال من ${callerEmail || "مستخدم آخر"}`,
      },
      data: {
        title: title || "مكالمة صوتية واردة - Call_me",
        body: body || `اتصال من ${callerEmail || "مستخدم آخر"}`,
        callId: callId || "",
      },
      android: {
        priority: "high",
        notification: {
          channelId: "callme_incoming_calls_v2",
          sound: "default",
        },
      },
    };

    const response = await admin.messaging().send(message);
    return res.json({ ok: true, messageId: response });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Push server running on port ${PORT}`);
});
