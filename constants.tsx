import { 
  Smartphone, Clock, Bell, CreditCard, Heart, Edit3, ShieldCheck, 
  RotateCcw, AlertTriangle, LayoutDashboard, Package, BatteryWarning, 
  MapPin, UserCheck, Percent, Coffee, Users, Leaf, Zap
} from 'lucide-react';
import { Feature, Benefit, MenuItem, StudentProfile } from './types';

export const MOCK_USER: StudentProfile = {
  id: 'u123',
  name: 'أحمد محمد',
  universityId: '2024001',
  violations: 0,
  isLocked: false,
  favorites: []
};

export const INITIAL_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'ساندويتش شاورما',
    price: 15,
    category: 'sandwiches',
    stock: 20,
    image: 'https://media.elbalad.news/2024/10/large/827/6/65.jpg',
    popularity: 150
  },
  {
    id: '2',
    name: 'برجر كلاسيك',
    price: 20,
    category: 'sandwiches',
    stock: 15,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=500',
    popularity: 120
  },
  {
    id: '3',
    name: 'ساندويتش تونة',
    price: 12,
    category: 'sandwiches',
    stock: 10,
    image: 'https://images.unsplash.com/photo-1550507992-eb63qe841ce2?auto=format&fit=crop&q=80&w=500',
    popularity: 45
  },
  {
    id: '4',
    name: 'شاورما سوري استربس',
    price: 45,
    category: 'sides',
    stock: 50,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8EgGRBhE_pF2UpBSL9QR5Bt29XPnEE83Oig&s',
    popularity: 300
  },
  {
    id: '5',
    name: 'عصير برتقال طازج',
    price: 10,
    category: 'drinks',
    stock: 30,
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=500',
    popularity: 80
  },
  {
    id: '6',
    name: 'مياه معدنية',
    price: 6,
    category: 'drinks',
    stock: 100,
    image: 'https://gomla-eg.com/image/cache/catalog/products/301.png-400x400.png.webp',
    popularity: 500
  },
  {
    id: '7',
    name: 'قهوة اسبريسو',
    price: 20,
    category: 'drinks',
    stock: 20,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDt7rtSR59pIBmBv1iuODay6lDie_PJGlSsg&s',
    popularity: 80
  },
  {
    id: '8',
    name: 'شاي',
    price: 10,
    category: 'drinks',
    stock: 30,
    image: 'https://media.gemini.media/img/Original/2022/6/5/2022_6_5_15_58_24_133.jpg',
    popularity: 80
  },
  {
    id: '9',
    name: 'عصير مانجو',
    price: 35,
    category: 'drinks',
    stock: 30,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0FfFq38XxIoXPVwCOre3lSfQNa61iOSIZCA&s',
    popularity: 80
  }
];

export const TEXTS = {
  ar: {
    nav: {
      home: "الرئيسية",
      about: "عن التطبيق",
      features: "المميزات",
      admin: "للمطعم",
      contact: "تواصل معنا",
      cta: "حمل التطبيق"
    },
    hero: {
      title: "Campus Food Truck",
      subtitle: "اطلب مسبقًا ووفر وقتك بين المحاضرات",
      description: "تطبيق ذكي داخل الحرم الجامعي يسهّل عليك طلب الطعام مسبقًا دون انتظار أو ازدحام. هدفنا تنظيم حركة الطلبات وتوفير وقتك لضمان تجربة سريعة.",
      ctaPrimary: "ابدأ الآن",
      ctaSecondary: "اعرف المزيد"
    },
    about: {
      title: "عن المشروع",
      description: "Campus Food Truck هو تطبيق مخصص للطلاب داخل الحرم الجامعي، يتيح لهم طلب الطعام مسبقًا من مطعم صغير أو عربة أكل داخل الجامعة. صُمّم التطبيق ليعالج مشكلة الازدحام، ويقلّل الانتظار، ويضمن وصول الطلب للطالب خلال الوقت المحدد."
    },
    userFeatures: {
      title: "مميزات التطبيق للطلاب",
      subtitle: "كل ما تحتاجه لتجربة غداء سلسة وسريعة",
    },
    adminFeatures: {
      title: "مميزات التطبيق لمسؤولي المطعم",
      subtitle: "لوحة تحكم ذكية لإدارة الطلبات والمخزون",
    },
    howItWorks: {
      title: "كيف يعمل التطبيق؟",
      steps: [
        { title: "اختر وجبتك", desc: "تصفح المنيو بسرعة واختر وجبتك المفضلة." },
        { title: "ادفع بسهولة", desc: "ادفع إلكترونيًا أو اختر الدفع عند الاستلام." },
        { title: "تابع طلبك", desc: "احصل على إشعارات فورية بحالة التحضير." },
        { title: "استلم واستمتع", desc: "استلم طلبك فورًا دون انتظار في الطوابير." },
      ]
    },
    benefits: {
      title: "لماذا هذا التطبيق مهم؟",
    },
    showcase: {
      title: "نظرة داخل التطبيق",
    },
    future: {
      title: "خططنا المستقبلية",
      items: ["دعم فروع أخرى", "طلبات جماعية", "نظام ولاء", "خصومات موسمية"]
    },
    ctaSection: {
      title: "كن جزءًا من تجربة طلابية أسهل وأسرع",
      subtitle: "جرّب Campus Food Truck الآن!",
      btnPrimary: "تحميل التطبيق",
      btnSecondary: "شاهد النموذج"
    },
    footer: {
      rights: "جميع الحقوق محفوظة © 2024",
      shortDesc: "الحل الأمثل لطلب الطعام داخل الحرم الجامعي."
    }
  },
  en: {
    nav: {
      home: "Home",
      about: "About",
      features: "Features",
      admin: "For Restaurants",
      contact: "Contact",
      cta: "Download App"
    },
    hero: {
      title: "Campus Food Truck",
      subtitle: "Pre-order and save time between lectures",
      description: "A smart campus app that makes ordering food easy without waiting or crowding. Our goal is to organize orders and save your time.",
      ctaPrimary: "Start Now",
      ctaSecondary: "Learn More"
    },
    about: {
      title: "About The Project",
      description: "Campus Food Truck is a campus-specific app allowing students to pre-order food from on-campus trucks. Designed to solve overcrowding, reduce wait times, and guarantee timely pickup."
    },
    userFeatures: {
      title: "Student Features",
      subtitle: "Everything you need for a smooth lunch experience",
    },
    adminFeatures: {
      title: "Restaurant Admin Features",
      subtitle: "Smart dashboard for order and inventory management",
    },
    howItWorks: {
      title: "How It Works",
      steps: [
        { title: "Choose Meal", desc: "Browse the menu quickly and pick your favorite." },
        { title: "Pay Easily", desc: "Pay online or choose cash on delivery." },
        { title: "Track Order", desc: "Get instant notifications on preparation status." },
        { title: "Pickup", desc: "Pick up your order immediately without queuing." },
      ]
    },
    benefits: {
      title: "Why It Matters",
    },
    showcase: {
      title: "App Showcase",
    },
    future: {
      title: "Future Plans",
      items: ["Multi-branch support", "Group Orders", "Loyalty System", "Seasonal Discounts"]
    },
    ctaSection: {
      title: "Join a faster student experience",
      subtitle: "Try Campus Food Truck Now!",
      btnPrimary: "Download App",
      btnSecondary: "View Demo"
    },
    footer: {
      rights: "All rights reserved © 2024",
      shortDesc: "The perfect solution for campus food ordering."
    }
  }
};

