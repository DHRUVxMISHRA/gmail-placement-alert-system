# Gmail Placement Alert System 🚨

An automated email monitoring and WhatsApp notification system built using **Google Apps Script, Gmail, and WhatsApp Cloud API**.

The system monitors incoming Gmail messages, identifies placement and recruitment-related emails using keyword-based filtering, and sends WhatsApp alerts using a WhatsApp message template.

The goal is to make sure important recruitment updates—such as interview invitations, assessment rounds, shortlisting notifications, and job offers—don't get missed in a crowded inbox.

---

## 📌 Project Overview

During placement season, students receive recruitment-related emails from multiple companies. Important updates can easily get buried among promotional emails, newsletters, and other messages.

The Gmail Placement Alert System automates this process.

It periodically checks the Gmail inbox, filters potentially relevant email conversations, verifies whether individual messages contain important recruitment-related phrases, and sends a WhatsApp notification containing the email subject, sender, and matched keyword.

### Key Features

- **Automated Gmail Monitoring:** Searches inbox conversations from the last 24 hours, checking up to 20 matching conversations per execution.
- **Gmail Search Filtering:** Uses Gmail search operators to filter conversations with recruitment-related subjects before retrieving them in Apps Script.
- **Keyword-Based Filtering:** Identifies emails containing recruitment-related keywords.
- **Two-Level Email Detection:** First checks the subject for recruitment signals, then searches the subject and body for stronger placement-related phrases.
- **Optimized Email Processing:** Retrieves the email body only when its subject passes the initial recruitment-related filter.
- **WhatsApp Notifications:** Sends alerts using the WhatsApp Cloud API.
- **WhatsApp Message Template:** Uses a pre-approved template for business-initiated notifications.
- **Duplicate Prevention:** Stores processed Gmail message IDs using Google Apps Script Properties and a JavaScript Set.
- **Processed ID Management:** Retains the latest 200 processed message IDs.
- **Error Handling:** Checks WhatsApp API HTTP responses and throws an error when the API request fails.
- **Testing Functions:** Includes separate functions for testing ordinary text messages and template notifications.

---

## 🏗️ System Architecture

The project uses Google Apps Script as the automation layer, Gmail as the email source, and WhatsApp Cloud API as the notification service.

```text
                 Incoming Gmail Emails
                          |
                          v
                  Google Apps Script
                          |
                          v
                   Gmail Inbox Search
                  (Last 24 Hours)
                          |
                          v
                Gmail Subject Filtering
                          |
                          v
                 Up to 20 Matching Threads
                          |
                          v
                  Subject Keyword Check
                          |
                          v
                 Recruitment-Related?
                     /        \
                   No          Yes
                   |            |
                 Skip           v
                       Retrieve Email Body
                               |
                               v
                      Subject + Body Check
                       for Strong Keywords
                               |
                               v
                       Placement Update?
                          /        \
                        No          Yes
                        |            |
                      Skip           v
                          Check Processed IDs
                                  |
                                  v
                           WhatsApp Cloud API
                                  |
                                  v
                          Message Template
                                  |
                                  v
                          WhatsApp Notification
                                  |
                                  v
                         Store Processed ID
```

### Workflow Explanation

1. **Email Retrieval:** Google Apps Script uses `GmailApp.search()` with Gmail search operators to retrieve up to 20 matching inbox conversations from the last 24 hours.

2. **Gmail Subject Filtering:** Gmail first filters conversations containing recruitment-related subject keywords.

3. **Subject Verification:** Each retrieved message subject is checked against a list of recruitment-related keywords.

4. **Content Verification:** If the subject looks relevant, the system retrieves the plain-text email body and searches both the subject and body for stronger placement-related phrases.

5. **Duplicate Checking:** Before processing a message, its Gmail message ID is checked against previously processed IDs.

6. **WhatsApp Notification:** If a matching phrase is found, the system sends the email details using the WhatsApp template.

7. **Processed ID Storage:** After the WhatsApp API returns a successful HTTP response, the message ID is added to the processed list.

8. **Automatic Execution:** A time-driven trigger can execute the monitoring function periodically.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Google Apps Script | Automation and backend logic |
| Gmail Service | Retrieving and reading emails |
| JavaScript | Keyword filtering and application logic |
| WhatsApp Cloud API | Sending WhatsApp notifications |
| Meta for Developers | WhatsApp Business API configuration and template management |
| Google Apps Script Properties | Secure storage of API credentials and processed IDs |
| Gmail Search Operators | Filtering relevant inbox conversations |
| Git | Version control |
| GitHub | Source code hosting and project documentation |

---

## 🔍 Email Detection Logic

The system uses a two-level keyword filtering approach to reduce unnecessary notifications.

### 1. Gmail Search Filtering

Before retrieving email conversations in Apps Script, the system uses Gmail search operators.

```javascript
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
```

This search:

- Checks conversations in the inbox.
- Limits the search to the last 24 hours.
- Filters conversations using recruitment-related subject terms.
- Retrieves up to 20 matching conversations per execution.

### 2. Subject Signals

