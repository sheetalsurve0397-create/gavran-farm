import type { GuideDayStep, GuideFaq, GuideLesson } from "./guide-content";

type LessonTranslation = Pick<
  GuideLesson,
  | "shortTitle"
  | "title"
  | "wherePath"
  | "whereNote"
  | "intro"
  | "steps"
  | "exampleTitle"
  | "exampleRows"
  | "exampleResult"
  | "mistakeTitle"
  | "mistakePoints"
  | "ctaLabel"
  | "keywords"
>;

export const GUIDE_LESSONS_EN: Record<string, LessonTranslation> = {
  "login-pro": {
    shortTitle: "Login & PRO",
    title: "First Login & PRO Plan",
    wherePath: "Setup → Account & Plan or Login page",
    whereNote: "Click the 'Get PRO' button in the top bar or 'Account & Plan' in the sidebar.",
    intro:
      "You can start recording daily entries immediately on the Free Basic Plan. Once you upgrade to PRO, your plan and cloud backup are linked to your 10-digit mobile number so your data stays safe even if you change phones.",
    steps: [
      "Open 'Account & Plan' and choose Free Basic, Monthly PRO (₹99), or Annual PRO (₹799).",
      "During payment or under 'Already paid?', enter the same 10-digit mobile number to activate.",
      "Your farm data stays automatically backed up to the cloud under that mobile number.",
    ],
    exampleTitle: "Good Starting Setup",
    exampleRows: [
      { label: "Selected plan", value: "Annual PRO (₹799/year)" },
      { label: "Included benefits", value: "Batches, accounts, hatchery + Free E-Book" },
      { label: "Account security", value: "Unlocked with 10-digit mobile number" },
    ],
    exampleResult: "All reports, cloud backup, and PRO features unlock on one mobile number.",
    mistakeTitle: "Mistakes to Avoid",
    mistakePoints: [
      "Do not check activation with a different mobile number after paying.",
      "Make sure your internet is on before signing out while using cloud sync.",
      "Never pay twice for the same plan — contact WhatsApp help from 'Account & Plan' if needed.",
    ],
    ctaLabel: "Try this now →",
    keywords: ["login", "pro", "plan", "payment", "account", "email", "mobile", "google", "99", "799"],
  },
  "farm-settings": {
    shortTitle: "Farm Settings",
    title: "Farm Settings & Basic Info",
    wherePath: "Setup → Farm Settings",
    whereNote: "Open 'Farm Settings' from the sidebar or the 'More' tab at the bottom.",
    intro:
      "Enter your farm name, owner name, mobile number, and default rates once so every report and dashboard banner displays your exact details.",
    steps: [
      "In the 'Farm Profile' card, fill in your farm name, village, owner name, and contact number.",
      "Choose your farm type from the 'Eggs / Meat / Hatchery' tabs on the home page.",
      "Pick your preferred language (Marathi / Hindi / EN) and theme (Light / Mix / Dark) from the top bar.",
    ],
    exampleTitle: "Complete Profile Example",
    exampleRows: [
      { label: "Farm name", value: "Sahyadri Desi Poultry Farm" },
      { label: "Owner & village", value: "Ramesh Patil · Wadikotawade" },
      { label: "UPI / mobile", value: "98XXXXXX12 (for bills & reminders)" },
    ],
    exampleResult: "Your dashboard and monthly reports automatically display your farm's name.",
    mistakeTitle: "Avoid This Mistake",
    mistakePoints: [
      "Enter only the 10-digit mobile number without '+91' or spaces.",
      "Do not leave the farm name blank — it helps when printing or sharing reports.",
      "Set an accurate default egg rate so you don't have to edit it on every sale.",
    ],
    ctaLabel: "Open Farm Settings →",
    keywords: ["settings", "name", "owner", "upi", "language", "theme", "type", "farm"],
  },
  "new-batch": {
    shortTitle: "New Batch",
    title: "Adding & Managing Batches",
    wherePath: "Add Entry → New Birds Arrived or Farm → Batches",
    whereNote: "Tap the yellow '+ Entry' button at the top or open the 'Batches' page to add your first batch.",
    intro:
      "When each group of chicks is added as its own batch, age, live bird count, weight history, and vaccination schedules are tracked automatically.",
    steps: [
      "Enter the 'Arrival Date' and a clear 'Batch Name' (e.g., Desi April Batch).",
      "Fill in 'Breed', 'Bird Count', and 'Chick Age (days)', then save.",
      "When a batch is sold out, mark it 'Completed' — all historical egg, expense, and profit records stay safe.",
    ],
    exampleTitle: "New Batch Example",
    exampleRows: [
      { label: "Batch name", value: "Desi Batch 01 (December)" },
      { label: "Breed & count", value: "Pure Desi · 150 chicks" },
      { label: "Arrival age", value: "1 day (vaccine schedule auto-created)" },
    ],
    exampleResult: "The batch card automatically shows current age, live birds, and the next vaccine due.",
    mistakeTitle: "Batch Mistakes to Avoid",
    mistakePoints: [
      "Do not combine chicks of two different ages into one batch — vaccine dates will drift.",
      "Do not delete a finished batch; mark it 'Completed' to preserve past records.",
      "When adding older birds, enter their approximate age in days (e.g., 120) instead of '1'.",
    ],
    ctaLabel: "View Batches →",
    keywords: ["batch", "birds", "chicks", "breed", "age", "arrival", "vaccine"],
  },
  "daily-eggs": {
    shortTitle: "Daily Eggs",
    title: "Daily Egg & Production Log",
    wherePath: "Home → + Entry → Daily Entry or Add Entry → Daily Entry",
    whereNote: "You can also log this in 30 seconds using the 'Eggs / Feed' shortcut on the home page.",
    intro:
      "Logging one 'Daily Entry' every evening keeps lay rate %, feed usage, egg stock, and mortality updated across every dashboard automatically.",
    steps: [
      "Select the 'Feed Type' and, if relevant, the 'Batch (optional)' for today's date.",
      "Enter 'Eggs Collected', 'Cracked Eggs', and 'Home Use' separately.",
      "Add 'Feed Used (kg)' and 'Mortality Count', then tap Save.",
    ],
    exampleTitle: "Sample Daily Entry",
    exampleRows: [
      { label: "Eggs collected", value: "96 eggs (Cracked: 2 · Home: 4)" },
      { label: "Feed used", value: "14.5 kg (Layer Mash)" },
      { label: "Mortality", value: "0 birds" },
    ],
    exampleResult: "Saleable eggs increase by 90 and feed stock automatically reduces by 14.5 kg.",
    mistakeTitle: "Avoid This Mistake",
    mistakePoints: [
      "Do not subtract cracked or home-use eggs beforehand — enter total eggs collected.",
      "Write 250 grams of feed as '0.25' kg, not '250'.",
      "Avoid saving the same day twice; use Edit to fix an existing entry.",
    ],
    ctaLabel: "Add Daily Entry →",
    keywords: ["eggs", "daily", "feed", "cracked", "home", "mortality", "production"],
  },
  "feed-health": {
    shortTitle: "Feed & Health",
    title: "Feed Stock, Medicines & Vaccines",
    wherePath: "Farm → Feed & Health and Add Entry → Health / Vaccine",
    whereNote: "Upcoming vaccines also appear on the home dashboard and under 'Reminders'.",
    intro:
      "See remaining feed weight before stock runs out, and get timely reminders for medicines, herbal care, and vaccination dates.",
    steps: [
      "When new feed arrives, record type, weight (kg), and rate under 'Feed Stock Purchase'.",
      "When giving a vaccine or medicine, record its name, bird count, and date under 'Health / Vaccine'.",
      "Enter the 'Next Due Date' for booster doses so it automatically appears in 'Today's Tasks / Reminders'.",
    ],
    exampleTitle: "Feed & Vaccine Example",
    exampleRows: [
      { label: "Feed purchase", value: "Layer Mash · 100 kg · ₹36/kg" },
      { label: "Vaccine entry", value: "Lasota · 150 birds" },
      { label: "Next reminder", value: "Booster dose in 21 days" },
    ],
    exampleResult: "Feed stock rises by +100 kg and the next vaccine shows up under 'Reminders'.",
    mistakeTitle: "Health Entry Mistakes to Avoid",
    mistakePoints: [
      "Do not save feed purchases under 'Other Expense' — choose 'Feed' so stock increases in kg.",
      "Remember to change the 'Expense Category' when logging medicine or herbal costs.",
      "Always fill in the 'Given Date' after vaccinating so it clears from pending reminders.",
    ],
    ctaLabel: "Open Feed & Health →",
    keywords: ["feed", "stock", "medicine", "vaccine", "herbal", "health", "reminders"],
  },
  "batch-weight": {
    shortTitle: "Weight Tracking",
    title: "Bird Age & Weight Tracking",
    wherePath: "Add Entry → Batch, Age & Weight",
    whereNote: "You can also review past weight gains per batch inside 'Farm → Batches'.",
    intro:
      "Recording the average weight of 5–10 birds every week shows whether growth is on track and how profit compares to feed cost.",
    steps: [
      "Select the 'Batch' and weigh today's average weight in **grams**.",
      "Optionally log the total feed consumed this week.",
      "Save and compare the weight gain against last week.",
    ],
    exampleTitle: "Weekly Weight Example",
    exampleRows: [
      { label: "Batch & age", value: "Desi Batch 01 · 35 days" },
      { label: "Average weight", value: "620 g (average of 10 birds)" },
      { label: "Change vs last week", value: "+140 g gain" },
    ],
    exampleResult: "Helps you track growth rate and pick the best time to sell.",
    mistakeTitle: "Avoid This Mistake",
    mistakePoints: [
      "Don't weigh only the largest bird — average at least 5–10 birds.",
      "Enter weight in grams ('1200'), not kilograms ('1.2').",
      "Skipping weigh-ins for a month hides under-feeding or slow growth.",
    ],
    ctaLabel: "View Batches & Weights →",
    keywords: ["weight", "grams", "growth", "fcr", "batch", "meat", "age"],
  },
  hatchery: {
    shortTitle: "Hatchery",
    title: "Hatchery & Incubator Tracking",
    wherePath: "Home → Hatchery Tab → View Records",
    whereNote: "Or start a new hatch batch from 'Add Entry → Hatchery & Incubator'.",
    intro:
      "Log the date eggs are set in the incubator and chicks hatched after 21 days so your exact hatch rate (%) is calculated automatically.",
    steps: [
      "Enter 'Date Set' and 'Eggs Set' count to start a new incubation batch.",
      "Clearly mark whether the eggs came from your own farm or were bought externally.",
      "After 21 days, update 'Chicks Hatched' to see your hatch rate percentage.",
    ],
    exampleTitle: "Incubator Batch Example",
    exampleRows: [
      { label: "Eggs set", value: "120 eggs (Date: 1 December)" },
      { label: "Chicks hatched", value: "96 chicks (Date: 22 December)" },
      { label: "Hatch rate", value: "80% (Great result)" },
    ],
    exampleResult: "Active incubator eggs and total chicks hatched update on the 'Hatchery' tab.",
    mistakeTitle: "Hatchery Mistakes to Avoid",
    mistakePoints: [
      "Do not enter estimated hatched chicks before hatching is complete.",
      "Do not lower the original 'Eggs Set' count for broken eggs — it skews the hatch rate.",
      "Keep external purchased eggs separate from your own farm's eggs.",
    ],
    ctaLabel: "Open Hatchery Records →",
    keywords: ["hatchery", "incubator", "hatch", "chicks", "21 days", "eggs set"],
  },
  "sales-credit": {
    shortTitle: "Sales & Credit",
    title: "Sales Logging & Customer Credit",
    wherePath: "Add Entry → Record Sale and Money → Customers / Credit",
    whereNote: "The full pending credit list and ledger are available in 'Customers / Credit'.",
    intro:
      "If a customer pays only part of the bill for eggs, birds, or manure, the unpaid balance is automatically tracked as pending credit under their account.",
    steps: [
      "Pick a customer (or add a new one) and select the item being sold.",
      "For eggs, enter 'Trays (30 eggs)', 'Loose Eggs', and 'Unit Price (₹)'.",
      "Enter 'Amount Received Now (₹)' — any balance goes straight to their credit ledger.",
    ],
    exampleTitle: "Partial Cash & Credit Sale",
    exampleRows: [
      { label: "Customer & items", value: "Suresh Store · 4 trays (120 eggs)" },
      { label: "Total bill", value: "₹960 (₹8 per egg)" },
      { label: "Paid now", value: "₹500 (Pending credit: ₹460)" },
    ],
    exampleResult: "₹460 pending instantly appears in both 'Accounts' and 'Customers / Credit'.",
    mistakeTitle: "Credit Ledger Mistakes to Avoid",
    mistakePoints: [
      "When a customer pays back old credit later, use 'Collect Credit' — do not add a new sale.",
      "For full cash sales, enter the full amount paid or leave it blank.",
      "Save the customer's mobile number to send WhatsApp payment reminders in one tap.",
    ],
    ctaLabel: "View Credit Ledger →",
    keywords: ["sales", "customer", "credit", "tray", "payment", "money", "bill", "ledger"],
  },
  "expenses-accounts": {
    shortTitle: "Expenses & Accounts",
    title: "Expenses, Supplier Dues & Accounts",
    wherePath: "Add Entry → Purchase / Expense and Money → Accounts / Supplier Dues",
    whereNote: "Clearly shows the difference between cash/bank balance and net profit.",
    intro:
      "Switching the 'Expense Category' automatically adjusts the form fields (Feed, Medicine, Vaccine, Herbal, Labor, Electricity, Other). Everything reconciles on the 'Accounts' page.",
    steps: [
      "Choose the 'Expense Category' and enter item name, quantity, and total amount.",
      "If supplier payment is pending, track it under 'Supplier Dues'.",
      "Check available money (Cash + Bank/UPI) and net profit under 'Money → Accounts'.",
    ],
    exampleTitle: "Medicine Expense Example",
    exampleRows: [
      { label: "Category", value: "Medicine (fields adapt automatically)" },
      { label: "Item & qty", value: "Vitamin Tonic · 2 bottles" },
      { label: "Total cost", value: "₹480 (paid in cash)" },
    ],
    exampleResult: "Expenses rise, cash drops by ₹480, and the entry appears in the health section.",
    mistakeTitle: "Accounting Mistakes to Avoid",
    mistakePoints: [
      "Don't log feed, medicine, and electricity under 'Other' — always pick the exact category.",
      "Cash balance and net profit are different; opening balances and credit affect cash.",
      "When paying a supplier later, settle it in 'Supplier Dues' instead of logging a new expense.",
    ],
    ctaLabel: "View Accounts →",
    keywords: ["expense", "purchase", "accounts", "profit", "loss", "supplier", "dues", "cash", "bank"],
  },
  "reports-monthly": {
    shortTitle: "Monthly Reports",
    title: "Overview & Monthly Reports",
    wherePath: "Home → Overview and Money → Monthly Report",
    whereNote: "The 7-day egg chart is visible on both 'Home' and 'Overview'.",
    intro:
      "View full-month egg production, sales, total expenses, net profit, and feed efficiency (FCR) in one clear report, ready to save as PDF or CSV.",
    steps: [
      "Use 'Overview' to review the last 7 days or selected period trends and sales.",
      "Select any month in 'Monthly Report' to compare revenue, costs, and profit.",
      "Export a PDF report to print or share with family or your bank.",
    ],
    exampleTitle: "Monthly Report Snapshot",
    exampleRows: [
      { label: "Monthly production", value: "2,640 eggs · avg 78%" },
      { label: "Sales & expenses", value: "Sales ₹21,120 · Expenses ₹13,450" },
      { label: "Net profit", value: "₹7,670 (clear balance sheet)" },
    ],
    exampleResult: "Spot high-cost months or profit improvements at a glance.",
    mistakeTitle: "Reporting Mistakes to Avoid",
    mistakePoints: [
      "Don't rely on profit figures if daily entries are incomplete.",
      "Never judge profit by cash alone — always check customer credit and supplier dues.",
      "Download CSV/PDF backups at the end of every month for safe record keeping.",
    ],
    ctaLabel: "View Monthly Report →",
    keywords: ["report", "overview", "monthly", "profit", "fcr", "pdf", "csv", "chart"],
  },
  "backup-restore": {
    shortTitle: "Backup & Fixes",
    title: "Data Backup, Editing & Practice Demo",
    wherePath: "Setup → Farm Settings → Data Backup and Practice Demo",
    whereNote: "Fix any mistaken record anytime using the Edit / Delete buttons on its row.",
    intro:
      "Your farm data stays offline on your phone and, with PRO, backs up automatically to the cloud under your mobile number. Make weekly backup downloads a habit.",
    steps: [
      "Open 'Data Backup (JSON Backup & Restore)' inside 'Farm Settings'.",
      "Tap 'Download JSON Backup' and keep the file on your phone or Google Drive.",
      "If you are still learning, practice in 'Free Practice Demo' without touching live records.",
    ],
    exampleTitle: "Safe Backup Routine",
    exampleRows: [
      { label: "Every Sunday", value: "Download JSON backup" },
      { label: "For Excel / sharing", value: "Download entries CSV" },
      { label: "If an error occurs", value: "Fix with Edit or remove with Delete" },
    ],
    exampleResult: "Even if your phone is lost, replaced, or reset, your full farm ledger restores safely.",
    mistakeTitle: "Data Safety Mistakes to Avoid",
    mistakePoints: [
      "Never tap 'Clear All Data' without taking a fresh backup first.",
      "Back up current records before restoring an older JSON file.",
      "Use the 'Free Practice Demo' for testing instead of adding fake entries to real records.",
    ],
    ctaLabel: "View Backup & Settings →",
    keywords: ["backup", "restore", "json", "csv", "demo", "edit", "delete", "safe"],
  },
};

