'use strict';
/* SevaiReady by CodeQor — Frontend. Vanilla JS SPA, hash routing.
   DOM built only with createElement/textContent. No HTML-string injection anywhere. */

/* ---------- i18n: [english, tamil] — English | தமிழ் only ---------- */
var STR = {
  skip:['Skip to main content','முக்கிய பகுதிக்குச் செல்லுங்கள்'],
  byCodeQor:['by CodeQor','CodeQor உருவாக்கியது'],
  brandLine:['SevaiReady by CodeQor','SevaiReady — CodeQor உருவாக்கியது'],
  mainNav:['Main','முக்கிய வழிசெலுத்தல்'],
  metaDescription:['SevaiReady by CodeQor: before you go to an e-Sevai centre, see which documents you need and what the official charge is. In English and Tamil. This is not a government website — apply only on the official site or at the centre.','SevaiReady — CodeQor உருவாக்கியது: e-Sevai மையத்துக்குச் செல்வதற்கு முன், என்ன ஆவணங்கள் வேண்டும், அதிகாரப்பூர்வ கட்டணம் எவ்வளவு என்பதைப் பாருங்கள். ஆங்கிலத்திலும் தமிழிலும். இது அரசு இணையதளம் அல்ல — அதிகாரப்பூர்வ தளத்தில் அல்லது மையத்தில் மட்டுமே விண்ணப்பியுங்கள்.'],
  tagline:['Before you go to the service centre, go ready.','சேவை மையத்துக்குச் செல்வதற்கு முன், தயாராகச் செல்லுங்கள்.'],
  heroSub:['Which service do you need? See the documents you need and the official charge here.','என்ன சேவை வேண்டும்? தேவையான ஆவணங்களையும் அதிகாரப்பூர்வ கட்டணத்தையும் இங்கே பாருங்கள்.'],
  search:['Search','தேடுங்கள்'],
  searchPlaceholder:['Type a service name, for example: income certificate','சேவையின் பெயரை எழுதுங்கள், எடுத்துக்காட்டு: வருமானம்'],
  home:['Home','முகப்பு'],
  allServices:['All Services','எல்லாச் சேவைகளும்'],
  reports:['Community reports','மக்கள் அனுபவங்கள்'],
  help:['Help','உதவி'],
  myPage:['My Page','என் பக்கம்'],
  login:['Log in','உள்நுழையுங்கள்'],
  logout:['Log out','வெளியேறுங்கள்'],
  register:['Create a new account','புதிய கணக்கை உருவாக்குங்கள்'],
  back:['Back','பின்செல்லுங்கள்'],
  categories:['See categories','பிரிவுகளைப் பாருங்கள்'],
  popular:['Most searched','அதிகம் தேடப்படுவது'],
  seeAllServices:['See all services','எல்லாச் சேவைகளையும் பாருங்கள்'],
  howItWorks:['How it works','எப்படிப் பயன்படுத்துவது?'],
  how1:['Search for the service in English or Tamil.','சேவையை ஆங்கிலத்திலோ தமிழிலோ தேடுங்கள்.'],
  how2:['Tick the documents as you collect them.','ஆவணங்களைச் சேகரிக்கச் சேகரிக்கக் குறியிடுங்கள்.'],
  how3:['Know the official charge, and take the receipt.','அதிகாரப்பூர்வ கட்டணத்தை அறிந்து, ரசீதை வாங்குங்கள்.'],
  servicesWord:['services','சேவைகள்'],
  categoriesWord:['categories','பிரிவுகள்'],
  approvedReportsWord:['published reports','வெளியான அனுபவங்கள்'],
  papersNeeded:['documents needed','ஆவணங்கள் வேண்டும்'],
  officialCharge:['Official charge','அதிகாரப்பூர்வ கட்டணம்'],
  chargeAsk:['Charge — ask at the centre','கட்டணம் — மையத்தில் கேளுங்கள்'],
  checkedOn:['Checked on','சரிபார்த்த நாள்'],
  source:['Source','ஆதாரம்'],
  receiptLine:['Always take the receipt.','ரசீதைக் கண்டிப்பாக வாங்குங்கள்.'],
  thisIsOfficial:['This is the official charge.','இதுதான் அதிகாரப்பூர்வ கட்டணம்.'],
  chargeNotVerified:['The charge is not verified yet. Ask at the centre and take a receipt.','கட்டணம் இன்னும் சரிபார்க்கப்படவில்லை. மையத்தில் கேட்டு ரசீதை வாங்குங்கள்.'],
  extraMoney:['If extra money is asked?','கூடுதல் பணம் கேட்டால்?'],
  extraMoneyBody:['If you are asked for more than the official charge, say: “This is the official charge. Please give me a receipt.”','அதிகாரப்பூர்வ கட்டணத்தைவிட அதிகமாகக் கேட்டால், “அதிகாரப்பூர்வ கட்டணம் இதுதான். ரசீது கொடுங்கள்” என்று கேளுங்கள்.'],
  whatToDo:['What to do? See help','என்ன செய்ய வேண்டும்? உதவியைப் பாருங்கள்'],
  papersChecklist:['Documents checklist','ஆவணங்கள் பட்டியல்'],
  tickReady:['Tick the documents that are ready:','தயாராக உள்ள ஆவணங்களைக் குறியிடுங்கள்:'],
  ready:['Ready','தயார்'],
  ofReady:['ready','தயார்'],
  allReady:['All ready! You can go to the centre.','எல்லாம் தயார்! மையத்துக்குச் செல்லலாம்.'],
  mandatory:['Must bring','கண்டிப்பாகக் கொண்டு செல்ல வேண்டும்'],
  optional:['Bring if you have it','இருந்தால் கொண்டு செல்லுங்கள்'],
  save:['Save','சேமியுங்கள்'],
  saved:['Saved! It is in My Page.','சேமிக்கப்பட்டது! என் பக்கத்தில் உள்ளது.'],
  print:['Print','அச்சிடுங்கள்'],
  share:['Share','பகிருங்கள்'],
  shareWhatsApp:['Share on WhatsApp','WhatsApp-இல் பகிருங்கள்'],
  copyText:['Copy text','உரையை நகலெடுங்கள்'],
  copied:['Copied','நகலெடுக்கப்பட்டது'],
  copyFailed:['Could not copy. Select the text below and copy it.','நகலெடுக்க முடியவில்லை. கீழே உள்ள உரையைத் தேர்ந்தெடுத்து நகலெடுங்கள்.'],
  readAloud:['Read aloud','படித்துக் காட்டுங்கள்'],
  pause:['Pause','இடைநிறுத்துங்கள்'],
  resume:['Continue','தொடருங்கள்'],
  stop:['Stop','நிறுத்துங்கள்'],
  reading:['Reading…','படிக்கிறேன்…'],
  noTamilVoice:['This phone has no Tamil voice, so read-aloud cannot work in Tamil.','இந்தத் தொலைபேசியில் தமிழ்க் குரல் இல்லை. அதனால் தமிழில் படித்துக் காட்ட முடியாது.'],
  noEnglishVoice:['This phone has no English voice, so read-aloud cannot work in English.','இந்தத் தொலைபேசியில் ஆங்கிலக் குரல் இல்லை. அதனால் ஆங்கிலத்தில் படித்துக் காட்ட முடியாது.'],
  noSpeech:['Read-aloud is not available on this phone.','இந்தத் தொலைபேசியில் படித்துக் காட்டும் வசதி இல்லை.'],
  stepsTitle:['How to apply?','எப்படி விண்ணப்பிப்பது?'],
  mistakesTitle:['Why is it rejected?','ஏன் நிராகரிக்கப்படுகிறது?'],
  whereHow:['Where and how?','எங்கே, எப்படி?'],
  officialSiteBtn:['Go to the official site','அதிகாரப்பூர்வ தளத்துக்குச் செல்லுங்கள்'],
  officialSiteNote:['This is the official government site. Apply there. You cannot apply on SevaiReady.','இது அதிகாரப்பூர்வ அரசு தளம். அங்கே விண்ணப்பியுங்கள். SevaiReady-இல் விண்ணப்பிக்க முடியாது.'],
  newTab:['opens in a new tab','புதிய தாவலில் திறக்கும்'],
  centreLine:['Your nearby e-Sevai / CSC centre.','உங்களுக்கு அருகில் உள்ள e-Sevai / CSC மையம்.'],
  daysWord:['How many days','எத்தனை நாட்கள் ஆகும்'],
  daysSuffix:['days','நாட்கள்'],
  trackBtn:['I applied — track it','விண்ணப்பித்துவிட்டேன் — கண்காணியுங்கள்'],
  communityReports:['Community reports','மக்கள் அனுபவங்கள்'],
  unverified:['User-reported · Unverified','மக்கள் தெரிவித்தது · சரிபார்க்கப்படவில்லை'],
  seeAllReports:['See all reports','எல்லா அனுபவங்களையும் பாருங்கள்'],
  myExperience:['Share my experience','என் அனுபவத்தைத் தெரிவியுங்கள்'],
  noReportsYet:['No reports yet. You can be the first.','இன்னும் அனுபவங்கள் இல்லை. நீங்கள் முதலில் தெரிவிக்கலாம்.'],
  reportThis:['Report this','இதைத் தெரிவியுங்கள்'],
  reportThisDone:['Thank you. We will check it.','நன்றி. நாங்கள் சரிபார்க்கிறோம்.'],
  oneUser:['A user','ஒரு பயனர்'],
  view:['View','பாருங்கள்'],
  loading:['Loading… please wait','ஏற்றுகிறது… காத்திருங்கள்'],
  tryAgain:['Try again','மீண்டும் முயற்சி செய்யுங்கள்'],
  goHome:['Go home','முகப்புக்குச் செல்லுங்கள்'],
  loadError:['No internet, or it is slow. Wait a little and try again.','இணையம் இல்லை அல்லது மெதுவாக உள்ளது. சிறிது காத்திருந்து மீண்டும் முயற்சி செய்யுங்கள்.'],
  noResults:['No service with this name. Try another name.','இந்தப் பெயரில் சேவை இல்லை. வேறு பெயரை முயற்சி செய்யுங்கள்.'],
  all:['All','எல்லாம்'],
  sortLabel:['Sort','வரிசைப்படுத்துங்கள்'],
  sortPopular:['Most searched first','அதிகம் தேடப்படுவது முதலில்'],
  sortAZ:['Name A–Z','பெயர் வரிசையில்'],
  disclaimerFull:[
    'This is not a government website. SevaiReady is only a help website — to know in advance which documents you need and what the official charge is. To apply, go to the official government site or an e-Sevai centre. You cannot pay here, and we never ask for Aadhaar, PAN or OTP. Charges are shown with their source and checked date — please verify once before you go.',
    'இது அரசு இணையதளம் அல்ல. SevaiReady ஒரு உதவி இணையதளம் மட்டுமே — என்ன ஆவணங்கள் வேண்டும், அதிகாரப்பூர்வ கட்டணம் எவ்வளவு என்பதை முன்கூட்டியே அறிய உதவுகிறது. விண்ணப்பிக்க அதிகாரப்பூர்வ அரசு தளத்துக்கு அல்லது e-Sevai மையத்துக்குச் செல்லுங்கள். இங்கே பணம் செலுத்த முடியாது; ஆதார், PAN அல்லது OTP நாங்கள் கேட்க மாட்டோம். கட்டணங்கள் ஆதாரத்துடனும் சரிபார்த்த நாளுடனும் கொடுக்கப்பட்டுள்ளன — செல்வதற்கு முன் ஒருமுறை சரிபார்த்துக் கொள்ளுங்கள்.'],
  disclaimerShort:['This is not a government website','இது அரசு இணையதளம் அல்ல'],
  secretWarning:['Do not type Aadhaar, PAN or OTP numbers here.','ஆதார், PAN அல்லது OTP எண்களை இங்கே எழுதாதீர்கள்.'],
  weNeverAsk:['We never ask for Aadhaar, PAN or OTP here.','ஆதார், PAN அல்லது OTP இங்கே நாங்கள் கேட்க மாட்டோம்.'],
  loginReason:['Log in first to save or track. It is free.','சேமிக்க அல்லது கண்காணிக்க முதலில் உள்நுழையுங்கள். இது இலவசம்.'],
  email:['Email','மின்னஞ்சல்'],
  password:['Password','கடவுச்சொல்'],
  yourName:['Your name','உங்கள் பெயர்'],
  showPw:['Show','காட்டுங்கள்'],
  hidePw:['Hide','மறைத்து வையுங்கள்'],
  pwRule:['At least 8 characters, and one number.','குறைந்தது 8 எழுத்துகள், ஒரு எண்ணும் வேண்டும்.'],
  noAccount:['No account?','கணக்கு இல்லையா?'],
  haveAccount:['Already have an account?','ஏற்கனவே கணக்கு உள்ளதா?'],
  required:['This is required.','இது கண்டிப்பாக வேண்டும்.'],
  wrongPw:['The password is not correct. Please try again.','கடவுச்சொல் சரியாக இல்லை. மீண்டும் முயற்சி செய்யுங்கள்.'],
  emailInvalid:['Please type a correct email.','சரியான மின்னஞ்சலை எழுதுங்கள்.'],
  pwShort:['The password needs at least 8 characters and one number.','கடவுச்சொல்லில் குறைந்தது 8 எழுத்துகளும் ஒரு எண்ணும் வேண்டும்.'],
  fixErrors:['Please fix these:','இவற்றைச் சரிசெய்யுங்கள்:'],
  welcome:['Hello','வணக்கம்'],
  followupDueTitle:['Follow up today','இன்று கேளுங்கள்'],
  followupToday:['ask today','இன்று கேட்க வேண்டும்'],
  daysLate:['days late — follow up today','நாட்கள் தாமதம் — இன்று கேளுங்கள்'],
  savedChecklists:['My saved checklists','என் சேமித்த பட்டியல்கள்'],
  myTrackers:['My application trackers','என் விண்ணப்பக் கண்காணிப்புகள்'],
  myReports:['My reports','என் அனுபவங்கள்'],
  accountData:['Account / Data','கணக்கு / தகவல்'],
  searchNewService:['Search a new service','புதிய சேவையைத் தேடுங்கள்'],
  addTracker:['Add a tracker','கண்காணிப்பைச் சேருங்கள்'],
  emptyDashboard:['Nothing here yet. Search a service and save its checklist.','இன்னும் இங்கே எதுவும் இல்லை. சேவையைத் தேடி அதன் பட்டியலைச் சேமியுங்கள்.'],
  noSaved:['You have not saved anything yet.','இன்னும் எதையும் சேமிக்கவில்லை.'],
  remove:['Remove','நீக்குங்கள்'],
  deleteWord:['Delete','அழியுங்கள்'],
  cancel:['Cancel','வேண்டாம்'],
  yesRemove:['Yes, remove it','ஆம், நீக்குங்கள்'],
  confirmRemoveChecklist:['Remove this saved checklist?','இந்தச் சேமித்த பட்டியலை நீக்கவா?'],
  removed:['Removed.','நீக்கப்பட்டது.'],
  editTitle:['Edit name','பெயரை மாற்றுங்கள்'],
  checklistTitle:['Checklist name','பட்டியலின் பெயர்'],
  savedOn:['Saved on','சேமித்த நாள்'],
  trackerListEmpty:['No trackers. When you apply, add it here.','கண்காணிப்புகள் இல்லை. விண்ணப்பித்த பிறகு இங்கே சேருங்கள்.'],
  filterDue:['Follow-up due','கேட்க வேண்டியது'],
  filterDone:['Completed','முடிந்தது'],
  appliedOn:['Applied on','விண்ணப்பித்த நாள்'],
  nextFollowup:['Next follow-up date','அடுத்து கேட்க வேண்டிய நாள்'],
  followupWord:['Follow-up','கேட்க வேண்டியது'],
  statusWord:['Status','நிலை'],
  titleWord:['Title','பெயர்'],
  serviceWord:['Service','சேவை'],
  selectService:['Select a service','சேவையைத் தேர்ந்தெடுங்கள்'],
  noService:['No service / other','சேவை இல்லை / வேறு'],
  officeName:['Centre / office name (optional)','மையம் / அலுவலகப் பெயர் (விருப்பம்)'],
  district:['District','மாவட்டம்'],
  referenceNo:['Receipt / application number (optional)','ரசீது / விண்ணப்ப எண் (விருப்பம்)'],
  noteWord:['Note (optional)','குறிப்பு (விருப்பம்)'],
  whereApplied:['Where did you apply?','எங்கே விண்ணப்பித்தீர்கள்?'],
  whereOnline:['Online','இணையவழி'],
  whereCentre:['e-Sevai centre','e-Sevai மையம்'],
  whereOffice:['Office','அலுவலகம்'],
  kindWord:['Kind','வகை'],
  kindApplication:['Application','விண்ணப்பம்'],
  kindComplaint:['Complaint','புகார்'],
  saveTracker:['Save','சேமியுங்கள்'],
  editWord:['Edit','மாற்றுங்கள்'],
  changeStatus:['Change status','நிலையை மாற்றுங்கள்'],
  history:['History','வரலாறு'],
  noHistory:['No history yet.','இன்னும் வரலாறு இல்லை.'],
  confirmDeleteTracker:['Delete this tracker?','இந்தக் கண்காணிப்பை அழிக்கவா?'],
  deleted:['Deleted.','அழிக்கப்பட்டது.'],
  updated:['Updated.','மாற்றப்பட்டது.'],
  reportsExplainer:['These are people’s experiences. They cannot be verified — user-reported, unverified. Trust the official charge.','இவை மக்கள் தெரிவித்த அனுபவங்கள். இவற்றைச் சரிபார்க்க முடியாது — மக்கள் தெரிவித்தது, சரிபார்க்கப்படவில்லை. அதிகாரப்பூர்வ கட்டணத்தை நம்புங்கள்.'],
  townSearch:['Search town / district','ஊர் / மாவட்டத்தைத் தேடுங்கள்'],
  prevPage:['Previous','முந்தையது'],
  nextPage:['Next','அடுத்தது'],
  pageWord:['Page','பக்கம்'],
  submitReportTitle:['Share your experience','உங்கள் அனுபவத்தைத் தெரிவியுங்கள்'],
  officeLabel:['Town of the centre (town only)','மையம் உள்ள ஊர் (ஊர் மட்டும்)'],
  experienceType:['What happened?','என்ன நடந்தது?'],
  expExtra:['Extra money was asked','கூடுதல் பணம் கேட்டார்கள்'],
  expExtraDoc:['Extra document was asked','கூடுதல் ஆவணம் கேட்டார்கள்'],
  expDelay:['It took many days','பல நாட்கள் ஆனது'],
  expGood:['It went smoothly','எளிதாக முடிந்தது'],
  expOther:['Other','வேறு'],
  daysTaken:['How many days did it take? (optional)','எத்தனை நாட்கள் ஆனது? (விருப்பம்)'],
  summaryWord:['What happened? Tell a little','என்ன நடந்தது? சிறிது தெரிவியுங்கள்'],
  summarySecret:['Do not type your name, phone, Aadhaar, PAN or OTP.','உங்கள் பெயர், தொலைபேசி எண், ஆதார், PAN அல்லது OTP எழுதாதீர்கள்.'],
  beforeSubmit:['We check first. Only then everyone can see it.','முதலில் நாங்கள் சரிபார்க்கிறோம். அதன் பிறகே எல்லோரும் பார்க்க முடியும்.'],
  submitReport:['Send report','அனுப்புங்கள்'],
  reportSent:['Report sent. It will be published after checking.','அனுப்பப்பட்டது. சரிபார்த்த பிறகு வெளியிடப்படும்.'],
  pendingWord:['We are checking','சரிபார்க்கிறோம்'],
  publishedWord:['Published','வெளியிடப்பட்டது'],
  rejectedWord:['Could not publish','வெளியிட முடியவில்லை'],
  reasonWord:['Reason','காரணம்'],
  confirmDeleteReport:['Delete this report?','இந்த அனுபவத்தை அழிக்கவா?'],
  accountTitle:['My account','என் கணக்கு'],
  languageWord:['Language / மொழி','Language / மொழி'],
  changePassword:['Change password','கடவுச்சொல்லை மாற்றுங்கள்'],
  currentPassword:['Current password','தற்போதைய கடவுச்சொல்'],
  newPassword:['New password','புதிய கடவுச்சொல்'],
  passwordChanged:['Password changed.','கடவுச்சொல் மாற்றப்பட்டது.'],
  downloadData:['Download my data','என் தகவலைப் பதிவிறக்குங்கள்'],
  downloadDataBody:['Saved checklists, trackers and reports come as one file.','சேமித்த பட்டியல்கள், கண்காணிப்புகள், அனுபவங்கள் எல்லாம் ஒரு கோப்பாக வரும்.'],
  downloadBtn:['Download','பதிவிறக்குங்கள்'],
  downloaded:['Downloaded.','பதிவிறக்கப்பட்டது.'],
  dangerZone:['Danger zone','ஆபத்துப் பகுதி'],
  deleteAccount:['Delete my account','என் கணக்கை அழியுங்கள்'],
  deleteAccountBody:['If you delete your account, saved checklists and trackers are gone.','கணக்கை அழித்தால், சேமித்த பட்டியல்களும் கண்காணிப்புகளும் நீங்கிவிடும்.'],
  deleteStep2:['To confirm, type your password.','உறுதி செய்ய, உங்கள் கடவுச்சொல்லை எழுதுங்கள்.'],
  yesDeleteAccount:['Yes, delete it','ஆம், அழியுங்கள்'],
  accountDeleted:['Account deleted.','கணக்கு அழிக்கப்பட்டது.'],
  helpTitle:['Help / Helplines','உதவி / உதவி எண்கள்'],
  helpExtraTitle:['If extra money is asked, what to do?','கூடுதல் பணம் கேட்டால் என்ன செய்ய வேண்டும்?'],
  helpExtra1:['Ask for a receipt.','ரசீதைக் கேளுங்கள்.'],
  helpExtra2:['Show the official charge.','அதிகாரப்பூர்வ கட்டணத்தைக் காட்டுங்கள்.'],
  helpExtra3:['Try another centre.','வேறு மையத்தில் பாருங்கள்.'],
  helpExtra4:['Write in the complaint register at the centre.','மையத்தில் உள்ள புகார்ப் பதிவேட்டில் எழுதுங்கள்.'],
  helpRejectTitle:['If a document is rejected, what to do?','ஆவணம் நிராகரிக்கப்பட்டால் என்ன செய்ய வேண்டும்?'],
  helpRejectBody:['Ask why, and get it in writing. Check that the name spelling is the same on every document. Fix it and go again.','ஏன் நிராகரித்தார்கள் என்று கேட்டு எழுதி வாங்குங்கள். பெயரின் எழுத்து எல்லா ஆவணங்களிலும் ஒரே மாதிரி உள்ளதா என்று பாருங்கள். சரிசெய்து மீண்டும் செல்லுங்கள்.'],
  helplinesTitle:['Helpline numbers','உதவி எண்கள்'],
  helplinesEmpty:['We are checking helpline numbers before adding them. Until then, write in the complaint register at the centre.','உதவி எண்களைச் சரிபார்த்த பிறகே சேர்க்கிறோம். அதுவரை மையத்தில் உள்ள புகார்ப் பதிவேட்டில் எழுதுங்கள்.'],
  aboutTitle:['About SevaiReady','SevaiReady பற்றி'],
  aboutBody:['SevaiReady by CodeQor — a website to get ready before going to the centre. You cannot apply or pay here.','SevaiReady — CodeQor உருவாக்கியது. மையத்துக்குச் செல்வதற்கு முன் தயாராக உதவும் இணையதளம். இங்கே விண்ணப்பிக்கவோ பணம் செலுத்தவோ முடியாது.'],
  notFound:['This page does not exist.','இந்தப் பக்கம் இல்லை.'],
  adminTitle:['Admin','நிர்வாகம்'],
  adminQueue:['Moderation queue','சரிபார்ப்புப் பட்டியல்'],
  adminServices:['Services','சேவைகள்'],
  adminUsers:['Users','பயனர்கள்'],
  adminStats:['Counts','எண்ணிக்கை'],
  approve:['Approve','ஒப்புதல் அளியுங்கள்'],
  reject:['Reject','நிராகரியுங்கள்'],
  rejectReason:['Reject reason (the user will see it)','நிராகரிப்பதற்கான காரணம் (பயனர் பார்ப்பார்)'],
  rejectConfirm:['Confirm reject','நிராகரிப்பை உறுதி செய்யுங்கள்'],
  queueEmpty:['The queue is empty. Everything is checked.','சரிபார்ப்புப் பட்டியல் காலியாக உள்ளது. எல்லாம் சரிபார்க்கப்பட்டது.'],
  statusFilter:['Status','நிலை'],
  feeTextEn:['Official charge — English','அதிகாரப்பூர்வ கட்டணம் — ஆங்கிலம்'],
  feeTextTa:['Official charge — Tamil','அதிகாரப்பூர்வ கட்டணம் — தமிழ்'],
  daysTextEn:['How many days — English','எத்தனை நாட்கள் — ஆங்கிலம்'],
  daysTextTa:['How many days — Tamil','எத்தனை நாட்கள் — தமிழ்'],
  sourceName:['Source name','ஆதாரத்தின் பெயர்'],
  sourceUrl:['Source link','ஆதார இணைப்பு'],
  officialUrl:['Official link','அதிகாரப்பூர்வ இணைப்பு'],
  verifiedDate:['Verified date','சரிபார்த்த நாள்'],
  activeWord:['Show (active)','காட்டுங்கள் (செயலில் உள்ளது)'],
  inactiveWord:['Hidden (inactive)','மறைக்கப்பட்டது (செயலில் இல்லை)'],
  staleWord:['Please check — old details','சரிபாருங்கள் — பழைய தகவல்'],
  roleWord:['Role','பொறுப்பு'],
  roleAdmin:['Admin','நிர்வாகி'],
  roleUser:['User','பயனர்'],
  joinedWord:['Joined','சேர்ந்த நாள்'],
  searchUsers:['Search users','பயனர்களைத் தேடுங்கள்'],
  searchServices:['Search services','சேவைகளைத் தேடுங்கள்'],
  closeWord:['Close','மூடுங்கள்'],
  printedOn:['Printed','அச்சிட்ட நாள்'],
  sessionExpired:['Please log in again.','மீண்டும் உள்நுழையுங்கள்.'],
  langChanged:['Language changed','மொழி மாற்றப்பட்டது'],
  wakeHint:['The first open, or opening after sleep, may take a little time. Please wait.','முதல் முறை திறக்கும்போதும், உறங்கிய பிறகு திறக்கும்போதும் சிறிது நேரம் ஆகலாம். காத்திருங்கள்.'],
  offlineNow:['No internet. Saved guides may open; saving or sending needs internet.','இணையம் இல்லை. சேமித்த வழிகாட்டிகள் திறக்கலாம்; சேமிக்க அல்லது அனுப்ப இணையம் வேண்டும்.'],
  trustNoGov:['Not a government website','அரசு இணையதளம் அல்ல'],
  trustNoPay:['No payment here','இங்கே பணம் செலுத்த முடியாது'],
  trustNoSecret:['We never ask for Aadhaar or OTP','ஆதார் அல்லது OTP நாங்கள் கேட்க மாட்டோம்'],
  trustGuest:['No login needed to browse','பார்க்க உள்நுழைவு தேவையில்லை'],
  privacyWord:['Privacy','தனியுரிமை'],
  termsWord:['Terms / Disclaimer','விதிகள் / பொறுப்பு மறுப்பு'],
  aboutWord:['About','பற்றி'],
  feedbackWord:['Feedback / Correction','கருத்து / திருத்தம்'],
  correctionBtn:['Tell us if this information is wrong','இந்தத் தகவல் தவறாக இருந்தால் தெரிவியுங்கள்'],
  feedbackTitle:['Send feedback / correction','கருத்து / திருத்தத்தை அனுப்புங்கள்'],
  feedbackIntro:['Wrong charge, wrong document, or a problem with the app — tell us here. No login is needed. This is not published.','தவறான கட்டணம், தவறான ஆவணம் அல்லது செயலியில் பிரச்சினை — இங்கே தெரிவியுங்கள். உள்நுழைவு தேவையில்லை. இது வெளியிடப்படாது.'],
  feedbackKind:['What is it about?','எதைப் பற்றியது?'],
  kindCorrection:['Wrong information / correction','தவறான தகவல் / திருத்தம்'],
  kindApp:['App problem','செயலிப் பிரச்சினை'],
  kindReport:['Problem with a report','அனுபவப் பதிவில் பிரச்சினை'],
  kindOther:['Other','வேறு'],
  feedbackMessage:['What is wrong / what do you need?','என்ன தவறு / என்ன வேண்டும்?'],
  feedbackEmail:['Email for a reply (optional)','பதிலுக்கான மின்னஞ்சல் (விருப்பம்)'],
  feedbackSend:['Send','அனுப்புங்கள்'],
  feedbackSent:['Feedback sent. Thank you! We will check and fix it.','கருத்து அனுப்பப்பட்டது. நன்றி! சரிபார்த்துச் சரிசெய்வோம்.'],
  centreTitle:['Find a nearby e-Sevai centre','அருகில் உள்ள e-Sevai மையத்தைக் கண்டறியுங்கள்'],
  centreBody:['Type your town or area. We will show centres on Google Maps.','உங்கள் ஊரையோ பகுதியையோ எழுதுங்கள். Google Maps-இல் மையங்களைக் காட்டுவோம்.'],
  centreArea:['Town / area / district','ஊர் / பகுதி / மாவட்டம்'],
  centreBtn:['See on Maps','Maps-இல் பாருங்கள்'],
  centreNote:['The list comes from Google Maps. Check that the centre is open before you go.','பட்டியல் Google Maps-இலிருந்து வருகிறது. செல்வதற்கு முன் மையம் திறந்துள்ளதா என்று பாருங்கள்.'],
  centreEmpty:['Please type your town or area.','உங்கள் ஊரையோ பகுதியையோ எழுதுங்கள்.'],
  copyLink:['Copy link','இணைப்பை நகலெடுங்கள்'],
  linkCopied:['Link copied','இணைப்பு நகலெடுக்கப்பட்டது'],
  feeMayChange:['Charges can change — check once on the official site before you go.','கட்டணங்கள் மாறலாம் — செல்வதற்கு முன் அதிகாரப்பூர்வ தளத்தில் ஒருமுறை பாருங்கள்.'],
  installTitle:['Keep it like an app on your phone','உங்கள் தொலைபேசியில் செயலியைப் போல வைத்துக் கொள்ளுங்கள்'],
  installBody:['Install it to open from your home screen. Guides you opened once can open without internet.','நிறுவினால் முகப்புத் திரையிலிருந்து திறக்கலாம். ஒருமுறை பார்த்த வழிகாட்டிகள் இணையம் இல்லாமலும் திறக்கும்.'],
  installBtn:['Install','நிறுவுங்கள்'],
  installSteps:['Open the browser menu (⋮) and choose the option to add this page to your home screen or install the app.','உலாவிப் பட்டியை (⋮) திறந்து, இந்தப் பக்கத்தை முகப்புத் திரையில் சேர்க்கும் அல்லது செயலியை நிறுவும் தேர்வைத் தேர்ந்தெடுங்கள்.'],
  nextStep:['What to do next','அடுத்து என்ன செய்ய வேண்டும்'],
  nextOverdue:['The follow-up date has passed. Go to the office or call, with your receipt or reference number.','கேட்க வேண்டிய நாள் கடந்துவிட்டது. ரசீது அல்லது குறிப்பு எண்ணுடன் அலுவலகத்துக்குச் செல்லுங்கள் அல்லது அழையுங்கள்.'],
  nextToday:['The follow-up is today. Take your receipt and go.','இன்றுதான் கேட்க வேண்டிய நாள். ரசீதை எடுத்துச் செல்லுங்கள்.'],
  nextNeedDoc:['Take the document they asked for to the office. Then update the status here.','கேட்ட ஆவணத்தை அலுவலகத்துக்கு எடுத்துச் செல்லுங்கள். பிறகு இங்கே நிலையை மாற்றுங்கள்.'],
  nextDone:['This is done. Keep the receipt safe.','இது முடிந்தது. ரசீதைப் பத்திரமாக வைத்துக் கொள்ளுங்கள்.'],
  nextWaiting:['Please wait. On the follow-up date, take your receipt and go.','காத்திருங்கள். கேட்க வேண்டிய நாளில் ரசீதை எடுத்துச் செல்லுங்கள்.'],
  officeMaps:['See the office on Maps','அலுவலகத்தை Maps-இல் பாருங்கள்'],
  adminFeedback:['Feedback','கருத்துகள்'],
  fbNew:['New','புதியது'],
  fbRead:['Read','படிக்கப்பட்டது'],
  fbResolved:['Resolved','சரிசெய்யப்பட்டது'],
  fbEmpty:['No feedback.','கருத்துகள் இல்லை.'],
  statUsers:['Users','பயனர்கள்'],
  statServices:['Services','சேவைகள்'],
  statActiveServices:['Active services','செயலில் உள்ள சேவைகள்'],
  statInactiveServices:['Hidden services','மறைக்கப்பட்ட சேவைகள்'],
  statCategories:['Categories','பிரிவுகள்'],
  statChecklists:['Saved checklists','சேமித்த பட்டியல்கள்'],
  statTrackers:['Trackers','கண்காணிப்புகள்'],
  statReports:['Reports','அனுபவங்கள்'],
  statPendingReports:['Reports to check','சரிபார்க்க வேண்டிய அனுபவங்கள்'],
  statApprovedReports:['Published reports','வெளியான அனுபவங்கள்'],
  statRejectedReports:['Rejected reports','நிராகரிக்கப்பட்ட அனுபவங்கள்'],
  statFeedback:['Feedback','கருத்துகள்'],
  statFeedbackNew:['New feedback','புதிய கருத்துகள்'],
  errValidation:['Please check what you typed and try again.','நீங்கள் எழுதியதைச் சரிபார்த்து மீண்டும் முயற்சி செய்யுங்கள்.'],
  errLoginRequired:['Please log in first.','முதலில் உள்நுழையுங்கள்.'],
  errAdminOnly:['Only an admin can do this.','நிர்வாகி மட்டுமே இதைச் செய்ய முடியும்.'],
  errRateLimited:['Too many tries. Please wait one minute.','மிக அதிகமான முயற்சிகள். ஒரு நிமிடம் காத்திருங்கள்.'],
  errEmailTaken:['This email is already registered. Please log in.','இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழையுங்கள்.'],
  errBadCredentials:['Email or password is wrong. Please check and try again.','மின்னஞ்சல் அல்லது கடவுச்சொல் தவறு. சரிபார்த்து மீண்டும் முயற்சி செய்யுங்கள்.'],
  errWrongPassword:['The password is wrong.','கடவுச்சொல் தவறு.'],
  errSecretWarning:['Do not type an Aadhaar, PAN or OTP number here. Remove that number and save again.','ஆதார், PAN அல்லது OTP எண்ணை இங்கே எழுதாதீர்கள். அந்த எண்ணை நீக்கிவிட்டு மீண்டும் சேமியுங்கள்.'],
  errNotFound:['This was not found.','இது கிடைக்கவில்லை.'],
  errFeeSource:['If you change the charge, the charge source link is required.','கட்டணத்தை மாற்றினால், கட்டண ஆதார இணைப்பு கண்டிப்பாக வேண்டும்.'],
  errServer:['There is a server problem. Please wait a little and try again.','சேவையகத்தில் பிரச்சினை உள்ளது. சிறிது காத்திருந்து மீண்டும் முயற்சி செய்யுங்கள்.']
};
var STATUS = {
  applied:['Applied','விண்ணப்பிக்கப்பட்டது'],
  in_process:['In process','நடந்து கொண்டிருக்கிறது'],
  need_document:['More document asked','கூடுதல் ஆவணம் கேட்டார்கள்'],
  approved:['Ready / Approved','தயார் / ஒப்புதல்'],
  rejected:['Rejected','நிராகரிக்கப்பட்டது'],
  completed:['Completed','முடிந்தது'],
  pending:['We are checking','சரிபார்க்கிறோம்']
};
var STATUS_CLASS = {applied:'badge-info',in_process:'badge-warning',need_document:'badge-danger',approved:'badge-success',rejected:'badge-danger',completed:'badge-primary',pending:'badge-warning'};
var LANGS = ['en','ta'];
var state = { lang:'en', user:null, route:{name:'home',params:{},query:{}}, categories:[], servicesCache:null };
function langIdx(){ return state.lang==='ta'?1:0; }
// Legacy preference from before the English/Tamil-only update: those
// users were reading Roman script, so it migrates to English.
function normalizeLang(value){ return value==='ta'?'ta':'en'; }
function t(key){ var v=STR[key]; return v?v[langIdx()]:key; }
function statusLabel(s){ var v=STATUS[s]; return v?v[langIdx()]:String(s||''); }
function pick(obj, base){
  if(!obj) return '';
  if(state.lang==='ta') return obj[base+'_ta']||obj[base+'_en']||'';
  return obj[base+'_en']||obj[base+'_ta']||'';
}
function pickBody(obj, base){ return pick(obj, base); }
// The other language's name, shown small under the main name.
function subNames(obj, base){
  if(!obj) return '';
  var main=pick(obj,base);
  var other=state.lang==='ta'?obj[base+'_en']:obj[base+'_ta'];
  return other && other!==main ? other : '';
}
// Charge/days/source text in the selected language.
function feeText(service){ return pick(service,'fee_text')||service.fee_text||''; }
function daysText(service){ return pick(service,'days_text')||service.days_text||''; }
function sourceNote(service){ return pick(service,'source_note')||service.source_note||''; }

