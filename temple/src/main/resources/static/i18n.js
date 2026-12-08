/* =========================================================
   English / ଓଡ଼ିଆ language switch
   - The page is written in English. Each visible text piece whose
     English wording appears in OR below is swapped for its Odia text.
   - Switching back restores the English text exactly.
   - The choice is remembered in localStorage.
   ========================================================= */
(() => {
  "use strict";

  const STORE_KEY = "dhabaleswara-lang";

  // English text (whitespace-collapsed) -> Odia text.
  // An empty string hides an English fragment where Odia word order differs.
  const OR = {
    // ---------- header & navigation ----------
    "Skip to content": "ବିଷୟବସ୍ତୁକୁ ଯାଆନ୍ତୁ",
    "Baba Dhabaleswara Mandira": "ବାବା ଧବଳେଶ୍ୱର ମନ୍ଦିର",
    "Gurujanga · Khordha · Odisha": "ଗୁରୁଜଙ୍ଗ · ଖୋର୍ଦ୍ଧା · ଓଡ଼ିଶା",
    "Home": "ମୂଳପୃଷ୍ଠା",
    "Temple": "ମନ୍ଦିର",
    "Rituals": "ନୀତିକାନ୍ତି",
    "Festivals": "ପର୍ବପର୍ବାଣି",
    "Gallery": "ଗ୍ୟାଲେରୀ",
    "Visit": "ଦର୍ଶନ",
    "Help": "ସହାୟତା",
    "Plan Your Visit": "ଦର୍ଶନ ଯୋଜନା",
    "Our Temple": "ଆମ ମନ୍ଦିର",
    "The Legend": "କିମ୍ବଦନ୍ତୀ",
    "Daily Rituals": "ଦୈନିକ ନୀତି",
    "Maha Shivaratri": "ମହାଶିବରାତ୍ରି",
    "Visit & Directions": "ଦର୍ଶନ ଓ ପଥ ନିର୍ଦ୍ଦେଶ",
    "Nearby Places": "ନିକଟସ୍ଥ ସ୍ଥାନ",
    "Help & Support": "ସହାୟତା ଓ ସମର୍ଥନ",
    "Request a Seva": "ସେବା ପାଇଁ ଅନୁରୋଧ",
    "Contact & Social": "ଯୋଗାଯୋଗ ଓ ସୋସିଆଲ",

    // ---------- hero ----------
    "Baba": "ବାବା",
    "Dhabaleswara": "ଧବଳେଶ୍ୱର",
    "Mandira": "ମନ୍ଦିର",
    "Discover the Temple": "ମନ୍ଦିର ବିଷୟରେ ଜାଣନ୍ତୁ",
    "Today's Rituals": "ଆଜିର ନୀତି",
    "Scroll": "ତଳକୁ",
    "Welcome to Dhabaleswara Mandir": "ଧବଳେଶ୍ୱର ମନ୍ଦିରକୁ ସ୍ୱାଗତ",
    "Experience the joy of devotion": "ଭକ୍ତିର ଆନନ୍ଦ ଅନୁଭବ କରନ୍ତୁ",
    "Divine Serenity": "ଦିବ୍ୟ ଶାନ୍ତି",
    "Connect with the divine in peace": "ଶାନ୍ତିରେ ଦିବ୍ୟତା ସହ ଯୋଡ଼ି ହୁଅନ୍ତୁ",
    "Chant. Dance. Feast. Serve.": "ଜପ। ନୃତ୍ୟ। ଭୋଗ। ସେବା।",
    "A sacred place for prayer and peace": "ପ୍ରାର୍ଥନା ଓ ଶାନ୍ତିର ଏକ ପବିତ୍ର ସ୍ଥାନ",
    "Celebrate Every Festival": "ପ୍ରତିଟି ପର୍ବ ପାଳନ କରନ୍ତୁ",
    "Join the temple community in devotion": "ଭକ୍ତିରେ ମନ୍ଦିର ପରିବାର ସହ ଯୋଗ ଦିଅନ୍ତୁ",

    // ---------- highlights ----------
    "Two Centuries of Devotion": "ଦୁଇ ଶତାବ୍ଦୀର ଭକ୍ତି",
    "A historic shrine and cultural anchor of Gurujanga.": "ଗୁରୁଜଙ୍ଗର ଏକ ଐତିହାସିକ ପୀଠ ଓ ସାଂସ୍କୃତିକ କେନ୍ଦ୍ର।",
    "Patala Phita Shivalinga": "ପାତାଳଫଟା ଶିବଲିଙ୍ଗ",
    "A rare, partially submerged form of Lord Shiva.": "ପ୍ରଭୁ ଶିବଙ୍କ ଏକ ବିରଳ, ଆଂଶିକ ଭୂଗର୍ଭସ୍ଥ ରୂପ।",
    "Eight Daily Rituals": "ଦୈନିକ ଆଠଟି ନୀତି",
    "From Mangala Alati before dawn to Shayan Aarti.": "ଭୋରର ମଙ୍ଗଳ ଆଳତିଠାରୁ ଶୟନ ଆରତି ପର୍ଯ୍ୟନ୍ତ।",
    "Thirteen Festivals": "ତେରଟି ପର୍ବ",
    "Bāra Māsare Tera Parba, celebrated through the year.": "ବାର ମାସରେ ତେର ପର୍ବ, ବର୍ଷସାରା ପାଳିତ।",

    // ---------- section headings ----------
    "Our Sacred Heritage": "ଆମର ପବିତ୍ର ଐତିହ୍ୟ",
    "A cherished": "ଏକ ପ୍ରିୟ",
    "spiritual landmark": "ଆଧ୍ୟାତ୍ମିକ ପୀଠ",
    "Mythical Origin": "ପୌରାଣିକ ଉତ୍ପତ୍ତି",
    "The legend of the": "କିମ୍ବଦନ୍ତୀ:",
    "White Lord": "ଧବଳ ପ୍ରଭୁ",
    "Art, Culture & Architecture": "କଳା, ସଂସ୍କୃତି ଓ ସ୍ଥାପତ୍ୟ",
    "Explore the": "",
    "temple": "ମନ୍ଦିର ପରିକ୍ରମା",
    "Kalasa and crown": "କଳସ ଓ ମୁକୁଟ",
    "Sacred flags": "ପବିତ୍ର ପତାକା",
    "Lion figures": "ସିଂହ ମୂର୍ତ୍ତି",
    "Pidha roofs": "ପିଢ଼ା ଛାତ",
    "Shrine tiles": "ମନ୍ଦିର ଟାଇଲ୍",
    "Guardian entrance": "ରକ୍ଷକ ପ୍ରବେଶଦ୍ୱାର",
    "Kalinga Temple Architecture": "କଳିଙ୍ଗ ମନ୍ଦିର ସ୍ଥାପତ୍ୟ",
    "Daily": "ଦୈନିକ",
    "Enquire": "ପଚାରନ୍ତୁ",
    "The Ritual Timeline": "ନୀତି ସମୟସୂଚୀ",
    "Maha Shivaratri:": "ମହାଶିବରାତ୍ରି:",
    "The Great Night": "ମହାନ ରାତ୍ରି",
    "Dawn to Dusk": "ସକାଳରୁ ସନ୍ଧ୍ୟା",
    "8:00 PM onwards": "ରାତି 8:00ରୁ",
    "Midnight": "ମଧ୍ୟରାତ୍ରି",
    "Late night · Pre-dawn": "ଗଭୀର ରାତି · ଭୋର ପୂର୍ବରୁ",
    "Harihara Bheta & Abhishekam": "ହରିହର ଭେଟ ଓ ଅଭିଷେକ",
    "Jagrata & Akhanda Deepa": "ଜାଗର ଓ ଅଖଣ୍ଡ ଦୀପ",
    "The Midnight Bedha Parikrama": "ମଧ୍ୟରାତ୍ରିର ବେଢ଼ା ପରିକ୍ରମା",
    "The Lifting of the Maha Deepa": "ମହାଦୀପ ଉତ୍ତୋଳନ",
    "The Great Fasting": "ମହା ଉପବାସ",
    "Bada Osha at": "ବଡ଼ ଓଷା —",
    "Dhabaleswar": "ଧବଳେଶ୍ୱର",
    "Legends of King Krutu & Lord Indra": "ରାଜା କ୍ରତୁ ଓ ଇନ୍ଦ୍ରଙ୍କ କିମ୍ବଦନ୍ତୀ",
    "Gaja Bhoga": "ଗଜ ଭୋଗ",
    "Tarana Prasad": "ତରଣା ପ୍ରସାଦ",
    "White Offerings": "ଧଳା ଭୋଗ",
    "Odia Culture": "ଓଡ଼ିଆ ସଂସ୍କୃତି",
    "Celebrating Our Heritage": "ଆମ ଐତିହ୍ୟର ଉତ୍ସବ",
    "Bāra Māsare": "ବାର ମାସରେ",
    "Tera Parba": "ତେର ପର୍ବ",
    "Ask about festival visits": "ପର୍ବ ଦର୍ଶନ ବିଷୟରେ ପଚାରନ୍ତୁ",
    "Monthly observances": "ମାସିକ ପାଳନ",

    // ---------- festivals (official wording) ----------
    "Bada Osha": "ବଡ଼ ଓଷା",
    "Sitalasasti": "ଶୀତଳଷଷ୍ଠୀ",
    "Makar Sankranti": "ମକର ସଂକ୍ରାନ୍ତି",
    "Pana Sankranti": "ପଣା ସଂକ୍ରାନ୍ତି",
    "Naga Chaturthi": "ନାଗ ଚତୁର୍ଥୀ",
    "Pausha Purnima": "ପୌଷ ପୂର୍ଣ୍ଣିମା",
    "Dola Purnima": "ଦୋଳ ପୂର୍ଣ୍ଣିମା",
    "Kartika Purnima": "କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା",
    "The Great Night of Shiva, celebrated with night-long prayers and rituals.": "ଶିବଙ୍କ ମହାରାତ୍ରି, ରାତିସାରା ପ୍ରାର୍ଥନା ଓ ନୀତି ସହ ପାଳିତ।",
    "The biggest festival of Dhabaleswar, famous for its grand fair and Gaja Bhoga.": "ଧବଳେଶ୍ୱରର ସବୁଠାରୁ ବଡ଼ ପର୍ବ, ବିଶାଳ ମେଳା ଓ ଗଜ ଭୋଗ ପାଇଁ ପ୍ରସିଦ୍ଧ।",
    "The divine marriage of Lord Shiva and Goddess Parvati, celebrated with grand processions.": "ପ୍ରଭୁ ଶିବ ଓ ମା' ପାର୍ବତୀଙ୍କ ଦିବ୍ୟ ବିବାହ, ଭବ୍ୟ ଶୋଭାଯାତ୍ରା ସହ ପାଳିତ।",
    "Celebrating the transition of the Sun with holy dips in the Mahanadi and special offerings.": "ମହାନଦୀରେ ପବିତ୍ର ସ୍ନାନ ଓ ବିଶେଷ ଭୋଗ ସହ ସୂର୍ଯ୍ୟଙ୍କ ମକର ରାଶି ପ୍ରବେଶର ଉତ୍ସବ।",
    "Odisha New Year observed with cooling Pana, temple worship, and prayers for a blessed year.": "ଶୀତଳ ପଣା, ମନ୍ଦିର ପୂଜା ଓ ଶୁଭ ବର୍ଷ ପାଇଁ ପ୍ରାର୍ଥନା ସହ ଓଡ଼ିଆ ନୂଆ ବର୍ଷ।",
    "A sacred serpent worship festival observed with prayers for protection, fertility, and family welfare.": "ସୁରକ୍ଷା, ସନ୍ତାନ ଓ ପରିବାର ମଙ୍ଗଳ ପାଇଁ ପ୍ରାର୍ଥନା ସହ ପାଳିତ ପବିତ୍ର ନାଗ ପୂଜା।",
    "A significant lunar event in the month of Pausha with special abhishek and alankara.": "ବିଶେଷ ଅଭିଷେକ ଓ ଅଳଙ୍କାର ସହ ପୌଷ ମାସର ଏକ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ପୂର୍ଣ୍ଣିମା।",
    "The festival of colors celebrated with divine processions and traditional fervor.": "ଦିବ୍ୟ ଶୋଭାଯାତ୍ରା ଓ ପାରମ୍ପରିକ ଉତ୍ସାହ ସହ ପାଳିତ ରଙ୍ଗର ପର୍ବ।",
    "Sacred Boita Bandana celebrating the maritime glory of ancient Odisha.": "ପ୍ରାଚୀନ ଓଡ଼ିଶାର ସାମୁଦ୍ରିକ ଗୌରବ ସ୍ମରଣରେ ପବିତ୍ର ବୋଇତ ବନ୍ଦାଣ।",

    // ---------- services ----------
    "For Every Devotee": "ପ୍ରତ୍ୟେକ ଭକ୍ତଙ୍କ ପାଇଁ",
    "Devotee": "ଭକ୍ତ",
    "Services": "ସେବା",
    "Pooja Booking": "ପୂଜା ବୁକିଂ",
    "Enquire about poojas and sevas conducted in the temple, including Rudra Abhisheka and Sandhya Aarti.": "ରୁଦ୍ରାଭିଷେକ ଓ ସନ୍ଧ୍ୟା ଆରତି ସମେତ ମନ୍ଦିରରେ ହେଉଥିବା ପୂଜା ଓ ସେବା ବିଷୟରେ ପଚାରନ୍ତୁ।",
    "Request a pooja": "ପୂଜା ପାଇଁ ଅନୁରୋଧ",
    "Prasad": "ପ୍ରସାଦ",
    "Ask about blessed prasad from the temple, from Balabhoga to festival Gaja Bhoga.": "ବାଲ୍ୟଭୋଗଠାରୁ ପର୍ବର ଗଜ ଭୋଗ ପର୍ଯ୍ୟନ୍ତ ମନ୍ଦିର ପ୍ରସାଦ ବିଷୟରେ ପଚାରନ୍ତୁ।",
    "Get information": "ସୂଚନା ପାଆନ୍ତୁ",
    "Special Seva": "ବିଶେଷ ସେବା",
    "Arrange special sevas for important occasions and festivals.": "ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଅବସର ଓ ପର୍ବ ପାଇଁ ବିଶେଷ ସେବାର ବ୍ୟବସ୍ଥା କରନ୍ତୁ।",
    "Request a seva": "ସେବା ପାଇଁ ଅନୁରୋଧ",
    "Donate": "ଦାନ",
    "Support temple activities and maintenance through the official temple website.": "ଅଫିସିଆଲ ୱେବସାଇଟ ମାଧ୍ୟମରେ ମନ୍ଦିରର କାର୍ଯ୍ୟକଳାପ ଓ ରକ୍ଷଣାବେକ୍ଷଣରେ ସହଯୋଗ କରନ୍ତୁ।",
    "Donate on official site": "ଅଫିସିଆଲ ସାଇଟରେ ଦାନ କରନ୍ତୁ",
    "Directions straight to the temple in Gurujanga, Khordha.": "ଗୁରୁଜଙ୍ଗ, ଖୋର୍ଦ୍ଧାରେ ଥିବା ମନ୍ଦିର ପର୍ଯ୍ୟନ୍ତ ସିଧା ପଥ ନିର୍ଦ୍ଦେଶ।",
    "Get directions": "ପଥ ନିର୍ଦ୍ଦେଶ",
    "Helpdesk": "ସହାୟତା କେନ୍ଦ୍ର",
    "Need assistance? Reach the support hotline, email or our social channels.": "ସହାୟତା ଦରକାର? ହେଲ୍ପଲାଇନ, ଇମେଲ କିମ୍ବା ଆମ ସୋସିଆଲ ଚ୍ୟାନେଲରେ ଯୋଗାଯୋଗ କରନ୍ତୁ।",
    "Open Help & Support": "ସହାୟତା ଖୋଲନ୍ତୁ",

    // ---------- seva request ----------
    "Pooja & Seva": "ପୂଜା ଓ ସେବା",
    "Request a": "",
    "Seva": "ସେବା ପାଇଁ ଅନୁରୋଧ",
    "Rudra Abhisheka": "ରୁଦ୍ରାଭିଷେକ",
    "Sacred bathing of the Shivalinga with Vedic chants": "ବେଦ ମନ୍ତ୍ର ସହ ଶିବଲିଙ୍ଗର ପବିତ୍ର ଅଭିଷେକ",
    "Archana": "ଅର୍ଚ୍ଚନା",
    "Prayer offered in your name and gotra": "ଆପଣଙ୍କ ନାମ ଓ ଗୋତ୍ରରେ ପ୍ରାର୍ଥନା",
    "Bilwa Patra": "ବେଲପତ୍ର",
    "Offering of sacred bel leaves to Mahadev": "ମହାଦେବଙ୍କୁ ପବିତ୍ର ବେଲପତ୍ର ଅର୍ପଣ",
    "Deepa Seva": "ଦୀପ ସେବା",
    "Ghee lamps lit during the evening aarti": "ସନ୍ଧ୍ୟା ଆରତି ସମୟରେ ଘିଅ ଦୀପ",
    "Annadana": "ଅନ୍ନଦାନ",
    "Sponsor prasad for devotees": "ଭକ୍ତଙ୍କ ପାଇଁ ପ୍ରସାଦ ଦାନ",
    "Festival Seva": "ପର୍ବ ସେବା",
    "Shivaratri, Bada Osha, Kartika and more": "ଶିବରାତ୍ରି, ବଡ଼ ଓଷା, କାର୍ତ୍ତିକ ଓ ଅଧିକ",
    "Preferred date": "ପସନ୍ଦର ତାରିଖ",
    "Devotees attending": "ଉପସ୍ଥିତ ଭକ୍ତ ସଂଖ୍ୟା",
    "Preferred time": "ପସନ୍ଦର ସମୟ",
    "Pick a date to see open slots": "ଖାଲି ସମୟ ଦେଖିବାକୁ ତାରିଖ ବାଛନ୍ତୁ",
    "Your name": "ଆପଣଙ୍କ ନାମ",
    "Email address": "ଇମେଲ ଠିକଣା",
    "Phone / WhatsApp": "ଫୋନ / ହ୍ୱାଟସଆପ",
    "(recommended)": "(ସୁପାରିଶ)",
    "Gotra / names for sankalpa": "ସଂକଳ୍ପ ପାଇଁ ଗୋତ୍ର / ନାମ",
    "(optional)": "(ଇଚ୍ଛାଧୀନ)",
    "Anything the office should know?": "ଅଫିସକୁ ଜଣାଇବାକୁ କିଛି ଅଛି କି?",
    "Send Seva Request": "ସେବା ଅନୁରୋଧ ପଠାନ୍ତୁ",

    // ---------- gallery ----------
    "Divine Visuals": "ଦିବ୍ୟ ଦୃଶ୍ୟ",
    "Moments of": "",
    "Divinity": "ଦିବ୍ୟ ମୁହୂର୍ତ୍ତ",
    "Drag or swipe the ring of photos and videos. Tap one to open it.": "ଫଟୋ ଓ ଭିଡିଓର ଚକ୍ରକୁ ଟାଣନ୍ତୁ କିମ୍ବା ସ୍ୱାଇପ କରନ୍ତୁ। ଖୋଲିବାକୁ ଗୋଟିଏରେ ଟ୍ୟାପ କରନ୍ତୁ।",
    "Temple Outer View": "ମନ୍ଦିରର ବାହ୍ୟ ଦୃଶ୍ୟ",
    "Lord Dhabaleswar": "ପ୍ରଭୁ ଧବଳେଶ୍ୱର",
    "Auspicious Shivalinga": "ଶୁଭ ଶିବଲିଙ୍ଗ",
    "Sitalasasti Celebrations": "ଶୀତଳଷଷ୍ଠୀ ଉତ୍ସବ",
    "Divine Morning": "ଦିବ୍ୟ ପ୍ରଭାତ",
    "Festival Palanquin": "ପର୍ବର ବିମାନ",
    "Temple Bedha Gate": "ମନ୍ଦିରର ବେଢ଼ା ଦ୍ୱାର",
    "Bedha Gate": "ବେଢ଼ା ଦ୍ୱାର",
    "Night Ritual · Video": "ରାତ୍ରି ନୀତି · ଭିଡିଓ",
    "Night Ritual at the Sanctum": "ଗର୍ଭଗୃହରେ ରାତ୍ରି ନୀତି",
    "In the News · YouTube": "ଖବରରେ · ୟୁଟ୍ୟୁବ",
    "Kanak News: Dhabaleswar Temple, Khordha": "କନକ ନ୍ୟୁଜ: ଧବଳେଶ୍ୱର ମନ୍ଦିର, ଖୋର୍ଦ୍ଧା",
    "Temple View": "ମନ୍ଦିର ଦୃଶ୍ୟ",
    "Peaceful surroundings of the mandir.": "ମନ୍ଦିରର ଶାନ୍ତ ପରିବେଶ।",
    "Sandhya Aarti": "ସନ୍ଧ୍ୟା ଆରତି",
    "The twilight offering of lights.": "ସନ୍ଧ୍ୟାର ଦୀପ ଅର୍ପଣ।",
    "Mahasnana": "ମହାସ୍ନାନ",
    "The sacred morning bath.": "ସକାଳର ପବିତ୍ର ସ୍ନାନ।",
    "Devotional Moments": "ଭକ୍ତିମୟ ମୁହୂର୍ତ୍ତ",
    "Experience moments of faith.": "ବିଶ୍ୱାସର ମୁହୂର୍ତ୍ତ ଅନୁଭବ କରନ୍ତୁ।",
    "Temple Bedha": "ମନ୍ଦିର ବେଢ଼ା",
    "Around the temple boundary.": "ମନ୍ଦିର ବେଢ଼ା ଚାରିପାଖେ।",

    // ---------- prayer ----------
    "Offer Your Prayer": "ଆପଣଙ୍କ ପ୍ରାର୍ଥନା ଅର୍ପଣ କରନ୍ତୁ",
    "Ring the bell,": "ଘଣ୍ଟି ବଜାନ୍ତୁ,",
    "light a diya": "ଦୀପ ଜାଳନ୍ତୁ",
    "Ring the bell": "ଘଣ୍ଟି ବଜାନ୍ତୁ",
    "Light a diya": "ଦୀପ ଜାଳନ୍ତୁ",

    // ---------- visit ----------
    "Temple Location": "ମନ୍ଦିରର ଅବସ୍ଥାନ",
    "Plan your": "ଆପଣଙ୍କ",
    "visit": "ଦର୍ଶନ ଯୋଜନା",
    "Get Directions": "ପଥ ନିର୍ଦ୍ଦେଶ",
    "Share": "ସେୟାର",
    "View on Google Maps": "ଗୁଗଲ ମ୍ୟାପରେ ଦେଖନ୍ତୁ",
    "How to reach": "କିପରି ପହଞ୍ଚିବେ",
    "Visitor guidelines": "ଦର୍ଶନାର୍ଥୀଙ୍କ ପାଇଁ ନିର୍ଦ୍ଦେଶାବଳୀ",
    "Around Khordha": "ଖୋର୍ଦ୍ଧା ଆଖପାଖ",
    "Nearby": "ନିକଟସ୍ଥ",
    "sacred places": "ପବିତ୍ର ସ୍ଥାନ",
    "Directions": "ପଥ ନିର୍ଦ୍ଦେଶ",

    // ---------- contact ----------
    "We Are Here to Help": "ଆମେ ସାହାଯ୍ୟ ପାଇଁ ଅଛୁ",
    "Connect with": "ଯୋଗାଯୋଗ —",
    "Send an Enquiry": "ଜିଜ୍ଞାସା ପଠାନ୍ତୁ",
    "Fill in the form and we will get back to you.": "ଫର୍ମ ପୂରଣ କରନ୍ତୁ, ଆମେ ଆପଣଙ୍କୁ ଯୋଗାଯୋଗ କରିବୁ।",
    "Phone number": "ଫୋନ ନମ୍ବର",
    "Enquiry type": "ଜିଜ୍ଞାସାର ପ୍ରକାର",
    "Your message": "ଆପଣଙ୍କ ବାର୍ତ୍ତା",
    "Send Enquiry": "ଜିଜ୍ଞାସା ପଠାନ୍ତୁ",

    // ---------- help ----------
    "How can we": "ଆମେ କିପରି",
    "help you?": "ସାହାଯ୍ୟ କରିପାରିବୁ?",
    "Call the helpdesk": "ହେଲ୍ପଡେସ୍କକୁ କଲ କରନ୍ତୁ",
    "WhatsApp": "ହ୍ୱାଟସଆପ",
    "Chat with the temple office": "ମନ୍ଦିର ଅଫିସ ସହ ଚାଟ କରନ୍ତୁ",
    "Email": "ଇମେଲ",
    "Reply within 1–2 days": "1–2 ଦିନରେ ଉତ୍ତର",
    "Seva Sahayak": "ସେବା ସହାୟକ",
    "Instant answers from the assistant": "ସହାୟକଙ୍କଠାରୁ ତୁରନ୍ତ ଉତ୍ତର",
    "Available 24 × 7": "24 × 7 ଉପଲବ୍ଧ",
    "All": "ସମସ୍ତ",
    "Visiting": "ଦର୍ଶନ",
    "Facilities": "ସୁବିଧା",
    "Contact & Online": "ଯୋଗାଯୋଗ ଓ ଅନଲାଇନ",
    "Ask Seva Sahayak": "ସେବା ସହାୟକଙ୍କୁ ପଚାରନ୍ତୁ",
    "Ask the temple office": "ମନ୍ଦିର ଅଫିସକୁ ପଚାରନ୍ତୁ",
    "Accessibility": "ସୁଗମତା",
    "High contrast": "ଉଚ୍ଚ କଣ୍ଟ୍ରାଷ୍ଟ",
    "Reduce motion and effects": "ଗତି ଓ ପ୍ରଭାବ କମାନ୍ତୁ",
    "Underline links": "ଲିଙ୍କ ତଳେ ରେଖା ଦିଅନ୍ତୁ",
    "Reset to default": "ପୂର୍ବାବସ୍ଥାକୁ ଫେରାନ୍ତୁ",
    "Quick help": "ଶୀଘ୍ର ସହାୟତା",
    "Today's ritual timings": "ଆଜିର ନୀତି ସମୟ",
    "Request a pooja or seva": "ପୂଜା ବା ସେବା ପାଇଁ ଅନୁରୋଧ",
    "Directions & how to reach": "ପଥ ନିର୍ଦ୍ଦେଶ ଓ କିପରି ପହଞ୍ଚିବେ",
    "Festival calendar": "ପର୍ବ କ୍ୟାଲେଣ୍ଡର",
    "Send an enquiry": "ଜିଜ୍ଞାସା ପଠାନ୍ତୁ",
    "WhatsApp, social links & QR": "ହ୍ୱାଟସଆପ, ସୋସିଆଲ ଲିଙ୍କ ଓ QR",
    "Helpdesk & social channels": "ହେଲ୍ପଡେସ୍କ ଓ ସୋସିଆଲ ଚ୍ୟାନେଲ",
    "Install as an app": "ଆପ ଭାବେ ଇନଷ୍ଟଲ କରନ୍ତୁ",

    // ---------- contact & connect ----------
    "Stay Connected": "ଯୋଗାଯୋଗରେ ରୁହନ୍ତୁ",
    "Contact &": "ଯୋଗାଯୋଗ ଓ",
    "Connect": "ସମ୍ପର୍କ",
    "Temple office": "ମନ୍ଦିର ଅଫିସ",
    "WhatsApp chat": "ହ୍ୱାଟସଆପ ଚାଟ",
    "+91 93372 87145 · tap to start chatting": "+91 93372 87145 · ଚାଟ ଆରମ୍ଭ କରିବାକୁ ଟ୍ୟାପ କରନ୍ତୁ",
    "Support phone": "ସହାୟତା ଫୋନ",
    "+91 6755 123456 · 6:00 AM – 9:00 PM IST": "+91 6755 123456 · ସକାଳ 6:00 – ରାତି 9:00 IST",
    "Copy email address": "ଇମେଲ ଠିକଣା କପି କରନ୍ତୁ",
    "For use in any mail app": "ଯେକୌଣସି ମେଲ ଆପରେ ବ୍ୟବହାର ପାଇଁ",
    "Follow the temple": "ମନ୍ଦିରକୁ ଅନୁସରଣ କରନ୍ତୁ",
    "Scan to chat": "ଚାଟ ପାଇଁ ସ୍କାନ କରନ୍ତୁ",
    "Download QR": "QR ଡାଉନଲୋଡ",

    // ---------- footer ----------
    "Explore": "ଅନ୍ୱେଷଣ",
    "Devotees": "ଭକ୍ତଗଣ",
    "Pooja & Prasad": "ପୂଜା ଓ ପ୍ରସାଦ",
    "Offer a Prayer": "ପ୍ରାର୍ଥନା ଅର୍ପଣ",
    "Help & FAQ": "ସହାୟତା ଓ ପ୍ରଶ୍ନୋତ୍ତର",
    "Visit Us": "ଆମ ପାଖକୁ ଆସନ୍ତୁ",
    "Gurujanga, Khordha, Odisha, India": "ଗୁରୁଜଙ୍ଗ, ଖୋର୍ଦ୍ଧା, ଓଡ଼ିଶା, ଭାରତ",
    "Open in Google Maps": "ଗୁଗଲ ମ୍ୟାପରେ ଖୋଲନ୍ତୁ",
    "Official Website": "ଅଫିସିଆଲ ୱେବସାଇଟ",
    "Dhabaleswara Mandir. All rights reserved.": "ଧବଳେଶ୍ୱର ମନ୍ଦିର। ସର୍ବସ୍ୱତ୍ୱ ସଂରକ୍ଷିତ।",
    "Admin login": "ଆଡମିନ ଲଗଇନ",
    "Back to top": "ଉପରକୁ ଫେରନ୍ତୁ",
  };

  // Larger translation pack (page text, festival / ritual stories, live messages)
  // lives in i18n-or.js, loaded just before this file.
  const PACK = window.ODIA_PACK || {};
  Object.assign(OR, PACK.map || {});
  const OR_ATTR = Object.assign({}, OR, PACK.attrs || {});
  const PATTERNS = (PACK.patterns || []).map((p) => {
    try { return { re: new RegExp(p.re), or: p.or }; } catch (e) { return null; }
  }).filter(Boolean);

  const ATTRS = ["aria-label", "title", "placeholder", "alt", "data-caption", "data-sub"];
  const SKIP = "script, style, [lang='sa'], [data-no-i18n], .lang-menu";
  const norm = (v) => v.replace(/\s+/g, " ").trim();
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // English -> Odia for one string; null when we have no translation
  function lookup(text, dict = OR) {
    const k = norm(text);
    if (!k) return null;
    if (own(dict, k)) return dict[k];
    for (const p of PATTERNS) {
      const m = k.match(p.re);
      if (m) {
        return p.or.replace(/\{(\d+)\}/g, (_, i) => {
          const g = m[+i] ?? "";
          return own(dict, norm(g)) ? dict[norm(g)] : g;
        });
      }
    }
    return null;
  }

  // what we changed, so English can be restored exactly
  const textEdits = new Map(); // text node -> { en, or }
  const attrEdits = new Map(); // element -> { attr: { en, or } }
  let current = "en";
  let applying = false;

  function translateText(n) {
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    const v = n.nodeValue;
    const t = lookup(v);
    if (t === null) return;
    const lead = v.match(/^\s*/)[0];
    const tail = v.match(/\s*$/)[0];
    const or = t ? lead + t + tail : (lead || tail ? " " : "");
    if (or === v) return;
    n.nodeValue = or;
    textEdits.set(n, { en: v, or });
  }

  function translateAttrs(elm) {
    if (elm.closest(SKIP)) return;
    ATTRS.forEach((a) => {
      const v = elm.getAttribute(a);
      if (!v) return;
      const t = lookup(v, OR_ATTR);
      if (!t || t === v) return;
      elm.setAttribute(a, t);
      const rec = attrEdits.get(elm) || {};
      rec[a] = { en: v, or: t };
      attrEdits.set(elm, rec);
    });
  }

  function translateTree(root) {
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) translateText(n);
    if (root.matches(ATTRS.map((a) => `[${a}]`).join(","))) translateAttrs(root);
    root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(",")).forEach(translateAttrs);
  }

  // keep translating text that scripts add later (pop-ups, live status, chat, toasts)
  const observer = new MutationObserver((records) => {
    if (applying) return;
    applying = true;
    for (const r of records) {
      if (r.type === "characterData") translateText(r.target);
      else if (r.type === "attributes") translateAttrs(r.target);
      else r.addedNodes.forEach(translateTree);
    }
    applying = false;
  });
  const watch = () => observer.observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS,
  });

  let enTitle = document.title;
  function toOdia() {
    applying = true;
    translateTree(document.body);
    enTitle = document.title;
    const tt = lookup(document.title);
    if (tt) document.title = tt;
    applying = false;
    watch();
  }

  function toEnglish() {
    observer.disconnect();
    applying = true;
    // restore only what other scripts have not changed since
    textEdits.forEach(({ en, or }, n) => { if (n.isConnected && n.nodeValue === or) n.nodeValue = en; });
    textEdits.clear();
    attrEdits.forEach((rec, elm) => {
      Object.entries(rec).forEach(([a, { en, or }]) => { if (elm.getAttribute(a) === or) elm.setAttribute(a, en); });
    });
    attrEdits.clear();
    document.title = enTitle;
    applying = false;
  }

  // English text of an element, even while it is shown in Odia
  function en(elm) {
    if (!elm) return "";
    if (current !== "or") return elm.textContent;
    let out = "";
    const w = document.createTreeWalker(elm, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const rec = textEdits.get(n);
      out += rec && n.nodeValue === rec.or ? rec.en : n.nodeValue;
    }
    return out;
  }
  // a string in the language currently shown
  function t(text) {
    if (current !== "or" || !text) return text;
    const r = lookup(text);
    return r === null || r === "" ? text : r;
  }

  const LANGS = { en: "English", or: "ଓଡ଼ିଆ" };
  function setLang(lang, save = true) {
    lang = lang === "or" ? "or" : "en";
    if (lang !== current) {
      current = lang;
      if (lang === "or") toOdia(); else toEnglish();
      // hero caption follows the (translated) slide attributes
      const active = document.querySelector(".hero-slide.is-active");
      const cap = document.querySelector("#heroCaption");
      const sub = document.querySelector("#heroSub");
      if (active && cap) cap.textContent = active.dataset.caption || cap.textContent;
      if (active && sub) sub.textContent = active.dataset.sub || sub.textContent;
      document.documentElement.lang = lang;
      document.documentElement.dataset.lang = lang;
      document.dispatchEvent(new CustomEvent("temple:lang", { detail: { lang } }));
      window.dispatchEvent(new Event("resize")); // nav underline, carousel sizes
    }
    syncMenu();
    if (save) { try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* private mode */ } }
  }

  /* ---------- language dropdown ---------- */
  const wrap = () => document.querySelector("#langSwitch");
  function syncMenu() {
    const w = wrap();
    if (!w) return;
    w.querySelector(".lang-current").textContent = LANGS[current];
    w.querySelectorAll("[data-lang]").forEach((o) => {
      const on = o.dataset.lang === current;
      o.setAttribute("aria-checked", String(on));
      o.tabIndex = on ? 0 : -1;
    });
  }
  function openMenu(focus) {
    const w = wrap();
    const btn = w.querySelector(".lang-button");
    const menu = w.querySelector(".lang-menu");
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    w.classList.add("is-open");
    if (focus) (menu.querySelector('[aria-checked="true"]') || menu.querySelector("[data-lang]")).focus();
  }
  function closeMenu(returnFocus) {
    const w = wrap();
    if (!w || w.querySelector(".lang-menu").hidden) return;
    w.querySelector(".lang-menu").hidden = true;
    w.querySelector(".lang-button").setAttribute("aria-expanded", "false");
    w.classList.remove("is-open");
    if (returnFocus) w.querySelector(".lang-button").focus();
  }

  function init() {
    const w = wrap();
    if (w) {
      const btn = w.querySelector(".lang-button");
      const menu = w.querySelector(".lang-menu");
      btn.addEventListener("click", () => (menu.hidden ? openMenu(false) : closeMenu(false)));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); openMenu(true); }
      });
      menu.addEventListener("click", (e) => {
        const o = e.target.closest("[data-lang]");
        if (!o) return;
        setLang(o.dataset.lang);
        closeMenu(true);
      });
      menu.addEventListener("keydown", (e) => {
        const items = [...menu.querySelectorAll("[data-lang]")];
        const i = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus();
        } else if (e.key === "Escape") { closeMenu(true); }
        else if (e.key === "Tab") { closeMenu(false); }
      });
      document.addEventListener("click", (e) => { if (!w.contains(e.target)) closeMenu(false); });
    }
    let saved = "en";
    try { saved = localStorage.getItem(STORE_KEY) || "en"; } catch (e) { /* ignore */ }
    if (saved === "or") setLang("or", false); else syncMenu();
    document.documentElement.classList.remove("i18n-pending");
  }

  window.templeLang = { set: setLang, get: () => current, en, t };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