export const GUIDE_LESSONS_HI: Record<string, LessonTranslation> = {
  "login-pro": {
    shortTitle: "लॉगिन व PRO",
    title: "पहला लॉगिन और PRO प्लान",
    wherePath: "सेटअप → खाता व प्लान या लॉगिन पेज",
    whereNote: "ऊपर 'PRO लें' बटन या साइडबार में 'खाता व प्लान' पर क्लिक करें।",
    intro:
      "मुफ़्त बेसिक प्लान पर आप रोज़ की प्रविष्टियाँ तुरंत शुरू कर सकते हैं। PRO लेने पर आपका प्लान और क्लाउड बैकअप आपके 10 अंकों के मोबाइल नंबर से जुड़ जाता है, इसलिए फ़ोन बदलने पर भी डेटा सुरक्षित रहता है।",
    steps: [
      "'खाता व प्लान' खोलें और Free बेसिक, मासिक (₹99) या वार्षिक (₹799) PRO चुनें।",
      "भुगतान के समय या 'पहले भुगतान किया?' में वही 10 अंकों का मोबाइल नंबर डालकर चालू करें।",
      "आपका फार्म डेटा उसी मोबाइल नंबर पर अपने आप क्लाउड में सुरक्षित रहता है।",
    ],
    exampleTitle: "सही शुरुआत उदाहरण",
    exampleRows: [
      { label: "चुना हुआ प्लान", value: "वार्षिक PRO (₹799/वर्ष)" },
      { label: "मिलने वाले फ़ायदे", value: "बैच, हिसाब, हैचरी + मुफ़्त ई-बुक" },
      { label: "खाता सुरक्षा", value: "10 अंकों के मोबाइल नंबर से अनलॉक" },
    ],
    exampleResult: "एक ही मोबाइल नंबर पर सभी रिपोर्ट, क्लाउड बैकअप और PRO सुविधाएं चालू हो जाती हैं।",
    mistakeTitle: "लॉगिन व प्लान में ये गलतियाँ न करें",
    mistakePoints: [
      "भुगतान के बाद किसी अलग मोबाइल नंबर से जांच न करें।",
      "PRO चालू होने पर लॉगआउट से पहले सुनिश्चित करें कि इंटरनेट चालू है।",
      "एक ही प्लान का दो बार भुगतान न करें — परेशानी होने पर WhatsApp सहायता से संपर्क करें।",
    ],
    ctaLabel: "यह अभी करके देखें →",
    keywords: ["लॉगिन", "pro", "प्लान", "भुगतान", "खाता", "ईमेल", "मोबाइल", "google", "99", "799"],
  },
  "farm-settings": {
    shortTitle: "फार्म सेटिंग्स",
    title: "फार्म सेटिंग्स व मूल जानकारी",
    wherePath: "सेटअप → फार्म सेटिंग्स",
    whereNote: "साइडबार में 'फार्म सेटिंग्स' या नीचे 'अधिक' टैब से खोलें।",
    intro:
      "अपने फार्म का नाम, मालिक का नाम, मोबाइल नंबर और सामान्य दर एक बार भर देने पर हर रिपोर्ट और बैनर पर सही जानकारी दिखती है।",
    steps: [
      "'फार्म की जानकारी' कार्ड में फार्म का नाम, गाँव, मालिक का नाम और संपर्क नंबर भरें।",
      "मुख्य पेज के 'अंडे / मांस / हैचरी' टैब से अपना फार्म प्रकार चुनें।",
      "ऊपरी पट्टी से अपनी भाषा (मराठी / हिंदी / EN) और थीम (Light / Mix / Dark) चुनें।",
    ],
    exampleTitle: "पूर्ण प्रोफ़ाइल उदाहरण",
    exampleRows: [
      { label: "फार्म का नाम", value: "सह्याद्री देसी पोल्ट्री फार्म" },
      { label: "मालिक व गाँव", value: "रमेश पाटिल · वाडीकोतावडे" },
      { label: "UPI / मोबाइल", value: "98XXXXXX12 (बिल व रिमाइंडर के लिए)" },
    ],
    exampleResult: "मुख्य डैशबोर्ड और मासिक रिपोर्ट आपके फार्म के नाम के साथ दिखते हैं।",
    mistakeTitle: "यह गलती न करें",
    mistakePoints: [
      "मोबाइल नंबर में '+91' या स्पेस न लगाकर केवल 10 अंक लिखें।",
      "फार्म का नाम खाली न छोड़ें — प्रिंट या शेयर करते समय आसानी होती है।",
      "डिफ़ॉल्ट अंडे दर सही रखें ताकि हर बिक्री पर बदलना न पड़े।",
    ],
    ctaLabel: "फार्म सेटिंग्स खोलें →",
    keywords: ["सेटिंग्स", "नाम", "मालिक", "upi", "भाषा", "थीम", "प्रकार"],
  },
  "new-batch": {
    shortTitle: "नया बैच",
    title: "नया बैच जोड़ना व प्रबंधन",
    wherePath: "प्रविष्टि → नए पक्षी आए या फार्म → बैच",
    whereNote: "पहला बैच जोड़ने के लिए ऊपर पीला '+ प्रविष्टि' बटन दबाएं या 'बैच' पेज खोलें।",
    intro:
      "चूज़ों के हर समूह को अलग बैच के रूप में जोड़ने से उसकी उम्र, जीवित पक्षी संख्या, वज़न और टीकाकरण समय-सारणी अपने आप गिनी जाती है।",
    steps: [
      "'आने की तारीख' और पहचानने योग्य 'बैच का नाम' (उदा. देसी अप्रैल बैच) भरें।",
      "'नस्ल', 'पक्षी संख्या' और 'चूज़ों की उम्र (दिन)' भरकर सहेजें।",
      "बैच बिकने के बाद उसे 'पूर्ण' करें — पुराने अंडे, खर्च और लाभ के रिकॉर्ड सुरक्षित रहते हैं।",
    ],
    exampleTitle: "नए बैच का उदाहरण",
    exampleRows: [
      { label: "बैच का नाम", value: "देसी बैच 01 (दिसंबर)" },
      { label: "नस्ल व संख्या", value: "शुद्ध देसी · 150 चूज़े" },
      { label: "आते समय उम्र", value: "1 दिन (टीका सूची स्वतः तैयार)" },
    ],
    exampleResult: "बैच कार्ड पर आज की उम्र, जीवित पक्षी और अगला टीका अपने आप दिखता है।",
    mistakeTitle: "बैच जोड़ते समय ये गलतियाँ न करें",
    mistakePoints: [
      "दो अलग उम्र के चूज़ों को एक ही बैच में न मिलाएं — टीके की तारीखें गलत होंगी।",
      "समाप्त बैच को डिलीट न करें; केवल 'पूर्ण' करें ताकि पुराना हिसाब बचा रहे।",
      "बड़े पक्षी जोड़ते समय उम्र '1' न लिखकर अनुमानित दिन (उदा. 120) लिखें।",
    ],
    ctaLabel: "बैच अनुभाग देखें →",
    keywords: ["बैच", "पक्षी", "चूज़े", "नस्ल", "उम्र", "तारीख", "टीकाकरण"],
  },
  "daily-eggs": {
    shortTitle: "रोज़ के अंडे",
    title: "रोज़ाना अंडे व उत्पादन प्रविष्टि",
    wherePath: "होम → + प्रविष्टि → रोज़ की प्रविष्टि",
    whereNote: "मुख्य पेज के 'अंडे / चारा' शॉर्टकट से भी इसे 30 सेकंड में भर सकते हैं।",
    intro:
      "हर शाम एक बार 'रोज़ की प्रविष्टि' भरने से उत्पादन प्रतिशत, चारा उपयोग, अंडे स्टॉक और मृत्यु संख्या डैशबोर्ड पर अपने आप अपडेट हो जाते हैं।",
    steps: [
      "आज की तारीख के लिए 'चारे का प्रकार' और यदि हो तो 'बैच (वैकल्पिक)' चुनें।",
      "'आज के अंडे', 'टूटे अंडे' और 'घरेलू उपयोग' अलग-अलग भरें।",
      "'आज उपयोग चारा (किलो)' और 'मृत्यु संख्या' भरकर सहेजें।",
    ],
    exampleTitle: "एक दिन की सही प्रविष्टि",
    exampleRows: [
      { label: "आज के अंडे", value: "96 अंडे (टूटे: 2 · घरेलू: 4)" },
      { label: "उपयोग चारा", value: "14.5 किलो (लेयर मैश)" },
      { label: "मृत्यु संख्या", value: "0 पक्षी" },
    ],
    exampleResult: "बिक्री योग्य अंडे 90 और चारा स्टॉक 14.5 किलो अपने आप कम हो जाता है।",
    mistakeTitle: "यह गलती न करें",
    mistakePoints: [
      "'आज के अंडे' में टूटे या घरेलू अंडे पहले से घटाकर न लिखें — कुल प्राप्त अंडे लिखें।",
      "250 ग्राम चारे को '250' न लिखकर '0.25' किलो लिखें।",
      "एक ही दिन की प्रविष्टि दो बार न सहेजें; सुधार के लिए पुरानी प्रविष्टि Edit करें।",
    ],
    ctaLabel: "रोज़ की प्रविष्टि भरें →",
    keywords: ["अंडे", "रोज़", "चारा", "टूटे", "घरेलू", "मृत्यु", "उत्पादन"],
  },
  "feed-health": {
    shortTitle: "चारा व स्वास्थ्य",
    title: "चारा स्टॉक, दवाइयाँ और टीकाकरण",
    wherePath: "फार्म → चारा व स्वास्थ्य और प्रविष्टि → स्वास्थ्य / टीकाकरण",
    whereNote: "आगामी टीकों की सूची होम पेज और 'रिमाइंडर' में भी दिखती है।",
    intro:
      "चारा खत्म होने से पहले बचा स्टॉक जानें और दवा, हर्बल देखभाल व टीकाकरण की तारीखें समय पर याद रखें।",
    steps: [
      "नया चारा आने पर 'चारा स्टॉक खरीद' में प्रकार, वज़न (किलो) और दर भरें।",
      "टीका या दवा देने पर 'स्वास्थ्य / टीकाकरण' में नाम, पक्षी संख्या और तारीख दर्ज करें।",
      "बूस्टर डोज़ के लिए 'अगली तारीख' भरें ताकि वह स्वतः 'रिमाइंडर' में जुड़ जाए।",
    ],
    exampleTitle: "चारा व टीका उदाहरण",
    exampleRows: [
      { label: "चारा खरीद", value: "लेयर मैश · 100 किलो · ₹36/किलो" },
      { label: "टीका प्रविष्टि", value: "लासोता (Lasota) · 150 पक्षी" },
      { label: "अगला रिमाइंडर", value: "21 दिनों बाद बूस्टर डोज़" },
    ],
    exampleResult: "चारा स्टॉक +100 किलो बढ़ता है और अगला टीका 'रिमाइंडर' में दिखता है।",
    mistakeTitle: "स्वास्थ्य प्रविष्टि में यह गलती न करें",
    mistakePoints: [
      "चारा खरीद को 'अन्य खर्च' में न लिखें — 'चारा' चुनने पर ही स्टॉक किलो में बढ़ता है।",
      "दवा या हर्बल लिखते समय 'खर्च प्रकार' बदलना न भूलें।",
      "टीका देने के बाद 'लगाई गई तारीख' ज़रूर भरें ताकि वह बकाया में न दिखे।",
    ],
    ctaLabel: "चारा व स्वास्थ्य देखें →",
    keywords: ["चारा", "स्टॉक", "दवा", "टीका", "टीकाकरण", "हर्बल", "स्वास्थ्य", "रिमाइंडर"],
  },
  "batch-weight": {
    shortTitle: "वज़न ट्रैकिंग",
    title: "पक्षी उम्र और वज़न ट्रैकिंग",
    wherePath: "प्रविष्टि → बैच, उम्र व वज़न",
    whereNote: "बैच के अनुसार पुराने वज़न का बदलाव 'फार्म → बैच' में भी दिखता है।",
    intro:
      "हर सप्ताह 5–10 पक्षियों का औसत वज़न दर्ज करने से पता चलता है कि बढ़त सही हो रही है या नहीं और चारे की तुलना में मुनाफ़ा कैसा है।",
    steps: [
      "'बैच' चुनें और आज का औसत वज़न **ग्राम** में दर्ज करें।",
      "चाहें तो इस सप्ताह उपयोग किया गया कुल चारा भी लिखें।",
      "सहेजें और पिछले सप्ताह से बढ़त की तुलना करें।",
    ],
    exampleTitle: "साप्ताहिक वज़न उदाहरण",
    exampleRows: [
      { label: "बैच व उम्र", value: "देसी बैच 01 · 35 दिन" },
      { label: "औसत वज़न", value: "620 ग्राम (10 पक्षियों का औसत)" },
      { label: "पिछले सप्ताह की तुलना में", value: "+140 ग्राम वृद्धि" },
    ],
    exampleResult: "बैच की बढ़त और बिक्री का सही समय आसानी से तय होता है।",
    mistakeTitle: "यह गलती न करें",
    mistakePoints: [
      "केवल सबसे बड़े एक पक्षी का वज़न न लिखें — कम से कम 5–10 पक्षियों का औसत लें।",
      "किलो में '1.2' न लिखकर ग्राम में '1200' लिखें।",
      "महीनों तक वज़न न लेने से कम खुराक या धीमी बढ़त का समय पर पता नहीं चलता।",
    ],
    ctaLabel: "बैच व वज़न देखें →",
    keywords: ["वज़न", "ग्राम", "बढ़त", "fcr", "बैच", "मांस"],
  },
  hatchery: {
    shortTitle: "हैचरी",
    title: "हैचरी व इनक्यूबेटर प्रबंधन",
    wherePath: "होम → हैचरी टैब → रिकॉर्ड देखें",
    whereNote: "या 'प्रविष्टि → इनक्यूबेटर व हैचरी' से नया बैच शुरू करें।",
    intro:
      "इनक्यूबेटर में अंडे रखने की तारीख और 21 दिन बाद निकले चूज़े दर्ज करने से आपकी सही हैचिंग दर (%) अपने आप गिनी जाती है।",
    steps: [
      "'अंडे रखने की तारीख' और 'रखे गए अंडे' संख्या भरकर नई प्रविष्टि करें।",
      "स्पष्ट लिखें कि अंडे अपने फार्म के हैं या बाहर से खरीदे हैं।",
      "21 दिन बाद चूज़े निकलने पर 'निकले चूज़े' अपडेट करें और हैचिंग दर देखें।",
    ],
    exampleTitle: "इनक्यूबेटर बैच उदाहरण",
    exampleRows: [
      { label: "रखे गए अंडे", value: "120 अंडे (तारीख: 1 दिसंबर)" },
      { label: "निकले चूज़े", value: "96 चूज़े (तारीख: 22 दिसंबर)" },
      { label: "हैचिंग दर", value: "80% (उत्तम परिणाम)" },
    ],
    exampleResult: "मुख्य पेज के 'हैचरी' टैब में सक्रिय अंडे और कुल चूज़े दिखते हैं।",
    mistakeTitle: "हैचरी प्रविष्टि में यह गलती न करें",
    mistakePoints: [
      "चूज़े निकलने से पहले अनुमानित संख्या न डालें।",
      "खराब अंडों के कारण मूल 'रखे गए अंडे' न बदलें — हैचिंग दर गलत दिखेगी।",
      "बाहरी खरीदे अंडे और अपने फार्म के अंडे एक ही प्रविष्टि में न मिलाएं।",
    ],
    ctaLabel: "हैचरी रिकॉर्ड खोलें →",
    keywords: ["हैचरी", "इनक्यूबेटर", "चूज़े", "21 दिन", "अंडे"],
  },
  "sales-credit": {
    shortTitle: "बिक्री व उधारी",
    title: "बिक्री प्रविष्टि और ग्राहक उधारी",
    wherePath: "प्रविष्टि → बिक्री दर्ज करें और पैसे → ग्राहक / उधारी",
    whereNote: "सारी बकाया उधारी व खाता-बही 'ग्राहक / उधारी' में दिखती है।",
    intro:
      "अंडे, पक्षी या खाद की बिक्री पर यदि आधे ही पैसे मिलें तो बाकी रकम ग्राहक के खाते में अपने आप 'उधारी बाकी' में जुड़ जाती है।",
    steps: [
      "'ग्राहक चुनें' (या नया जोड़ें) और बेची गई वस्तु चुनें।",
      "अंडों के लिए 'ट्रे (30 अंडे)', 'खुले अंडे' और 'दर (₹)' भरें।",
      "'अभी मिले पैसे (₹)' भरें — बाकी रकम अपने आप उधारी खाते में जुड़ जाएगी।",
    ],
    exampleTitle: "आधी नकद व आधी उधारी बिक्री",
    exampleRows: [
      { label: "ग्राहक व सामान", value: "सुरेश किराणा · 4 ट्रे (120 अंडे)" },
      { label: "कुल बिल", value: "₹960 (₹8 प्रति अंडा)" },
      { label: "अभी मिले", value: "₹500 (उधारी बाकी: ₹460)" },
    ],
    exampleResult: "₹460 बकाया तुरंत 'हिसाब' और 'ग्राहक / उधारी' दोनों जगह दिखता है।",
    mistakeTitle: "उधारी हिसाब में यह गलती न करें",
    mistakePoints: [
      "ग्राहक द्वारा पुरानी उधारी चुकाने पर 'नई बिक्री' न जोड़ें — 'उधारी वसूली' उपयोग करें।",
      "पूर्ण नकद बिक्री हो तो पूरी रकम भरें या खाली छोड़ें।",
      "ग्राहक का मोबाइल नंबर सहेजने से WhatsApp पर तुरंत रिमाइंडर भेज सकते हैं।",
    ],
    ctaLabel: "ग्राहक उधारी खाता देखें →",
    keywords: ["बिक्री", "ग्राहक", "उधारी", "ट्रे", "वसूली", "बिल", "खाता"],
  },
  "expenses-accounts": {
    shortTitle: "खर्च व हिसाब",
    title: "खर्च, सप्लायर देय और हिसाब",
    wherePath: "प्रविष्टि → खरीद / खर्च और पैसे → हिसाब / सप्लायर देय",
    whereNote: "यहाँ उपलब्ध नकद/बैंक बैलेंस और शुद्ध लाभ का अंतर साफ दिखता है।",
    intro:
      "'खर्च प्रकार' बदलने पर फॉर्म के विकल्प अपने आप बदल जाते हैं (चारा, दवा, टीका, हर्बल, मज़दूरी, बिजली, अन्य)। सभी बिक्री व खर्च 'हिसाब' पेज पर जुड़ते हैं।",
    steps: [
      "'खर्च प्रकार' चुनें और उसके अनुसार नाम, मात्रा और कुल राशि भरें।",
      "दुकानदार को पैसे देने बाकी हों तो 'सप्लायर देय' में ट्रैक करें।",
      "'पैसे → हिसाब' में उपलब्ध राशि (Cash + Bank/UPI) और शुद्ध लाभ देखें।",
    ],
    exampleTitle: "दवा खर्च व हिसाब उदाहरण",
    exampleRows: [
      { label: "खर्च प्रकार", value: "दवा (विकल्प स्वतः बदलते हैं)" },
      { label: "सामान व मात्रा", value: "विटामिन टॉनिक · 2 बोतलें" },
      { label: "कुल खर्च", value: "₹480 (नकद दिए)" },
    ],
    exampleResult: "खर्च बढ़ता है, उपलब्ध नकद ₹480 कम होता है और स्वास्थ्य विभाग में दिखता है।",
    mistakeTitle: "हिसाब में यह गलती न करें",
    mistakePoints: [
      "चारा, दवा और बिजली बिल को 'अन्य' में न डालें — सही खर्च प्रकार चुनें।",
      "उपलब्ध पैसे और शुद्ध लाभ अलग होते हैं; उधारी व शुरुआती शेष से नकद बदल सकता है।",
      "सप्लायर को बाद में पैसे देने पर नया खर्च न जोड़कर 'सप्लायर देय' से भुगतान करें।",
    ],
    ctaLabel: "पैसों का हिसाब देखें →",
    keywords: ["खर्च", "खरीद", "हिसाब", "लाभ", "हानि", "सप्लायर", "नकद", "बैंक"],
  },
  "reports-monthly": {
    shortTitle: "मासिक रिपोर्ट",
    title: "सारांश और मासिक रिपोर्ट",
    wherePath: "होम → सारांश और पैसे → मासिक रिपोर्ट",
    whereNote: "पिछले 7 दिनों का अंडे चार्ट 'होम' और 'सारांश' दोनों जगह उपलब्ध है।",
    intro:
      "पूरे महीने का अंडा उत्पादन, बिक्री, कुल खर्च, शुद्ध लाभ और FCR एक ही रिपोर्ट में देखें और PDF या CSV में सहेजें।",
    steps: [
      "'सारांश' पेज पर पिछले 7 दिन या चुनी अवधि का उत्पादन व बिक्री देखें।",
      "'मासिक रिपोर्ट' में महीना चुनकर आय, खर्च और लाभ की तुलना करें।",
      "प्रिंट करने या परिवार/बैंक को दिखाने के लिए PDF डाउनलोड करें।",
    ],
    exampleTitle: "मासिक रिपोर्ट झलक",
    exampleRows: [
      { label: "मासिक उत्पादन", value: "2,640 अंडे · औसत 78%" },
      { label: "बिक्री व खर्च", value: "बिक्री ₹21,120 · खर्च ₹13,450" },
      { label: "शुद्ध लाभ", value: "₹7,670 (स्पष्ट लेखा-जोखा)" },
    ],
    exampleResult: "किस महीने अधिक खर्च हुआ या लाभ बढ़ा यह एक नज़र में दिखता है।",
    mistakeTitle: "रिपोर्ट देखते समय यह गलती न करें",
    mistakePoints: [
      "अधूरी प्रविष्टियों पर महीने के लाभ को सही न मानें — रोज़ की प्रविष्टियाँ पूरी रखें।",
      "केवल नकद देखकर लाभ न गिनें; ग्राहक उधारी व सप्लायर देय अलग जांचें।",
      "हर महीने की CSV/PDF रिपोर्ट डाउनलोड करके सुरक्षित रखें।",
    ],
    ctaLabel: "मासिक रिपोर्ट देखें →",
    keywords: ["रिपोर्ट", "सारांश", "मासिक", "लाभ", "fcr", "pdf", "csv", "चार्ट"],
  },
  "backup-restore": {
    shortTitle: "बैकअप व सुधार",
    title: "डेटा बैकअप, सुधार और प्रैक्टिस डेमो",
    wherePath: "सेटअप → फार्म सेटिंग्स → डेटा बैकअप और प्रैक्टिस डेमो",
    whereNote: "किसी भी सूची में Edit / Delete बटन से गलत प्रविष्टि तुरंत सुधारें।",
    intro:
      "आपका फार्म डेटा फ़ोन में ऑफ़लाइन सुरक्षित रहता है और PRO होने पर क्लाउड में भी सहेजा जाता है। सप्ताह में एक बार बैकअप डाउनलोड करना अच्छी आदत है।",
    steps: [
      "'फार्म सेटिंग्स' में 'डेटा बैकअप (JSON Backup & Restore)' अनुभाग खोलें।",
      "'JSON बैकअप डाउनलोड' दबाकर फ़ाइल फ़ोन या Google Drive पर सहेजें।",
      "सीखने के समय असली डेटा को न छेड़कर 'मुफ़्त प्रैक्टिस डेमो' में अभ्यास करें।",
    ],
    exampleTitle: "सुरक्षित बैकअप आदत",
    exampleRows: [
      { label: "हर रविवार", value: "JSON बैकअप डाउनलोड" },
      { label: "Excel / शेयर के लिए", value: "प्रविष्टियाँ CSV डाउनलोड" },
      { label: "गलती होने पर", value: "Edit से सुधारें या Delete करें" },
    ],
    exampleResult: "फ़ोन खोने या बदलने पर भी आपका पूरा हिसाब सुरक्षित वापस मिल जाता है।",
    mistakeTitle: "डेटा सुरक्षा में यह गलती न करें",
    mistakePoints: [
      "बैकअप लिए बिना कभी भी 'सभी डेटा हटाएं' बटन न दबाएं।",
      "पुरानी JSON फ़ाइल Restore करने से पहले वर्तमान डेटा का नया बैकअप लें।",
      "अभ्यास के लिए असली फार्म में नकली आंकड़े न डालकर 'मुफ़्त प्रैक्टिस डेमो' का उपयोग करें।",
    ],
    ctaLabel: "बैकअप व सेटिंग्स देखें →",
    keywords: ["बैकअप", "restore", "json", "csv", "डेमो", "सुधार", "edit", "delete"],
  },
};