/* ---------- icons (inline SVG line icons) ---------- */
var ICONS = {
  home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  search:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM16 16l5 5',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5A2.5 2.5 0 1 1 12 12v2M12 17h.01',
  back:'M15 5l-7 7 7 7',
  check:'M4 12.5l5 5L20 6.5',
  x:'M6 6l12 12M18 6L6 18',
  doc:'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  money:'M12 3v18M16 6.5c-.8-1-2.3-1.5-4-1.5-2.5 0-4 1.3-4 3 0 4.5 8 2.6 8 6 0 1.7-1.8 3-4 3-1.8 0-3.4-.7-4.2-1.8',
  alert:'M12 4L2.5 20h19zM12 10v4M12 17.5h.01',
  clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  list:'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  save:'M5 3h11l3 3v15H5zM8 3v5h8V3M8 21v-7h8v7',
  print:'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z',
  share:'M12 3v13M7 8l5-5 5 5M5 15v6h14v-6',
  volume:'M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  pause:'M8 5v14M16 5v14',
  stop:'M6 6h12v12H6z',
  play:'M7 4l13 8-13 8z',
  eye:'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff:'M3 3l18 18M10 6.2A9.5 9.5 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3 3.5M6.6 7.4A16.6 16.6 0 0 0 2 12s3.5 6 10 6c1.5 0 2.9-.3 4.1-.9',
  pin:'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  calendar:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  plus:'M12 5v14M5 12h14',
  edit:'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  download:'M12 3v12M7 10l5 5 5-5M4 21h16',
  external:'M14 4h6v6M20 4L11 13M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4',
  copy:'M9 9h11v11H9zM5 15H4V4h11v1',
  shield:'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
  settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
  logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  chat:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  flag:'M5 21V4h11l-2 4 2 4H5',
  chevron:'M9 6l6 6-6 6',
  card:'M3 6h18v12H3zM3 10h18M7 15h4',
  leaf:'M5 19C5 10 12 4 20 4c0 8-6 15-15 15zM5 19c3-6 7-9 11-11',
  book:'M5 3h13v18H5zM5 17h13',
  briefcase:'M3 8h18v11H3zM9 8V5h6v3M3 13h18',
  heart:'M12 20s-7-4.3-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.7-9 9-9 9z',
  people:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M16 4.6a3.5 3.5 0 0 1 0 6.3M17.5 15.3c2 .6 3.4 2.1 4 4.7',
  phone:'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z'
};
function icon(name, small){
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('class', small?'icon icon-sm':'icon');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');
  svg.setAttribute('stroke-width','2');
  svg.setAttribute('stroke-linecap','round');
  svg.setAttribute('stroke-linejoin','round');
  var path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d', ICONS[name]||ICONS.doc);
  svg.appendChild(path);
  return svg;
}
function categoryIcon(cat){
  var s=((cat&&cat.icon)||'')+' '+((cat&&cat.id)||'');
  if(/farm|agri|leaf|wheat/i.test(s)) return 'leaf';
  if(/student|educ|book|school/i.test(s)) return 'book';
  if(/job|work|brief/i.test(s)) return 'briefcase';
  if(/health|medic|heart/i.test(s)) return 'heart';
  if(/id|card|aadhaar/i.test(s)) return 'card';
  if(/family|people|women|child/i.test(s)) return 'people';
  if(/land|home|house|property/i.test(s)) return 'home';
  return 'doc';
}