After Gmail retrieves the matching conversations, the script checks individual message subjects against the following keywords:

- offer
- shortlisted
- next round
- interview
- assessment
- selection
- recruitment
- application update
- technical round
- hr round

If none of these keywords are found, the message is skipped without retrieving its body.

### 3. Important Signals

If the subject passes the first filter, the system retrieves the plain-text email body and searches the subject and body for stronger phrases:

- offer letter
- job offer
- offer of employment
- shortlisted for
- selected for
- next round
- interview scheduled
- interview invitation
- technical interview
- hr interview
- assessment round
- coding round
- final round
- personal interview

If a strong phrase is found, the email is considered a potential placement update and a WhatsApp notification is triggered.

### 4. Optimized Email Processing

Previously, the script retrieved the email body before checking whether the subject was relevant.

This was improved by moving body retrieval after the subject check.

```javascript
const relevantSubject = subjectSignals.some(keyword =>
  subject.includes(keyword)
);

if (!relevantSubject) return;

// Fetch body only for relevant subjects.
const body = message.getPlainBody().toLowerCase();
```

This avoids unnecessary email body retrieval for messages that do not pass the initial subject filter.

---

## 📲 WhatsApp Integration

The project uses the WhatsApp Cloud API to send placement alerts.

Instead of relying only on ordinary text messages, the system uses a WhatsApp message template named:

`placement_alert`

**Template Language:** English  
**Template Category:** Marketing  
**Template Status:** Active - Quality pending

### Notification Format

The template contains the following message:

> 🚨 Placement Alert!
>
> A new recruitment-related email has been detected.
>
> Subject: {{1}}  
> Sender: {{2}}  
> Matched Keyword: {{3}}
>
> Please check your Gmail inbox for complete details.

The three dynamic parameters are populated using information retrieved from the matching Gmail message.

| Parameter | Dynamic Value |
|---|---|
| {{1}} | Email Subject |
| {{2}} | Email Sender |
| {{3}} | Matched Keyword |

The template is used for business-initiated notifications, subject to WhatsApp's applicable messaging policies and recipient requirements.

### WhatsApp API Response Handling

The script checks the HTTP response returned by the WhatsApp Cloud API.

An HTTP 200 response indicates that the API accepted the request, but it does not necessarily confirm message delivery.

During testing, the API returned:

```json
{
  "messaging_product": "whatsapp",
  "messages": [
    {
      "message_status": "held_for_quality_assessment"
    }
  ]
}
```

Despite this status, the test notification was received on the configured recipient's WhatsApp number.

The template's quality assessment is managed by Meta.

---

## 🔐 Configuration and Security

Sensitive credentials are stored using **Google Apps Script Script Properties** rather than hardcoding them into the source code.

The following properties must be configured:

| Property Name | Description |
|---|---|
| `WHATSAPP_ACCESS_TOKEN` | WhatsApp Cloud API access token |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp Business phone number ID |
| `WHATSAPP_RECIPIENT_NUMBER` | Recipient's WhatsApp number |

The system also stores processed Gmail message IDs under:

`PROCESSED_PLACEMENT_EMAIL_IDS`

This property is maintained automatically by the script.

### Security Practices

- Never commit API access tokens to GitHub.
- Do not expose recipient phone numbers or private email addresses.
- Keep `.clasp.json` out of the public repository.
- Use `.gitignore` to exclude sensitive local configuration files.
- Store credentials in Script Properties.
- Hide sensitive values when capturing project screenshots.

---

## ⚙️ Installation and Setup

### Prerequisites

Before setting up the project, make sure you have:

- A Google account with Gmail access.
- Access to Google Apps Script.
- A Meta Developer account.
- A configured WhatsApp Business Platform application.
- A WhatsApp recipient who has opted in to receive the relevant notifications.

### Step 1: Clone the Repository

```bash
git clone https://github.com/DHRUVxMISHRA/gmail-placement-alert-system.git
```

Navigate into the project directory:

```bash
cd gmail-placement-alert-system
```

### Step 2: Create a Google Apps Script Project

1. Visit https://script.google.com/
2. Create a new Apps Script project.
3. Open the `Code.js` source file from this repository.
4. Copy its contents into the Apps Script editor.

### Step 3: Configure WhatsApp Credentials

1. Open your Apps Script project.
2. Navigate to **Project Settings**.
3. Find **Script Properties**.
4. Add the three required WhatsApp properties listed in the security section.
5. Save the properties.

Never add actual credential values to the repository.

### Step 4: Configure WhatsApp Message Template

1. Open Meta for Developers.
2. Configure the WhatsApp Cloud API.
3. Create a message template named `placement_alert`.
4. Set its language to English.
5. Configure its body with three dynamic parameters.
6. Submit the template for approval.
7. Use the template name and language in the Apps Script code.

### Step 5: Test WhatsApp Integration

The project includes two testing functions.

**Test ordinary text notification:**

```javascript
testWhatsAppMessage();
```

**Test template notification:**

```javascript
testWhatsAppTemplate();
```