export const GUIDE_DAY_FLOW_EN: ReadonlyArray<GuideDayStep> = [
  {
    time: "Morning",
    title: "Check tasks & vaccines",
    action: "Start your day by checking 'Today's Tasks' and 'Feed Stock'.",
    connectsTo: "Reminders → Health logs",
    to: "/feed-health",
  },
  {
    time: "Afternoon",
    title: "Log sales & expenses",
    action: "Record eggs/birds sold or feed/medicine purchased right away.",
    connectsTo: "Sales → Credit · Expense → Stock",
    to: "/entry",
  },
  {
    time: "Evening",
    title: "Daily eggs & feed log",
    action: "Enter collected eggs, cracked eggs, feed used, and mortality.",
    connectsTo: "Dashboard & 7-day chart",
    to: "/",
  },
  {
    time: "Weekly",
    title: "Weight, ledger & backup",
    action: "Check batch weight, credit recovery, and download a JSON backup.",
    connectsTo: "Monthly report & safety",
    to: "/monthly",
  },
];

export const GUIDE_DAY_FLOW_HI: ReadonlyArray<GuideDayStep> = [
  {
    time: "सुबह",
    title: "कार्य व टीकाकरण जांचें",
    action: "'आज के कार्य' और 'चारा स्टॉक' देखकर दिन की शुरुआत करें।",
    connectsTo: "रिमाइंडर → स्वास्थ्य रिकॉर्ड",
    to: "/feed-health",
  },
  {
    time: "दोपहर",
    title: "बिक्री और खर्च भरें",
    action: "अंडे/पक्षी की बिक्री या चारा/दवा खरीद तुरंत दर्ज करें।",
    connectsTo: "बिक्री → उधारी · खर्च → स्टॉक",
    to: "/entry",
  },
  {
    time: "शाम",
    title: "रोज़ाना अंडे व चारा प्रविष्टि",
    action: "आज के अंडे, टूटे अंडे, उपयोग चारा और मृत्यु संख्या दर्ज करें।",
    connectsTo: "डैशबोर्ड व 7 दिन का चार्ट",
    to: "/",
  },
  {
    time: "साप्ताहिक",
    title: "वज़न, हिसाब व बैकअप",
    action: "बैच वज़न, उधारी वसूली जांचें और JSON बैकअप डाउनलोड करें।",
    connectsTo: "मासिक रिपोर्ट व डेटा सुरक्षा",
    to: "/monthly",
  },
];

