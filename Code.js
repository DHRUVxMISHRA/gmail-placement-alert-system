const { Component } = require("react");

function checkPlacementEmails() {

  // Fetch the latest 10 email conversations from the inbox
  const threads = GmailApp.search('in:inbox', 0, 10);

  // Subjects that indicate a possible recruitment update
  const subjectSignals = [
    "offer",
    "shortlisted",
    "next round",
    "interview",
    "assessment",
    "selection",
    "recruitment",
    "application update",
    "technical round",
    "hr round"
  ];

  // Strong phrases indicating an actual placement update
  const importantSignals = [
    "offer letter",
    "job offer",
    "offer of employment",
    "shortlisted for",
    "selected for",
    "next round",
    "interview scheduled",
    "interview invitation",
    "technical interview",
    "hr interview",
    "assessment round",
    "coding round",
    "final round",
    "personal interview"
  ];

  // Retrieve previously processed email IDs
const properties = PropertiesService.getScriptProperties();

const processedIds = JSON.parse(
  properties.getProperty("PROCESSED_PLACEMENT_EMAIL_IDS") || "[]"
);

const processedSet = new Set(processedIds);


  Logger.log("Checking placement-related emails...");
  Logger.log("Total email threads found: " + threads.length);

  // Iterate through each email conversation
  threads.forEach(thread => {

    const messages = thread.getMessages();

    messages.forEach(message => {

      const messageId = message.getId();

  // Skip emails that have already been processed
   if (processedSet.has(messageId)) {
   return;
  }

      const subject = message.getSubject().toLowerCase();
      const body = message.getPlainBody().toLowerCase();

      // Check whether the subject looks recruitment-related
      const relevantSubject = subjectSignals.some(keyword =>
        subject.includes(keyword)
      );

      if (!relevantSubject) return;

      // Check for an actual placement update
      const matchedKeyword = importantSignals.find(keyword =>
        (subject + " " + body).includes(keyword)
      );

      if (matchedKeyword) {

        Logger.log("-----------------------------");
        Logger.log("PLACEMENT UPDATE FOUND!");
        Logger.log("Subject: " + message.getSubject());
        Logger.log("Sender: " + message.getFrom());
        Logger.log("Matched keyword: " + matchedKeyword);
        Logger.log("Date: " + message.getDate());

       // Prepare WhatsApp notification
        // const notification =
        //   "🚨 PLACEMENT ALERT 🚨\n\n" +
        //   "Subject: " + message.getSubject() + "\n" +
        //   "Sender: " + message.getFrom() + "\n" +
        //   "Matched Keyword: " + matchedKeyword + "\n" +
        //   "Date: " + message.getDate();

        // Send WhatsApp notification
        sendWhatsAppTemplate(
          message.getSubject(),
          message.getFrom(),
          matchedKeyword
        );

        // Mark email as processed only after successful sending
        processedIds.push(messageId);
        processedSet.add(messageId);

        Logger.log("WhatsApp notification sent successfully!");
      }

    });

  });

  // Retain only the latest 200 processed email IDs
  const recentIds = processedIds.slice(-200);

  properties.setProperty(
  "PROCESSED_PLACEMENT_EMAIL_IDS",
  JSON.stringify(recentIds)
);
}


function sendWhatsAppMessage(message) {

  // Retrieve WhatsApp credentials from Script Properties
  const properties = PropertiesService.getScriptProperties();

  const accessToken = properties.getProperty("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = properties.getProperty("WHATSAPP_PHONE_NUMBER_ID");
  const recipientNumber = properties.getProperty("WHATSAPP_RECIPIENT_NUMBER");

  // WhatsApp Cloud API endpoint
  const url = `https://graph.facebook.com/v25.0/${phoneNumberId}/messages`;

  // Prepare request payload
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: recipientNumber,
    type: "text",
    text: {
      preview_url: false,
      body: message
    }
  };

  // Configure HTTP request
  const options = {
    method: "post",
    contentType: "application/json",
    headers: {
      Authorization: `Bearer ${accessToken}`
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  // Send WhatsApp message
  const response = UrlFetchApp.fetch(url, options);

  Logger.log("WhatsApp API Status: " + response.getResponseCode());
  Logger.log("WhatsApp API Response: " + response.getContentText());

  const statusCode = response.getResponseCode();

  if (statusCode < 200 || statusCode >= 300) {
    throw new Error("WhatsApp API failed: " + response.getContentText());
  }

  return statusCode;
}

function testWhatsAppMessage() {

  const message = "Hello! This is a test notification from my Gmail Placement Alert System.";

  sendWhatsAppMessage(message);
}

function sendWhatsAppTemplate(subject, sender, matchedKeyword){

  const properties = PropertiesService.getScriptProperties();

  const accessToken = properties.getProperty("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = properties.getProperty("WHATSAPP_PHONE_NUMBER_ID");
  const recipientNumber = properties.getProperty("WHATSAPP_RECIPIENT_NUMBER");

  const url = `https://graph.facebook.com/v25.0/${phoneNumberId}/messages`;

  const payload = {
    messaging_product : "whatsapp",
    recipient_type : "individual",
    to : recipientNumber,
    type : "template",

    template : {
      name : "placement_alert",
      language : {
        code : "en"
      },
      Component : [
        {
          type : "body",
          parameters : [
            { type: "text", text : subject},
            { type: "text", text : sender},
            { type: "text", text : matchedKeyword}
          ] 
        }
      ]
    }
  };

  const options = {
    method : "post",
    contentType : "application/json",
    headers: {
      Authorization: `Bearer ${accessToken}`
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);

  Logger.log("WhatsApp Template API Status: " + response.getResponseCode());
  Logger.log("WhatsApp Template API Response: " + response.getContentText());

  const statusCode = response.getResponseCode();

  if(statusCode<200 || statusCode>=300){
    throw new Error("WhatsApp Template API failed: " + response.getContentText());
  }

  return statusCode;
}

function testWhatsAppTemplate() {

  sendWhatsAppTemplate(
    "Google Recruitment - Interview Scheduled",
    "careers@example.com",
    "interview scheduled"
  );

}