export const USER_FEATURES: Feature[] = [
  {
    title: "المنيو الفوري",
    description: "ظهور المنيو مباشرة عند فتح التطبيق لتسهيل الاختيار بسرعة.",
    icon: Smartphone
  },
  {
    title: "وقت التحضير",
    description: "عرض الوقت المتوقع للتجهيز بوضوح بعد تأكيد الطلب.",
    icon: Clock
  },
  {
    title: "إشعار الجاهزية",
    description: "تنبيه فوري يخبرك بأن طلبك جاهز للاستلام.",
    icon: Bell
  },
  {
    title: "دفع مرن",
    description: "دفع إلكتروني (QR Code) أو الدفع نقدًا عند الاستلام.",
    icon: CreditCard
  },
  {
    title: "الطلبات المفضلة",
    description: "احفظ طلبك المعتاد واطلبه بضغطة زر.",
    icon: Heart
  },
  {
    title: "تخصيص الطلب",
    description: "إمكانية إضافة ملاحظات مثل 'بدون بصل' أو 'زيادة صوص'.",
    icon: Edit3
  },
  {
    title: "التحقق الجامعي",
    description: "التحقق بالرقم الجامعي لضمان الحصرية للطلاب.",
    icon: ShieldCheck
  },
  {
    title: "مرونة التعديل",
    description: "تعديل أو إلغاء الطلب طالما هو قيد التحضير.",
    icon: RotateCcw
  },
  {
    title: "تمديد الوقت",
    description: "تمديد موعد الاستلام 5 دقائق عند التأخر في المحاضرة.",
    icon: Clock
  },
  {
    title: "نظام المخالفات",
    description: "نظام عادل للطلبات غير المستلمة لضمان الجدية.",
    icon: AlertTriangle
  }
];

export const ADMIN_FEATURES: Feature[] = [
  {
    title: "لوحة تحكم شاملة",
    description: "رؤية الطلبات قيد التجهيز، الجاهزة، والمستلمة.",
    icon: LayoutDashboard
  },
  {
    title: "إدارة المخزون",
    description: "خصم تلقائي للمنتجات وتنبيه عند انخفاض المخزون.",
    icon: Package
  },
  {
    title: "تنبيهات النفاذ",
    description: "إشعار للمسؤولين لإعادة التزود بالمنتجات قبل نفاذها.",
    icon: BatteryWarning
  },
  {
    title: "تأكيد الاستلام",
    description: "خاصية 'أنا وصلت' لضمان تسليم الطلب للشخص الصحيح.",
    icon: MapPin
  },
  {
    title: "تحديد سقف الطلبات",
    description: "وضع حد أعلى للطلبات لكل طالب لضمان العدالة.",
    icon: UserCheck
  },
  {
    title: "إدارة الهدر",
    description: "تحويل الطلبات غير المستلمة إلى عروض لتجنب الهدر.",
    icon: Percent
  }
];

export const BENEFITS: Benefit[] = [
  { title: "تقليل الازدحام", description: "يقلل الزحام أمام منافذ البيع بشكل ملحوظ." },
  { title: "توفير الوقت", description: "يستغل الطلاب وقت الراحة بدلاً من الانتظار." },
  { title: "تنظيم العمل", description: "يساعد المطعم على تنظيم عمليات التحضير." },
  { title: "منع الهدر", description: "إدارة ذكية للمخزون والطلبات الفائتة." },
];