/* ---------- DOM helpers ---------- */
function el(tag, cls, text){
  var n=document.createElement(tag);
  if(cls) n.className=cls;
  if(text!==undefined && text!==null) n.textContent=text;
  return n;
}
function add(parent){
  for(var i=1;i<arguments.length;i++){
    var c=arguments[i];
    if(c===null||c===undefined||c===false) continue;
    parent.appendChild(typeof c==='string'?document.createTextNode(c):c);
  }
  return parent;
}
function btn(label, iconName, cls, onClick){
  var b=el('button', cls||'btn');
  b.type='button';
  if(iconName) b.appendChild(icon(iconName));
  b.appendChild(el('span',null,label));
  if(onClick) b.addEventListener('click', onClick);
  return b;
}
function linkBtn(label, iconName, cls, href){
  var a=el('a', cls||'btn');
  a.href=href;
  if(iconName) a.appendChild(icon(iconName));
  a.appendChild(el('span',null,label));
  return a;
}
function badge(label, iconName, cls){
  var b=el('span','badge '+(cls||''));
  if(iconName) b.appendChild(icon(iconName,true));
  b.appendChild(el('span',null,label));
  return b;
}
function announce(msg){
  var live=document.getElementById('live-region');
  if(live){ live.textContent=''; setTimeout(function(){ live.textContent=msg; },30); }
}
var toastTimer=null;
function toast(msg, actionLabel, actionFn){
  var box=document.getElementById('toast');
  box.textContent='';
  box.appendChild(icon('check'));
  box.appendChild(el('span',null,msg));
  if(actionLabel && actionFn) box.appendChild(btn(actionLabel,null,'btn',function(){ hideToast(); actionFn(); }));
  box.appendChild(btn(t('closeWord'),'x','btn',hideToast));
  box.hidden=false;
  announce(msg);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(hideToast, 9000);
}
function hideToast(){ document.getElementById('toast').hidden=true; }
function banner(kind, iconName, text){
  var b=el('div','banner banner-'+kind);
  b.appendChild(icon(iconName||'alert'));
  b.appendChild(el('div',null,text));
  return b;
}
function loadingState(){
  var wrap=el('div');
  wrap.setAttribute('aria-busy','true');
  var p=el('p');
  var sp=el('span','spinner'); sp.setAttribute('aria-hidden','true');
  add(p, sp, ' '+t('loading'));
  wrap.appendChild(p);
  wrap.appendChild(el('p','wake-hint',t('wakeHint')));
  for(var i=0;i<3;i++) wrap.appendChild(el('div','skeleton'));
  return wrap;
}
function errorState(retryFn){
  var wrap=el('div');
  var offline = typeof navigator!=='undefined' && navigator.onLine===false;
  wrap.appendChild(banner('error','alert',offline?t('offlineNow'):t('loadError')));
  var row=el('div','row');
  row.appendChild(btn(t('tryAgain'),'check','btn',retryFn));
  row.appendChild(linkBtn(t('goHome'),'home','btn btn-secondary','#/'));
  wrap.appendChild(row);
  return wrap;
}
function emptyState(text, actionLabel, actionHref){
  var wrap=el('div','card empty-state');
  var p=el('p'); add(p, icon('search'), ' '+text);
  wrap.appendChild(p);
  if(actionLabel && actionHref) wrap.appendChild(linkBtn(actionLabel,'search','btn',actionHref));
  return wrap;
}
function backLink(href){
  var a=el('a','back-btn'); a.href=href||'#/';
  add(a, icon('back',true), el('span',null,t('back')));
  return a;
}
function confirmDialog(title, bodyText, confirmLabel, onConfirm){
  var root=document.getElementById('modal-root');
  var previouslyFocused=document.activeElement;
  root.textContent='';
  var backdrop=el('div','modal-backdrop');
  var modal=el('div','modal');
  modal.setAttribute('role','dialog'); modal.setAttribute('aria-modal','true'); modal.setAttribute('aria-label',title);
  modal.appendChild(el('h2',null,title));
  if(bodyText) modal.appendChild(el('p',null,bodyText));
  var actions=el('div','modal-actions');
  var cancelBtn=btn(t('cancel'),'back','btn btn-secondary',close);
  var confirmBtn=btn(confirmLabel,'trash','btn btn-danger',function(){ close(); onConfirm(); });
  add(actions, cancelBtn, confirmBtn);
  modal.appendChild(actions);
  backdrop.appendChild(modal);
  root.appendChild(backdrop);
  function close(){
    root.textContent='';
    document.removeEventListener('keydown',onKey);
    if(previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
  }
  function onKey(e){
    if(e.key==='Escape') close();
    if(e.key==='Tab'){
      var focusables=[cancelBtn,confirmBtn];
      var idx=focusables.indexOf(document.activeElement);
      e.preventDefault();
      var next=e.shiftKey?(idx<=0?focusables.length-1:idx-1):(idx===focusables.length-1?0:idx+1);
      focusables[next].focus();
    }
  }
  document.addEventListener('keydown',onKey);
  backdrop.addEventListener('click',function(e){ if(e.target===backdrop) close(); });
  cancelBtn.focus();
}

/* ---------- formatting ---------- */
var MONTHS_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var MONTHS_TA=['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'];
function fmtDate(value){
  if(!value) return '';
  var months=state.lang==='ta'?MONTHS_TA:MONTHS_EN;
  var d=new Date(value);
  if(isNaN(d.getTime())){
    var m=String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if(m) return Number(m[3])+' '+months[Number(m[2])-1]+' '+m[1];
    return String(value);
  }
  return d.getDate()+' '+months[d.getMonth()]+' '+d.getFullYear();
}
function todayStr(){
  var d=new Date();
  function p(n){ return (n<10?'0':'')+n; }
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
}
function daysBetween(fromStr, toStr){
  var a=new Date(fromStr+'T00:00:00'), b=new Date(toStr+'T00:00:00');
  return Math.round((b-a)/86400000);
}
function esc(v){ return v===null||v===undefined?'':String(v); }

var ERROR_KEYS={
  validation:'errValidation', bad_json:'errValidation', bad_link:'errValidation',
  bad_content_type:'errValidation', too_large:'errValidation',
  language_invalid:'errValidation', nothing_to_change:'errValidation',
  password_weak:'pwShort', password_required:'required',
  email_invalid:'emailInvalid', email_taken:'errEmailTaken',
  bad_credentials:'errBadCredentials', wrong_password:'errWrongPassword',
  login_required:'errLoginRequired', admin_only:'errAdminOnly',
  rate_limited:'errRateLimited', cross_origin:'errValidation',
  secret_warning:'errSecretWarning', fee_source_required:'errFeeSource',
  not_found_page:'notFound', not_found_service:'errNotFound',
  not_found_checklist:'errNotFound', not_found_tracker:'errNotFound',
  not_found_report:'errNotFound', not_found_feedback:'errNotFound',
  server_error:'errServer'
};
/* ---------- API ---------- */
function api(path, options){
  options=options||{};
  var init={method:options.method||'GET', credentials:'same-origin', headers:{}};
  if(options.body!==undefined){
    init.headers['Content-Type']='application/json';
    init.body=JSON.stringify(options.body);
  }
  return fetch(path, init).then(function(res){
    return res.text().then(function(text){
      var data=null;
      if(text){ try{ data=JSON.parse(text); }catch(e){ data=null; } }
      if(!res.ok){
        // Show the message in the selected language, by stable code.
        var code=data&&data.code;
        var key=ERROR_KEYS[code];
        var err=new Error(key?t(key):t('loadError'));
        err.status=res.status; err.data=data; err.code=code;
        throw err;
      }
      return data||{};
    });
  });
}
function setBusy(button, busy, busyLabel){
  if(!button) return;
  if(busy){
    button.dataset.label=button.textContent;
    button.disabled=true;
    button.textContent='';
    var sp=el('span','spinner'); sp.setAttribute('aria-hidden','true');
    add(button, sp, el('span',null,' '+(busyLabel||t('loading'))));
  }else{
    button.disabled=false;
    if(button.dataset.label) button.textContent=button.dataset.label;
  }
}

/* ---------- language ---------- */
function initLang(){
  var saved=null;
  try{ saved=localStorage.getItem('sevaiready_lang'); }catch(e){}
  if(saved==='en'||saved==='ta') state.lang=saved;
  else if(saved) state.lang=normalizeLang(saved); // legacy value -> English
  else if((navigator.language||'').toLowerCase().indexOf('ta')===0) state.lang='ta';
  else state.lang='en';
  try{ localStorage.setItem('sevaiready_lang',state.lang); }catch(e){}
  applyHtmlLang();
}
function applyHtmlLang(){
  document.documentElement.lang = state.lang==='ta'?'ta':'en';
  var skip=document.getElementById('skip-link');
  if(skip) skip.textContent=t('skip');
  var meta=document.querySelector('meta[name="description"]');
  if(meta) meta.setAttribute('content',t('metaDescription'));
}
function captureFormState(){
  var data={scroll:window.scrollY, fields:{}};
  var nodes=document.querySelectorAll('#main input, #main select, #main textarea');
  nodes.forEach(function(n,i){
    var key=n.id||((n.name||'field')+'-'+i);
    data.fields[key]={value:n.value, checked:n.checked};
  });
  return data;
}
function restoreFormState(data){
  if(!data) return;
  var nodes=document.querySelectorAll('#main input, #main select, #main textarea');
  nodes.forEach(function(n,i){
    var key=n.id||((n.name||'field')+'-'+i);
    var saved=data.fields[key];
    if(saved){
      if(n.type==='checkbox'||n.type==='radio') n.checked=!!saved.checked;
      else if(saved.value!==undefined && n.value!==saved.value) n.value=saved.value;
      n.dispatchEvent(new Event('change',{bubbles:true}));
    }
  });
  window.scrollTo(0,data.scroll||0);
}
function setLang(lang, fromAccount){
  lang=normalizeLang(lang);
  if(lang===state.lang && !fromAccount){ applyHtmlLang(); }
  var formState=captureFormState();
  state.lang=lang;
  try{ localStorage.setItem('sevaiready_lang',lang); }catch(e){}
  applyHtmlLang();
  announce(t('langChanged'));
  renderChrome();
  renderRoute().then(function(){ restoreFormState(formState); });
  if(state.user && !fromAccount){
    api('/api/auth/me',{method:'PATCH',body:{lang_pref:lang}}).then(function(d){
      if(d&&d.user) state.user=d.user;
    }).catch(function(){});
  }
}
function langToggle(){
  var wrap=el('div','lang-wrap');
  wrap.appendChild(el('span','lang-label',t('languageWord')));
  var group=el('div','lang-toggle');
  group.setAttribute('role','group'); group.setAttribute('aria-label',t('languageWord'));
  [['en','English'],['ta','தமிழ்']].forEach(function(pair){
    var b=el('button','lang-btn');
    b.type='button';
    b.setAttribute('aria-pressed', state.lang===pair[0]?'true':'false');
    if(state.lang===pair[0]) b.appendChild(icon('check',true));
    b.appendChild(el('span',null,pair[1]));
    b.addEventListener('click',function(){ setLang(pair[0]); });
    group.appendChild(b);
  });
  wrap.appendChild(group);
  return wrap;
}

/* ---------- chrome: header / footer / bottom nav ---------- */
function currentSection(){
  var n=state.route.name;
  if(n==='home') return 'home';
  if(n==='services'||n==='service') return 'services';
  if(n==='reports'||n==='report-new') return 'reports';
  if(n==='help'||n==='privacy'||n==='terms'||n==='about'||n==='feedback') return 'help';
  if(n.indexOf('my')===0||n==='account'||n==='dashboard') return 'my';
  return '';
}
function renderChrome(){
  var header=document.getElementById('app-header');
  header.textContent='';
  var inner=el('div','header-inner');
  var logo=el('a','logo'); logo.href='#/';
  logo.appendChild(el('span','logo-name','SevaiReady'));
  logo.appendChild(el('span','logo-by',t('byCodeQor')));
  inner.appendChild(logo);
  var nav=el('nav','top-nav');
  nav.setAttribute('aria-label',t('mainNav'));
  var section=currentSection();
  [['home','#/','home',t('home')],['services','#/services','search',t('allServices')],['reports','#/reports','chat',t('reports')],['help','#/help','help',t('help')]].forEach(function(item){
    var a=el('a'); a.href=item[1];
    if(section===item[0]) a.setAttribute('aria-current','page');
    add(a, icon(item[2],true), el('span',null,item[3]));
    nav.appendChild(a);
  });
  if(state.user && state.user.role==='admin'){
    var aa=el('a'); aa.href='#/admin';
    if(state.route.name.indexOf('admin')===0) aa.setAttribute('aria-current','page');
    add(aa, icon('shield',true), el('span',null,t('adminTitle')));
    nav.appendChild(aa);
  }
  inner.appendChild(nav);
  var actions=el('div','header-actions');
  if(state.user) actions.appendChild(linkBtn(t('myPage'),'user','btn btn-header','#/my'));
  else actions.appendChild(linkBtn(t('login'),'user','btn btn-header','#/login'));
  inner.appendChild(actions);
  inner.appendChild(langToggle());
  header.appendChild(inner);

  var footer=document.getElementById('app-footer');
  footer.textContent='';
  var finner=el('div','footer-inner');
  finner.appendChild(el('p',null,t('disclaimerShort')+' · '+t('brandLine')));
  var flinks=el('div','footer-links');
  flinks.appendChild(linkBtn(t('helpTitle'),'help','btn btn-secondary','#/help'));
  flinks.appendChild(linkBtn(t('allServices'),'list','btn btn-secondary','#/services'));
  flinks.appendChild(linkBtn(t('reports'),'chat','btn btn-secondary','#/reports'));
  flinks.appendChild(linkBtn(t('privacyWord'),'shield','btn btn-secondary','#/privacy'));
  flinks.appendChild(linkBtn(t('termsWord'),'doc','btn btn-secondary','#/terms'));
  flinks.appendChild(linkBtn(t('aboutWord'),'people','btn btn-secondary','#/about'));
  flinks.appendChild(linkBtn(t('feedbackWord'),'edit','btn btn-secondary','#/feedback'));
  finner.appendChild(flinks);
  finner.appendChild(langToggle());
  footer.appendChild(finner);

  var bottom=document.getElementById('bottom-nav');
  bottom.textContent='';
  [['home','#/','home',t('home')],['services','#/services','search',t('search')],['my', state.user?'#/my':'#/login','user',t('myPage')],['help','#/help','help',t('help')]].forEach(function(item){
    var a=el('a'); a.href=item[1];
    if(section===item[0]) a.setAttribute('aria-current','page');
    add(a, icon(item[2]), el('span',null,item[3]));
    bottom.appendChild(a);
  });
  applyHtmlLang();
}

/* ---------- pending action / return-to ---------- */
function setPending(pending){
  try{ sessionStorage.setItem('sevaiready_pending', JSON.stringify(pending)); }catch(e){}
}
function getPending(){
  try{ var v=sessionStorage.getItem('sevaiready_pending'); return v?JSON.parse(v):null; }catch(e){ return null; }
}
function clearPending(){ try{ sessionStorage.removeItem('sevaiready_pending'); }catch(e){} }
function requireLogin(pending){
  setPending(pending);
  location.hash='#/login';
}
function runPendingAfterAuth(){
  var pending=getPending();
  clearPending();
  if(!pending){ location.hash='#/my'; return; }
  if(pending.type==='save-checklist'){
    api('/api/me/checklists',{method:'POST',body:{service_slug:pending.slug,title_snapshot:pending.title,items:pending.items}}).then(function(){
      toast(t('saved'), t('myPage'), function(){ location.hash='#/my'; });
      location.hash='#/service/'+encodeURIComponent(pending.slug);
    }).catch(function(){
      toast(t('loadError'));
      location.hash='#/service/'+encodeURIComponent(pending.slug);
    });
    return;
  }
  if(pending.returnTo){ location.hash=pending.returnTo; return; }
  location.hash='#/my';
}

/* ---------- form helpers ---------- */
function fieldWrap(id, labelText, input, helpText){
  var wrap=el('div','field');
  var label=el('label',null,labelText);
  label.htmlFor=id;
  input.id=id;
  wrap.appendChild(label);
  wrap.appendChild(input);
  if(helpText) wrap.appendChild(el('p','help-text',helpText));
  var err=el('p','field-error'); err.id=id+'-error'; err.hidden=true;
  wrap.appendChild(err);
  return wrap;
}
function textInput(type, value, autocomplete){
  var input=el('input','input');
  input.type=type||'text';
  if(value!==undefined&&value!==null) input.value=value;
  if(autocomplete) input.autocomplete=autocomplete;
  return input;
}
function showFormErrors(form, errors){
  var old=form.querySelector('.form-errors');
  if(old) old.remove();
  form.querySelectorAll('.field-error').forEach(function(e){ e.hidden=true; e.textContent=''; });
  form.querySelectorAll('.input').forEach(function(n){ n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); });
  if(!errors.length) return;
  var box=el('div','banner banner-error form-errors');
  box.setAttribute('role','alert'); box.tabIndex=-1;
  box.appendChild(icon('alert'));
  var content=el('div');
  content.appendChild(el('strong',null,t('fixErrors')));
  var ul=el('ul');
  errors.forEach(function(err){
    var li=el('li');
    var a=el('a',null,err.message); a.href='#';
    a.addEventListener('click',function(e){ e.preventDefault(); var f=document.getElementById(err.id); if(f) f.focus(); });
    li.appendChild(a); ul.appendChild(li);
    var field=document.getElementById(err.id);
    var errEl=document.getElementById(err.id+'-error');
    if(field){ field.setAttribute('aria-invalid','true'); field.setAttribute('aria-describedby',err.id+'-error'); }
    if(errEl){ errEl.textContent=''; errEl.appendChild(icon('alert',true)); errEl.appendChild(el('span',null,err.message)); errEl.hidden=false; }
  });
  content.appendChild(ul);
  box.appendChild(content);
  form.insertBefore(box, form.firstChild);
  box.focus();
}
function passwordField(id, labelText, autocomplete, helpText){
  var input=textInput('password','',autocomplete||'current-password');
  var row=el('div','password-row');
  var toggle=btn(t('showPw'),'eye','btn btn-secondary',function(){
    var showing=input.type==='text';
    input.type=showing?'password':'text';
    toggle.textContent='';
    add(toggle, icon(showing?'eye':'eyeOff'), el('span',null,showing?t('showPw'):t('hidePw')));
    input.focus();
  });
  add(row, input, toggle);
  var wrap=el('div','field');
  var label=el('label',null,labelText); label.htmlFor=id; input.id=id;
  wrap.appendChild(label); wrap.appendChild(row);
  if(helpText) wrap.appendChild(el('p','help-text',helpText));
  var err=el('p','field-error'); err.id=id+'-error'; err.hidden=true;
  wrap.appendChild(err);
  return {wrap:wrap,input:input};
}
function secretWarningBanner(){
  return banner('warning','shield',t('secretWarning'));
}
function disclaimerCard(){
  var card=el('div','card');
  var h=el('h2'); add(h, icon('shield'), el('span',null,' '+t('disclaimerShort')));
  card.appendChild(h);
  card.appendChild(el('p',null,t('disclaimerFull')));
  return card;
}
function serviceSelect(id, selectedSlug, includeEmpty){
  var select=el('select','input'); select.id=id;
  if(includeEmpty){
    var empty=el('option',null,t('noService')); empty.value=''; select.appendChild(empty);
  }else{
    var ph=el('option',null,t('selectService')); ph.value=''; select.appendChild(ph);
  }
  return loadServices().then(function(services){
    services.forEach(function(s){
      var o=el('option',null,pick(s,'title'));
      o.value=s.slug;
      if(s.slug===selectedSlug) o.selected=true;
      select.appendChild(o);
    });
    return select;
  });
}
function loadServices(){
  if(state.servicesCache) return Promise.resolve(state.servicesCache);
  return api('/api/services').then(function(d){
    state.servicesCache=d.services||[];
    return state.servicesCache;
  });
}
function loadCategories(){
  if(state.categories.length) return Promise.resolve(state.categories);
  return api('/api/categories').then(function(d){
    state.categories=d.categories||[];
    return state.categories;
  });
}
function categoryLabel(catId){
  var found=null;
  state.categories.forEach(function(c){ if(c.id===catId) found=c; });
  return found?pick(found,'label'):esc(catId);
}

/* ---------- service card ---------- */
function serviceCard(service){
  var a=el('a','card service-card');
  a.href='#/service/'+encodeURIComponent(service.slug);
  var title=el('div','service-title');
  var catObj=null;
  state.categories.forEach(function(c){ if(c.id===service.category) catObj=c; });
  add(title, icon(categoryIcon(catObj||{id:service.category})), el('span',null,pick(service,'title')));
  a.appendChild(title);
  var sub=subNames(service,'title');
  if(sub) a.appendChild(el('div','service-sub',sub));
  var meta=el('div','meta-row');
  var docs=el('span'); add(docs, icon('list',true), el('span',null,(service.documents_count!==undefined?service.documents_count:'')+' '+t('papersNeeded')));
  meta.appendChild(docs);
  var feeVal=feeText(service);
  var fee=el('span'); add(fee, icon('money',true), el('span',null,feeVal?(feeVal.length>70?feeVal.slice(0,70)+'…':feeVal):t('chargeAsk')));
  meta.appendChild(fee);
  if(service.category){
    var cat=el('span'); add(cat, icon('pin',true), el('span',null,categoryLabel(service.category)));
    meta.appendChild(cat);
  }
  a.appendChild(meta);
  if(service.last_verified_at) a.appendChild(el('div','muted',t('checkedOn')+': '+fmtDate(service.last_verified_at)));
  var action=el('span','card-action');
  add(action, el('span',null,t('view')), icon('chevron',true));
  a.appendChild(action);
  return a;
}
function reportCard(report, showService){
  var card=el('article','card');
  var top=el('div','row');
  top.appendChild(badge(t('unverified'),'alert','badge-warning'));
  if(report.status) top.appendChild(badge(statusLabel(report.status), report.status==='approved'?'check':(report.status==='rejected'?'x':'clock'), STATUS_CLASS[report.status]||'badge-warning'));
  card.appendChild(top);
  if(showService && report.service_slug){
    var svc=null;
    (state.servicesCache||[]).forEach(function(s){ if(s.slug===report.service_slug) svc=s; });
    var h=el('h3',null,svc?pick(svc,'title'):report.service_slug);
    card.appendChild(h);
  }
  if(report.summary) card.appendChild(el('p',null,'“'+report.summary+'”'));
  var meta=[];
  if(report.office_label) meta.push(report.office_label);
  if(report.district) meta.push(report.district);
  if(report.created_at) meta.push(fmtDate(report.created_at));
  if(report.days_taken!==null&&report.days_taken!==undefined&&report.days_taken!=='') meta.push(report.days_taken+' '+t('daysTaken').replace(/\s*\(.*\)\s*/,''));
  if(report.experience_type) meta.push(experienceLabel(report.experience_type));
  card.appendChild(el('p','muted','— '+t('oneUser')+(meta.length?', '+meta.join(' · '):'')));
  return card;
}
function experienceLabel(type){
  var map={extra_money:'expExtra',extra_doc:'expExtraDoc',delay:'expDelay',good:'expGood',other:'expOther'};
  return map[type]?t(map[type]):esc(type);
}


/* ---------- real-world upgrade components ---------- */
function mapsSearchUrl(queryText){
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(queryText);
}
function centreFinderCard(idPrefix, presetArea){
  var card=el('section','centre-card no-print');
  var h=el('h2'); add(h, icon('pin'), el('span',null,' '+t('centreTitle')));
  card.appendChild(h);
  card.appendChild(el('p',null,t('centreBody')));
  var form=el('form','search-box'); form.noValidate=true;
  var input=textInput('search',presetArea||'');
  input.placeholder=t('centreArea');
  input.autocomplete='address-level2';
  var field=fieldWrap(idPrefix+'-area',t('centreArea'),input);
  field.style.flex='1 1 220px';
  var submit=btn(t('centreBtn'),'pin','btn'); submit.type='submit';
  add(form, field, submit);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var area=input.value.trim();
    if(!area){
      showFormErrors(form,[{id:idPrefix+'-area',message:t('centreEmpty')}]);
      input.focus();
      return;
    }
    showFormErrors(form,[]);
    window.open(mapsSearchUrl('e-Sevai CSC centre '+area+' Tamil Nadu'),'_blank','noopener');
  });
  card.appendChild(form);
  card.appendChild(el('p','muted',t('centreNote')));
  return card;
}
function trustStrip(){
  var strip=el('div','trust-strip');
  strip.setAttribute('aria-label',t('disclaimerShort'));
  [['shield','trustNoGov'],['money','trustNoPay'],['alert','trustNoSecret'],['check','trustGuest']].forEach(function(pair){
    var chip=el('span','trust-chip');
    add(chip, icon(pair[0],true), el('span',null,t(pair[1])));
    strip.appendChild(chip);
  });
  return strip;
}
var deferredInstallPrompt=null;
function installCard(){
  var card=el('section','card no-print');
  var h=el('h2'); add(h, icon('download'), el('span',null,' '+t('installTitle')));
  card.appendChild(h);
  card.appendChild(el('p',null,t('installBody')));
  if(deferredInstallPrompt){
    card.appendChild(btn(t('installBtn'),'download','btn',function(){
      var promptEvent=deferredInstallPrompt;
      deferredInstallPrompt=null;
      promptEvent.prompt();
      if(promptEvent.userChoice) promptEvent.userChoice.then(function(){ renderRoute(); });
    }));
  }else{
    card.appendChild(el('p','muted',t('installSteps')));
  }
  return card;
}
function copyTextWithFallback(text, doneMessage){
  function done(){ toast(doneMessage||t('copied')); }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(function(){ toast(t('copyFailed')); });
  }else{
    var area=el('textarea','input'); area.value=text; area.readOnly=true;
    area.setAttribute('aria-label',t('copyText'));
    document.getElementById('main').appendChild(area);
    area.focus(); area.select();
    toast(t('copyFailed'));
  }
}

