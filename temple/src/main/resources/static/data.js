/* ==================================================
   Temple content: ritual and festival details.
   Source: the official site www.dhabaleswarmandira.com.
   Island / suspension-bridge specific lines from that site were left out because they
   describe the Mahanadi island temple near Cuttack, not the Gurujanga (Khordha) shrine.
   Lookups are by name, so the cards still work when the list comes from the database.
================================================== */
window.TEMPLE_DATA = (function () {
  "use strict";

  const rituals = [
    {
      match: ["mangala"],
      kicker: "Morning Awakening",
      title: "Mangala Alati",
      lead: "The first sacred worship of the day, performed before dawn to awaken the deity and begin the temple routine with lamps, bells, incense and devotional chanting.",
      sections: [
        ["Spiritual Meaning", "The word Mangala means auspicious. This early worship invites divine grace at the start of the day and fills the sanctum with light, sound, fragrance and prayer."],
        ["Devotee Experience", "Devotees attend this ritual for a peaceful darshan, offering prayers for clarity, protection and a blessed beginning before daily life begins."],
        ["Temple Atmosphere", "The shrine remains calm and deeply devotional during this hour, with the glow of the lamp and the sound of bells marking the first public worship."],
      ],
      tips: [
        "Arrive early because morning darshan time is short.",
        "Maintain silence near the sanctum during the Alati.",
        "Flowers, bel leaves and simple prayers are commonly offered.",
      ],
      image: "images/mangala-alati.jpg",
    },
    {
      match: ["dwarapuja", "mahasnana"],
      kicker: "Door Worship & Sacred Bath",
      title: "Dwarapuja & Mahasnana",
      lead: "The temple gates are ritually worshipped and the deity is given a sacred grand bath with pure water, milk and holy ingredients.",
      sections: [
        ["Dwarapuja", "Dwarapuja honours the temple doorway as the threshold between the outer world and the sacred space of Lord Shiva. It prepares the shrine for the day of worship."],
        ["Mahasnana", "Mahasnana is the ceremonial bathing of the deity with sanctified water and traditional offerings, symbolising purity, renewal and divine presence."],
        ["Vedic Chanting", "Resonating hymns echo through the stone walls while devotees witness the bathing and the holy transformation of the deity."],
        ["Daily Importance", "This ritual prepares the sanctum for later worship, bhoga offerings and darshan, making it one of the most important morning temple services."],
      ],
      tips: [
        "Devotees may witness the morning preparation from permitted areas.",
        "Follow temple staff guidance during cleaning and bathing rituals.",
        "This is a good time for peaceful Shiva mantra chanting.",
      ],
      image: "images/shivalinga-offerings.jpg",
    },
    {
      match: ["balabhoga", "morning aarti"],
      kicker: "Morning Light Offering",
      title: "Balabhoga & Morning Aarti",
      lead: "Observed after the morning purification bath, the Morning Aarti welcomes the day's first major light offering, accompanied by traditional breakfast sweets.",
      sections: [
        ["Devotional Lighting", "A beautiful presentation of ghee lamps offered to Lord Shiva to invite auspicious energy."],
        ["Balabhoga Offering", "A sacred offering of sweetened rice flakes, banana and coconut to start the morning darshan."],
        ["Spiritual Attraction", "Devotees witness the transition of the morning prayers while receiving early prasada blessings directly from the temple."],
      ],
      tips: ["Ask the temple office about prasadam availability for the morning offering."],
      image: "images/shiva-parvati.jpg",
    },
    {
      match: ["raja bhoga"],
      kicker: "Mid-day Royal Feast",
      title: "Raja Bhoga",
      lead: "The mid-day royal offering presented to Lord Dhabaleswara inside the sanctum. This ritual is performed by the clergy only.",
      sections: [["For Visitors", "Public darshan continues around this offering according to temple guidance. Plan to stay for Rudra Abhisheka, which follows at noon."]],
      tips: [],
    },
    {
      match: ["rudra"],
      kicker: "Mid-day Worship",
      title: "Rudra Abhisheka",
      lead: "Mid-day abhisheka of the Shivalinga accompanied by the chanting of the Sri Rudram.",
      sections: [["Before the Rest Period", "This is the last public worship before Pahada, when the temple doors close for the afternoon."]],
      tips: ["Visit before 01:00 PM if you want darshan before the afternoon closure."],
    },
    {
      match: ["pahada"],
      kicker: "Midday Temple Rest",
      title: "Pahada",
      lead: "The daily rest period when the temple doors remain closed after the midday worship cycle, allowing the deity, priests and temple routine to pause before evening services.",
      sections: [
        ["Why Doors Close", "After the morning and midday rituals, the sanctum enters a quiet resting period. Public darshan is paused so the inner temple can remain undisturbed."],
        ["Planning Your Visit", "Plan darshan before 01:00 PM or after the temple reopens for evening worship. This helps avoid waiting during the closed hours."],
        ["Evening Reopening", "After Pahada, the temple prepares for Sandhya Aarti and evening prayers, bringing devotees back for the next major public worship period."],
      ],
      tips: [
        "Public darshan is not available during Pahada.",
        "Use this time for rest, prasada, or planning evening worship.",
        "Check temple notices for festival-day timing changes.",
      ],
      image: "images/temple-bedha-gate.jpg",
    },
    {
      match: ["sandhya"],
      kicker: "Twilight Offering",
      title: "Sandhya Aarti",
      lead: "As twilight falls, the Sandhya Aarti offers a captivating display of lights, deepas and dynamic chanting to honour Lord Shiva.",
      sections: [
        ["Twilight Chants", "Devotional hymns and Shiva stotrams are chanted in unison by priests and visitors."],
        ["Deepa Aradhana", "A multi-tiered brass oil lamp is waved in graceful circular patterns before the deity."],
        ["Atmosphere", "Devotees fill the temple halls to hear the rhythmic bell-ringing and witness the magnificent flame offerings."],
      ],
      tips: ["Arrive a little before 06:30 PM to find a good place for darshan."],
      image: "images/sanctum-worship.jpg",
      video: "https://www.dhabaleswarmandira.com/assets/sandya-C68wGklY.mp4",
    },
    {
      match: ["shayan"],
      kicker: "Cosmic Rest",
      title: "Shayan Aarti",
      lead: "The final aarti of the night, when the deity is put to rest. Performed by the clergy only.",
      sections: [["Closing of the Day", "After Shayan Aarti the temple closes for the night and reopens before dawn for Mangala Alati."]],
      tips: [],
    },
  ];

  const festivals = [
    {
      match: ["shivaratri"],
      name: "Maha Shivaratri",
      kicker: "Great Night of Shiva",
      season: "Phalguna · Krishna Chaturdashi",
      image: "images/lord-dhabaleswar.jpg",
      lead: "The most significant festival celebrated at Dhabaleswara Mandir, drawing devotees for fasting, vigil, worship and the lifting of the Maha Deepa.",
      timeline: [
        ["Dawn to Dusk", "Harihara Bheta & Abhishekam", "The day begins with a grand purification ritual. The Swayambhu Shiva Lingam is continuously bathed with water, milk, honey, curd and ghee. Devotees line up for hours to offer freshly plucked bel leaves.", "images/harihara-bheta.jpg"],
        ["8:00 PM onwards", "Jagrata & Akhanda Deepa", "As night falls, the inner sanctum glows with earthen lamps. Devotees keep Jagrata, the night-long vigil, chanting Om Namah Shivaya to ward off spiritual darkness.", "images/jagrata-deepa.jpg"],
        ["Midnight", "The Midnight Bedha Parikrama", "Priests perform the final and most intense round of meditative rituals inside the Garbha Griha, preparing the deity for the grand finale of the festival.", "images/bedha-parikrama.jpg"],
        ["Late Night / Pre-dawn", "The Lifting of the Maha Deepa", "Temple servitors climb to the top of the temple carrying a great flaming lamp. When the flame is secured aloft, bells ring out and devotees break their day-long fast.", "images/maha-deepa.jpg"],
      ],
      sections: [],
    },
    {
      match: ["bada", "osha"],
      name: "Bada Osha",
      kicker: "The Great Fasting",
      season: "Kartika · Shukla Chaturdashi",
      image: "images/bada-osha.jpg",
      lead: "The biggest festival of Dhabaleswar, famous for its grand fair and Gaja Bhoga. It falls on the 14th day of the waxing moon in Kartika and forms the climax of the five-day Panchuka.",
      sections: [
        ["The Great Fast", "Bada means great and Osha means sacred fast. It is the largest ritual fasting festival celebrated across Odisha, dedicated to Lord Shiva and observed from Kartika Shukla Trayodashi into Chaturdashi."],
        ["The Healing of King Krutu", "According to the Shiva Purana, King Krutu of Utkal fell victim to a severe skin disease and lost his kingdom. On a sage's advice he and his queen came to Dhabaleswar to perform the strict Bada Osha ritual. Pleased by his devotion, Lord Shiva cured him and restored his kingdom."],
        ["The Liberation of Lord Indra", "Another legend says Lord Indra, king of the gods, prayed and fasted here during Bada Osha to free himself from a curse placed upon him by Lord Brahma."],
        ["A Festival of Universal Well-being", "Unlike many local oshas observed mainly by women for their families, Bada Osha at Dhabaleswar is observed by both men and women seeking purification, good health and peace."],
      ],
      offerings: [
        ["Gaja Bhoga", "Also known as Gaja Pitha", "A large white sweet dumpling made from Arua rice flour, stuffed with grated coconut, jaggery, cardamom and camphor, steamed and offered during the quiet late-night transition from Trayodashi to Chaturdashi."],
        ["Tarana Prasad", "A cooling white liquid offering", "Rice water, curd, milk, black pepper and sugar: soothing and purifying for devotees completing a long fast. Served alongside Gaja Bhoga."],
        ["White Fruits, Flowers & Clothes", "Offerings for the White Lord", "The Lingam is bathed with 108 pitchers of holy water at Mangala Alati and later dressed in the Bada Singhar Besha. Devotees offer white lotus, jasmine, white cloth and white-fleshed fruits."],
      ],
    },
    {
      match: ["sitala", "shitala"],
      name: "Sitalasasti",
      kicker: "Divine Marriage Festival",
      season: "Jyestha · Shukla Sasthi",
      image: "images/sanctum-worship.jpg",
      lead: "A grand Odia celebration of the divine marriage of Lord Shiva and Goddess Parvati, held as the summer heat gives way to the monsoon.",
      sections: [
        ["Mythological Significance", "The demon Tarakasura could only be defeated by a son of Lord Shiva. After Sati's death Shiva withdrew into meditation; Goddess Shakti returned as Parvati and won his heart through penance. Sitalasasti celebrates the day Shiva agreed to marry her."],
        ["Why 'Sitala'", "Sitala means cooling: the divine union cools the scorching heat of Jyestha and invites the life-giving monsoon rains."],
        ["The Adoptive Parents", "Families from the community volunteer to act as the parents of the bride, Goddess Parvati, and the groom, Lord Shiva."],
        ["The Groom's Procession", "The family hosting Lord Shiva carries his brass Chala Pratima in a grand midnight Barat procession to the bride's house."],
        ["The Kanyadan", "The bride's family welcomes the groom with Vedic rituals, performs Kanyadan, bears the wedding expenses and distributes prasada, just as in a real family wedding."],
      ],
    },
    {
      match: ["makar"],
      name: "Makar Sankranti",
      kicker: "Harvest & Uttarayan",
      season: "Pausha · Sun enters Capricorn",
      image: "images/shivalinga-offerings.jpg",
      lead: "Marks the Sun's transit into Capricorn: warmer days, harvest gratitude and public celebration at the temple.",
      sections: [
        ["The Holy Bath", "Devotees begin before dawn with a ritual bath before entering the shrine."],
        ["Sun and Shiva Worship", "The solar worship of Sankranti merges with Shaivite devotion as pilgrims pray for harvest prosperity, health and a fruitful year."],
        ["Makara Mela", "The temple becomes the centre of a lively fair that draws devotees from nearby towns and villages."],
        ["Makar Chaula", "An uncooked harvest bhoga of newly harvested Arua rice with jaggery, coconut, banana, chhena, sesame, ginger and pepper, offered to the Swayambhu Shiva Lingam."],
        ["Makar Basma: Friendship Day", "Two people may seal a lifelong friendship by feeding each other Makar Chaula. Men then call their friend Maharshad, and women call theirs Makara."],
      ],
    },
    {
      match: ["pana"],
      name: "Pana Sankranti",
      kicker: "Odia New Year",
      season: "Baisakha · Maha Bishuba Sankranti",
      image: "images/shiva-parvati.jpg",
      lead: "The beginning of the Odia calendar year, celebrated with sacred worship, cooling offerings, charity and prayers for a peaceful year.",
      sections: [
        ["Bela Pana", "A cooling drink of bael fruit, water, jaggery, curd, coconut and spices, offered to the deity and shared among devotees as prasad."],
        ["Temple Blessings", "Families visit the shrine to seek Lord Shiva's blessings for health, prosperity and protection through the year."],
        ["Charity in Summer", "Giving water, cooling drinks and food reflects the temple tradition of caring for pilgrims and the wider community."],
      ],
    },
    {
      match: ["naga"],
      name: "Naga Chaturthi",
      kicker: "Serpent Worship",
      season: "Kartika · Shukla Chaturthi",
      image: "images/lord-dhabaleswar.jpg",
      lead: "Observed with reverence for the serpent deities, seeking protection, prosperity, fertility and harmony with nature.",
      sections: [
        ["Naga Puja", "Serpent deities are worshipped with milk, flowers, turmeric, sandal paste and prayers for protection from harm."],
        ["Connection to Lord Shiva", "Shiva wears the serpent Vasuki around his neck, symbolising mastery over fear, time, ego and destructive forces."],
        ["Respect for Nature", "Naga worship reminds devotees to honour the unseen guardians of land, water, soil and the natural world."],
      ],
    },
    {
      match: ["pausha", "pausa"],
      name: "Pausha Purnima",
      kicker: "Winter Full Moon",
      season: "Pausha · Purnima",
      image: "images/shivalinga-offerings.jpg",
      lead: "A festival of inner cleansing, discipline, gratitude, charity and full-moon devotion.",
      sections: [
        ["Dual Cosmic Energy", "Pausha belongs to Surya and Purnima to Chandra. Their alignment blends solar motivation with the calm brilliance of the winter full moon."],
        ["Puspuni & the Harvest", "Coinciding with Odisha's Puspuni harvest, farmers offer fresh grain and rice pudding with ghee and jaggery as bhoga to Lord Shiva."],
        ["Winter Charity", "Daan-Punya is central: blankets, warm clothes, winter grains, sesame sweets and hot khichdi are shared with those in need."],
      ],
    },
    {
      match: ["dola"],
      name: "Dola Purnima",
      kicker: "Spring Festival of Colours",
      season: "Phalguna · Purnima",
      image: "images/festival-palanquin.jpg",
      lead: "Odisha's devotional, colour-drenched spring celebration, unfolding over several days with processions and traditional fervour.",
      sections: [
        ["The Swing of Eternal Love", "Dola means swing, recalling Radha and Krishna on a decorated swing welcoming spring."],
        ["Fagu Dashami", "Six days before the full moon, deities are smeared with red Abira and offered seasonal delicacies."],
        ["Dola Biman Journey", "Deities are placed in decorated wooden Vimanas and carried house to house for offerings of fruit, sweets and Abira."],
        ["The Grand Melana", "On the eve of Purnima, Vimanas gather amid lamps, gongs, kirtans, conch shells and fireworks."],
      ],
    },
    {
      match: ["kartika"],
      name: "Kartika Purnima",
      kicker: "Holy Kartika Full Moon",
      season: "Kartika · Purnima",
      image: "images/odia-art.jpg",
      lead: "The most sacred full moon of Odisha's calendar, closing the Kartika Vrata and the five-day Panchuka.",
      sections: [
        ["Boita Bandana", "Before sunrise devotees bathe and float miniature boats of paper, cork or banana stem, lit with diyas, remembering the Sadhabas, Kalinga's ancient seafaring merchants."],
        ["Darshan in the Final Besha", "After Bada Osha, Lord Shiva is adorned in the season's final majestic Besha with sandalwood paste, white lotuses and sacred threads."],
        ["Habisa Dalma", "The day ends the month-long Habisa fast with a pure dalma of mung dal, raw banana, sweet potato and colocasia, cooked without turmeric, tomato or chilli."],
      ],
      chant: "Aa Ka Ma Boi, Pana Gua Thoi, Masaka Dharama Deu, Mahadipaku Chahi Thau.",
    },
  ];

  const find = (list, name) => {
    const n = String(name || "").toLowerCase();
    return list.find((x) => x.match.some((m) => n.includes(m))) || null;
  };

  return {
    rituals,
    festivals,
    findRitual: (name) => find(rituals, name),
    findFestival: (name) => find(festivals, name),
  };
})();
