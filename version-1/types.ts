
// أدوار المستخدمين
export enum UserRole {
  CLIENT = 'client',
  DOCTOR = 'doctor',
  ADMIN = 'admin'
}

// التخصصات الطبية
export enum Specialty {
  SMALL_ANIMALS = 'حيوانات أليفة (قطط وكلاب)',
  LARGE_ANIMALS = 'حيوانات المزرعة',
  POULTRY = 'طيور ودواجن',
  EXOTIC = 'حيوانات نادرة',
  SURGERY = 'جراحة وعمليات',
  DENTAL = 'أسنان',
  GROOMING = 'تجميل وعناية'
}

// واجهة الطبيب
export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: Specialty;
  bio: string;
  price: number;
  location: string;
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  available: boolean;
  waitingTime: number;
  images?: string[];
  qualifications?: string[];
  about?: string;
  mapPosition?: { top: string; left: string };
}

// واجهة الحيوان الأليف
export interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string;
  age: string;
  weight: string;
  image: string;
  lastCheckup: string;
  nextVaccine: string;
  nextVaccineName?: string;
  medicalHistory?: { date: string; diagnosis: string; doctor: string }[];
}

// واجهة حيوان للتبني
export interface AdoptionPet {
  id: string;
  name: string;
  type: string;
  breed: string;
  gender: 'male' | 'female';
  age: string;
  location: string;
  image: string;
  story: string;
  vaccinated: boolean;
  ownerName: string;
}

// واجهة الموعد
export interface Appointment {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  petName: string;
  location: string;
  clientName?: string;
  type?: 'checkup' | 'emergency' | 'consultation';
  price?: number;
}

// واجهة الطلب
export interface Order {
  id: string;
  date: string;
  status: 'processing' | 'shipped' | 'delivered';
  items: string[];
  total: number;
}

// واجهة الروشيتة (E-Prescription)
export interface Prescription {
  id: string;
  doctorName: string;
  patientName: string;
  date: string;
  medications: { name: string; dosage: string; notes?: string }[];
  diagnosis?: string;
  notes?: string;
}

// واجهة المنتج
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  rating: number;
  badge?: string;
}

// عنصر السلة
export interface CartItem extends Product {
  quantity: number;
}

// واجهة المقال
export interface BlogPost {
  id: string;
  title: string;
  category: string;
  image: string;
  summary: string;
  date: string;
  author: string;
  content: string;
}

// واجهة المنتدى (Topics Summary)
export interface ForumTopic {
  id: string;
  title: string;
  author: string;
  authorRole?: 'doctor' | 'client';
  replies: number;
  views: number;
  tag: string;
  lastActive: string;
  content?: string;
  likes?: number;
}

// واجهة منشور المنتدى (Detailed)
export interface ForumPost {
  id: number;
  author: string;
  avatar: string;
  role: string;
  time: string;
  title: string;
  content: string;
  tag: string;
  likes: number;
  comments: number;
  isLiked: boolean;
}

// واجهة مريض الطبيب
export interface DoctorPatient {
    id: string; 
    name: string; 
    pet: string; 
    age: string; 
    lastVisit: string; 
    condition: string; 
    status: string;
    medicalHistory: { date: string; diagnosis: string; treatment: string }[];
}

// واجهة المعاملة المالية
export interface Transaction {
    id: string;
    date: string;
    patient: string;
    type: string;
    amount: number;
    status: string;
}

// الصفحات
export enum Page {
  LANDING = 'landing',
  LOGIN = 'login',
  SEARCH = 'search',
  DOCTOR_PROFILE = 'doctor_profile',
  SHOP = 'shop',
  COMMUNITY = 'community',
  CLIENT_DASHBOARD = 'client_dashboard',
  FORUM = 'forum',
  CART = 'cart',
  REWARDS = 'rewards',
  // Doctor Pages
  DOCTOR_DASHBOARD = 'doctor_dashboard',
  DOCTOR_SCHEDULE = 'doctor_schedule',
  DOCTOR_PATIENTS = 'doctor_patients',
  DOCTOR_WALLET = 'doctor_wallet',
  DOCTOR_SETTINGS = 'doctor_settings',
  DOCTOR_SUPPORT = 'doctor_support'
}