/* ---------- trust pages: privacy / terms / about ---------- */
var LEGAL = {
  privacy:{title:'privacyWord',sections:[
    [['What we store','நாங்கள் என்ன சேமிக்கிறோம்?'],
     ['You can browse guides without logging in. If you create an account, we store your name, email, language, and the checklists, trackers, reports and feedback you save. Passwords are never stored as typed — only a secure hash.',
      'உள்நுழையாமல் வழிகாட்டிகளைப் பார்க்கலாம். கணக்கை உருவாக்கினால், உங்கள் பெயர், மின்னஞ்சல், மொழி, நீங்கள் சேமிக்கும் பட்டியல்கள், கண்காணிப்புகள், அனுபவங்கள், கருத்துகள் ஆகியவற்றைச் சேமிக்கிறோம். கடவுச்சொற்கள் எழுதியபடியே சேமிக்கப்படுவதில்லை — பாதுகாப்பான சுருக்கம் மட்டுமே சேமிக்கப்படுகிறது.']],
    [['What we never ask','நாங்கள் எதைக் கேட்கவே மாட்டோம்'],
     ['We never ask for Aadhaar, PAN, OTP, bank or card details, never submit applications, and never take payment. Phone, email or Aadhaar-like numbers typed into a report or feedback are removed before storage.',
      'ஆதார், PAN, OTP, வங்கி அல்லது அட்டை விவரங்களை நாங்கள் கேட்க மாட்டோம்; விண்ணப்பங்களை அனுப்ப மாட்டோம்; பணம் வாங்க மாட்டோம். அனுபவப் பதிவிலோ கருத்திலோ தவறாக எழுதப்பட்ட தொலைபேசி, மின்னஞ்சல் அல்லது ஆதார் போன்ற எண்கள் சேமிக்கப்படுவதற்கு முன் நீக்கப்படும்.']],
    [['Your data, your control','உங்கள் தகவல், உங்கள் கட்டுப்பாட்டில்'],
     ['From the Account page you can download your data and delete your account. Deleting removes checklists and trackers; published reports stay without your name; feedback stays without name or email. We use only a login cookie — no advertisements, and we do not sell tracking data.',
      'கணக்குப் பக்கத்திலிருந்து உங்கள் தகவலைப் பதிவிறக்கலாம், கணக்கை அழிக்கலாம். அழித்தால் பட்டியல்களும் கண்காணிப்புகளும் நீங்கும்; வெளியான அனுபவங்கள் பெயர் இல்லாமல் இருக்கும்; கருத்துகள் பெயரும் மின்னஞ்சலும் இல்லாமல் இருக்கும். உள்நுழைவுக்கான ஒரு குக்கீ மட்டுமே பயன்படுத்துகிறோம் — விளம்பரங்கள் இல்லை, கண்காணிப்புத் தகவலை விற்க மாட்டோம்.']],
    [['Saved on your phone','உங்கள் தொலைபேசியில் சேமிக்கப்படுவது'],
     ['Language, ticked documents and guides you opened stay on your phone so guides open offline. Account data is never cached on the phone.',
      'மொழி, குறியிட்ட ஆவணங்கள், நீங்கள் பார்த்த வழிகாட்டிகள் ஆகியவை உங்கள் தொலைபேசியிலேயே இருக்கும்; அதனால் வழிகாட்டிகள் இணையம் இல்லாமலும் திறக்கும். கணக்குத் தகவல் தொலைபேசியில் சேமிக்கப்படுவதில்லை.']]
  ]},
  terms:{title:'termsWord',sections:[
    [['This is not a government website','இது அரசு இணையதளம் அல்ல'],
     ['SevaiReady by CodeQor is only a help guide. To apply, go to the official government site or an e-Sevai centre. You cannot pay here.',
      'SevaiReady — CodeQor உருவாக்கியது — ஒரு உதவி வழிகாட்டி மட்டுமே. விண்ணப்பிக்க அதிகாரப்பூர்வ அரசு தளத்துக்கு அல்லது e-Sevai மையத்துக்குச் செல்லுங்கள். இங்கே பணம் செலுத்த முடியாது.']],
    [['Charges can change','கட்டணங்கள் மாறலாம்'],
     ['Every charge shows its source link and checked date. But charges and documents can change — check once on the official site before you go, and always take a receipt. If you spot a mistake, tell us through feedback and we will fix it.',
      'ஒவ்வொரு கட்டணத்துக்கும் ஆதார இணைப்பும் சரிபார்த்த நாளும் காட்டப்படும். ஆனால் கட்டணங்களும் ஆவணங்களும் மாறலாம் — செல்வதற்கு முன் அதிகாரப்பூர்வ தளத்தில் ஒருமுறை பாருங்கள், ரசீதைக் கண்டிப்பாக வாங்குங்கள். தவறு தெரிந்தால் கருத்துப் பகுதியில் தெரிவியுங்கள்; சரிசெய்வோம்.']],
    [['Community reports','மக்கள் அனுபவங்கள்'],
     ['Reports are what people told us, unverified. We check before publishing, but a report is not proof about any centre.',
      'அனுபவப் பதிவுகள் மக்கள் தெரிவித்தவை; சரிபார்க்கப்படாதவை. வெளியிடுவதற்கு முன் சரிபார்க்கிறோம், ஆனால் ஒரு பதிவு எந்த மையத்தைப் பற்றியும் ஆதாரம் அல்ல.']],
    [['Centre list','மையங்கள் பட்டியல்'],
     ['Finding a nearby centre takes you to a Google Maps search. The list is not ours; check that the centre is open before you go.',
      'அருகில் உள்ள மையத்தைத் தேடுவது உங்களை Google Maps தேடலுக்கு அழைத்துச் செல்லும். பட்டியல் எங்களுடையது அல்ல; செல்வதற்கு முன் மையம் திறந்துள்ளதா என்று பாருங்கள்.']]
  ]},
  about:{title:'aboutWord',sections:[
    [['What is SevaiReady?','SevaiReady என்றால் என்ன?'],
     ['SevaiReady exists to stop return trips for a missing document and extra money paid without knowing the official charge. Document checklists, the official charge with its source, steps and a follow-up tracker — in English and Tamil.',
      'ஆவணம் இல்லாமல் மையத்திலிருந்து திரும்பி வருவதையும், அதிகாரப்பூர்வ கட்டணம் தெரியாமல் கூடுதல் பணம் கொடுப்பதையும் தடுக்கவே SevaiReady உள்ளது. ஆவணப் பட்டியல்கள், ஆதாரத்துடன் அதிகாரப்பூர்வ கட்டணம், வழிமுறைகள், கேட்க வேண்டிய நாளைக் கண்காணிக்கும் வசதி — ஆங்கிலத்திலும் தமிழிலும்.']],
    [['Who made it?','யார் உருவாக்கினார்கள்?'],
     ['CodeQor — Sreejith’s brand. For feedback or corrections, use the feedback form; that is how to reach us.',
      'CodeQor — ஸ்ரீஜித்தின் பெயர். கருத்து அல்லது திருத்தம் இருந்தால் கருத்துப் படிவத்தில் அனுப்புங்கள்; எங்களைத் தொடர்பு கொள்ள அதுவே வழி.']]
  ]}
};
function legalText(pair){ return pair[langIdx()]||pair[0]||''; }
function screenLegal(main, key){
  main.appendChild(backLink('#/'));
  var wrap=el('div','reading legal');
  var page=LEGAL[key];
  wrap.appendChild(el('h1',null,t(page.title)));
  wrap.appendChild(trustStrip());
  page.sections.forEach(function(section){
    wrap.appendChild(el('h2',null,legalText(section[0])));
    wrap.appendChild(el('p',null,legalText(section[1])));
  });
  wrap.appendChild(disclaimerCard());
  var row=el('div','row no-print');
  row.appendChild(linkBtn(t('feedbackWord'),'edit','btn','#/feedback'));
  row.appendChild(linkBtn(t('allServices'),'list','btn btn-secondary','#/services'));
  wrap.appendChild(row);
  main.appendChild(wrap);
}
function screenFeedback(main, query){
  main.appendChild(backLink('#/'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,t('feedbackTitle')));
  wrap.appendChild(el('p','lead',t('feedbackIntro')));
  wrap.appendChild(secretWarningBanner());
  var form=el('form','card'); form.noValidate=true;
  form.appendChild(loadingState());
  wrap.appendChild(form);
  main.appendChild(wrap);
  return loadServices().catch(function(){ return []; }).then(function(services){
    form.textContent='';
    var kindField=el('fieldset','field');
    kindField.appendChild(el('legend',null,t('feedbackKind')));
    var presetKind=['correction','app_problem','report_problem','other'].indexOf(query.kind)>=0?query.kind:'correction';
    [['correction','kindCorrection'],['app_problem','kindApp'],['report_problem','kindReport'],['other','kindOther']].forEach(function(pair){
      var label=el('label','radio-card');
      var radio=el('input'); radio.type='radio'; radio.name='feedback-kind'; radio.value=pair[0];
      radio.checked=presetKind===pair[0];
      add(label,radio,el('span',null,t(pair[1])));
      kindField.appendChild(label);
    });
    form.appendChild(kindField);
    var serviceSel=el('select','input');
    var emptyOpt=el('option',null,t('noService')); emptyOpt.value=''; serviceSel.appendChild(emptyOpt);
    services.forEach(function(svc){
      var o=el('option',null,pick(svc,'title')); o.value=svc.slug;
      if(svc.slug===query.service) o.selected=true;
      serviceSel.appendChild(o);
    });
    form.appendChild(fieldWrap('feedback-service',t('serviceWord'),serviceSel));
    var messageInput=el('textarea','input'); messageInput.rows=5; messageInput.maxLength=1000;
    form.appendChild(fieldWrap('feedback-message',t('feedbackMessage'),messageInput,t('secretWarning')));
    var emailInput=textInput('email','','email');
    form.appendChild(fieldWrap('feedback-email',t('feedbackEmail'),emailInput));
    var submit=btn(t('feedbackSend'),'check','btn btn-block'); submit.type='submit';
    form.appendChild(submit);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var errors=[];
      if(messageInput.value.trim().length<3) errors.push({id:'feedback-message',message:t('required')});
      if(emailInput.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())){
        errors.push({id:'feedback-email',message:t('emailInvalid')});
      }
      showFormErrors(form,errors);
      if(errors.length) return;
      var chosen=form.querySelector('input[name="feedback-kind"]:checked');
      setBusy(submit,true);
      api('/api/feedback',{method:'POST',body:{
        kind:chosen?chosen.value:'other',
        service_slug:serviceSel.value||null,
        report_id:query.report||null,
        message:messageInput.value.trim(),
        contact_email:emailInput.value.trim()||null
      }}).then(function(){
        setBusy(submit,false);
        form.textContent='';
        form.appendChild(banner('success','check',t('feedbackSent')));
        var row=el('div','row');
        row.appendChild(linkBtn(t('goHome'),'home','btn','#/'));
        row.appendChild(linkBtn(t('allServices'),'list','btn btn-secondary','#/services'));
        form.appendChild(row);
        announce(t('feedbackSent'));
      }).catch(function(err){
        setBusy(submit,false);
        showFormErrors(form,[{id:'feedback-message',message:err.message||t('loadError')}]);
      });
    });
  });
}

/* ---------- screens: home / services ---------- */
function searchForm(initialQ, onSubmit){
  var form=el('form','search-box');
  form.setAttribute('role','search');
  var label=el('label','visually-hidden',t('search'));
  label.htmlFor='search-input';
  var input=textInput('search',initialQ||'');
  input.id='search-input';
  input.placeholder=t('searchPlaceholder');
  input.setAttribute('aria-label',t('search'));
  var submit=btn(t('search'),'search','btn');
  submit.type='submit';
  add(form, label, input, submit);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    onSubmit(input.value.trim());
  });
  return form;
}
function screenHome(main){
  var hero=el('section');
  hero.appendChild(el('h1',null,t('tagline')));
  hero.appendChild(el('p','lead',t('heroSub')));
  hero.appendChild(searchForm('',function(q){
    location.hash='#/services'+(q?'?q='+encodeURIComponent(q):'');
  }));
  hero.appendChild(trustStrip());
  main.appendChild(hero);
  var dynamic=el('div');
  dynamic.appendChild(loadingState());
  main.appendChild(dynamic);
  return Promise.all([loadCategories(), loadServices(), api('/api/stats').catch(function(){return null;})]).then(function(results){
    var categories=results[0], services=results[1], stats=results[2];
    dynamic.textContent='';
    dynamic.appendChild(el('h2',null,t('categories')));
    var chips=el('div','chips');
    categories.forEach(function(cat){
      var chip=linkBtn(pick(cat,'label')+((cat.count!==undefined?cat.count:cat.service_count)!==undefined?' ('+(cat.count!==undefined?cat.count:cat.service_count)+')':''), categoryIcon(cat), 'chip', '#/services?category='+encodeURIComponent(cat.id));
      chips.appendChild(chip);
    });
    chips.appendChild(linkBtn(t('all'),'list','chip','#/services'));
    dynamic.appendChild(chips);

    dynamic.appendChild(el('h2',null,t('popular')));
    if(!services.length) dynamic.appendChild(emptyState(t('noResults'),t('allServices'),'#/services'));
    var grid=el('div','grid grid-2 grid-3');
    services.slice(0,6).forEach(function(s){ grid.appendChild(serviceCard(s)); });
    dynamic.appendChild(grid);
    dynamic.appendChild(linkBtn(t('seeAllServices'),'list','btn btn-secondary btn-block','#/services'));

    if(stats){
      var statGrid=el('div','stat-grid');
      [[stats.services,t('servicesWord'),'doc','#/services'],[stats.categories,t('categoriesWord'),'list','#/services'],[stats.approved_reports,t('approvedReportsWord'),'chat','#/reports']].forEach(function(item){
        if(item[0]===undefined||item[0]===null) return;
        var card=el('a','card stat-card'); card.href=item[3];
        card.appendChild(icon(item[2]));
        card.appendChild(el('div','stat-num',String(item[0])));
        card.appendChild(el('div','stat-label',item[1]));
        statGrid.appendChild(card);
      });
      dynamic.appendChild(statGrid);
    }

    var how=el('section','card');
    how.appendChild(el('h2',null,t('howItWorks')));
    var ol=el('ol','steps');
    [t('how1'),t('how2'),t('how3')].forEach(function(step){ ol.appendChild(el('li',null,step)); });
    how.appendChild(ol);
    dynamic.appendChild(how);

    var red=el('section','redflag-card');
    var rh=el('h2'); add(rh, icon('alert'), el('span',null,t('extraMoney')));
    red.appendChild(rh);
    red.appendChild(el('p',null,t('extraMoneyBody')));
    red.appendChild(linkBtn(t('whatToDo'),'help','btn btn-secondary','#/help'));
    dynamic.appendChild(red);
    dynamic.appendChild(centreFinderCard('home-centre',''));
    dynamic.appendChild(installCard());
    dynamic.appendChild(disclaimerCard());
  }).catch(function(){
    dynamic.textContent='';
    dynamic.appendChild(errorState(function(){ renderRoute(); }));
  });
}
function screenServices(main, query){
  main.appendChild(backLink('#/'));
  var title=el('h1',null,t('allServices'));
  main.appendChild(title);
  var currentQ=query.q||'';
  var currentCat=query.category||query.cat||'';
  var sortMode='popular';
  main.appendChild(searchForm(currentQ,function(q){
    var params=[];
    if(q) params.push('q='+encodeURIComponent(q));
    if(currentCat) params.push('category='+encodeURIComponent(currentCat));
    location.hash='#/services'+(params.length?'?'+params.join('&'):'');
  }));
  var chipsWrap=el('div');
  main.appendChild(chipsWrap);
  var sortField=el('div','field');
  var sortLabel=el('label',null,t('sortLabel')); sortLabel.htmlFor='sort-select';
  var sortSelect=el('select','input'); sortSelect.id='sort-select';
  [['popular',t('sortPopular')],['az',t('sortAZ')]].forEach(function(pair){
    var o=el('option',null,pair[1]); o.value=pair[0]; sortSelect.appendChild(o);
  });
  add(sortField, sortLabel, sortSelect);
  main.appendChild(sortField);
  var results=el('div');
  results.appendChild(loadingState());
  main.appendChild(results);
  var loadedServices=[];
  function drawResults(){
    results.textContent='';
    var list=loadedServices.slice();
    if(sortMode==='az') list.sort(function(a,b){ return pick(a,'title').localeCompare(pick(b,'title')); });
    title.textContent=t('allServices')+' ('+list.length+')';
    if(!list.length){ results.appendChild(emptyState(t('noResults'),t('goHome'),'#/')); return; }
    var grid=el('div','grid grid-2 grid-3');
    list.forEach(function(s){ grid.appendChild(serviceCard(s)); });
    results.appendChild(grid);
  }
  sortSelect.addEventListener('change',function(){ sortMode=sortSelect.value; drawResults(); });
  function load(){
    results.textContent=''; results.appendChild(loadingState());
    var params=[];
    if(currentQ) params.push('q='+encodeURIComponent(currentQ));
    if(currentCat) params.push('category='+encodeURIComponent(currentCat));
    return Promise.all([loadCategories(), api('/api/services'+(params.length?'?'+params.join('&'):''))]).then(function(res){
      var categories=res[0];
      loadedServices=res[1].services||[];
      chipsWrap.textContent='';
      var chips=el('div','chips chips-scroll');
      var allChip=btn((!currentCat?'✓ ':'')+t('all'),'list','chip',function(){
        location.hash='#/services'+(currentQ?'?q='+encodeURIComponent(currentQ):'');
      });
      allChip.setAttribute('aria-pressed',!currentCat?'true':'false');
      chips.appendChild(allChip);
      categories.forEach(function(cat){
        var selected=currentCat===cat.id;
        var chip=btn((selected?'✓ ':'')+pick(cat,'label'),categoryIcon(cat),'chip',function(){
          var p=['category='+encodeURIComponent(cat.id)];
          if(currentQ) p.push('q='+encodeURIComponent(currentQ));
          location.hash='#/services?'+p.join('&');
        });
        chip.setAttribute('aria-pressed',selected?'true':'false');
        chips.appendChild(chip);
      });
      chipsWrap.appendChild(chips);
      drawResults();
    }).catch(function(){
      results.textContent='';
      results.appendChild(errorState(load));
    });
  }
  return load();
}

