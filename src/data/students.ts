import type { Student } from "@/types";

/**
 * Microcosm Amplified Track students (from the Amplified Track list supplied by the team), in list order.
 * The home page shows nine chosen students first (FIRST in FeaturedStudents.tsx); "View all students" and the Students page show everyone.
 * Only the name, year, department and (where supplied) a photo are published. Roll numbers are NOT
 * stored here: everything in this file ships to every visitor's browser.
 * Year and department come from the roll number: 24 = 3rd year, 25 = 2nd year; BAD = Artificial
 * Intelligence and Data Science, BCS = Computer Science and Engineering, BIT = Information Technology,
 * BBT = Biotechnology, BEE = Electrical and Electronics Engineering, BEI = Electronics and Instrumentation Engineering.
 * Photos: public/images/students/<id>.jpg. Without one, the card shows initials. `face` is the face's
 * position and size in that photo (measured with OpenCV's frontal-face detector); re-measure it if a photo changes.
 */
export const students: Student[] = [
  { id: "mukesh-r", name: "Mukesh R", initials: "MR", year: "3rd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/mukesh-r.jpg", face: { x: 0.515, y: 0.515, size: 0.412, aspect: 1.403 }, hue: 205, isDemo: false },
  { id: "vivekha-e", name: "Vivekha E", initials: "VE", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/vivekha-e.jpg", face: { x: 0.498, y: 0.481, size: 0.509, aspect: 1.505 }, hue: 178, isDemo: false },
  { id: "shruthi-v", name: "Shruthi V", initials: "SV", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/shruthi-v.jpg", face: { x: 0.495, y: 0.459, size: 0.470, aspect: 1.309 }, hue: 300, isDemo: false },
  { id: "swathi-s", name: "Swathi S", initials: "SS", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/swathi-s.jpg", face: { x: 0.508, y: 0.487, size: 0.476, aspect: 1.309 }, hue: 222, isDemo: false },
  { id: "dhanya-v-i", name: "Dhanya V I", initials: "DI", year: "3rd year", department: "Information Technology", photo: "/images/students/dhanya-v-i.jpg", face: { x: 0.505, y: 0.520, size: 0.399, aspect: 1.403 }, hue: 160, isDemo: false },
  { id: "deepak-m", name: "Deepak M", initials: "DM", year: "3rd year", department: "Information Technology", photo: "/images/students/deepak-m.jpg", face: { x: 0.482, y: 0.425, size: 0.497, aspect: 1.403 }, hue: 192, isDemo: false },
  { id: "m-v-yashvanthkumar", name: "M. V. Yashvanthkumar", initials: "MY", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/yashvanthkumar-m-v.jpg", face: { x: 0.496, y: 0.434, size: 0.539, aspect: 1.000 }, hue: 140, isDemo: false },
  { id: "krishna-kumar-r", name: "Krishna Kumar R", initials: "KR", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/krishna-kumar-r.jpg", face: { x: 0.505, y: 0.472, size: 0.537, aspect: 1.505, zoomOut: true }, hue: 30, isDemo: false },
  { id: "nivedha-k", name: "Nivedha K", initials: "NK", year: "3rd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/nivedha-k.jpg", face: { x: 0.487, y: 0.509, size: 0.390, aspect: 1.403 }, hue: 250, isDemo: false },
  { id: "madhushree-t-g", name: "Madhushree T G", initials: "MG", year: "2nd year", department: "Information Technology", photo: "/images/students/madhushree-t-g.jpg", face: { x: 0.495, y: 0.311, size: 0.358, aspect: 1.500 }, hue: 205, isDemo: false },
  { id: "santhiya-g", name: "Santhiya G", initials: "SG", year: "2nd year", department: "Information Technology", photo: "/images/students/santhiya-g.jpg", face: { x: 0.497, y: 0.301, size: 0.375, aspect: 1.500 }, hue: 178, isDemo: false },
  { id: "visagan-a-c", name: "Visagan A C", initials: "VC", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/visagan-a-c.jpg", face: { x: 0.491, y: 0.318, size: 0.476, aspect: 1.500 }, hue: 222, isDemo: false },
  { id: "akhilesh-selvan-s", name: "Akhilesh Selvan S", initials: "AS", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/akhilesh-selvan-s.jpg", face: { x: 0.503, y: 0.308, size: 0.410, aspect: 1.500 }, hue: 160, isDemo: false },
  { id: "bagavathianu-k-s", name: "Bagavathianu K S", initials: "BS", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/bagavathianu-k-s.jpg", face: { x: 0.503, y: 0.336, size: 0.396, aspect: 1.500 }, hue: 192, isDemo: false },
  { id: "abhinav-k-r", name: "Abhinav K R", initials: "AR", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/abhinav-k-r.jpg", face: { x: 0.500, y: 0.338, size: 0.458, aspect: 1.500 }, hue: 140, isDemo: false },
  { id: "monika-riya", name: "Monika Riya", initials: "MR", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/monika-riya.jpg", face: { x: 0.497, y: 0.333, size: 0.438, aspect: 1.500 }, hue: 30, isDemo: false },
  { id: "sree-ganesh-c-m", name: "Sree Ganesh C M", initials: "SM", year: "2nd year", department: "Biotechnology", photo: "/images/students/sree-ganesh-c-m.jpg", face: { x: 0.488, y: 0.328, size: 0.427, aspect: 1.500 }, hue: 250, isDemo: false },
  { id: "tharumitha-c-s", name: "Tharumitha C S", initials: "TS", year: "2nd year", department: "Information Technology", photo: "/images/students/tharumitha-c-s.jpg", face: { x: 0.498, y: 0.295, size: 0.365, aspect: 1.500 }, hue: 205, isDemo: false },
  { id: "vimala-v", name: "Vimala V", initials: "VV", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/vimala-v.jpg", face: { x: 0.497, y: 0.475, size: 0.507, aspect: 1.500 }, hue: 178, isDemo: false },
  { id: "vinoth-s", name: "Vinoth S", initials: "VS", year: "2nd year", department: "Biotechnology", photo: "/images/students/vinoth-s.jpg", face: { x: 0.502, y: 0.323, size: 0.490, aspect: 1.500 }, hue: 222, isDemo: false },
  { id: "nisha-a-g", name: "Nisha A G", initials: "NG", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/nisha-a-g.jpg", face: { x: 0.510, y: 0.285, size: 0.396, aspect: 1.500 }, hue: 160, isDemo: false },
  { id: "sudhir-k", name: "Sudhir K", initials: "SK", year: "2nd year", department: "Electrical and Electronics Engineering", photo: "/images/students/sudhir-k.jpg", face: { x: 0.498, y: 0.337, size: 0.413, aspect: 1.500 }, hue: 192, isDemo: false },
  { id: "sri-nidhi-n", name: "Sri Nidhi N", initials: "SN", year: "2nd year", department: "Electronics and Instrumentation Engineering", photo: "/images/students/sri-nidhi-n.jpg", face: { x: 0.503, y: 0.269, size: 0.396, aspect: 1.500 }, hue: 140, isDemo: false },
  { id: "akshera-pranali", name: "Akshera Pranali", initials: "AP", year: "2nd year", department: "Biotechnology", photo: "/images/students/akshera-pranali.jpg", face: { x: 0.497, y: 0.301, size: 0.368, aspect: 1.500 }, hue: 30, isDemo: false },
  { id: "amarnath-sanil-kumar", name: "Amarnath Sanil Kumar", initials: "AK", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/amarnath-sanil-kumar.jpg", face: { x: 0.506, y: 0.502, size: 0.377, aspect: 1.403 }, hue: 250, isDemo: false },
  { id: "harshini-sivaprakasam-pillai", name: "Harshini Sivaprakasam Pillai", initials: "HP", year: "2nd year", department: "Computer Science and Engineering", photo: "/images/students/harshini-sivaprakasam-pillai.jpg", face: { x: 0.495, y: 0.293, size: 0.365, aspect: 1.500 }, hue: 205, isDemo: false },
  { id: "vaishnavi-d", name: "Vaishnavi D", initials: "VD", year: "2nd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/vaishnavi-d.jpg", face: { x: 0.488, y: 0.323, size: 0.392, aspect: 1.500 }, hue: 178, isDemo: false },
  { id: "dhanya-shree-c-v", name: "Dhanya Shree C V", initials: "DV", year: "3rd year", department: "Information Technology", photo: "/images/students/dhanya-shree-c-v.jpg", face: { x: 0.502, y: 0.453, size: 0.464, aspect: 1.403 }, hue: 222, isDemo: false },
  { id: "delora-e", name: "Delora E", initials: "DE", year: "3rd year", department: "Information Technology", photo: "/images/students/delora-e.jpg", face: { x: 0.502, y: 0.422, size: 0.419, aspect: 1.403 }, hue: 160, isDemo: false },
  { id: "deivasri-m", name: "Deivasri M", initials: "DM", year: "3rd year", department: "Information Technology", photo: "/images/students/deivasri-m.jpg", hue: 192, isDemo: false },
  { id: "prema-d", name: "Prema D", initials: "PD", year: "3rd year", department: "Information Technology", photo: "/images/students/prema-d.jpg", hue: 140, isDemo: false },
  { id: "sarvika-k", name: "Sarvika K", initials: "SK", year: "2nd year", department: "Electrical and Electronics Engineering", photo: "/images/students/sarvika-k.jpg", hue: 30, isDemo: false },
  { id: "karthika-y", name: "Karthika Y", initials: "KY", year: "2nd year", department: "Information Technology", photo: "/images/students/karthika-y.jpg", face: { x: 0.491, y: 0.314, size: 0.420, aspect: 1.500 }, hue: 250, isDemo: false },
  { id: "pooja-t", name: "Pooja T", initials: "PT", year: "2nd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/pooja-t.jpg", face: { x: 0.476, y: 0.329, size: 0.451, aspect: 1.500 }, hue: 205, isDemo: false },
  { id: "sri-sakthi-vel", name: "Sri Sakthi Vel", initials: "SV", year: "3rd year", department: "Computer Science and Engineering", photo: "/images/students/sri-sakthi-vel.jpg", face: { x: 0.494, y: 0.470, size: 0.467, aspect: 1.309 }, hue: 178, isDemo: false },
  { id: "sudharshini", name: "Sudharshini", initials: "SU", year: "2nd year", department: "Artificial Intelligence and Data Science", photo: "/images/students/sudharshini.jpg", face: { x: 0.512, y: 0.311, size: 0.399, aspect: 1.500 }, hue: 222, isDemo: false },
];
