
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

        // Mark the email as processed
       processedIds.push(messageId);
       processedSet.add(messageId);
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