/* ---------- service detail ---------- */
function guestTicksKey(slug){ return 'sevaiready_ticks_'+slug; }
function loadGuestTicks(slug, count){
  try{
    var raw=localStorage.getItem(guestTicksKey(slug));
    var arr=raw?JSON.parse(raw):[];
    var out=[];
    for(var i=0;i<count;i++) out.push(!!arr[i]);
    return out;
  }catch(e){
    var empty=[]; for(var j=0;j<count;j++) empty.push(false); return empty;
  }
}
function saveGuestTicks(slug, ticks){
  try{ localStorage.setItem(guestTicksKey(slug), JSON.stringify(ticks)); }catch(e){}
}
function shareTextFor(service, documents, ticks){
  var lines=[];
  lines.push('SevaiReady: '+pick(service,'title'));
  if(feeText(service)) lines.push(t('officialCharge')+': '+feeText(service));
  lines.push(t('papersChecklist')+':');
  documents.forEach(function(doc,i){
    lines.push((ticks&&ticks[i]?'✓ ':'▢ ')+pick(doc,'name'));
  });
  lines.push(location.href);
  lines.push(t('disclaimerShort')+' — '+t('brandLine'));
  return lines.join('\n');
}
var speechState={utterance:null};
function stopSpeech(){
  if('speechSynthesis' in window) window.speechSynthesis.cancel();
  speechState.utterance=null;
  var bar=document.getElementById('speech-bar');
  bar.hidden=true; bar.textContent='';
}
function readAloud(text){
  if(!('speechSynthesis' in window)){
    toast(t('noSpeech'));
    return;
  }
  var voices=window.speechSynthesis.getVoices();
  var wantTa=state.lang==='ta';
  var voice=null;
  voices.forEach(function(v){
    if(wantTa && v.lang && v.lang.toLowerCase().indexOf('ta')===0) voice=v;
    if(!wantTa && v.lang && v.lang.toLowerCase().indexOf('en')===0 && !voice) voice=v;
  });
  if(voices.length && !voice){
    toast(t(wantTa?'noTamilVoice':'noEnglishVoice'));
    return;
  }
  stopSpeech();
  var utterance=new SpeechSynthesisUtterance(text);
  utterance.lang=wantTa?'ta-IN':'en-IN';
  if(voice) utterance.voice=voice;
  speechState.utterance=utterance;
  var bar=document.getElementById('speech-bar');
  bar.textContent='';
  bar.appendChild(icon('volume'));
  bar.appendChild(el('span',null,t('reading')));
  var pauseBtn=btn(t('pause'),'pause','btn btn-secondary',function(){
    if(window.speechSynthesis.paused){
      window.speechSynthesis.resume();
      pauseBtn.textContent=''; add(pauseBtn, icon('pause'), el('span',null,t('pause')));
      announce(t('reading'));
    }else{
      window.speechSynthesis.pause();
      pauseBtn.textContent=''; add(pauseBtn, icon('play'), el('span',null,t('resume')));
      announce(t('pause'));
    }
  });
  var stopBtn=btn(t('stop'),'stop','btn btn-danger-outline',function(){
    stopSpeech(); announce(t('stop'));
  });
  add(bar, pauseBtn, stopBtn);
  bar.hidden=false;
  utterance.onend=function(){ stopSpeech(); };
  utterance.onerror=function(){ stopSpeech(); };
  window.speechSynthesis.speak(utterance);
  announce(t('reading'));
}
function screenService(main, slug){
  var topRow=el('div','row');
  topRow.appendChild(backLink('#/services'));
  main.appendChild(topRow);
  var wrap=el('div','reading');
  wrap.appendChild(loadingState());
  main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return Promise.all([loadCategories(), api('/api/services/'+encodeURIComponent(slug))]).then(function(res){
      var service=res[1].service||res[1];
      renderServiceDetail(wrap, service);
    }).catch(function(err){
      wrap.textContent='';
      if(err.status===404){
        wrap.appendChild(emptyState(t('notFound'),t('goHome'),'#/'));
        wrap.appendChild(searchForm('',function(q){ location.hash='#/services?q='+encodeURIComponent(q); }));
      }else{
        wrap.appendChild(errorState(load));
      }
    });
  }
  return load();
}
function renderServiceDetail(wrap, service){
  wrap.textContent='';
  var documents=service.documents||[];
  var steps=service.steps||[];
  var mistakes=service.mistakes||[];
  var ticks=loadGuestTicks(service.slug, documents.length);

  var printHead=el('div','print-only');
  printHead.appendChild(el('p',null,t('brandLine')+' — '+t('tagline')));
  printHead.appendChild(el('p',null,t('printedOn')+': '+fmtDate(todayStr())));
  wrap.appendChild(printHead);

  var titleRow=el('div','row');
  var h1=el('h1',null,pick(service,'title'));
  titleRow.appendChild(h1);
  titleRow.appendChild(el('span','spacer'));
  var readBtnTop=btn(t('readAloud'),'volume','btn btn-secondary no-print',function(){ speakService(); });
  titleRow.appendChild(readBtnTop);
  wrap.appendChild(titleRow);
  var sub=subNames(service,'title');
  if(sub) wrap.appendChild(el('p','muted',sub));
  var metaRow=el('div','row');
  if(service.category) metaRow.appendChild(badge(categoryLabel(service.category),'doc','badge-primary'));
  var whereText=pickBody(service,'where')||service.where_text||t('centreLine');
  var whereBadge=badge(whereText,'pin','');
  metaRow.appendChild(whereBadge);
  if(daysText(service)) metaRow.appendChild(badge(t('daysWord')+': '+daysText(service),'clock','badge-info'));
  wrap.appendChild(metaRow);

  var chargeRed=el('div','charge-redflag');
  var charge=el('section','charge-card');
  var chargeLabel=el('div','charge-label');
  add(chargeLabel, icon('money',true), el('span',null,t('officialCharge')));
  charge.appendChild(chargeLabel);
  charge.appendChild(el('div','charge-amount'+(feeText(service).length>30?' charge-amount-long':''),feeText(service)||t('chargeAsk')));
  if(feeText(service)) charge.appendChild(el('p',null,t('thisIsOfficial')));
  else charge.appendChild(el('p',null,t('chargeNotVerified')));
  var sourceName=sourceNote(service)||service.source_name||'';
  var sourceUrl=service.fee_source_url||service.source_url||'';
  if(sourceName||sourceUrl){
    var sourceP=el('p','muted');
    sourceP.appendChild(el('span',null,t('source')+': '+(sourceName||sourceUrl)+' '));
    if(sourceUrl){
      var sl=el('a',null,t('view')); sl.href=sourceUrl; sl.target='_blank'; sl.rel='noopener';
      var hidden=el('span','visually-hidden',' ('+t('newTab')+')');
      sl.appendChild(hidden);
      sourceP.appendChild(sl);
    }
    charge.appendChild(sourceP);
  }
  if(service.last_verified_at) charge.appendChild(el('p','muted',t('checkedOn')+': '+fmtDate(service.last_verified_at)));
  else charge.appendChild(el('p','muted',t('chargeNotVerified')));
  if(!service.last_verified_at || isStale(service.last_verified_at)){
    charge.appendChild(banner('warning','alert',t('feeMayChange')));
  }
  charge.appendChild(el('p',null,t('receiptLine')));
  chargeRed.appendChild(charge);

  var red=el('section','redflag-card');
  var rh=el('h2'); add(rh, icon('alert'), el('span',null,t('extraMoney')));
  red.appendChild(rh);
  red.appendChild(el('p',null,service.red_flag_text||t('extraMoneyBody')));
  red.appendChild(linkBtn(t('whatToDo'),'help','btn btn-secondary no-print','#/help'));
  chargeRed.appendChild(red);
  wrap.appendChild(chargeRed);

  wrap.appendChild(el('h2',null,t('papersChecklist')));
  var progressWrap=el('div','progress-wrap');
  var progressText=el('div','progress-text');
  progressText.setAttribute('aria-live','polite');
  var track=el('div','progress-track');
  track.setAttribute('role','progressbar');
  track.setAttribute('aria-valuemin','0');
  track.setAttribute('aria-valuemax',String(documents.length));
  var fill=el('div','progress-fill');
  track.appendChild(fill);
  add(progressWrap, progressText, track);
  wrap.appendChild(progressWrap);
  wrap.appendChild(el('p',null,t('tickReady')));
  var docList=el('div');
  var allReadyCard=banner('success','check',t('allReady'));
  allReadyCard.hidden=true;
  function updateProgress(announceIt){
    var done=ticks.filter(Boolean).length;
    progressText.textContent=done+' / '+documents.length+' '+t('ofReady');
    fill.style.width=(documents.length?Math.round(done/documents.length*100):0)+'%';
    track.setAttribute('aria-valuenow',String(done));
    track.setAttribute('aria-valuetext',done+' / '+documents.length+' '+t('ofReady'));
    allReadyCard.hidden=!(documents.length&&done===documents.length);
    if(announceIt) announce(done+' / '+documents.length+' '+t('ofReady'));
  }
  documents.forEach(function(doc,i){
    var row=el('label','doc-row'+(ticks[i]?' checked':''));
    var checkbox=el('input');
    checkbox.type='checkbox';
    checkbox.checked=!!ticks[i];
    checkbox.id='doc-'+i;
    checkbox.setAttribute('aria-label',pick(doc,'name'));
    var body=el('span');
    body.appendChild(el('span','doc-name',pick(doc,'name')));
    var docSub=subNames(doc,'name');
    if(docSub) body.appendChild(el('div','muted small',docSub));
    var note=pickBody(doc,'note');
    if(note) body.appendChild(el('div','doc-note',note));
    body.appendChild(badge(doc.is_mandatory?t('mandatory'):t('optional'), doc.is_mandatory?'alert':'check', doc.is_mandatory?'badge-warning':'badge-primary'));
    var readyWord=el('span','ready-word');
    add(readyWord, icon('check',true), el('span',null,t('ready')));
    readyWord.hidden=!ticks[i];
    add(row, checkbox, body, readyWord);
    checkbox.addEventListener('change',function(){
      ticks[i]=checkbox.checked;
      row.classList.toggle('checked',checkbox.checked);
      readyWord.hidden=!checkbox.checked;
      saveGuestTicks(service.slug,ticks);
      updateProgress(true);
    });
    docList.appendChild(row);
  });
  if(!documents.length) docList.appendChild(emptyState(t('noResults'),t('allServices'),'#/services'));
  wrap.appendChild(docList);
  wrap.appendChild(allReadyCard);
  updateProgress(false);

  function currentItems(){
    return documents.map(function(doc,i){
      return {label:pick(doc,'name'), mandatory:!!doc.is_mandatory, done:!!ticks[i]};
    });
  }
  var actions=el('div','action-grid no-print');
  var saveBtn=btn(t('save'),'save','btn',function(){
    var pending={type:'save-checklist',slug:service.slug,title:pick(service,'title'),items:currentItems(),returnTo:'#/service/'+service.slug};
    if(!state.user){ requireLogin(pending); return; }
    setBusy(saveBtn,true);
    api('/api/me/checklists',{method:'POST',body:{service_slug:service.slug,title_snapshot:pending.title,items:pending.items}}).then(function(){
      setBusy(saveBtn,false);
      toast(t('saved'),t('myPage'),function(){ location.hash='#/my'; });
    }).catch(function(err){
      setBusy(saveBtn,false);
      if(err.status===401){ state.user=null; renderChrome(); requireLogin(pending); }
      else toast(err.message||t('loadError'));
    });
  });
  var printBtn=btn(t('print'),'print','btn btn-secondary',function(){ window.print(); });
  var shareBtn=btn(t('share'),'share','btn btn-secondary',function(){
    var text=shareTextFor(service,documents,ticks);
    if(navigator.share){
      navigator.share({title:'SevaiReady: '+pick(service,'title'),text:text,url:location.href}).catch(function(){});
    }else{
      copyShareText(text);
    }
  });
  var waBtn=el('a','btn btn-secondary');
  waBtn.href='https://wa.me/?text='+encodeURIComponent(shareTextFor(service,documents,ticks));
  waBtn.target='_blank'; waBtn.rel='noopener';
  add(waBtn, icon('chat'), el('span',null,t('shareWhatsApp')));
  var copyBtn=btn(t('copyText'),'copy','btn btn-secondary',function(){
    copyShareText(shareTextFor(service,documents,ticks));
  });
  var copyLinkBtn=btn(t('copyLink'),'copy','btn btn-secondary',function(){
    copyTextWithFallback(location.href,t('linkCopied'));
  });
  var readBtn=btn(t('readAloud'),'volume','btn btn-secondary',function(){ speakService(); });
  add(actions, saveBtn, printBtn, shareBtn, waBtn, copyBtn, copyLinkBtn, readBtn);
  // WhatsApp text must reflect the ticks as they are NOW, not at page load.
  function refreshShareLinks(){
    waBtn.href='https://wa.me/?text='+encodeURIComponent(shareTextFor(service,documents,ticks));
  }
  refreshShareLinks();
  docList.addEventListener('change',refreshShareLinks);
  wrap.appendChild(actions);
  var copyFallback=el('div','field no-print');
  copyFallback.hidden=true;
  var copyLabel=el('label',null,t('copyText')); copyLabel.htmlFor='share-text-fallback';
  var copyArea=el('textarea','input'); copyArea.id='share-text-fallback'; copyArea.readOnly=true;
  add(copyFallback, copyLabel, copyArea);
  wrap.appendChild(copyFallback);
  function copyShareText(text){
    function fallback(){
      copyArea.value=text;
      copyFallback.hidden=false;
      copyArea.focus(); copyArea.select();
      toast(t('copyFailed'));
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ toast(t('copied')); }).catch(fallback);
    }else fallback();
  }
  function speakService(){
    var parts=[];
    parts.push(pick(service,'title')+'.');
    if(feeText(service)) parts.push(t('officialCharge')+': '+feeText(service)+'.');
    parts.push(t('papersChecklist')+'.');
    documents.forEach(function(doc,i){
      parts.push(pick(doc,'name')+(ticks[i]?' — '+t('ready'):'')+'.');
    });
    parts.push(t('extraMoney')+' '+t('extraMoneyBody'));
    readAloud(parts.join(' '));
  }

  if(steps.length){
    wrap.appendChild(el('h2',null,t('stepsTitle')));
    var ol=el('ol','steps');
    steps.forEach(function(step){ ol.appendChild(el('li',null,pickBody(step,'text')||pick(step,'text'))); });
    wrap.appendChild(ol);
  }
  if(mistakes.length){
    wrap.appendChild(el('h2',null,t('mistakesTitle')));
    var ul=el('ul','mistakes');
    mistakes.forEach(function(m){
      var li=el('li');
      add(li, icon('x',true), el('span',null,' '+(pickBody(m,'text')||pick(m,'text'))));
      ul.appendChild(li);
    });
    wrap.appendChild(ul);
  }

  var whereCard=el('section','card');
  whereCard.appendChild(el('h2',null,t('whereHow')));
  var whoText=pickBody(service,'who');
  if(whoText) whereCard.appendChild(el('p',null,whoText));
  whereCard.appendChild(el('p',null,whereText));
  var officialUrl=service.official_url||service.apply_url||service.official_link||'';
  if(officialUrl){
    var officialBtn=el('a','btn btn-block no-print');
    officialBtn.href=officialUrl; officialBtn.target='_blank'; officialBtn.rel='noopener';
    add(officialBtn, icon('external'), el('span',null,t('officialSiteBtn')), el('span','visually-hidden',' ('+t('officialSiteNote')+' '+t('newTab')+')'));
    whereCard.appendChild(officialBtn);
    whereCard.appendChild(el('p','muted',t('officialSiteNote')));
    var urlPrint=el('p','print-only',officialUrl);
    whereCard.appendChild(urlPrint);
  }
  var trackBtn=btn(t('trackBtn'),'check','btn btn-secondary btn-block no-print',function(){
    var target='#/my/trackers/new?service='+encodeURIComponent(service.slug);
    if(!state.user) requireLogin({type:'return',returnTo:target});
    else location.hash=target;
  });
  whereCard.appendChild(trackBtn);
  wrap.appendChild(whereCard);
  wrap.appendChild(centreFinderCard('service-centre',''));
  var correctionRow=el('div','row no-print');
  correctionRow.appendChild(linkBtn(t('correctionBtn'),'flag','btn btn-secondary',
    '#/feedback?kind=correction&service='+encodeURIComponent(service.slug)));
  wrap.appendChild(correctionRow);

  var reportsSection=el('section','no-print');
  reportsSection.appendChild(el('h2',null,t('communityReports')));
  var reportsWrap=el('div');
  reportsWrap.appendChild(loadingState());
  reportsSection.appendChild(reportsWrap);
  var reportActions=el('div','row');
  reportActions.appendChild(linkBtn(t('seeAllReports'),'chat','btn btn-secondary','#/reports?service='+encodeURIComponent(service.slug)));
  var writeBtn=btn(t('myExperience'),'edit','btn',function(){
    var target='#/reports/new?service='+encodeURIComponent(service.slug);
    if(!state.user) requireLogin({type:'return',returnTo:target});
    else location.hash=target;
  });
  reportActions.appendChild(writeBtn);
  reportsSection.appendChild(reportActions);
  wrap.appendChild(reportsSection);
  api('/api/reports?service='+encodeURIComponent(service.slug)+'&limit=5').then(function(d){
    reportsWrap.textContent='';
    var reports=d.reports||[];
    if(!reports.length){ reportsWrap.appendChild(emptyState(t('noReportsYet'),null,null)); return; }
    reports.forEach(function(report){
      var card=reportCard(report,false);
      card.appendChild(linkBtn(t('reportThis'),'flag','link-btn',
        '#/feedback?kind=report_problem&report='+encodeURIComponent(report.id)+(report.service_slug?'&service='+encodeURIComponent(report.service_slug):'')));
      reportsWrap.appendChild(card);
    });
  }).catch(function(){
    reportsWrap.textContent='';
    reportsWrap.appendChild(errorState(function(){ renderRoute(); }));
  });

  wrap.appendChild(disclaimerCard());
}

/* ---------- auth ---------- */
function afterAuth(user){
  state.user=user;
  if(user && user.lang_pref && normalizeLang(user.lang_pref)!==state.lang){
    state.lang=normalizeLang(user.lang_pref);
    try{ localStorage.setItem('sevaiready_lang',state.lang); }catch(e){}
    applyHtmlLang();
  }
  renderChrome();
  runPendingAfterAuth();
}
function screenLogin(main){
  main.appendChild(backLink('#/'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,t('login')));
  wrap.appendChild(el('p','lead',t('loginReason')));
  var form=el('form'); form.noValidate=true;
  var emailInput=textInput('email','','email');
  form.appendChild(fieldWrap('login-email',t('email'),emailInput));
  var pw=passwordField('login-password',t('password'),'current-password');
  form.appendChild(pw.wrap);
  var submit=btn(t('login'),'user','btn btn-block');
  submit.type='submit';
  form.appendChild(submit);
  form.appendChild(banner('info','shield',t('weNeverAsk')));
  var regRow=el('p');
  add(regRow, el('span',null,t('noAccount')+' '), linkBtn(t('register'),'plus','link-btn','#/register'));
  form.appendChild(regRow);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var errors=[];
    if(!emailInput.value.trim()) errors.push({id:'login-email',message:t('required')});
    else if(emailInput.value.indexOf('@')<1) errors.push({id:'login-email',message:t('emailInvalid')});
    if(!pw.input.value) errors.push({id:'login-password',message:t('required')});
    showFormErrors(form,errors);
    if(errors.length) return;
    setBusy(submit,true);
    api('/api/auth/login',{method:'POST',body:{email:emailInput.value.trim(),password:pw.input.value}}).then(function(d){
      setBusy(submit,false);
      var user=d.user||d;
      if(user&&user.id) afterAuth(user);
      else return api('/api/auth/me').then(function(me){ afterAuth(me.user); });
    }).catch(function(err){
      setBusy(submit,false);
      pw.input.value='';
      showFormErrors(form,[{id:'login-password',message:err.status===401?t('wrongPw'):(err.message||t('loadError'))}]);
    });
  });
  wrap.appendChild(form);
  main.appendChild(wrap);
}
function screenRegister(main){
  main.appendChild(backLink('#/login'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,t('register')));
  wrap.appendChild(el('p','lead',t('loginReason')));
  var form=el('form'); form.noValidate=true;
  var nameInput=textInput('text','','name');
  form.appendChild(fieldWrap('register-name',t('yourName'),nameInput));
  var emailInput=textInput('email','','email');
  form.appendChild(fieldWrap('register-email',t('email'),emailInput));
  var pw=passwordField('register-password',t('password'),'new-password',t('pwRule'));
  form.appendChild(pw.wrap);
  var langField=el('fieldset','field');
  langField.appendChild(el('legend',null,t('languageWord')));
  [['en','English'],['ta','தமிழ்']].forEach(function(pair){
    var label=el('label','radio-card');
    var radio=el('input'); radio.type='radio'; radio.name='register-lang'; radio.value=pair[0];
    radio.checked=state.lang===pair[0];
    add(label, radio, el('span',null,pair[1]));
    langField.appendChild(label);
  });
  form.appendChild(langField);
  var submit=btn(t('register'),'plus','btn btn-block');
  submit.type='submit';
  form.appendChild(submit);
  form.appendChild(banner('info','shield',t('weNeverAsk')));
  var loginRow=el('p');
  add(loginRow, el('span',null,t('haveAccount')+' '), linkBtn(t('login'),'user','link-btn','#/login'));
  form.appendChild(loginRow);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var errors=[];
    if(!nameInput.value.trim()) errors.push({id:'register-name',message:t('required')});
    if(!emailInput.value.trim()) errors.push({id:'register-email',message:t('required')});
    else if(emailInput.value.indexOf('@')<1) errors.push({id:'register-email',message:t('emailInvalid')});
    if(pw.input.value.length<8||!/\d/.test(pw.input.value)) errors.push({id:'register-password',message:t('pwShort')});
    showFormErrors(form,errors);
    if(errors.length) return;
    var chosen=form.querySelector('input[name="register-lang"]:checked');
    setBusy(submit,true);
    api('/api/auth/register',{method:'POST',body:{name:nameInput.value.trim(),email:emailInput.value.trim(),password:pw.input.value,lang_pref:chosen?chosen.value:state.lang}}).then(function(d){
      setBusy(submit,false);
      var user=d.user||d;
      if(user&&user.id) afterAuth(user);
      else return api('/api/auth/me').then(function(me){ afterAuth(me.user); });
    }).catch(function(err){
      setBusy(submit,false);
      showFormErrors(form,[{id:'register-email',message:err.message||t('loadError')}]);
    });
  });
  wrap.appendChild(form);
  main.appendChild(wrap);
}
function doLogout(){
  api('/api/auth/logout',{method:'POST',body:{}}).catch(function(){}).then(function(){
    state.user=null;
    renderChrome();
    toast(t('logout'));
    location.hash='#/';
  });
}
function guardLogin(main, pendingReturn){
  if(state.user) return true;
  main.appendChild(banner('warning','user',t('loginReason')));
  main.appendChild(btn(t('login'),'user','btn',function(){
    requireLogin({type:'return',returnTo:pendingReturn||location.hash});
  }));
  return false;
}

