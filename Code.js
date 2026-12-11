
function checkPlacementEmails() {

  // Fetch the latest 10 email conversations from the inbox
  const threads = GmailApp.search('in:inbox', 0, 10);

  Logger.log("Checking Gmail inbox...");
  Logger.log("Total email threads found: " + threads.length);

  // Iterate through each email conversation
  threads.forEach(thread => {

    const messages = thread.getMessages();

    messages.forEach(message => {

      Logger.log("Email Subject: " + message.getSubject());
      Logger.log("Sender: " + message.getFrom());
      Logger.log("Date: " + message.getDate());

    });

  });

}
