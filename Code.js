function checkPlacementEmails() {
  

  // Gmail filters relevant subjects before Apps Script retrieves messages.
  // Checks up to 20 matching inbox conversations from the last day.
  const searchQuery =
    'in:inbox newer_than:1d {' +
    'subject:offer ' +
    'subject:shortlisted ' +
    'subject:"next round" ' +
    'subject:interview ' +
    'subject:assessment ' +
    'subject:selection ' +
    'subject:recruitment ' +
    'subject:"application update" ' +
    'subject:"technical round" ' +
    'subject:"hr round"}';

  const threads = GmailApp.search(
  searchQuery,
  0,
  20
 );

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

  //retreiving previously processed ids
  const properties = PropertiesService.getScriptProperties();

  const processedIds = JSON.parse(
    properties.getProperty("PROCESSED_PLACEMENT_EMAIL_IDS") || "[]"
  );

  const processedSet = new Set(processedIds);


  Logger.log("Checking placment-releated emails...");

  //print the total number of email converstations found
  Logger.log("Total email threads found: " + threads.length);

  //loop through each email conversation
  threads.forEach(thread=>{

    //get all message in the conversation
    const messages = thread.getMessages();

    messages.forEach(message=>{
      
      const messageId = message.getId();

      if(processedSet.has(messageId)){
        return;
      }

      const originalSubject = message.getSubject();
      const subject = message.getSubject().toLowerCase();
      

      Logger.log("Checking email: " + originalSubject);
      
      //first checking if the subject looks recruitment related
      // Check subject before retrieving the email body.
      const relevantSubject = subjectSignals.some(keyword=>
      subject.includes(keyword)
      );

      if(!relevantSubject) return;

      Logger.log("Relevant subject: " + relevantSubject);

      // Fetch body only for relevant subjects.
      const body = message.getPlainBody().toLowerCase();

      //then checking for an actual placement update
      const matchedKeywords = importantSignals.find(keyword=>
      (subject + " " + body).includes(keyword)
      );


          if (matchedKeywords) {

        Logger.log("-----------------------------");
        Logger.log("PLACEMENT UPDATE FOUND!");
        Logger.log("Subject: " + message.getSubject());
        Logger.log("Sender: " + message.getFrom());
        Logger.log("Matched keyword: " + matchedKeywords);
        Logger.log("Date: " + message.getDate());


        //prepare whatsapp notification
        // const notification = 
        // "🚨 PLACEMENT ALERT 🚨\n\n" +
        //   "Subject: " + message.getSubject() + "\n" +
        //   "Sender: " + message.getFrom() + "\n" +
        //   "Matched Keyword: " + matchedKeywords + "\n" +
        //   "Date: " + message.getDate();

          
        // Send WhatsApp template notification.
        sendWhatsAppTemplate(
          message.getSubject(),
          message.getFrom(),
          matchedKeywords
        );


          //marking email as processed only after successful sending
          processedIds.push(messageId);
          processedSet.add(messageId);

          Logger.log("WhatsApp API accepted the notification request.");
 

      }

    });

  });

  //retaining the the last 200 processed ids
  const recentIds = [...new Set(processedIds)].slice(-200);

  properties.setProperty(
    "PROCESSED_PLACEMENT_EMAIL_IDS",
    JSON.stringify(recentIds)
  );

  Logger.log("Placement email scan completed.");
}



function sendWhatsAppMessage(message){

//getting whatsapp credentials from script properties
const properties = PropertiesService.getScriptProperties();

const accessToken = properties.getProperty("WHATSAPP_ACCESS_TOKEN");
const phoneNumberId = properties.getProperty("WHATSAPP_PHONE_NUMBER_ID");
const recipientNumber = properties.getProperty("WHATSAPP_RECIPIENT_NUMBER");

//whatsapp cloud api endpoint
const url = `https://graph.facebook.com/v25.0/${phoneNumberId}/messages`;

//preparing message payload
const payload = {
  messaging_product : "whatsapp",
  recipient_type : "individual",
  to : recipientNumber,
  type : "text",
  text : {
    preview_url : false,
    body : message
  }
};

//configuring http request
const options = {
  method : "post",
  contentType : "application/json",
  headers : {
    Authorization: `Bearer ${accessToken}`
  },
  payload : JSON.stringify(payload),
  muteHttpExceptions : true
};

//sending whatsapp message
const response = UrlFetchApp.fetch(url, options);

// Log API response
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
      components : [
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

