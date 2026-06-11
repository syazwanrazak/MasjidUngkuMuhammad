// Static data for Masjid Al-Itisam prototype
// Times for "today" — May 4, 2026, Kuala Lumpur-ish

const PRAYERS = [
  { id: "fajr",    name: "Fajr",    arabic: "الفجر",   time: "5:48",   period: "AM", malay: "Subuh",   minutes: 5 * 60 + 48 },
  { id: "sunrise", name: "Sunrise", arabic: "الشروق",  time: "7:08",   period: "AM", malay: "Syuruk",  minutes: 7 * 60 + 8,  passive: true },
  { id: "dhuhr",   name: "Dhuhr",   arabic: "الظهر",   time: "1:14",   period: "PM", malay: "Zohor",   minutes: 13 * 60 + 14 },
  { id: "asr",     name: "Asr",     arabic: "العصر",   time: "4:36",   period: "PM", malay: "Asar",    minutes: 16 * 60 + 36 },
  { id: "maghrib", name: "Maghrib", arabic: "المغرب",  time: "7:21",   period: "PM", malay: "Maghrib", minutes: 19 * 60 + 21 },
  { id: "isha",    name: "Isha",    arabic: "العشاء",  time: "8:34",   period: "PM", malay: "Isyak",   minutes: 20 * 60 + 34 },
];

const WEEK_TIMES = [
  // Mon - Sun, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha
  { day: "Mon",  date: "5",  times: ["5:49", "7:09", "1:14", "4:36", "7:20", "8:33"] },
  { day: "Tue",  date: "6",  times: ["5:49", "7:09", "1:14", "4:36", "7:20", "8:33"] },
  { day: "Wed",  date: "7",  times: ["5:48", "7:08", "1:14", "4:36", "7:21", "8:34"], today: true },
  { day: "Thu",  date: "8",  times: ["5:48", "7:08", "1:14", "4:36", "7:21", "8:34"] },
  { day: "Fri",  date: "9",  times: ["5:47", "7:07", "1:14", "4:35", "7:21", "8:34"], jumuah: true },
  { day: "Sat",  date: "10", times: ["5:47", "7:07", "1:14", "4:35", "7:22", "8:35"] },
  { day: "Sun",  date: "11", times: ["5:46", "7:06", "1:14", "4:35", "7:22", "8:35"] },
];

const EVENTS = [
  {
    id: "tafsir-fri",
    title: "Tafsir Surah Yasin",
    titleMs: "Kuliah Tafsir",
    speaker: "Ustaz Hafiz Rahman",
    category: "Kuliah",
    date: "Fri, May 8",
    time: "After Maghrib",
    img: "MAIN HALL · CANDLELIT",
    color: "olive",
    spots: 42,
    capacity: 80,
    featured: true,
    desc: "A weekly contemplation through the heart of the Qur'an. Open to all, walk-ins welcome.",
  },
  {
    id: "ramadan-iftar",
    title: "Community Iftar",
    titleMs: "Iftar Beramai",
    speaker: "Open to all",
    category: "Community",
    date: "Sat, May 9",
    time: "6:50 PM",
    img: "COURTYARD · LANTERNS",
    color: "brass",
    spots: 188,
    capacity: 250,
    desc: "Break your fast together. Dates, kurma and a warm meal under the stars.",
  },
  {
    id: "youth-quran",
    title: "Quran for Youth",
    titleMs: "Tahsin Remaja",
    speaker: "Ustazah Aishah",
    category: "Class",
    date: "Sun, May 10",
    time: "10:00 AM",
    img: "STUDY ROOM · MORNING LIGHT",
    color: "teal",
    spots: 14,
    capacity: 20,
    desc: "Tajweed and memorisation circle for ages 13–18. Six-week cohort.",
  },
  {
    id: "muallaf",
    title: "Welcome Circle",
    titleMs: "Kelas Mualaf",
    speaker: "Imam Yusuf",
    category: "Class",
    date: "Mon, May 11",
    time: "8:00 PM",
    img: "LIBRARY · QUIET",
    color: "olive",
    spots: 6,
    capacity: 12,
    desc: "A gentle introduction to Islam for new Muslims and curious neighbours.",
  },
  {
    id: "marriage",
    title: "Marriage Workshop",
    titleMs: "Bengkel Munakahat",
    speaker: "Dr. Siti & Ust. Faisal",
    category: "Workshop",
    date: "Sat, May 16",
    time: "9:00 AM",
    img: "HALL · DAYTIME",
    color: "brass",
    spots: 22,
    capacity: 40,
    desc: "Two-day intensive on building a tranquil household, rooted in the sunnah.",
  },
  {
    id: "janazah",
    title: "Janazah Training",
    titleMs: "Pengurusan Jenazah",
    speaker: "Ust. Mohd Asri",
    category: "Workshop",
    date: "Sun, May 17",
    time: "9:00 AM",
    img: "WUDU AREA · SOFT",
    color: "teal",
    spots: 9,
    capacity: 30,
    desc: "Practical training for caring for our loved ones, from washing to burial.",
  },
];