export const GUIDE_FAQS_EN: ReadonlyArray<GuideFaq> = [
  {
    q: "Does this app work in villages without internet?",
    a: "Yes. Daily logs, eggs, feed, sales, and accounts save directly on your phone even offline. Once back online, your data automatically syncs to your mobile-number cloud backup.",
  },
  {
    q: "What if I accidentally save a wrong number?",
    a: "No worries. Every record row (under Entry history, Accounts, Feed & Health, or Batches) has Edit and Delete buttons so you can fix it right away.",
  },
  {
    q: "What is the difference between Free Basic and PRO?",
    a: "Free Basic covers daily logs, eggs/feed, and a basic overview forever. Monthly PRO (₹99/month) or Annual PRO (₹799/year + Free E-Book) unlocks batch tracking, vaccines, hatchery, credit ledger, supplier dues, monthly PDF reports, and cloud backup.",
  },
  {
    q: "I paid, but PRO didn't unlock yet. What should I do?",
    a: "Go to 'Account & Plan' and enter the same 10-digit mobile number you used on Razorpay under 'Already paid? Start with mobile number'. If it still doesn't unlock, send a screenshot to WhatsApp support (+91 9185266472).",
  },
  {
    q: "How do I move my data to a new phone?",
    a: "Two easy ways: (1) Open 'Account & Plan' on your new phone and activate with the same paid 10-digit mobile number — your cloud backup restores automatically. (2) Or upload your saved JSON backup file under 'Farm Settings → Restore Backup'.",
  },
  {
    q: "How can I learn without messing up real farm records?",
    a: "Use the 'Free Practice Demo' or the temporary sample data option on the home screen. Practice entries never mix with your real accounts.",
  },
];