These functions send actual WhatsApp messages when executed. Make sure the recipient and WhatsApp configuration are correct before testing.

### Step 6: Configure the Automatic Trigger

1. Open the Apps Script project.
2. Navigate to **Triggers** from the left sidebar.
3. Click **Add Trigger**.
4. Select `checkPlacementEmails` as the function.
5. Choose **Time-driven** as the event source.
6. Select **Minutes timer**.
7. Choose the desired execution interval.
8. Save the trigger and authorize the required permissions.

**Recommended interval:** Every 15 minutes, after confirming that Gmail quotas have recovered.

The trigger is currently deleted while the Gmail quota issue is being addressed. It needs to be recreated manually before automatic monitoring resumes.

---

## 🧠 Duplicate Notification Prevention

To avoid sending repeated alerts for the same Gmail message, the project uses Google Apps Script Properties.

The system:

1. Retrieves previously processed message IDs.
2. Stores them in a JavaScript `Set` for efficient lookup.
3. Checks each email message ID before processing.
4. Skips messages that have already been processed.
5. Adds a message ID after the WhatsApp API returns a successful HTTP response.
6. Retains only the latest 200 processed message IDs.

This helps prevent repeated notifications when the same email appears in subsequent monitoring executions.

**Note:** A successful HTTP response indicates API acceptance, not confirmed WhatsApp delivery. Delivery-status tracking through WhatsApp webhooks is not currently implemented.

---

## 📊 Gmail Quota Optimization

During testing, the project encountered the following Apps Script error:

```text
Exception: Service invoked too many times for one day: gmail.
```

This occurred while the time-driven trigger was executing repeatedly.

To reduce unnecessary Gmail operations, the monitoring logic was optimized.

### Improvements Implemented

- Reduced the search window from seven days to one day.
- Reduced the maximum number of retrieved conversations from 50 to 20.
- Added Gmail subject filters to narrow down matching conversations.
- Moved email body retrieval after the initial subject check.
- Retained processed message ID tracking to avoid repeated notifications.

### Current Gmail Search Configuration

```javascript
const threads = GmailApp.search(
  searchQuery,
  0,
  20
);
```

### Important Considerations

- Gmail search still runs on every execution.
- The maximum of 20 applies to matching conversations, not individual messages.
- Each returned conversation can contain multiple messages.
- If more than 20 conversations match, some may not be processed during that execution.
- The current implementation still searches a rolling one-day window rather than using a persistent last-scan timestamp.

The optimized implementation reduces unnecessary processing but does not guarantee that Gmail quota limits will never be reached.

---

## 📸 Screenshots

Screenshots demonstrating the project implementation and workflow will be maintained in the `screenshots/` directory.

| Screenshot | Description |
|---|---|
| Apps Script Code | Main email monitoring and notification implementation |
| Gmail Search Logic | Optimized Gmail search query and keyword filtering |
| Script Properties | Configured property names (values hidden) |
| Time-Driven Trigger | Automatic execution configuration |
| Execution History | Apps Script execution logs |
| WhatsApp Alert | Example placement notification |
| Template Status | WhatsApp message template status in Meta |
| Project Structure | Local project files in VS Code |
| GitHub Commits | Incremental project development history |

---

## ⚠️ Current Limitations

- The Gmail search retrieves a maximum of 20 matching inbox conversations per execution.
- The search covers only the previous 24 hours.
- The system processes messages returned by Gmail's inbox search; messages outside the inbox are not monitored.
- Keyword-based detection may occasionally produce false positives or miss emails using unexpected wording.
- The system uses a rolling search window rather than a persistent last-scan checkpoint.
- Processed message IDs are limited to the latest 200 entries.
- An HTTP 200 response indicates API acceptance, not confirmed WhatsApp delivery.
- The WhatsApp template currently displays `Active - Quality pending` in Meta.
- WhatsApp delivery-status webhooks are not implemented.
- The system currently sends notifications to one configured WhatsApp recipient.
- Gmail service quotas can restrict execution when the script performs too many operations.
- Automatic monitoring is temporarily paused until the trigger is recreated.

---

## 🚀 Future Improvements

Some planned enhancements include:

- Implement timestamp-based scanning to process only newly received emails.
- Introduce a small overlap window to reduce the possibility of missing emails.
- Improve recruitment email detection using more advanced filtering or AI-based classification.
- Add WhatsApp delivery-status tracking through webhooks.
- Introduce retry handling for temporary API failures.
- Improve error handling and notification delivery tracking.
- Add configurable keyword lists.
- Add better execution monitoring and failure notifications.
- Improve email processing reliability and persistence.
- Consider pagination to improve coverage when more than 20 conversations match.

---

## 👨‍💻 Author

**Dhruv Mishra**

B.Tech Computer Science and Engineering

GitHub: [DHRUVxMISHRA](https://github.com/DHRUVxMISHRA)

---

## 📄 License

This project is available for educational and personal use. A license can be added to the repository to specify the terms of reuse and distribution.

---

**Built to make sure important placement opportunities never get buried in an inbox! 🚀**