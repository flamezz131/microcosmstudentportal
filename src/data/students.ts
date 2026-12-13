import type { Student } from "@/types";

/**
 * Microcosm Amplified Track students (from the Amplified Track list supplied by the team), in list order.
 * The home page shows the first eight; "View all students" and the Students page show everyone.
 * Only the name, year, department and (where supplied) a photo are published. Roll numbers are NOT
 * stored here: everything in this file ships to every visitor's browser.
 * Year and department come from the roll number: 24 = 3rd year, 25 = 2nd year; BAD = Artificial
 * Intelligence and Data Science, BCS = Computer Science and Engineering, BIT = Information Technology,
 * BBT = Biotechnology, BEE = Electrical and Electronics Engineering, BEI = Electronics and Instrumentation Engineering.
 * Photos: public/images/students/<id>.jpg. Without one, the card shows initials.
 */
export const students: Student[] = [
  { id: "mukesh-r", name: "Mukesh R", initials: "MR", year: "3rd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/mukesh-r.jpg", hue: 205, isDemo: false },
  { id: "vivekha-e", name: "Vivekha E", initials: "VE", year: "3rd year", department: "Computer Science and Engineering", hue: 178, isDemo: false },
  { id: "swathi-s", name: "Swathi S", initials: "SS", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/swathi-s.jpg", hue: 222, isDemo: false },
  { id: "dhanya-v-i", name: "Dhanya V I", initials: "DI", year: "3rd year", department: "Information Technology", photo: "/images/students/dhanya-v-i.jpg", hue: 160, isDemo: false },
  { id: "deepak-m", name: "Deepak M", initials: "DM", year: "3rd year", department: "Information Technology", photo: "/images/students/deepak-m.jpg", hue: 192, isDemo: false },
  { id: "m-v-yashvanthkumar", name: "M. V. Yashvanthkumar", initials: "MY", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/yashvanthkumar-m-v.jpg", hue: 140, isDemo: false },
  { id: "krishna-kumar-r", name: "Krishna Kumar R", initials: "KR", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/krishna-kumar-r.jpg", hue: 30, isDemo: false },
  { id: "nivedha-k", name: "Nivedha K", initials: "NK", year: "3rd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/nivedha-k.jpg", hue: 250, isDemo: false },
  { id: "madhushree-t-g", name: "Madhushree T G", initials: "MG", year: "2nd year", department: "Information Technology", hue: 205, isDemo: false },
  { id: "santhiya-g", name: "Santhiya G", initials: "SG", year: "2nd year", department: "Information Technology", hue: 178, isDemo: false },
  { id: "visagan-a-c", name: "Visagan A C", initials: "VC", year: "2nd year", department: "Computer Science and Engineering", hue: 222, isDemo: false },
  { id: "akhilesh-selvan-s", name: "Akhilesh Selvan S", initials: "AS", year: "2nd year", department: "Computer Science and Engineering", hue: 160, isDemo: false },
  { id: "bagavathianu-k-s", name: "Bagavathianu K S", initials: "BS", year: "2nd year", department: "Computer Science and Engineering", hue: 192, isDemo: false },
  { id: "abhinav-k-r", name: "Abhinav K R", initials: "AR", year: "2nd year", department: "Computer Science and Engineering", hue: 140, isDemo: false },
  { id: "monika-riya", name: "Monika Riya", initials: "MR", year: "2nd year", department: "Computer Science and Engineering", hue: 30, isDemo: false },
  { id: "sree-ganesh-c-m", name: "Sree Ganesh C M", initials: "SM", year: "2nd year", department: "Biotechnology", hue: 250, isDemo: false },
  { id: "tharumitha-c-s", name: "Tharumitha C S", initials: "TS", year: "2nd year", department: "Information Technology", hue: 205, isDemo: false },
  { id: "vimala-v", name: "Vimala V", initials: "VV", year: "3rd year", department: "Computer Science and Engineering", hue: 178, isDemo: false },
  { id: "vinoth-s", name: "Vinoth S", initials: "VS", year: "2nd year", department: "Biotechnology", hue: 222, isDemo: false },
  { id: "nisha-a-g", name: "Nisha A G", initials: "NG", year: "2nd year", department: "Computer Science and Engineering", hue: 160, isDemo: false },
  { id: "sudhir-k", name: "Sudhir K", initials: "SK", year: "2nd year", department: "Electrical and Electronics Engineering", hue: 192, isDemo: false },
  { id: "sri-nidhi-n", name: "Sri Nidhi N", initials: "SN", year: "2nd year", department: "Electronics and Instrumentation Engineering", hue: 140, isDemo: false },
  { id: "akshera-pranali", name: "Akshera Pranali", initials: "AP", year: "2nd year", department: "Biotechnology", hue: 30, isDemo: false },
  { id: "amarnath-sanil-kumar", name: "Amarnath Sanil Kumar", initials: "AK", year: "3rd year", department: "Computer Science and Engineering", hue: 250, isDemo: false },
  { id: "harshini-sivaprakasam-pillai", name: "Harshini Sivaprakasam Pillai", initials: "HP", year: "2nd year", department: "Computer Science and Engineering", hue: 205, isDemo: false },
  { id: "vaishnavi-d", name: "Vaishnavi D", initials: "VD", year: "2nd year", department: "Artificial Intelligence and Data Science", hue: 178, isDemo: false },
  { id: "dhanya-shree-c-v", name: "Dhanya Shree C V", initials: "DV", year: "3rd year", department: "Information Technology", hue: 222, isDemo: false },
  { id: "delora-e", name: "Delora E", initials: "DE", year: "3rd year", department: "Information Technology", hue: 160, isDemo: false },
  { id: "deivasri-m", name: "Deivasri M", initials: "DM", year: "3rd year", department: "Information Technology", hue: 192, isDemo: false },
  { id: "prema-d", name: "Prema D", initials: "PD", year: "3rd year", department: "Information Technology", hue: 140, isDemo: false },
  { id: "sarvika-k", name: "Sarvika K", initials: "SK", year: "2nd year", department: "Electrical and Electronics Engineering", hue: 30, isDemo: false },
  { id: "karthika-y", name: "Karthika Y", initials: "KY", year: "2nd year", department: "Information Technology", hue: 250, isDemo: false },
  { id: "pooja-t", name: "Pooja T", initials: "PT", year: "2nd year", department: "Artificial Intelligence and Data Science", hue: 205, isDemo: false },
  { id: "sri-sakthi-vel", name: "Sri Sakthi Vel", initials: "SV", year: "3rd year", department: "Computer Science and Engineering", hue: 178, isDemo: false },
  { id: "sudharshini", name: "Sudharshini", initials: "SU", year: "2nd year", department: "Artificial Intelligence and Data Science", hue: 222, isDemo: false },
];