export const GUIDE_FAQS_HI: ReadonlyArray<GuideFaq> = [
  {
    q: "क्या बिना इंटरनेट के गाँव में यह ऐप चलता है?",
    a: "हाँ। रोज़ की प्रविष्टियाँ, अंडे, चारा, बिक्री और हिसाब बिना इंटरनेट के भी आपके फ़ोन में सहेजे जाते हैं। इंटरनेट मिलते ही आपका डेटा मोबाइल नंबर के क्लाउड बैकअप में अपने आप सुरक्षित हो जाता है।",
  },
  {
    q: "गलत संख्या सेव हो जाए तो क्या करें?",
    a: "चिंता न करें। हर प्रविष्टि के सामने (इतिहास, हिसाब, चारा व स्वास्थ्य या बैच पेज पर) Edit (बदलें) और Delete (हटाएं) विकल्प दिए गए हैं।",
  },
  {
    q: "Free बेसिक प्लान और PRO प्लान में क्या अंतर है?",
    a: "Free बेसिक प्लान पर रोज़ की प्रविष्टियाँ, अंडे/चारा और बुनियादी सारांश हमेशा मुफ़्त है। मासिक PRO (₹99/महीना) या वार्षिक PRO (₹799/वर्ष + मुफ़्त ई-बुक) में बैच, टीकाकरण, हैचरी, ग्राहक उधारी, सप्लायर देय, मासिक PDF रिपोर्ट और क्लाउड बैकअप चालू होते हैं।",
  },
  {
    q: "भुगतान किया पर PRO अनलॉक नहीं हुआ तो?",
    a: "'खाता व प्लान' पेज पर जाकर 'पहले भुगतान किया? मोबाइल नंबर से शुरू करें' में वही 10 अंकों का मोबाइल नंबर डालें। फिर भी समस्या आए तो WhatsApp सहायता (+91 9185266472) पर स्क्रीनशॉट भेजें।",
  },
  {
    q: "फ़ोन बदलने पर पुराना डेटा नए फ़ोन में कैसे लाएं?",
    a: "दो आसान तरीके हैं: (1) नए फ़ोन पर 'खाता व प्लान' में वही भुगतान वाला 10 अंकों का मोबाइल नंबर डालें — क्लाउड बैकअप अपने आप आ जाएगा। (2) या पुरानी JSON बैकअप फ़ाइल को 'फार्म सेटिंग्स → बैकअप वापस लाएं (Restore)' से अपलोड करें।",
  },
  {
    q: "असली रिकॉर्ड खराब किए बिना ऐप कैसे सीखें?",
    a: "'मुफ़्त प्रैक्टिस डेमो' या होम पेज का सैंपल डेटा मोड उपयोग करें। यहाँ का कोई भी अभ्यास आपके असली हिसाब में नहीं मिलता।",
  },
];