const CAMPAIGNS = [
  {
    id: "roof",
    title: "Restore the Main Roof",
    titleMs: "Baiki Bumbung",
    raised: 47800,
    goal: 75000,
    donors: 312,
    daysLeft: 18,
    blurb: "After thirty years of rain, our roof is asking for kindness.",
  },
  {
    id: "iftar",
    title: "Sponsor 1,000 Iftar Meals",
    titleMs: "Sumbang Iftar",
    raised: 22400,
    goal: 30000,
    donors: 580,
    daysLeft: 26,
    blurb: "RM 30 feeds one neighbour for a sunset they'll remember.",
  },
  {
    id: "scholarship",
    title: "Hafiz Scholarship Fund",
    titleMs: "Tabung Tahfiz",
    raised: 89200,
    goal: 120000,
    donors: 924,
    daysLeft: 90,
    blurb: "Twelve children. One Qur'an. A lifetime of light.",
  },
];

const ANNOUNCEMENTS = [
  {
    pinned: true,
    type: "Important",
    title: "Friday prayer moves to 1:30 PM this week",
    body: "Khutbah by Ustaz Hafiz. Please arrive early — overflow tent ready in the courtyard.",
    date: "May 4",
  },
  {
    type: "Notice",
    title: "Ramadan tarawih schedule released",
    body: "20 rakaat with two readers. Children's prayer area opens 8:30 PM.",
    date: "May 3",
  },
  {
    type: "Update",
    title: "New parking arrangement",
    body: "The west lot is closed for resurfacing. Use Jalan Damai or the school behind us.",
    date: "May 1",
  },
  {
    type: "Notice",
    title: "Quran circle for sisters resumes",
    body: "Every Wednesday after Asr in the Salwa room. Tea and dates provided.",
    date: "Apr 29",
  },
];

const HADITH = {
  arabic: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ",
  translit: "Innamal a'malu bin-niyyat",
  english: "Actions are but by intentions, and every man shall have only what he intended.",
  malay: "Sesungguhnya setiap amalan itu bergantung kepada niat.",
  source: "Sahih al-Bukhari · Hadith 1",
};

const VERSE = {
  arabic: "وَمَن يَتَّقِ ٱللَّهَ يَجْعَل لَّهُۥ مَخْرَجًۭا",
  english: "And whoever is mindful of Allah, He will make a way out for them.",
  malay: "Sesiapa yang bertaqwa kepada Allah, nescaya Allah akan menjadikan baginya jalan keluar.",
  source: "Surah At-Talaq · 65:2",
};

window.MASJID_DATA = { PRAYERS, WEEK_TIMES, EVENTS, CAMPAIGNS, ANNOUNCEMENTS, HADITH, VERSE };