/* ---------- dashboard / checklists ---------- */
function checklistCard(checklist){
  var items=checklist.items||[];
  var done=items.filter(function(i){return i.done;}).length;
  var card=el('article','card');
  card.appendChild(el('h3',null,checklist.title_snapshot||checklist.service_slug||t('papersChecklist')));
  var progressWrap=el('div','progress-wrap');
  progressWrap.appendChild(el('div','progress-text',done+' / '+items.length+' '+t('ofReady')));
  var track=el('div','progress-track');
  track.setAttribute('role','progressbar');
  track.setAttribute('aria-valuemin','0'); track.setAttribute('aria-valuemax',String(items.length)); track.setAttribute('aria-valuenow',String(done));
  var fill=el('div','progress-fill');
  fill.style.width=(items.length?Math.round(done/items.length*100):0)+'%';
  track.appendChild(fill);
  progressWrap.appendChild(track);
  card.appendChild(progressWrap);
  if(checklist.created_at) card.appendChild(el('p','muted',t('savedOn')+': '+fmtDate(checklist.created_at)));
  var row=el('div','row');
  row.appendChild(linkBtn(t('view'),'list','btn','#/my/checklists/'+encodeURIComponent(checklist.id)));
  if(checklist.service_slug) row.appendChild(linkBtn(t('serviceWord'),'doc','btn btn-secondary','#/service/'+encodeURIComponent(checklist.service_slug)));
  card.appendChild(row);
  return card;
}
function trackerCard(tracker){
  var today=todayStr();
  var overdue=tracker.followup_on&&tracker.followup_on<today&&tracker.status!=='completed';
  var dueToday=tracker.followup_on===today&&tracker.status!=='completed';
  var card=el('article','card'+(overdue?' overdue-card':(dueToday?' due-card':'')));
  var top=el('div','row');
  top.appendChild(el('h3',null,tracker.title||tracker.service_slug||t('myTrackers')));
  top.appendChild(badge(statusLabel(tracker.status), tracker.status==='approved'||tracker.status==='completed'?'check':(tracker.status==='rejected'||tracker.status==='need_document'?'alert':'clock'), STATUS_CLASS[tracker.status]||'badge-info'));
  card.appendChild(top);
  var meta=[];
  if(tracker.applied_on) meta.push(t('appliedOn')+': '+fmtDate(tracker.applied_on));
  if(tracker.office_name) meta.push(tracker.office_name);
  if(tracker.district) meta.push(tracker.district);
  if(meta.length) card.appendChild(el('p','muted',meta.join(' · ')));
  if(tracker.followup_on){
    var line=t('followupWord')+': '+fmtDate(tracker.followup_on);
    if(overdue) line+=' — '+daysBetween(tracker.followup_on,today)+' '+t('daysLate');
    else if(dueToday) line+=' — '+t('followupToday');
    var p=el('p'); add(p, icon('clock',true), el('strong',null,' '+line));
    card.appendChild(p);
  }
  card.appendChild(linkBtn(t('view'),'chevron','btn','#/my/trackers/'+encodeURIComponent(tracker.id)));
  return card;
}
function screenDashboard(main){
  if(!guardLogin(main,'#/my')) return;
  main.appendChild(el('h1',null,t('welcome')+', '+(state.user.name||'')+''));
  var wrap=el('div');
  wrap.appendChild(loadingState());
  main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/me/dashboard').then(function(d){
      wrap.textContent='';
      var counts=d.counts||{};
      var followups=d.followups_due||[];
      if(followups.length){
        var dueCard=el('section','card due-card');
        var h=el('h2'); add(h, icon('clock'), el('span',null,' '+t('followupDueTitle')+' ('+followups.length+')'));
        dueCard.appendChild(h);
        followups.forEach(function(tr){ dueCard.appendChild(trackerCard(tr)); });
        wrap.appendChild(dueCard);
      }
      var checklists=d.recent_checklists||[];
      var trackers=d.recent_trackers||[];
      if(!checklists.length&&!trackers.length&&!followups.length){
        wrap.appendChild(emptyState(t('emptyDashboard'),t('searchNewService'),'#/services'));
      }
      var savedSection=el('section');
      savedSection.appendChild(el('h2',null,t('savedChecklists')+' ('+(counts.checklists!==undefined?counts.checklists:checklists.length)+')'));
      if(checklists.length){
        var grid=el('div','grid grid-2');
        checklists.forEach(function(c){ grid.appendChild(checklistCard(c)); });
        savedSection.appendChild(grid);
      }else savedSection.appendChild(emptyState(t('noSaved'),t('searchNewService'),'#/services'));
      var savedActions=el('div','row');
      savedActions.appendChild(linkBtn(t('savedChecklists'),'save','btn btn-secondary','#/my/checklists'));
      savedActions.appendChild(linkBtn(t('searchNewService'),'search','btn','#/services'));
      savedSection.appendChild(savedActions);
      wrap.appendChild(savedSection);

      var trackerSection=el('section');
      trackerSection.appendChild(el('h2',null,t('myTrackers')+' ('+(counts.trackers!==undefined?counts.trackers:trackers.length)+')'));
      if(trackers.length){
        var tgrid=el('div','grid grid-2');
        trackers.forEach(function(tr){ tgrid.appendChild(trackerCard(tr)); });
        trackerSection.appendChild(tgrid);
      }else trackerSection.appendChild(emptyState(t('trackerListEmpty'),t('addTracker'),'#/my/trackers/new'));
      var trackerActions=el('div','row');
      trackerActions.appendChild(linkBtn(t('myTrackers'),'list','btn btn-secondary','#/my/trackers'));
      trackerActions.appendChild(linkBtn(t('addTracker'),'plus','btn','#/my/trackers/new'));
      trackerSection.appendChild(trackerActions);
      wrap.appendChild(trackerSection);

      var reportCardEl=el('section','card');
      reportCardEl.appendChild(el('h2',null,t('myReports')+' ('+(counts.reports!==undefined?counts.reports:0)+')'));
      reportCardEl.appendChild(linkBtn(t('myReports'),'chat','btn btn-secondary','#/my/reports'));
      wrap.appendChild(reportCardEl);

      var accountRow=el('div','row');
      accountRow.appendChild(linkBtn(t('accountData'),'settings','btn btn-secondary','#/account'));
      if(state.user.role==='admin') accountRow.appendChild(linkBtn(t('adminTitle'),'shield','btn btn-secondary','#/admin'));
      accountRow.appendChild(btn(t('logout'),'logout','btn btn-danger-outline',doLogout));
      wrap.appendChild(accountRow);
    }).catch(function(err){
      wrap.textContent='';
      if(err.status===401){ state.user=null; renderChrome(); guardLogin(main,'#/my'); }
      else wrap.appendChild(errorState(load));
    });
  }
  return load();
}
function screenChecklists(main){
  if(!guardLogin(main,'#/my/checklists')) return;
  main.appendChild(backLink('#/my'));
  main.appendChild(el('h1',null,t('savedChecklists')));
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/me/checklists').then(function(d){
      wrap.textContent='';
      var list=d.checklists||d||[];
      if(!list.length){ wrap.appendChild(emptyState(t('noSaved'),t('searchNewService'),'#/services')); return; }
      var grid=el('div','grid grid-2');
      list.forEach(function(c){ grid.appendChild(checklistCard(c)); });
      wrap.appendChild(grid);
      wrap.appendChild(linkBtn(t('searchNewService'),'search','btn','#/services'));
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function screenChecklistDetail(main, id){
  if(!guardLogin(main,'#/my/checklists/'+id)) return;
  main.appendChild(backLink('#/my/checklists'));
  var wrap=el('div','reading'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/me/checklists/'+encodeURIComponent(id)).then(function(d){
      var checklist=d.checklist||d;
      wrap.textContent='';
      wrap.appendChild(el('h1',null,checklist.title_snapshot||t('papersChecklist')));
      if(checklist.created_at) wrap.appendChild(el('p','muted',t('savedOn')+': '+fmtDate(checklist.created_at)));
      var items=(checklist.items||[]).map(function(i){ return {label:i.label,mandatory:!!i.mandatory,done:!!i.done}; });
      var progressText=el('div','progress-text'); progressText.setAttribute('aria-live','polite');
      var track=el('div','progress-track');
      track.setAttribute('role','progressbar'); track.setAttribute('aria-valuemin','0'); track.setAttribute('aria-valuemax',String(items.length));
      var fill=el('div','progress-fill'); track.appendChild(fill);
      var progressWrap=el('div','progress-wrap'); add(progressWrap,progressText,track);
      wrap.appendChild(progressWrap);
      var allReady=banner('success','check',t('allReady')); allReady.hidden=true;
      function updateProgress(){
        var done=items.filter(function(i){return i.done;}).length;
        progressText.textContent=done+' / '+items.length+' '+t('ofReady');
        fill.style.width=(items.length?Math.round(done/items.length*100):0)+'%';
        track.setAttribute('aria-valuenow',String(done));
        allReady.hidden=!(items.length&&done===items.length);
      }
      function persist(){
        return api('/api/me/checklists/'+encodeURIComponent(id),{method:'PATCH',body:{items:items}}).catch(function(err){
          toast(err.message||t('loadError'));
        });
      }
      items.forEach(function(item,i){
        var row=el('label','doc-row'+(item.done?' checked':''));
        var checkbox=el('input'); checkbox.type='checkbox'; checkbox.checked=item.done; checkbox.id='saved-doc-'+i;
        var body=el('span');
        body.appendChild(el('span','doc-name',item.label));
        body.appendChild(badge(item.mandatory?t('mandatory'):t('optional'), item.mandatory?'alert':'check', item.mandatory?'badge-warning':'badge-primary'));
        var readyWord=el('span','ready-word'); add(readyWord,icon('check',true),el('span',null,t('ready'))); readyWord.hidden=!item.done;
        add(row,checkbox,body,readyWord);
        checkbox.addEventListener('change',function(){
          item.done=checkbox.checked;
          row.classList.toggle('checked',checkbox.checked);
          readyWord.hidden=!checkbox.checked;
          updateProgress(); announce(progressText.textContent);
          persist();
        });
        wrap.appendChild(row);
      });
      wrap.appendChild(allReady);
      updateProgress();
      var actions=el('div','action-grid no-print');
      actions.appendChild(btn(t('print'),'print','btn btn-secondary',function(){ window.print(); }));
      actions.appendChild(btn(t('shareWhatsApp'),'chat','btn btn-secondary',function(){
        var lines=['SevaiReady: '+(checklist.title_snapshot||''),t('papersChecklist')+':'];
        items.forEach(function(item){ lines.push((item.done?'✓ ':'▢ ')+item.label); });
        lines.push(location.href);
        window.open('https://wa.me/?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
      }));
      actions.appendChild(btn(t('copyText'),'copy','btn btn-secondary',function(){
        var lines=['SevaiReady: '+(checklist.title_snapshot||''),t('papersChecklist')+':'];
        items.forEach(function(item){ lines.push((item.done?'✓ ':'▢ ')+item.label); });
        lines.push(location.href);
        lines.push(t('disclaimerShort')+' — '+t('brandLine'));
        copyTextWithFallback(lines.join('\n'),t('copied'));
      }));
      actions.appendChild(btn(t('copyLink'),'copy','btn btn-secondary',function(){
        copyTextWithFallback(location.href,t('linkCopied'));
      }));
      if(checklist.service_slug) actions.appendChild(linkBtn(t('serviceWord'),'doc','btn btn-secondary','#/service/'+encodeURIComponent(checklist.service_slug)));
      wrap.appendChild(actions);
      var editForm=el('form','card no-print'); editForm.noValidate=true;
      editForm.appendChild(el('h2',null,t('editTitle')));
      var titleInput=textInput('text',checklist.title_snapshot||'');
      editForm.appendChild(fieldWrap('checklist-title',t('checklistTitle'),titleInput));
      var saveTitle=btn(t('save'),'save','btn'); saveTitle.type='submit';
      editForm.appendChild(saveTitle);
      editForm.addEventListener('submit',function(e){
        e.preventDefault();
        if(!titleInput.value.trim()){ showFormErrors(editForm,[{id:'checklist-title',message:t('required')}]); return; }
        setBusy(saveTitle,true);
        api('/api/me/checklists/'+encodeURIComponent(id),{method:'PATCH',body:{title_snapshot:titleInput.value.trim()}}).then(function(){
          setBusy(saveTitle,false); toast(t('updated')); load();
        }).catch(function(err){ setBusy(saveTitle,false); toast(err.message||t('loadError')); });
      });
      wrap.appendChild(editForm);
      wrap.appendChild(btn(t('remove'),'trash','btn btn-danger-outline no-print',function(){
        confirmDialog(t('confirmRemoveChecklist'),checklist.title_snapshot||'',t('yesRemove'),function(){
          api('/api/me/checklists/'+encodeURIComponent(id),{method:'DELETE'}).then(function(){
            toast(t('removed')); location.hash='#/my/checklists';
          }).catch(function(err){ toast(err.message||t('loadError')); });
        });
      }));
    }).catch(function(err){
      wrap.textContent='';
      if(err.status===404) wrap.appendChild(emptyState(t('notFound'),t('savedChecklists'),'#/my/checklists'));
      else wrap.appendChild(errorState(load));
    });
  }
  return load();
}

/* ---------- trackers ---------- */
function screenTrackers(main){
  if(!guardLogin(main,'#/my/trackers')) return;
  main.appendChild(backLink('#/my'));
  main.appendChild(el('h1',null,t('myTrackers')));
  var filter='all';
  var chips=el('div','chips');
  var wrap=el('div'); wrap.appendChild(loadingState());
  var allTrackers=[];
  function draw(){
    wrap.textContent='';
    var today=todayStr();
    var list=allTrackers.filter(function(tr){
      if(filter==='due') return tr.followup_on&&tr.followup_on<=today&&tr.status!=='completed';
      if(filter==='done') return tr.status==='completed'||tr.status==='approved';
      return true;
    });
    if(!list.length){ wrap.appendChild(emptyState(t('trackerListEmpty'),t('addTracker'),'#/my/trackers/new')); return; }
    var grid=el('div','grid grid-2');
    list.forEach(function(tr){ grid.appendChild(trackerCard(tr)); });
    wrap.appendChild(grid);
  }
  [['all',t('all'),'list'],['due',t('filterDue'),'clock'],['done',t('filterDone'),'check']].forEach(function(pair){
    var chip=btn(pair[1],pair[2],'chip',function(){
      filter=pair[0];
      chips.querySelectorAll('.chip').forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      draw();
    });
    chip.setAttribute('aria-pressed',pair[0]==='all'?'true':'false');
    chips.appendChild(chip);
  });
  main.appendChild(chips);
  main.appendChild(linkBtn(t('addTracker'),'plus','btn','#/my/trackers/new'));
  main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/me/trackers').then(function(d){
      allTrackers=d.trackers||d||[];
      draw();
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function trackerForm(main, existing, presetService){
  var isEdit=!!existing;
  main.appendChild(backLink(isEdit?'#/my/trackers/'+existing.id:'#/my/trackers'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,isEdit?t('editWord')+' — '+t('myTrackers'):t('addTracker')));
  var form=el('form'); form.noValidate=true;
  form.appendChild(loadingState());
  wrap.appendChild(form);
  main.appendChild(wrap);
  return serviceSelect('tracker-service',(existing&&existing.service_slug)||presetService||'',true).then(function(serviceSel){
    form.textContent='';
    var titleInput=textInput('text',existing?existing.title:'');
    form.appendChild(fieldWrap('tracker-title',t('titleWord'),titleInput));
    form.appendChild(fieldWrap('tracker-service',t('serviceWord'),serviceSel));
    serviceSel.addEventListener('change',function(){
      if(!titleInput.value.trim()&&serviceSel.value){
        var svc=null;
        (state.servicesCache||[]).forEach(function(s){ if(s.slug===serviceSel.value) svc=s; });
        if(svc) titleInput.value=pick(svc,'title');
      }
    });
    if(presetService&&!titleInput.value){
      var preset=null;
      (state.servicesCache||[]).forEach(function(s){ if(s.slug===presetService) preset=s; });
      if(preset) titleInput.value=pick(preset,'title');
    }
    var kindSelect=el('select','input');
    [['application',t('kindApplication')],['complaint',t('kindComplaint')]].forEach(function(pair){
      var o=el('option',null,pair[1]); o.value=pair[0];
      if(existing&&existing.kind===pair[0]) o.selected=true;
      kindSelect.appendChild(o);
    });
    form.appendChild(fieldWrap('tracker-kind',t('kindWord'),kindSelect));
    var appliedInput=textInput('date',existing?existing.applied_on||'':todayStr());
    form.appendChild(fieldWrap('tracker-applied',t('appliedOn'),appliedInput));
    var whereField=el('fieldset','field');
    whereField.appendChild(el('legend',null,t('whereApplied')));
    [['Online','whereOnline'],['e-Sevai centre','whereCentre'],['Office','whereOffice']].forEach(function(pair){
      var label=el('label','radio-card');
      var radio=el('input'); radio.type='radio'; radio.name='tracker-where'; radio.value=pair[0];
      if(existing&&existing.office_name===pair[0]) radio.checked=true;
      radio.addEventListener('change',function(){
        var office=document.getElementById('tracker-office');
        if(office&&!office.value) office.value=pair[0];
      });
      add(label,radio,el('span',null,t(pair[1])));
      whereField.appendChild(label);
    });
    form.appendChild(whereField);
    var officeInput=textInput('text',existing?existing.office_name||'':'');
    form.appendChild(fieldWrap('tracker-office',t('officeName'),officeInput));
    var districtInput=textInput('text',existing?existing.district||'':'');
    form.appendChild(fieldWrap('tracker-district',t('district'),districtInput));
    var refInput=textInput('text',existing?existing.reference_no||'':'');
    form.appendChild(fieldWrap('tracker-reference',t('referenceNo'),refInput,t('secretWarning')));
    var statusSelect=el('select','input');
    Object.keys(STATUS).forEach(function(key){
      if(key==='pending') return;
      var o=el('option',null,statusLabel(key)); o.value=key;
      if(existing?existing.status===key:key==='applied') o.selected=true;
      statusSelect.appendChild(o);
    });
    form.appendChild(fieldWrap('tracker-status',t('statusWord'),statusSelect));
    var followupInput=textInput('date',existing?existing.followup_on||'':'');
    form.appendChild(fieldWrap('tracker-followup',t('nextFollowup'),followupInput));
    var notesInput=el('textarea','input'); notesInput.rows=4;
    notesInput.value=existing?existing.notes||'':'';
    form.appendChild(fieldWrap('tracker-notes',t('noteWord'),notesInput));
    form.appendChild(secretWarningBanner());
    var actions=el('div','row');
    var submit=btn(t('save'),'save','btn'); submit.type='submit';
    actions.appendChild(submit);
    actions.appendChild(linkBtn(t('cancel'),'back','btn btn-secondary',isEdit?'#/my/trackers/'+existing.id:'#/my/trackers'));
    form.appendChild(actions);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var errors=[];
      if(!titleInput.value.trim()) errors.push({id:'tracker-title',message:t('required')});
      showFormErrors(form,errors);
      if(errors.length) return;
      var body={
        kind:kindSelect.value,
        title:titleInput.value.trim(),
        service_slug:serviceSel.value||null,
        office_name:officeInput.value.trim(),
        district:districtInput.value.trim(),
        reference_no:refInput.value.trim(),
        applied_on:appliedInput.value||null,
        followup_on:followupInput.value||null,
        status:statusSelect.value,
        notes:notesInput.value.trim()
      };
      setBusy(submit,true);
      var request=isEdit
        ? api('/api/me/trackers/'+encodeURIComponent(existing.id),{method:'PATCH',body:body})
        : api('/api/me/trackers',{method:'POST',body:body});
      request.then(function(d){
        setBusy(submit,false);
        toast(t('saved'));
        var tracker=d.tracker||d;
        location.hash=tracker&&tracker.id?'#/my/trackers/'+tracker.id:'#/my/trackers';
      }).catch(function(err){
        setBusy(submit,false);
        showFormErrors(form,[{id:'tracker-title',message:err.message||t('loadError')}]);
      });
    });
  }).catch(function(){
    form.textContent='';
    form.appendChild(errorState(function(){ renderRoute(); }));
  });
}
function screenTrackerNew(main, query){
  if(!guardLogin(main,'#/my/trackers/new'+(query.service?'?service='+encodeURIComponent(query.service):''))) return;
  return trackerForm(main,null,query.service||'');
}
function screenTrackerEdit(main, id){
  if(!guardLogin(main,'#/my/trackers/'+id+'/edit')) return;
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  return api('/api/me/trackers/'+encodeURIComponent(id)).then(function(d){
    main.textContent='';
    return trackerForm(main,d.tracker||d,'');
  }).catch(function(){
    wrap.textContent=''; wrap.appendChild(errorState(function(){ renderRoute(); }));
  });
}
function screenTrackerDetail(main, id){
  if(!guardLogin(main,'#/my/trackers/'+id)) return;
  main.appendChild(backLink('#/my/trackers'));
  var wrap=el('div','reading'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/me/trackers/'+encodeURIComponent(id)).then(function(d){
      var tracker=d.tracker||d;
      wrap.textContent='';
      var top=el('div','row');
      top.appendChild(el('h1',null,tracker.title||t('myTrackers')));
      top.appendChild(badge(statusLabel(tracker.status),'clock',STATUS_CLASS[tracker.status]||'badge-info'));
      wrap.appendChild(top);
      var card=el('div','card');
      var lines=[];
      if(tracker.applied_on) lines.push(t('appliedOn')+': '+fmtDate(tracker.applied_on));
      if(tracker.office_name) lines.push(tracker.office_name);
      if(tracker.district) lines.push(tracker.district);
      if(tracker.reference_no) lines.push(t('referenceNo').replace(/\s*\(.*\)\s*/,'')+': '+tracker.reference_no);
      lines.forEach(function(line){ card.appendChild(el('p',null,line)); });
      if(tracker.followup_on){
        var today=todayStr();
        var line=t('nextFollowup')+': '+fmtDate(tracker.followup_on);
        if(tracker.followup_on<today&&tracker.status!=='completed') line+=' — '+daysBetween(tracker.followup_on,today)+' '+t('daysLate');
        else if(tracker.followup_on===today) line+=' — '+t('followupToday');
        else line+=' ('+daysBetween(today,tracker.followup_on)+' '+t('daysSuffix')+')';
        var p=el('p'); add(p,icon('clock',true),el('strong',null,' '+line));
        card.appendChild(p);
      }
      if(tracker.notes) card.appendChild(el('p',null,tracker.notes));
      var nextCard=el('section','banner banner-info');
      nextCard.appendChild(icon('check'));
      var nextBody=el('div');
      nextBody.appendChild(el('strong',null,t('nextStep')));
      var today2=todayStr();
      var nextText=t('nextWaiting');
      if(tracker.status==='completed'||tracker.status==='approved') nextText=t('nextDone');
      else if(tracker.status==='need_document') nextText=t('nextNeedDoc');
      else if(tracker.followup_on&&tracker.followup_on<today2) nextText=t('nextOverdue');
      else if(tracker.followup_on===today2) nextText=t('nextToday');
      nextBody.appendChild(el('p',null,nextText));
      nextCard.appendChild(nextBody);
      card.appendChild(nextCard);
      var trackerActions=el('div','row no-print');
      if(tracker.service_slug) trackerActions.appendChild(linkBtn(t('serviceWord'),'doc','btn btn-secondary','#/service/'+encodeURIComponent(tracker.service_slug)));
      var officeQuery=[tracker.office_name,tracker.district].filter(Boolean).join(' ');
      if(officeQuery){
        var mapsBtn=el('a','btn btn-secondary');
        mapsBtn.href=mapsSearchUrl(officeQuery+' Tamil Nadu');
        mapsBtn.target='_blank'; mapsBtn.rel='noopener';
        add(mapsBtn, icon('pin'), el('span',null,t('officeMaps')),
          el('span','visually-hidden',' ('+t('newTab')+')'));
        trackerActions.appendChild(mapsBtn);
      }
      if(trackerActions.children.length) card.appendChild(trackerActions);
      wrap.appendChild(card);

      var statusPanel=el('section','card');
      statusPanel.appendChild(el('h2',null,t('changeStatus')));
      var statusForm=el('form'); statusForm.noValidate=true;
      var statusField=el('fieldset','field');
      statusField.appendChild(el('legend',null,t('statusWord')));
      Object.keys(STATUS).forEach(function(key){
        if(key==='pending') return;
        var label=el('label','radio-card');
        var radio=el('input'); radio.type='radio'; radio.name='tracker-new-status'; radio.value=key;
        radio.checked=tracker.status===key;
        add(label,radio,badge(statusLabel(key),'check',STATUS_CLASS[key]||''));
        statusField.appendChild(label);
      });
      statusForm.appendChild(statusField);
      var noteInput=el('textarea','input'); noteInput.rows=3;
      statusForm.appendChild(fieldWrap('status-note',t('noteWord'),noteInput));
      var followupInput=textInput('date',tracker.followup_on||'');
      statusForm.appendChild(fieldWrap('status-followup',t('nextFollowup'),followupInput));
      statusForm.appendChild(secretWarningBanner());
      var statusSubmit=btn(t('save'),'save','btn'); statusSubmit.type='submit';
      statusForm.appendChild(statusSubmit);
      statusForm.addEventListener('submit',function(e){
        e.preventDefault();
        var chosen=statusForm.querySelector('input[name="tracker-new-status"]:checked');
        setBusy(statusSubmit,true);
        api('/api/me/trackers/'+encodeURIComponent(id),{method:'PATCH',body:{
          status:chosen?chosen.value:tracker.status,
          followup_on:followupInput.value||null,
          event_note:noteInput.value.trim()
        }}).then(function(){
          setBusy(statusSubmit,false); toast(t('updated')); load();
        }).catch(function(err){ setBusy(statusSubmit,false); toast(err.message||t('loadError')); });
      });
      statusPanel.appendChild(statusForm);
      wrap.appendChild(statusPanel);

      var actions=el('div','row');
      actions.appendChild(linkBtn(t('editWord'),'edit','btn btn-secondary','#/my/trackers/'+encodeURIComponent(id)+'/edit'));
      actions.appendChild(btn(t('deleteWord'),'trash','btn btn-danger-outline',function(){
        confirmDialog(t('confirmDeleteTracker'),tracker.title||'',t('yesRemove'),function(){
          api('/api/me/trackers/'+encodeURIComponent(id),{method:'DELETE'}).then(function(){
            toast(t('deleted')); location.hash='#/my/trackers';
          }).catch(function(err){ toast(err.message||t('loadError')); });
        });
      }));
      wrap.appendChild(actions);

      wrap.appendChild(el('h2',null,t('history')));
      var events=tracker.events||[];
      if(!events.length) wrap.appendChild(emptyState(t('noHistory'),null,null));
      else{
        var history=el('ul','history');
        events.slice().reverse().forEach(function(ev){
          var li=el('li');
          li.appendChild(badge(statusLabel(ev.status),'check',STATUS_CLASS[ev.status]||'badge-info'));
          if(ev.created_at) li.appendChild(el('div','muted',fmtDate(ev.created_at)));
          if(ev.note) li.appendChild(el('p',null,ev.note));
          history.appendChild(li);
        });
        wrap.appendChild(history);
      }
    }).catch(function(err){
      wrap.textContent='';
      if(err.status===404) wrap.appendChild(emptyState(t('notFound'),t('myTrackers'),'#/my/trackers'));
      else wrap.appendChild(errorState(load));
    });
  }
  return load();
}

/* ---------- reports ---------- */
function screenReports(main, query){
  main.appendChild(backLink('#/'));
  main.appendChild(el('h1',null,t('reports')));
  main.appendChild(banner('warning','alert',t('reportsExplainer')));
  var writeBtn=btn(t('myExperience'),'edit','btn',function(){
    var target='#/reports/new'+(query.service?'?service='+encodeURIComponent(query.service):'');
    if(!state.user) requireLogin({type:'return',returnTo:target});
    else location.hash=target;
  });
  main.appendChild(writeBtn);
  var filterCard=el('div','card');
  var filterWrap=el('div'); filterWrap.appendChild(loadingState());
  filterCard.appendChild(filterWrap);
  main.appendChild(filterCard);
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  var page=Number(query.page||1)||1;
  var limit=10;
  return serviceSelect('reports-service-filter',query.service||'',true).then(function(serviceSel){
    filterWrap.textContent='';
    var form=el('form'); form.noValidate=true;
    form.appendChild(fieldWrap('reports-service-filter',t('serviceWord'),serviceSel));
    var districtInput=textInput('search',query.district||'');
    form.appendChild(fieldWrap('reports-district',t('townSearch'),districtInput));
    var qInput=textInput('search',query.q||'');
    qInput.placeholder=t('searchPlaceholder');
    form.appendChild(fieldWrap('reports-q',t('search'),qInput));
    var submit=btn(t('search'),'search','btn'); submit.type='submit';
    form.appendChild(submit);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var params=[];
      if(serviceSel.value) params.push('service='+encodeURIComponent(serviceSel.value));
      if(districtInput.value.trim()) params.push('district='+encodeURIComponent(districtInput.value.trim()));
      if(qInput.value.trim()) params.push('q='+encodeURIComponent(qInput.value.trim()));
      location.hash='#/reports'+(params.length?'?'+params.join('&'):'');
    });
    filterWrap.appendChild(form);
    function load(){
      wrap.textContent=''; wrap.appendChild(loadingState());
      var params=['page='+page,'limit='+limit];
      if(query.service) params.push('service='+encodeURIComponent(query.service));
      if(query.district) params.push('district='+encodeURIComponent(query.district));
      if(query.q) params.push('q='+encodeURIComponent(query.q));
      return loadServices().catch(function(){return [];}).then(function(){
        return api('/api/reports?'+params.join('&'));
      }).then(function(d){
        wrap.textContent='';
        var reports=d.reports||[];
        var total=d.total!==undefined?d.total:reports.length;
        if(!reports.length){
          wrap.appendChild(emptyState(t('noReportsYet'),null,null));
          var b=btn(t('myExperience'),'edit','btn',function(){
            if(!state.user) requireLogin({type:'return',returnTo:'#/reports/new'});
            else location.hash='#/reports/new';
          });
          wrap.appendChild(b);
          return;
        }
        reports.forEach(function(report){
          var card=reportCard(report,true);
          card.appendChild(linkBtn(t('reportThis'),'flag','link-btn',
            '#/feedback?kind=report_problem&report='+encodeURIComponent(report.id)+(report.service_slug?'&service='+encodeURIComponent(report.service_slug):'')));
          wrap.appendChild(card);
        });
        var totalPages=Math.max(1,Math.ceil(total/limit));
        var pager=el('div','row');
        var prev=btn(t('prevPage'),'back','btn btn-secondary',function(){
          if(page>1){ page--; load(); window.scrollTo(0,0); }
        });
        prev.disabled=page<=1;
        var next=btn(t('nextPage'),'chevron','btn btn-secondary',function(){
          if(page<totalPages){ page++; load(); window.scrollTo(0,0); }
        });
        next.disabled=page>=totalPages;
        add(pager,prev,el('span',null,t('pageWord')+' '+page+' / '+totalPages),next);
        wrap.appendChild(pager);
      }).catch(function(){
        wrap.textContent=''; wrap.appendChild(errorState(load));
      });
    }
    return load();
  });
}
function reportFormFields(form, existing, presetService){
  return serviceSelect('report-service',(existing&&existing.service_slug)||presetService||'',false).then(function(serviceSel){
    form.appendChild(fieldWrap('report-service',t('serviceWord'),serviceSel));
    var districtInput=textInput('text',existing?existing.district||'':'');
    form.appendChild(fieldWrap('report-district',t('district'),districtInput));
    var officeInput=textInput('text',existing?existing.office_label||'':'');
    form.appendChild(fieldWrap('report-office',t('officeLabel'),officeInput));
    var typeField=el('fieldset','field');
    typeField.appendChild(el('legend',null,t('experienceType')));
    [['extra_money','expExtra'],['extra_doc','expExtraDoc'],['delay','expDelay'],['good','expGood'],['other','expOther']].forEach(function(pair){
      var label=el('label','radio-card');
      var radio=el('input'); radio.type='radio'; radio.name='report-type'; radio.value=pair[0];
      radio.checked=existing?existing.experience_type===pair[0]:pair[0]==='extra_money';
      add(label,radio,el('span',null,t(pair[1])));
      typeField.appendChild(label);
    });
    form.appendChild(typeField);
    var daysInput=textInput('number',existing&&existing.days_taken!==null&&existing.days_taken!==undefined?existing.days_taken:'');
    daysInput.min='0'; daysInput.inputMode='numeric';
    form.appendChild(fieldWrap('report-days',t('daysTaken'),daysInput));
    var summaryInput=el('textarea','input'); summaryInput.rows=5;
    summaryInput.value=existing?existing.summary||'':'';
    form.appendChild(fieldWrap('report-summary',t('summaryWord'),summaryInput,t('summarySecret')));
    form.appendChild(secretWarningBanner());
    return {serviceSel:serviceSel,districtInput:districtInput,officeInput:officeInput,daysInput:daysInput,summaryInput:summaryInput};
  });
}
function readReportForm(form, fields){
  var errors=[];
  if(!fields.serviceSel.value) errors.push({id:'report-service',message:t('required')});
  if(!fields.districtInput.value.trim()) errors.push({id:'report-district',message:t('required')});
  if(!fields.summaryInput.value.trim()) errors.push({id:'report-summary',message:t('required')});
  if(fields.daysInput.value!==''&&(isNaN(Number(fields.daysInput.value))||Number(fields.daysInput.value)<0)) errors.push({id:'report-days',message:t('required')});
  showFormErrors(form,errors);
  if(errors.length) return null;
  var type=form.querySelector('input[name="report-type"]:checked');
  return {
    service_slug:fields.serviceSel.value,
    district:fields.districtInput.value.trim(),
    office_label:fields.officeInput.value.trim(),
    experience_type:type?type.value:'other',
    days_taken:fields.daysInput.value===''?null:Number(fields.daysInput.value),
    summary:fields.summaryInput.value.trim()
  };
}
function screenReportNew(main, query){
  if(!guardLogin(main,'#/reports/new'+(query.service?'?service='+encodeURIComponent(query.service):''))) return;
  main.appendChild(backLink('#/reports'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,t('submitReportTitle')));
  wrap.appendChild(banner('info','shield',t('beforeSubmit')));
  var form=el('form'); form.noValidate=true;
  form.appendChild(loadingState());
  wrap.appendChild(form);
  main.appendChild(wrap);
  return reportFormFields(form,null,query.service||'').then(function(fields){
    form.querySelectorAll('.skeleton, p').forEach(function(n){ if(n.textContent.indexOf(t('loading'))>=0) n.remove(); });
    form.querySelectorAll('.skeleton').forEach(function(n){ n.remove(); });
    var submit=btn(t('submitReport'),'share','btn btn-block'); submit.type='submit';
    form.appendChild(submit);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var body=readReportForm(form,fields);
      if(!body) return;
      setBusy(submit,true);
      api('/api/reports',{method:'POST',body:body}).then(function(){
        wrap.textContent='';
        wrap.appendChild(banner('success','check',t('reportSent')));
        var row=el('div','row');
        row.appendChild(linkBtn(t('myReports'),'chat','btn','#/my/reports'));
        row.appendChild(linkBtn(t('goHome'),'home','btn btn-secondary','#/'));
        wrap.appendChild(row);
        announce(t('reportSent'));
      }).catch(function(err){
        setBusy(submit,false);
        showFormErrors(form,[{id:'report-summary',message:err.message||t('loadError')}]);
      });
    });
  }).catch(function(){
    form.textContent=''; form.appendChild(errorState(function(){ renderRoute(); }));
  });
}
function screenMyReports(main){
  if(!guardLogin(main,'#/my/reports')) return;
  main.appendChild(backLink('#/my'));
  main.appendChild(el('h1',null,t('myReports')));
  main.appendChild(linkBtn(t('myExperience'),'edit','btn','#/reports/new'));
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return loadServices().catch(function(){return [];}).then(function(){
      return api('/api/me/reports');
    }).then(function(d){
      wrap.textContent='';
      var reports=d.reports||d||[];
      if(!reports.length){ wrap.appendChild(emptyState(t('noReportsYet'),t('myExperience'),'#/reports/new')); return; }
      reports.forEach(function(report){
        var card=reportCard(report,true);
        var reason=report.rejection_reason||report.admin_note||report.reject_reason;
        if(report.status==='rejected'&&reason) card.appendChild(el('p',null,t('reasonWord')+': '+reason));
        var actions=el('div','row');
        actions.appendChild(linkBtn(t('editWord'),'edit','btn btn-secondary','#/my/reports/'+encodeURIComponent(report.id)+'/edit'));
        actions.appendChild(btn(t('deleteWord'),'trash','btn btn-danger-outline',function(){
          confirmDialog(t('confirmDeleteReport'),report.summary||'',t('yesRemove'),function(){
            api('/api/me/reports/'+encodeURIComponent(report.id),{method:'DELETE'}).then(function(){
              toast(t('deleted')); load();
            }).catch(function(err){ toast(err.message||t('loadError')); });
          });
        }));
        card.appendChild(actions);
        wrap.appendChild(card);
      });
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function screenMyReportEdit(main, id){
  if(!guardLogin(main,'#/my/reports/'+id+'/edit')) return;
  main.appendChild(backLink('#/my/reports'));
  var wrap=el('div','reading'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  return api('/api/me/reports').then(function(d){
    var reports=d.reports||d||[];
    var existing=null;
    reports.forEach(function(r){ if(String(r.id)===String(id)) existing=r; });
    wrap.textContent='';
    if(!existing){ wrap.appendChild(emptyState(t('notFound'),t('myReports'),'#/my/reports')); return; }
    wrap.appendChild(el('h1',null,t('editWord')+' — '+t('myReports')));
    var form=el('form'); form.noValidate=true;
    wrap.appendChild(form);
    return reportFormFields(form,existing,'').then(function(fields){
      var submit=btn(t('save'),'save','btn btn-block'); submit.type='submit';
      form.appendChild(submit);
      form.appendChild(linkBtn(t('cancel'),'back','btn btn-secondary','#/my/reports'));
      form.addEventListener('submit',function(e){
        e.preventDefault();
        var body=readReportForm(form,fields);
        if(!body) return;
        setBusy(submit,true);
        api('/api/me/reports/'+encodeURIComponent(id),{method:'PATCH',body:body}).then(function(){
          toast(t('updated')); location.hash='#/my/reports';
        }).catch(function(err){
          setBusy(submit,false);
          showFormErrors(form,[{id:'report-summary',message:err.message||t('loadError')}]);
        });
      });
    });
  }).catch(function(){
    wrap.textContent=''; wrap.appendChild(errorState(function(){ renderRoute(); }));
  });
}

/* ---------- account / help ---------- */
function screenAccount(main){
  if(!guardLogin(main,'#/account')) return;
  main.appendChild(backLink('#/my'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,t('accountTitle')));
  var profileForm=el('form','card'); profileForm.noValidate=true;
  var nameInput=textInput('text',state.user.name||'','name');
  profileForm.appendChild(fieldWrap('account-name',t('yourName'),nameInput));
  var emailInput=textInput('email',state.user.email||'','email');
  emailInput.readOnly=true;
  profileForm.appendChild(fieldWrap('account-email',t('email'),emailInput));
  var langField=el('fieldset','field');
  langField.appendChild(el('legend',null,t('languageWord')));
  [['en','English'],['ta','தமிழ்']].forEach(function(pair){
    var label=el('label','radio-card');
    var radio=el('input'); radio.type='radio'; radio.name='account-lang'; radio.value=pair[0];
    radio.checked=state.lang===pair[0];
    add(label,radio,el('span',null,pair[1]));
    langField.appendChild(label);
  });
  profileForm.appendChild(langField);
  var profileSubmit=btn(t('save'),'save','btn'); profileSubmit.type='submit';
  profileForm.appendChild(profileSubmit);
  profileForm.addEventListener('submit',function(e){
    e.preventDefault();
    if(!nameInput.value.trim()){ showFormErrors(profileForm,[{id:'account-name',message:t('required')}]); return; }
    var chosen=profileForm.querySelector('input[name="account-lang"]:checked');
    setBusy(profileSubmit,true);
    api('/api/auth/me',{method:'PATCH',body:{name:nameInput.value.trim(),lang_pref:chosen?chosen.value:state.lang}}).then(function(d){
      setBusy(profileSubmit,false);
      if(d&&d.user) state.user=d.user;
      toast(t('updated'));
      if(chosen&&chosen.value!==state.lang) setLang(chosen.value,true);
      else renderChrome();
    }).catch(function(err){ setBusy(profileSubmit,false); toast(err.message||t('loadError')); });
  });
  wrap.appendChild(profileForm);

  var pwForm=el('form','card'); pwForm.noValidate=true;
  pwForm.appendChild(el('h2',null,t('changePassword')));
  var currentPw=passwordField('account-current-password',t('currentPassword'),'current-password');
  pwForm.appendChild(currentPw.wrap);
  var newPw=passwordField('account-new-password',t('newPassword'),'new-password',t('pwRule'));
  pwForm.appendChild(newPw.wrap);
  var pwSubmit=btn(t('changePassword'),'shield','btn'); pwSubmit.type='submit';
  pwForm.appendChild(pwSubmit);
  pwForm.addEventListener('submit',function(e){
    e.preventDefault();
    var errors=[];
    if(!currentPw.input.value) errors.push({id:'account-current-password',message:t('required')});
    if(newPw.input.value.length<8||!/\d/.test(newPw.input.value)) errors.push({id:'account-new-password',message:t('pwShort')});
    showFormErrors(pwForm,errors);
    if(errors.length) return;
    setBusy(pwSubmit,true);
    api('/api/auth/change-password',{method:'POST',body:{current_password:currentPw.input.value,new_password:newPw.input.value}}).then(function(){
      setBusy(pwSubmit,false);
      currentPw.input.value=''; newPw.input.value='';
      toast(t('passwordChanged'));
    }).catch(function(err){
      setBusy(pwSubmit,false);
      showFormErrors(pwForm,[{id:'account-current-password',message:err.message||t('loadError')}]);
    });
  });
  wrap.appendChild(pwForm);

  var exportCard=el('section','card');
  exportCard.appendChild(el('h2',null,t('downloadData')));
  exportCard.appendChild(el('p',null,t('downloadDataBody')));
  var exportBtn=btn(t('downloadBtn'),'download','btn',function(){
    setBusy(exportBtn,true);
    api('/api/me/export').then(function(data){
      setBusy(exportBtn,false);
      var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
      var url=URL.createObjectURL(blob);
      var a=el('a'); a.href=url; a.download='sevaiready-my-data.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); },1000);
      toast(t('downloaded'));
    }).catch(function(err){ setBusy(exportBtn,false); toast(err.message||t('loadError')); });
  });
  exportCard.appendChild(exportBtn);
  wrap.appendChild(exportCard);

  var danger=el('section','card');
  var dh=el('h2'); add(dh,icon('alert'),el('span',null,' '+t('dangerZone')));
  danger.appendChild(dh);
  danger.appendChild(el('p',null,t('deleteAccountBody')));
  var deleteStep=el('div');
  var deleteStart=btn(t('deleteAccount'),'trash','btn btn-danger-outline',function(){
    deleteStart.hidden=true;
    deleteStep.hidden=false;
    var pwInput=document.getElementById('delete-password');
    if(pwInput) pwInput.focus();
  });
  danger.appendChild(deleteStart);
  deleteStep.hidden=true;
  deleteStep.appendChild(el('p',null,t('deleteStep2')));
  var deletePw=passwordField('delete-password',t('password'),'current-password');
  deleteStep.appendChild(deletePw.wrap);
  var deleteActions=el('div','row');
  deleteActions.appendChild(btn(t('cancel'),'back','btn btn-secondary',function(){
    deleteStep.hidden=true; deleteStart.hidden=false; deleteStart.focus();
  }));
  var deleteConfirm=btn(t('yesDeleteAccount'),'trash','btn btn-danger',function(){
    if(!deletePw.input.value){ toast(t('required')); deletePw.input.focus(); return; }
    confirmDialog(t('deleteAccount'),t('deleteAccountBody'),t('yesDeleteAccount'),function(){
      setBusy(deleteConfirm,true);
      api('/api/auth/me',{method:'DELETE',body:{password:deletePw.input.value}}).then(function(){
        state.user=null; renderChrome();
        toast(t('accountDeleted'));
        location.hash='#/';
      }).catch(function(err){
        setBusy(deleteConfirm,false);
        toast(err.message||t('loadError'));
      });
    });
  });
  deleteActions.appendChild(deleteConfirm);
  deleteStep.appendChild(deleteActions);
  danger.appendChild(deleteStep);
  wrap.appendChild(danger);
  wrap.appendChild(btn(t('logout'),'logout','btn btn-danger-outline',doLogout));
  main.appendChild(wrap);
}
function screenHelp(main){
  main.appendChild(backLink('#/'));
  var wrap=el('div','reading');
  wrap.appendChild(el('h1',null,t('helpTitle')));
  var extra=el('section','redflag-card');
  extra.id='red-flags';
  var eh=el('h2'); add(eh,icon('alert'),el('span',null,t('helpExtraTitle')));
  extra.appendChild(eh);
  var ol=el('ol','steps');
  [t('helpExtra1'),t('helpExtra2'),t('helpExtra3'),t('helpExtra4')].forEach(function(step){ ol.appendChild(el('li',null,step)); });
  extra.appendChild(ol);
  extra.appendChild(linkBtn(t('allServices'),'search','btn btn-secondary','#/services'));
  wrap.appendChild(extra);
  var reject=el('section','card');
  reject.appendChild(el('h2',null,t('helpRejectTitle')));
  reject.appendChild(el('p',null,t('helpRejectBody')));
  wrap.appendChild(reject);
  var helplines=el('section','card');
  helplines.appendChild(el('h2',null,t('helplinesTitle')));
  helplines.appendChild(banner('info','phone',t('helplinesEmpty')));
  wrap.appendChild(helplines);
  wrap.appendChild(centreFinderCard('help-centre',''));
  wrap.appendChild(disclaimerCard());
  var about=el('section','card');
  about.appendChild(el('h2',null,t('aboutTitle')));
  about.appendChild(el('p',null,t('aboutBody')));
  var helpLinks=el('div','row');
  helpLinks.appendChild(linkBtn(t('privacyWord'),'shield','btn btn-secondary','#/privacy'));
  helpLinks.appendChild(linkBtn(t('termsWord'),'doc','btn btn-secondary','#/terms'));
  helpLinks.appendChild(linkBtn(t('aboutWord'),'people','btn btn-secondary','#/about'));
  helpLinks.appendChild(linkBtn(t('feedbackWord'),'edit','btn','#/feedback'));
  about.appendChild(helpLinks);
  wrap.appendChild(about);
  main.appendChild(wrap);
}

/* ---------- admin ---------- */
function guardAdmin(main){
  if(!state.user){ guardLogin(main,'#/admin'); return false; }
  if(state.user.role!=='admin'){
    main.appendChild(emptyState(t('notFound'),t('goHome'),'#/'));
    return false;
  }
  return true;
}
function adminNav(active){
  var chips=el('div','chips');
  [['stats','#/admin',t('adminStats'),'list'],['queue','#/admin/reports',t('adminQueue'),'chat'],['feedback','#/admin/feedback',t('adminFeedback'),'edit'],['services','#/admin/services',t('adminServices'),'doc'],['users','#/admin/users',t('adminUsers'),'people']].forEach(function(item){
    var chip=linkBtn(item[2],item[3],'chip',item[1]);
    if(active===item[0]){ chip.classList.add('selected'); chip.setAttribute('aria-current','page'); }
    chips.appendChild(chip);
  });
  return chips;
}
function screenAdmin(main){
  if(!guardAdmin(main)) return;
  main.appendChild(backLink('#/my'));
  main.appendChild(el('h1',null,t('adminTitle')));
  main.appendChild(adminNav('stats'));
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/admin/stats').then(function(d){
      wrap.textContent='';
      var stats=d.stats||d;
      var grid=el('div','stat-grid');
      var links={pending_reports:'#/admin/reports',reports_pending:'#/admin/reports',services:'#/admin/services',users:'#/admin/users',reports:'#/admin/reports',approved_reports:'#/admin/reports',feedback:'#/admin/feedback',feedback_new:'#/admin/feedback?status=new'};
      Object.keys(stats).forEach(function(key){
        if(typeof stats[key]!=='number'&&typeof stats[key]!=='string') return;
        var card=el('a','card stat-card'); card.href=links[key]||'#/admin';
        card.appendChild(el('div','stat-num',String(stats[key])));
        var statKeys={users:'statUsers',services:'statServices',active_services:'statActiveServices',
          inactive_services:'statInactiveServices',categories:'statCategories',checklists:'statChecklists',
          trackers:'statTrackers',reports:'statReports',pending_reports:'statPendingReports',
          approved_reports:'statApprovedReports',rejected_reports:'statRejectedReports',
          feedback:'statFeedback',feedback_new:'statFeedbackNew'};
        card.appendChild(el('div','stat-label',statKeys[key]?t(statKeys[key]):key.replace(/_/g,' ')));
        grid.appendChild(card);
      });
      if(!grid.children.length) wrap.appendChild(emptyState(t('adminStats'),null,null));
      else wrap.appendChild(grid);
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function screenAdminReports(main, query){
  if(!guardAdmin(main)) return;
  main.appendChild(backLink('#/admin'));
  main.appendChild(el('h1',null,t('adminQueue')));
  main.appendChild(adminNav('queue'));
  var status=query.status||'pending';
  var chips=el('div','chips');
  [['pending',t('pendingWord')],['approved',t('publishedWord')],['rejected',t('rejectedWord')],['',t('all')]].forEach(function(pair){
    var chip=btn(pair[1],'list','chip',function(){
      location.hash='#/admin/reports'+(pair[0]?'?status='+pair[0]:'');
    });
    chip.setAttribute('aria-pressed',status===pair[0]?'true':'false');
    chips.appendChild(chip);
  });
  main.appendChild(chips);
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    var path='/api/admin/reports'+(status?'?status='+encodeURIComponent(status):'');
    return loadServices().catch(function(){return [];}).then(function(){
      return api(path);
    }).then(function(d){
      wrap.textContent='';
      var reports=d.reports||d||[];
      if(!reports.length){ wrap.appendChild(emptyState(t('queueEmpty'),t('adminTitle'),'#/admin')); return; }
      reports.forEach(function(report){
        var card=reportCard(report,true);
        var adminMeta=[];
        if(report.user_id) adminMeta.push(t('roleUser')+': '+report.user_id);
        if(report.reporter_name) adminMeta.push(report.reporter_name);
        if(report.reporter_email) adminMeta.push(report.reporter_email);
        if(adminMeta.length) card.appendChild(el('p','muted',adminMeta.join(' · ')));
        var actions=el('div','row');
        var approveBtn=btn(t('approve'),'check','btn',function(){
          setBusy(approveBtn,true);
          api('/api/admin/reports/'+encodeURIComponent(report.id),{method:'PATCH',body:{status:'approved'}}).then(function(){
            toast(t('publishedWord')); load();
          }).catch(function(err){ setBusy(approveBtn,false); toast(err.message||t('loadError')); });
        });
        var rejectBtn=btn(t('reject'),'x','btn btn-danger-outline',function(){
          confirmDialog(t('rejectConfirm'),report.summary||'',t('reject'),function(){
            api('/api/admin/reports/'+encodeURIComponent(report.id),{method:'PATCH',body:{status:'rejected'}}).then(function(){
              toast(t('rejectedWord')); load();
            }).catch(function(err){ toast(err.message||t('loadError')); });
          });
        });
        var deleteBtn=btn(t('deleteWord'),'trash','btn btn-danger-outline',function(){
          confirmDialog(t('confirmDeleteReport'),report.summary||'',t('yesRemove'),function(){
            api('/api/admin/reports/'+encodeURIComponent(report.id),{method:'DELETE'}).then(function(){
              toast(t('deleted')); load();
            }).catch(function(err){ toast(err.message||t('loadError')); });
          });
        });
        add(actions,approveBtn,rejectBtn,deleteBtn);
        card.appendChild(actions);
        wrap.appendChild(card);
      });
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function isStale(dateStr){
  if(!dateStr) return true;
  var d=new Date(dateStr);
  if(isNaN(d.getTime())) return true;
  return (Date.now()-d.getTime())>90*86400000;
}
function screenAdminServices(main){
  if(!guardAdmin(main)) return;
  main.appendChild(backLink('#/admin'));
  main.appendChild(el('h1',null,t('adminServices')));
  main.appendChild(adminNav('services'));
  var searchInput=textInput('search','');
  searchInput.placeholder=t('searchServices');
  main.appendChild(fieldWrap('admin-service-search',t('searchServices'),searchInput));
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  var allServices=[];
  function draw(){
    wrap.textContent='';
    var q=searchInput.value.trim().toLowerCase();
    var list=allServices.filter(function(s){
      if(!q) return true;
      return [s.slug,s.title_ta,s.title_en,s.category].join(' ').toLowerCase().indexOf(q)>=0;
    });
    if(!list.length){ wrap.appendChild(emptyState(t('noResults'),t('adminTitle'),'#/admin')); return; }
    list.forEach(function(service){
      var stale=isStale(service.last_verified_at);
      var card=el('article','card'+(stale?' stale':''));
      card.appendChild(el('h3',null,pick(service,'title')));
      card.appendChild(el('p','muted',service.slug+' · '+esc(service.category)));
      var meta=el('div','meta-row');
      var fee=el('span'); add(fee,icon('money',true),el('span',null,feeText(service)||t('chargeAsk')));
      meta.appendChild(fee);
      if(daysText(service)){ var days=el('span'); add(days,icon('clock',true),el('span',null,daysText(service))); meta.appendChild(days); }
      card.appendChild(meta);
      card.appendChild(el('p','muted',t('checkedOn')+': '+(service.last_verified_at?fmtDate(service.last_verified_at):'—')));
      if(stale) card.appendChild(badge(t('staleWord'),'alert','badge-warning'));
      var active=service.is_active!==undefined?service.is_active:service.active;
      if(active!==undefined) card.appendChild(badge(active?t('activeWord'):t('inactiveWord'),active?'check':'x',active?'badge-success':'badge-danger'));
      card.appendChild(el('div'));
      card.appendChild(linkBtn(t('editWord'),'edit','btn','#/admin/services/'+encodeURIComponent(service.slug)+'/edit'));
      wrap.appendChild(card);
    });
  }
  searchInput.addEventListener('input',draw);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return Promise.all([loadCategories().catch(function(){return [];}),api('/api/admin/services')]).then(function(res){
      allServices=res[1].services||res[1]||[];
      draw();
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function screenAdminServiceEdit(main, slug){
  if(!guardAdmin(main)) return;
  main.appendChild(backLink('#/admin/services'));
  var wrap=el('div','reading'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/admin/services').then(function(d){
      var services=d.services||d||[];
      var service=null;
      services.forEach(function(s){ if(s.slug===slug) service=s; });
      if(!service){
        return api('/api/services/'+encodeURIComponent(slug)).then(function(detail){ return detail.service||detail; });
      }
      return service;
    }).then(function(service){
      wrap.textContent='';
      wrap.appendChild(el('h1',null,t('editWord')+' — '+pick(service,'title')));
      if(isStale(service.last_verified_at)) wrap.appendChild(banner('warning','alert',t('staleWord')));
      var form=el('form','card'); form.noValidate=true;
      var feeEnInput=textInput('text',service.fee_text_en||service.fee_text||'');
      form.appendChild(fieldWrap('admin-fee-en',t('feeTextEn'),feeEnInput));
      var feeTaInput=textInput('text',service.fee_text_ta||'');
      form.appendChild(fieldWrap('admin-fee-ta',t('feeTextTa'),feeTaInput));
      var daysEnInput=textInput('text',service.days_text_en||service.days_text||'');
      form.appendChild(fieldWrap('admin-days-en',t('daysTextEn'),daysEnInput));
      var daysTaInput=textInput('text',service.days_text_ta||'');
      form.appendChild(fieldWrap('admin-days-ta',t('daysTextTa'),daysTaInput));
      if(sourceNote(service)) form.appendChild(el('p','muted',t('source')+': '+sourceNote(service)));
      var sourceUrlInput=textInput('url',service.fee_source_url||service.source_url||'');
      form.appendChild(fieldWrap('admin-source-url',t('sourceUrl'),sourceUrlInput));
      var officialInput=textInput('url',service.official_url||service.apply_url||service.official_link||'');
      form.appendChild(fieldWrap('admin-official-url',t('officialUrl'),officialInput));
      var verifiedInput=textInput('date',service.last_verified_at?String(service.last_verified_at).slice(0,10):'');
      form.appendChild(fieldWrap('admin-verified',t('verifiedDate'),verifiedInput));
      var activeLabel=el('label','check-row');
      var activeInput=el('input'); activeInput.type='checkbox'; activeInput.id='admin-active';
      activeInput.checked=service.is_active!==undefined?!!service.is_active:(service.active!==undefined?!!service.active:true);
      add(activeLabel,activeInput,el('span',null,t('activeWord')));
      form.appendChild(activeLabel);
      var actions=el('div','row');
      var submit=btn(t('save'),'save','btn'); submit.type='submit';
      actions.appendChild(submit);
      actions.appendChild(linkBtn(t('cancel'),'back','btn btn-secondary','#/admin/services'));
      form.appendChild(actions);
      form.addEventListener('submit',function(e){
        e.preventDefault();
        var errors=[];
        var feeTyped=feeEnInput.value.trim()||feeTaInput.value.trim();
        if(feeTyped&&!sourceUrlInput.value.trim()) errors.push({id:'admin-source-url',message:t('required')+' — '+t('sourceUrl')});
        if(feeTyped&&!verifiedInput.value) errors.push({id:'admin-verified',message:t('required')+' — '+t('verifiedDate')});
        showFormErrors(form,errors);
        if(errors.length) return;
        setBusy(submit,true);
        api('/api/admin/services/'+encodeURIComponent(slug),{method:'PATCH',body:{
          fee_text_en:feeEnInput.value.trim(),
          fee_text_ta:feeTaInput.value.trim(),
          days_text_en:daysEnInput.value.trim(),
          days_text_ta:daysTaInput.value.trim(),
          fee_source_url:sourceUrlInput.value.trim(),
          official_url:officialInput.value.trim(),
          last_verified_at:verifiedInput.value||null,
          is_active:activeInput.checked
        }}).then(function(){
          setBusy(submit,false);
          state.servicesCache=null;
          toast(t('updated'));
          location.hash='#/admin/services';
        }).catch(function(err){
          setBusy(submit,false);
          showFormErrors(form,[{id:'admin-fee-en',message:err.message||t('loadError')}]);
        });
      });
      wrap.appendChild(form);
    }).catch(function(){
      wrap.textContent=''; wrap.appendChild(errorState(load));
    });
  }
  return load();
}

function screenAdminFeedback(main, query){
  if(!guardAdmin(main)) return;
  main.appendChild(backLink('#/admin'));
  main.appendChild(el('h1',null,t('adminFeedback')));
  main.appendChild(adminNav('feedback'));
  var status=query.status||'';
  var chips=el('div','chips');
  [['new',t('fbNew')],['read',t('fbRead')],['resolved',t('fbResolved')],['',t('all')]].forEach(function(pair){
    var chip=btn(pair[1],'list','chip',function(){
      location.hash='#/admin/feedback'+(pair[0]?'?status='+pair[0]:'');
    });
    chip.setAttribute('aria-pressed',status===pair[0]?'true':'false');
    chips.appendChild(chip);
  });
  main.appendChild(chips);
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  function kindLabel(kind){
    var map={correction:'kindCorrection',app_problem:'kindApp',report_problem:'kindReport',other:'kindOther'};
    return map[kind]?t(map[kind]):esc(kind);
  }
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    var path='/api/admin/feedback'+(status?'?status='+encodeURIComponent(status):'');
    return loadServices().catch(function(){return [];}).then(function(){
      return api(path);
    }).then(function(d){
      wrap.textContent='';
      var items=d.feedback||[];
      if(!items.length){ wrap.appendChild(emptyState(t('fbEmpty'),t('adminTitle'),'#/admin')); return; }
      items.forEach(function(item){
        var card=el('article','card');
        var top=el('div','row');
        top.appendChild(badge(kindLabel(item.kind),'flag','badge-info'));
        top.appendChild(badge(item.status==='new'?t('fbNew'):(item.status==='read'?t('fbRead'):t('fbResolved')),
          item.status==='resolved'?'check':'clock',
          item.status==='new'?'badge-warning':(item.status==='resolved'?'badge-success':'badge-info')));
        card.appendChild(top);
        card.appendChild(el('p',null,item.message||''));
        var meta=[];
        if(item.service_slug){
          var svc=null;
          (state.servicesCache||[]).forEach(function(x){ if(x.slug===item.service_slug) svc=x; });
          meta.push(svc?pick(svc,'title'):item.service_slug);
        }
        if(item.report_id) meta.push(t('reports')+': '+item.report_id);
        if(item.reporter_name) meta.push(item.reporter_name);
        if(item.reporter_email) meta.push(item.reporter_email);
        if(item.contact_email) meta.push(item.contact_email);
        if(item.created_at) meta.push(fmtDate(item.created_at));
        if(meta.length) card.appendChild(el('p','muted',meta.join(' · ')));
        var actions=el('div','row');
        if(item.service_slug){
          actions.appendChild(linkBtn(t('serviceWord'),'doc','btn btn-secondary','#/admin/services/'+encodeURIComponent(item.service_slug)+'/edit'));
        }
        [['read',t('fbRead')],['resolved',t('fbResolved')]].forEach(function(pair){
          if(item.status===pair[0]) return;
          var b=btn(pair[1],'check','btn btn-secondary',function(){
            setBusy(b,true);
            api('/api/admin/feedback/'+encodeURIComponent(item.id),{method:'PATCH',body:{status:pair[0]}}).then(function(){
              toast(t('updated')); load();
            }).catch(function(err){ setBusy(b,false); toast(err.message||t('loadError')); });
          });
          actions.appendChild(b);
        });
        var deleteBtn=btn(t('deleteWord'),'trash','btn btn-danger-outline',function(){
          confirmDialog(t('confirmDeleteReport'),item.message||'',t('yesRemove'),function(){
            api('/api/admin/feedback/'+encodeURIComponent(item.id),{method:'DELETE'}).then(function(){
              toast(t('deleted')); load();
            }).catch(function(err){ toast(err.message||t('loadError')); });
          });
        });
        actions.appendChild(deleteBtn);
        card.appendChild(actions);
        wrap.appendChild(card);
      });
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function screenAdminUsers(main){
  if(!guardAdmin(main)) return;
  main.appendChild(backLink('#/admin'));
  main.appendChild(el('h1',null,t('adminUsers')));
  main.appendChild(adminNav('users'));
  var searchInput=textInput('search','');
  searchInput.placeholder=t('searchUsers');
  main.appendChild(fieldWrap('admin-user-search',t('searchUsers'),searchInput));
  var wrap=el('div'); wrap.appendChild(loadingState()); main.appendChild(wrap);
  var allUsers=[];
  function draw(){
    wrap.textContent='';
    var q=searchInput.value.trim().toLowerCase();
    var list=allUsers.filter(function(u){
      if(!q) return true;
      return [u.name,u.email,u.role].join(' ').toLowerCase().indexOf(q)>=0;
    });
    if(!list.length){ wrap.appendChild(emptyState(t('noResults'),t('adminTitle'),'#/admin')); return; }
    var tableWrap=el('div','table-wrap card');
    var table=el('table','admin-table');
    var thead=el('thead'); var headRow=el('tr');
    [t('yourName'),t('email'),t('roleWord'),t('joinedWord'),t('reports')].forEach(function(h){ headRow.appendChild(el('th',null,h)); });
    thead.appendChild(headRow); table.appendChild(thead);
    var tbody=el('tbody');
    list.forEach(function(u){
      var row=el('tr');
      row.appendChild(el('td',null,u.name||''));
      row.appendChild(el('td',null,u.email||''));
      var roleCell=el('td');
      roleCell.appendChild(badge(u.role==='admin'?t('roleAdmin'):t('roleUser'),u.role==='admin'?'shield':'user',u.role==='admin'?'badge-primary':'badge-info'));
      row.appendChild(roleCell);
      row.appendChild(el('td',null,u.created_at?fmtDate(u.created_at):''));
      row.appendChild(el('td',null,u.reports_count!==undefined?String(u.reports_count):(u.report_count!==undefined?String(u.report_count):'')));
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    wrap.appendChild(tableWrap);
  }
  searchInput.addEventListener('input',draw);
  function load(){
    wrap.textContent=''; wrap.appendChild(loadingState());
    return api('/api/admin/users').then(function(d){
      allUsers=d.users||d||[];
      draw();
    }).catch(function(){ wrap.textContent=''; wrap.appendChild(errorState(load)); });
  }
  return load();
}
function screenNotFound(main){
  main.appendChild(el('h1',null,t('notFound')));
  main.appendChild(searchForm('',function(q){ location.hash='#/services?q='+encodeURIComponent(q); }));
  main.appendChild(linkBtn(t('goHome'),'home','btn','#/'));
}

/* ---------- router ---------- */
function parseRoute(){
  var hash=location.hash||'#/';
  var raw=hash.replace(/^#/,'')||'/';
  var parts=raw.split('?');
  var path=parts[0]||'/';
  var query={};
  if(parts[1]){
    parts[1].split('&').forEach(function(pair){
      var kv=pair.split('=');
      query[decodeURIComponent(kv[0])]=decodeURIComponent((kv[1]||'').replace(/\+/g,' '));
    });
  }
  var seg=path.split('/').filter(Boolean).map(function(s){ return decodeURIComponent(s); });
  if(!seg.length) return {name:'home',params:{},query:query};
  if(seg[0]==='services'&&seg.length===1) return {name:'services',params:{},query:query};
  if(seg[0]==='service'&&seg[1]) return {name:'service',params:{slug:seg[1]},query:query};
  if(seg[0]==='login') return {name:'login',params:{},query:query};
  if(seg[0]==='register') return {name:'register',params:{},query:query};
  if(seg[0]==='help') return {name:'help',params:{},query:query};
  if(seg[0]==='privacy') return {name:'privacy',params:{},query:query};
  if(seg[0]==='terms') return {name:'terms',params:{},query:query};
  if(seg[0]==='about') return {name:'about',params:{},query:query};
  if(seg[0]==='feedback') return {name:'feedback',params:{},query:query};
  if(seg[0]==='reports'&&seg.length===1) return {name:'reports',params:{},query:query};
  if(seg[0]==='reports'&&seg[1]==='new') return {name:'report-new',params:{},query:query};
  if(seg[0]==='account') return {name:'account',params:{},query:query};
  if(seg[0]==='my'&&seg.length===1) return {name:'dashboard',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='checklists'&&seg.length===2) return {name:'my-checklists',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='saved') return {name:'my-checklists',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='checklists'&&seg[2]) return {name:'my-checklist',params:{id:seg[2]},query:query};
  if(seg[0]==='my'&&seg[1]==='trackers'&&seg.length===2) return {name:'my-trackers',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='tracker'&&seg.length===2) return {name:'my-trackers',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='trackers'&&seg[2]==='new') return {name:'tracker-new',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='trackers'&&seg[2]&&seg[3]==='edit') return {name:'tracker-edit',params:{id:seg[2]},query:query};
  if(seg[0]==='my'&&seg[1]==='trackers'&&seg[2]) return {name:'tracker-detail',params:{id:seg[2]},query:query};
  if(seg[0]==='my'&&seg[1]==='reports'&&seg.length===2) return {name:'my-reports',params:{},query:query};
  if(seg[0]==='my'&&seg[1]==='reports'&&seg[2]&&seg[3]==='edit') return {name:'my-report-edit',params:{id:seg[2]},query:query};
  if(seg[0]==='my'&&seg[1]==='account') return {name:'account',params:{},query:query};
  if(seg[0]==='admin'&&seg.length===1) return {name:'admin',params:{},query:query};
  if(seg[0]==='admin'&&(seg[1]==='reports'||seg[1]==='queue')) return {name:'admin-reports',params:{},query:query};
  if(seg[0]==='admin'&&seg[1]==='feedback') return {name:'admin-feedback',params:{},query:query};
  if(seg[0]==='admin'&&seg[1]==='services'&&seg.length===2) return {name:'admin-services',params:{},query:query};
  if(seg[0]==='admin'&&seg[1]==='services'&&seg[2]) return {name:'admin-service-edit',params:{slug:seg[2]},query:query};
  if(seg[0]==='admin'&&seg[1]==='users') return {name:'admin-users',params:{},query:query};
  return {name:'not-found',params:{},query:query};
}
function renderRoute(){
  stopSpeech();
  hideToast();
  state.route=parseRoute();
  var titleKeys={home:'tagline',services:'allServices',reports:'reports',help:'help',
    privacy:'privacyWord',terms:'termsWord',about:'aboutWord',feedback:'feedbackWord',
    login:'login',register:'register',dashboard:'myPage',account:'accountTitle'};
  document.title=(titleKeys[state.route.name]?t(titleKeys[state.route.name])+' — ':'')+t('brandLine');
  renderChrome();
  var main=document.getElementById('main');
  main.textContent='';
  main.setAttribute('aria-busy','false');
  var r=state.route;
  var result;
  try{
    switch(r.name){
      case 'home': result=screenHome(main); break;
      case 'services': result=screenServices(main,r.query); break;
      case 'service': result=screenService(main,r.params.slug); break;
      case 'login': result=screenLogin(main); break;
      case 'register': result=screenRegister(main); break;
      case 'help': result=screenHelp(main); break;
      case 'privacy': result=screenLegal(main,'privacy'); break;
      case 'terms': result=screenLegal(main,'terms'); break;
      case 'about': result=screenLegal(main,'about'); break;
      case 'feedback': result=screenFeedback(main,r.query); break;
      case 'reports': result=screenReports(main,r.query); break;
      case 'report-new': result=screenReportNew(main,r.query); break;
      case 'dashboard': result=screenDashboard(main); break;
      case 'my-checklists': result=screenChecklists(main); break;
      case 'my-checklist': result=screenChecklistDetail(main,r.params.id); break;
      case 'my-trackers': result=screenTrackers(main); break;
      case 'tracker-new': result=screenTrackerNew(main,r.query); break;
      case 'tracker-edit': result=screenTrackerEdit(main,r.params.id); break;
      case 'tracker-detail': result=screenTrackerDetail(main,r.params.id); break;
      case 'my-reports': result=screenMyReports(main); break;
      case 'my-report-edit': result=screenMyReportEdit(main,r.params.id); break;
      case 'account': result=screenAccount(main); break;
      case 'admin': result=screenAdmin(main); break;
      case 'admin-reports': result=screenAdminReports(main,r.query); break;
      case 'admin-feedback': result=screenAdminFeedback(main,r.query); break;
      case 'admin-services': result=screenAdminServices(main); break;
      case 'admin-service-edit': result=screenAdminServiceEdit(main,r.params.slug); break;
      case 'admin-users': result=screenAdminUsers(main); break;
      default: result=screenNotFound(main);
    }
  }catch(e){
    main.textContent='';
    main.appendChild(errorState(function(){ renderRoute(); }));
    result=null;
  }
  return Promise.resolve(result);
}
function init(){
  initLang();
  renderChrome();
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js').catch(function(){ /* offline shell optional */ });
  }
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();
    deferredInstallPrompt=e;
    if(state.route.name==='home') renderRoute();
  });
  function updateOfflineBar(){
    var bar=document.getElementById('offline-bar');
    if(navigator.onLine===false){
      if(!bar){
        bar=el('div','offline-bar',t('offlineNow'));
        bar.id='offline-bar';
        bar.setAttribute('role','status');
        document.body.insertBefore(bar,document.getElementById('app-header'));
      }
      bar.hidden=false;
    }else if(bar){
      bar.hidden=true;
    }
  }
  window.addEventListener('offline',updateOfflineBar);
  window.addEventListener('online',function(){ updateOfflineBar(); toast(t('ready')); });
  updateOfflineBar();
  api('/api/auth/me').then(function(d){
    state.user=d.user||null;
    if(state.user&&state.user.lang_pref&&normalizeLang(state.user.lang_pref)!==state.lang){
      state.lang=normalizeLang(state.user.lang_pref);
      try{ localStorage.setItem('sevaiready_lang',state.lang); }catch(e){}
      applyHtmlLang();
    }
  }).catch(function(){
    state.user=null;
  }).then(function(){
    renderRoute();
  });
  window.addEventListener('hashchange',function(){
    renderRoute().then(function(){ window.scrollTo(0,0); });
  });
  if('speechSynthesis' in window){
    window.speechSynthesis.getVoices();
    if(window.speechSynthesis.onvoiceschanged!==undefined){
      window.speechSynthesis.onvoiceschanged=function(){ window.speechSynthesis.getVoices(); };
    }
  }
}
document.addEventListener('DOMContentLoaded',init);
