import React, { useState, useEffect } from 'react';
import { INITIAL_MENU, MOCK_USER } from './constants';
import { MenuItem, CartItem, Order, OrderStatus, Role, StudentProfile, LogEntry, DiningMode, AdminNotification } from './types';
import { 
  Coffee, ShoppingBag, Clock, CheckCircle, AlertTriangle, 
  Home, List, User, Plus, Minus, Trash2, LogOut, QrCode,
  LayoutDashboard, Package, ArrowRight, BatteryWarning, CreditCard,
  Star, MessageSquare, TrendingUp, Store, Lock, Image as ImageIcon,
  UserPlus, Key, X, Armchair, Activity, Heart, Bell, Utensils, Users,
  FileText, ChefHat
} from 'lucide-react';

// --- UTILS ---
const formatCurrency = (amount: number) => `${amount} جنيه`;

// --- LOGGING SYSTEM ---
const addLog = (user: string, action: string, details: string) => {
  const logs: LogEntry[] = JSON.parse(localStorage.getItem('cft_logs') || '[]');
  const newLog: LogEntry = {
    time: new Date().toLocaleString('en-GB'), // e.g. "2025-01-01 10:33:00"
    user,
    action,
    details
  };
  // Keep last 500 logs
  const updatedLogs = [newLog, ...logs].slice(0, 500);
  localStorage.setItem('cft_logs', JSON.stringify(updatedLogs));
};

// --- JWT SIMULATION ---
const generateToken = (identity: string, role: Role) => {
  const payload = {
    identity, // email or 'admin'
    role,
    issuedAt: Date.now(),
    expiresAt: Date.now() + (2 * 60 * 60 * 1000) // 2 hours
  };
  // Simple Base64 encoding simulation
  return btoa(JSON.stringify(payload));
};

const validateToken = (token: string | null) => {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token));
    if (Date.now() > payload.expiresAt) {
      return null; // Expired
    }
    return payload;
  } catch (e) {
    return null; // Invalid
  }
};

// --- COMPONENTS ---

// 0. Auth Modal Component
const AuthModal: React.FC<{
  title: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}> = ({ title, isOpen, onClose, onSubmit, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-slide-up">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute left-4 top-4 text-gray-400 hover:text-gray-600">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{title}</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
        </form>
      </div>
    </div>
  );
};

// 1. Role Selection Screen (Updated)
const WelcomeScreen: React.FC<{ onLoginSuccess: (role: Role, userData?: StudentProfile) => void }> = ({ onLoginSuccess }) => {
  const [modalType, setModalType] = useState<'signup' | 'studentLogin' | 'adminLogin' | null>(null);
  
  // Form States
  const [formData, setFormData] = useState({ name: '', email: '', password: '', adminUser: '', adminPass: '' });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('cft_users') || '{}');
    
    if (users[formData.email]) {
      alert('البريد الإلكتروني مسجل بالفعل');
      return;
    }

    const newUser: StudentProfile = {
      id: 'u' + Date.now(),
      universityId: '2024' + Math.floor(Math.random() * 1000), // Auto-gen ID for logic compatibility
      name: formData.name,
      email: formData.email,
      password: formData.password,
      violations: 0,
      isLocked: false,
      favorites: []
    };

    users[formData.email] = newUser;
    localStorage.setItem('cft_users', JSON.stringify(users));
    
    addLog(formData.email, 'create_account', 'New student account created');
    
    alert('تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن.');
    setModalType(null);
    setFormData({ name: '', email: '', password: '', adminUser: '', adminPass: '' });
  };

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('cft_users') || '{}');
    const user = users[formData.email];

    if (user && user.password === formData.password) {
      // JWT Logic
      const token = generateToken(formData.email, 'student');
      localStorage.setItem('cft_token', token);
      localStorage.setItem('cft_current_user', formData.email); // Keep for compatibility
      
      addLog(formData.email, 'login_success', 'Student logged in');
      onLoginSuccess('student', user);
    } else {
      alert('خطأ في البريد الإلكتروني أو كلمة المرور');
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.adminUser === 'admin' && formData.adminPass === '0962784585') {
      // JWT Logic
      const token = generateToken('admin', 'admin');
      localStorage.setItem('cft_token', token);
      
      addLog('admin', 'login_success', 'Admin logged in');
      onLoginSuccess('admin');
    } else {
      alert('بيانات الدخول غير صحيحة');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-orange-600 flex flex-col items-center justify-center p-6 text-white text-center">
      <div className="bg-white/20 p-6 rounded-3xl mb-8 backdrop-blur-md">
        <Coffee size={64} className="text-white" />
      </div>
      <h1 className="text-4xl font-bold mb-4">Campus Food Truck</h1>
      <p className="text-lg opacity-90 mb-12 max-w-sm">
        تطبيق ذكي لتنظيم طلبات الطعام داخل الحرم الجامعي
      </p>
      
      <div className="space-y-4 w-full max-w-xs">
        {/* New Feature 1: Create Account */}
        <button 
          onClick={() => setModalType('signup')}
          className="w-full bg-white text-primary-600 py-4 rounded-xl font-bold shadow-lg hover:bg-gray-50 transition-transform hover:-translate-y-1 flex items-center justify-center gap-2"
        >
          <UserPlus size={20} />
          إنشاء حساب
        </button>

        {/* New Feature 2: Student Login */}
        <button 
          onClick={() => setModalType('studentLogin')}
          className="w-full bg-primary-800/20 text-white border border-white/40 py-4 rounded-xl font-bold hover:bg-primary-800/40 transition-transform hover:-translate-y-1 flex items-center justify-center gap-2"
        >
          <User size={20} />
          تسجيل دخول طالب
        </button>

        {/* New Feature 3: Admin Login */}
        <button 
          onClick={() => setModalType('adminLogin')}
          className="w-full bg-transparent text-white/80 border border-white/20 py-4 rounded-xl font-bold hover:bg-white/10 transition-transform hover:-translate-y-1 flex items-center justify-center gap-2"
        >
          <LayoutDashboard size={20} />
          دخول المطعم
        </button>
      </div>

      {/* --- Modals --- */}

      {/* Signup Modal */}
      <AuthModal 
        title="إنشاء حساب طالب" 
        isOpen={modalType === 'signup'} 
        onClose={() => setModalType(null)}
        onSubmit={handleSignup}
      >
        <input name="name" required placeholder="الاسم الكامل" value={formData.name} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <input name="email" required type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <input name="password" required type="password" placeholder="كلمة المرور" value={formData.password} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-primary-700">إنشاء الحساب</button>
      </AuthModal>

      {/* Student Login Modal */}
      <AuthModal 
        title="تسجيل دخول طالب" 
        isOpen={modalType === 'studentLogin'} 
        onClose={() => setModalType(null)}
        onSubmit={handleStudentLogin}
      >
        <input name="email" required type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <input name="password" required type="password" placeholder="كلمة المرور" value={formData.password} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-primary-700">دخول</button>
      </AuthModal>

      {/* Admin Login Modal */}
      <AuthModal 
        title="دخول المطعم (Admin)" 
        isOpen={modalType === 'adminLogin'} 
        onClose={() => setModalType(null)}
        onSubmit={handleAdminLogin}
      >
        <input name="adminUser" required placeholder="اسم المستخدم" value={formData.adminUser} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <input name="adminPass" required type="password" placeholder="كلمة المرور" value={formData.adminPass} onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900" />
        <button type="submit" className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold shadow-md hover:bg-gray-900">دخول</button>
      </AuthModal>
    </div>
  );
};

// 2. Student Interface
const StudentApp: React.FC<{ 
  user: StudentProfile; 
  menu: MenuItem[]; 
  orders: Order[];
  isStoreOpen: boolean;
  emptySeats: number;
  onCreateOrder: (items: CartItem[], notes: string, payment: 'cash'|'online', diningMode: DiningMode, guests: number) => void;
  onFinishEating: (orderId: string) => void;
  onDelayOrder: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onRateOrder: (orderId: string, rating: number, feedback: string) => void;
  onLogout: () => void;
  onToggleFavorite: (itemId: string) => void;
}> = ({ user, menu, orders, isStoreOpen, emptySeats, onCreateOrder, onFinishEating, onDelayOrder, onCancelOrder, onRateOrder, onLogout, onToggleFavorite }) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'active' | 'profile'>('menu');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('online');
  const [ratingOrder, setRatingOrder] = useState<Order | null>(null);

  // New State for Dining Mode
  const [diningMode, setDiningMode] = useState<DiningMode>('takeaway');
  const [guests, setGuests] = useState(1);

  // Trending Items (Top 3 by popularity)
  const trendingItems = [...menu].sort((a, b) => b.popularity - a.popularity).slice(0, 3);

  // Filter active orders
  // CRITICAL FIX: Keep order in active tab if it is picked_up BUT the user is still seated
  const myActiveOrder = orders.find(o => 
    o.studentId === user.id && (
      ['pending', 'preparing', 'ready'].includes(o.status) || 
      (o.status === 'picked_up' && o.isSeated)
    )
  );

  // Check for unrated completed orders
  useEffect(() => {
    const unrated = orders.find(o => 
      o.studentId === user.id && 
      o.status === 'picked_up' && 
      !o.rating &&
      !o.isSeated // Only prompt for rating AFTER finishing eating (releasing seat)
    );
    if (unrated) {
      setRatingOrder(unrated);
    }
  }, [orders, user.id]);

  const addToCart = (item: MenuItem) => {
    if (item.stock === 0) return;

    // Check sandwich limit
    const currentSandwiches = cart.filter(i => i.category === 'sandwiches').reduce((a, b) => a + b.quantity, 0);
    if (item.category === 'sandwiches' && currentSandwiches >= 2) {
      alert('عذراً، الحد الأقصى للساندويتشات هو 2 لكل طلب');
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (!isStoreOpen) return;
    
    // Validate Seats
    if (diningMode === 'dine_in' && guests > emptySeats) {
        alert(`عذراً، لا توجد مقاعد كافية. المقاعد المتاحة: ${emptySeats}`);
        return;
    }

    onCreateOrder(cart, notes, paymentMethod, diningMode, guests);
    setCart([]);
    setNotes('');
    setGuests(1);
    setDiningMode('takeaway');
    setShowCart(false);
    setActiveTab('active');
  };

  const handleRatingSubmit = (rating: number, feedback: string) => {
    if (ratingOrder) {
      onRateOrder(ratingOrder.id, rating, feedback);
      setRatingOrder(null);
    }
  };

  // Render content based on tab
  const renderContent = () => {
    if (activeTab === 'menu') {
      return (
        <div className="pb-24">
          {!isStoreOpen && (
            <div className="bg-red-500 text-white p-4 text-center sticky top-16 z-20 shadow-md">
              <p className="font-bold flex items-center justify-center gap-2">
                <Store size={18} /> المتجر متوقف مؤقتاً لضغط الطلبات
              </p>
            </div>
          )}

          {/* Empty Seats Banner */}
          <div className="bg-blue-600 text-white p-2 text-center text-sm font-bold flex items-center justify-center gap-2 shadow-sm">
             <Armchair size={16} />
             <span>عدد الأماكن الفارغة الآن: {emptySeats}</span>
          </div>

          {/* Trending Section */}
          <div className="p-4 bg-gradient-to-b from-white to-gray-50 pb-6 border-b border-gray-100">
             <div className="flex items-center gap-2 mb-4">
               <TrendingUp className="text-primary-600" />
               <h2 className="text-xl font-bold">الأكثر طلباً</h2>
             </div>
             <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
               {trendingItems.map(item => (
                 <div key={item.id} className="min-w-[160px] bg-white rounded-xl shadow-sm border border-gray-100 p-3 snap-center">
                    <div className="relative mb-2">
                      <img src={item.image} alt={item.name} className="w-full h-24 rounded-lg object-cover" />
                      <div className="absolute top-1 right-1 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm">
                        🔥 {item.popularity} طلب
                      </div>
                    </div>
                    <h3 className="font-bold text-sm truncate">{item.name}</h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-primary-600 font-bold text-sm">{formatCurrency(item.price)}</span>
                      <button 
                        onClick={() => addToCart(item)}
                        disabled={item.stock === 0}
                        className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center disabled:bg-gray-300"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                 </div>
               ))}
             </div>
          </div>

          <div className="p-4">
             <h2 className="text-2xl font-bold mb-4">قائمة الطعام</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {menu.map(item => {
                 const isFav = user.favorites?.includes(item.id);
                 return (
                 <div key={item.id} className={`relative bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 transition-all ${item.stock === 0 ? 'bg-gray-50' : ''}`}>
                   
                   {/* Sold Out Overlay */}
                   {item.stock === 0 && (
                     <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl">
                       <span className="bg-red-600 text-white px-4 py-2 rounded-full font-bold shadow-lg transform -rotate-12 border-2 border-white">نفذت الكمية</span>
                     </div>
                   )}

                   <img src={item.image} alt={item.name} className={`w-24 h-24 rounded-lg object-cover bg-gray-100 ${item.stock === 0 ? 'grayscale' : ''}`} />
                   <div className="flex-1 flex flex-col justify-between">
                     <div>
                       <div className="flex justify-between items-start">
                         <h3 className="font-bold text-gray-800">{item.name}</h3>
                         <button onClick={() => onToggleFavorite(item.id)} className={`text-gray-400 ${isFav ? 'text-red-500 fill-red-500' : ''}`}>
                            <Heart size={20} className={isFav ? 'fill-red-500' : ''} />
                         </button>
                       </div>
                       {item.isDiscounted && <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full mt-1 inline-block">خصم</span>}
                       <p className="text-primary-600 font-bold mt-1">{formatCurrency(item.price)}</p>
                       <p className="text-xs text-gray-500 mt-1">المتبقي: {item.stock}</p>
                     </div>
                     <button 
                       disabled={item.stock === 0}
                       onClick={() => addToCart(item)}
                       className="self-end bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-0"
                     >
                       إضافة
                     </button>
                   </div>
                 </div>
               )})}
             </div>
          </div>
          
          {/* Cart Floating Button */}
          {cart.length > 0 && !showCart && (
            <div className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:w-96 z-40">
              <button 
                onClick={() => setShowCart(true)}
                className="w-full bg-primary-500 text-white p-4 rounded-xl shadow-xl flex justify-between items-center font-bold animate-bounce-short"
              >
                <div className="flex items-center gap-2">
                  <div className="bg-white/20 px-3 py-1 rounded-lg">{cart.reduce((a,b)=>a+b.quantity,0)}</div>
                  <span>عربة التسوق</span>
                </div>
                <span>{formatCurrency(cartTotal)}</span>
              </button>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'active') {
      if (!myActiveOrder) {
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400">
            <ShoppingBag size={64} className="mb-4 opacity-20" />
            <p>لا يوجد طلب نشط حالياً</p>
            <button onClick={() => setActiveTab('menu')} className="mt-4 text-primary-600 font-bold">اطلب الآن</button>
          </div>
        );
      }

      // Progress Tracker Data
      const steps = [
        { status: 'pending', label: 'تم استلام الطلب', icon: FileText },
        { status: 'preparing', label: 'قيد التحضير', icon: ChefHat },
        { status: 'ready', label: 'جاهز للاستلام', icon: Bell },
        { status: 'picked_up', label: 'تم الاستلام', icon: CheckCircle },
      ];

      const getStepIndex = (status: OrderStatus) => {
        switch (status) {
          case 'pending': return 0;
          case 'preparing': return 1;
          case 'ready': return 2;
          case 'picked_up': return 3;
          default: return 0;
        }
      };

      const currentStepIndex = getStepIndex(myActiveOrder.status);

      const getStatusColor = (s: OrderStatus) => {
        if (s === 'pending') return 'bg-yellow-100 text-yellow-700';
        if (s === 'preparing') return 'bg-blue-100 text-blue-700';
        if (s === 'ready') return 'bg-green-100 text-green-700';
        if (s === 'picked_up') return 'bg-purple-100 text-purple-700';
        return 'bg-gray-100';
      };

      const getStatusText = (s: OrderStatus) => {
        if (s === 'pending') return 'قيد الانتظار';
        if (s === 'preparing') return 'جار التحضير';
        if (s === 'ready') return 'جاهز للاستلام';
        if (s === 'picked_up') return 'بالهنا والشفا';
        return s;
      };

      return (
        <div className="p-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            
            {/* New Progress Tracker */}
            <div className="w-full mb-8 mt-2 px-1 relative">
               {/* Background Line */}
               <div className="absolute top-5 left-0 w-full h-1 bg-gray-100 rounded-full -z-10" />
               
               {/* Active Progress Line */}
               <div 
                 className="absolute top-5 right-0 h-1 bg-primary-500 rounded-full -z-10 transition-all duration-700 ease-out" 
                 style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }} 
               />
               
               <div className="flex justify-between items-start w-full">
                  {steps.map((step, idx) => {
                     const isCompleted = idx <= currentStepIndex;
                     const isCurrent = idx === currentStepIndex;
                     
                     return (
                       <div key={idx} className="flex flex-col items-center gap-2 w-16 relative">
                          <div className={`
                             w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 z-10
                             ${isCompleted ? 'bg-primary-500 text-white shadow-md' : 'bg-white border-2 border-gray-200 text-gray-300'}
                             ${isCurrent ? 'ring-4 ring-primary-100 scale-110' : ''}
                          `}>
                             <step.icon size={18} />
                          </div>
                          <span className={`text-[9px] font-bold text-center leading-tight transition-colors duration-300 ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                            {step.label}
                          </span>
                       </div>
                     )
                  })}
               </div>
            </div>

            <div className={`inline-block px-4 py-2 rounded-full font-bold mb-4 ${getStatusColor(myActiveOrder.status)}`}>
              {getStatusText(myActiveOrder.status)}
            </div>
            <h2 className="text-3xl font-bold mb-2 text-gray-800">#{myActiveOrder.id}</h2>
            <p className="text-gray-500 mb-6">رقم الطلب</p>

            {myActiveOrder.status === 'ready' ? (
              <div className="bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300 mb-6 flex flex-col items-center">
                <QrCode size={120} className="text-gray-800 mb-4" />
                <p className="text-sm text-gray-600">امسح الكود عند الاستلام</p>
              </div>
            ) : myActiveOrder.status !== 'picked_up' ? (
              <div className="flex justify-center items-center gap-8 mb-6">
                 <div className="text-center">
                   <div className="text-2xl font-bold text-gray-800">{myActiveOrder.estimatedTime || '--'}</div>
                   <div className="text-xs text-gray-500">دقيقة متبقية</div>
                 </div>
              </div>
            ) : null}

            {/* Finish Eating Button (Seating Management) */}
            {/* Show only if student is seated AND the order has been picked up */}
            {myActiveOrder.isSeated && myActiveOrder.status === 'picked_up' && (
                <div className="mb-6">
                    <button 
                        onClick={() => onFinishEating(myActiveOrder.id)}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:bg-blue-700 animate-pulse"
                    >
                        <LogOut size={20} />
                        إنهاء الجلوس / مغادرة المطعم
                    </button>
                    <p className="text-xs text-gray-500 mt-2">يرجى الضغط عند الانتهاء لإتاحة المكان لغيرك</p>
                </div>
            )}

            <div className="flex gap-2 justify-center">
               {myActiveOrder.status !== 'ready' && myActiveOrder.status !== 'picked_up' && (
                 <button 
                  onClick={() => onDelayOrder(myActiveOrder.id)}
                  disabled={myActiveOrder.isDelayed}
                  className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-bold disabled:opacity-50"
                 >
                   {myActiveOrder.isDelayed ? 'تم التمديد' : 'تأخير 5 دقائق'}
                 </button>
               )}
               {myActiveOrder.status === 'pending' && (
                 <button 
                  onClick={() => onCancelOrder(myActiveOrder.id)}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-bold"
                 >
                   إلغاء الطلب
                 </button>
               )}
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100">
            <h3 className="font-bold mb-4 border-b pb-2">تفاصيل الطلب</h3>
            <div className="mb-4 bg-gray-50 p-3 rounded-lg text-sm flex justify-between items-center">
                <span className="font-bold text-gray-700">
                    {myActiveOrder.diningMode === 'dine_in' ? 'تناول بالمطعم' : 'تيك أواي (خارجي)'}
                </span>
                {myActiveOrder.diningMode === 'dine_in' && (
                    <span className="text-blue-600 font-bold flex items-center gap-1">
                        <Users size={16} /> {myActiveOrder.guests} أفراد
                    </span>
                )}
            </div>
            {myActiveOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between py-2 text-sm">
                <span>{item.quantity}x {item.name}</span>
                <span>{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-lg mt-4 pt-2 border-t">
              <span>الإجمالي</span>
              <span>{formatCurrency(myActiveOrder.total)}</span>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'profile') {
      return (
        <div className="p-4 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
             <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
               <User size={32} />
             </div>
             <div>
               <h2 className="font-bold text-lg">{user.name}</h2>
               {user.email && <p className="text-gray-500 text-xs">{user.email}</p>}
               <p className="text-gray-500 text-sm">ID: {user.universityId}</p>
             </div>
          </div>

          <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-4">
             <AlertTriangle className="text-red-500" />
             <div>
               <p className="font-bold text-red-700">المخالفات: {user.violations}/3</p>
               <p className="text-xs text-red-600">تجنب عدم استلام الطلبات لتفادي الحظر</p>
             </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-gray-700 px-1">سجل الطلبات</h3>
            {orders.filter(o => o.studentId === user.id && ['picked_up', 'cancelled'].includes(o.status)).map(order => (
               <div key={order.id} className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-800">#{order.id}</span>
                      <span className="text-xs text-gray-500 mx-2">{new Date(order.timestamp).toLocaleDateString('ar-EG')}</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${order.status === 'picked_up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {order.status === 'picked_up' ? 'مكتمل' : 'ملغي'}
                    </span>
                  </div>
                  {order.rating && (
                    <div className="flex items-center gap-1 text-xs text-yellow-500 bg-yellow-50 p-2 rounded">
                       <Star size={12} fill="currentColor" />
                       <span>{order.rating} / 5</span>
                       {order.feedback && <span className="text-gray-500 mr-2">- "{order.feedback}"</span>}
                    </div>
                  )}
               </div>
            ))}
          </div>

          <button onClick={onLogout} className="w-full mt-8 flex items-center justify-center gap-2 text-red-600 font-bold p-4 bg-red-50 rounded-xl">
            <LogOut size={20} /> تسجيل خروج
          </button>
        </div>
      );
    }
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen relative shadow-2xl">
      {/* Rating Modal */}
      {ratingOrder && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center animate-slide-up">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 text-yellow-600">
               <Star size={32} fill="currentColor" />
            </div>
            <h2 className="text-xl font-bold mb-2">كيف كانت تجربتك؟</h2>
            <p className="text-gray-500 mb-6">قيم طلبك #{ratingOrder.id}</p>
            
            <form onSubmit={(e) => {
               e.preventDefault();
               const formData = new FormData(e.currentTarget);
               handleRatingSubmit(Number(formData.get('rating')), String(formData.get('feedback')));
            }}>
               <div className="flex justify-center gap-2 mb-6 flex-row-reverse">
                 {[5,4,3,2,1].map(star => (
                   <label key={star} className="cursor-pointer group">
                     <input type="radio" name="rating" value={star} className="hidden peer" required defaultChecked={star===5} />
                     <Star size={32} className="text-gray-300 peer-checked:text-yellow-400 peer-checked:fill-yellow-400 group-hover:text-yellow-400 transition-colors" />
                   </label>
                 ))}
               </div>
               <textarea 
                 name="feedback"
                 placeholder="ملاحظاتك (اختياري)..." 
                 className="w-full p-3 bg-gray-50 rounded-xl mb-4 text-sm" 
               />
               <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold">
                 إرسال التقييم
               </button>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex justify-between items-center sticky top-0 z-30">
        <h1 className="font-bold text-xl text-primary-600">Campus Food</h1>
        <div className="text-xs font-bold bg-gray-100 px-2 py-1 rounded-lg text-gray-600">
          {activeTab === 'menu' ? 'القائمة' : activeTab === 'active' ? 'طلبي' : 'حسابي'}
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[80vh]">
        {renderContent()}
      </main>

      {/* Cart Modal Overlay */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full md:w-96 rounded-t-3xl md:rounded-3xl p-6 shadow-2xl animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">ملخص الطلب</h2>
              <button onClick={() => setShowCart(false)} className="p-2 bg-gray-100 rounded-full"><ArrowRight size={20} /></button>
            </div>
            
            <div className="max-h-64 overflow-y-auto mb-4 space-y-4">
               {cart.map(item => (
                 <div key={item.id} className="flex justify-between items-center">
                   <div className="flex gap-3 items-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                        <img src={item.image} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{item.name}</p>
                        <p className="text-xs text-gray-500">{formatCurrency(item.price)}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                     <button onClick={() => updateQuantity(item.id, -1)} className="p-1 bg-gray-100 rounded text-gray-600"><Minus size={14}/></button>
                     <span className="font-bold w-4 text-center">{item.quantity}</span>
                     <button onClick={() => updateQuantity(item.id, 1)} className="p-1 bg-gray-100 rounded text-gray-600"><Plus size={14}/></button>
                   </div>
                 </div>
               ))}
            </div>

            <div className="space-y-4 mb-6">
               
               {/* Dining Options */}
               <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                   <p className="font-bold text-sm flex items-center gap-2"><Utensils size={16}/> خيارات تناول الطعام</p>
                   <div className="flex gap-2">
                       <label className={`flex-1 p-3 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${diningMode === 'takeaway' ? 'bg-white border-primary-500 text-primary-600 shadow-sm' : 'border-transparent text-gray-500 hover:bg-gray-200'}`}>
                           <input type="radio" name="dining" value="takeaway" checked={diningMode === 'takeaway'} onChange={() => setDiningMode('takeaway')} className="hidden" />
                           <ShoppingBag size={16} /> تيك أواي
                       </label>
                       <label className={`flex-1 p-3 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${diningMode === 'dine_in' ? 'bg-white border-primary-500 text-primary-600 shadow-sm' : 'border-transparent text-gray-500 hover:bg-gray-200'}`}>
                           <input type="radio" name="dining" value="dine_in" checked={diningMode === 'dine_in'} onChange={() => setDiningMode('dine_in')} className="hidden" />
                           <Utensils size={16} /> داخل المطعم
                       </label>
                   </div>

                   {diningMode === 'dine_in' && (
                       <div className="animate-slide-up">
                           <label className="text-xs font-bold text-gray-500 block mb-1">عدد الأفراد (الكراسي المتاحة: {emptySeats})</label>
                           <div className="flex items-center gap-2">
                               <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} className="p-2 bg-gray-200 rounded-lg"><Minus size={14}/></button>
                               <span className="font-bold w-8 text-center">{guests}</span>
                               <button type="button" onClick={() => setGuests(Math.min(emptySeats, guests + 1))} className="p-2 bg-gray-200 rounded-lg"><Plus size={14}/></button>
                           </div>
                       </div>
                   )}
               </div>

               <textarea 
                 placeholder="ملاحظات (مثال: بدون بصل، زيادة كاتشب...)"
                 value={notes}
                 onChange={(e) => setNotes(e.target.value)}
                 className="w-full p-3 bg-gray-50 rounded-xl text-sm border-none focus:ring-2 focus:ring-primary-200"
                 rows={2}
               />
               
               <div>
                 <p className="font-bold text-sm mb-2">طريقة الدفع</p>
                 <div className="flex gap-2">
                   <button 
                    onClick={() => setPaymentMethod('online')}
                    className={`flex-1 py-3 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${paymentMethod === 'online' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500'}`}
                   >
                     <CreditCard size={16} /> إلكتروني
                   </button>
                   <button 
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex-1 py-3 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 ${paymentMethod === 'cash' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500'}`}
                   >
                     <Coffee size={16} /> كاش
                   </button>
                 </div>
               </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between text-xl font-bold mb-4">
                <span>المجموع</span>
                <span>{formatCurrency(cartTotal)}</span>
              </div>
              <button 
                onClick={handleCheckout}
                disabled={!isStoreOpen}
                className="w-full bg-primary-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isStoreOpen ? 'تأكيد الطلب' : 'المتجر متوقف مؤقتاً'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 flex justify-around p-2 pb-safe z-40">
        <button onClick={() => setActiveTab('menu')} className={`p-2 rounded-xl flex flex-col items-center ${activeTab === 'menu' ? 'text-primary-600 bg-primary-50' : 'text-gray-400'}`}>
          <Home size={24} />
          <span className="text-[10px] font-bold mt-1">الرئيسية</span>
        </button>
        <button onClick={() => setActiveTab('active')} className={`p-2 rounded-xl flex flex-col items-center relative ${activeTab === 'active' ? 'text-primary-600 bg-primary-50' : 'text-gray-400'}`}>
          <Clock size={24} />
          <span className="text-[10px] font-bold mt-1">طلباتي</span>
          {myActiveOrder && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>}
        </button>
        <button onClick={() => setActiveTab('profile')} className={`p-2 rounded-xl flex flex-col items-center ${activeTab === 'profile' ? 'text-primary-600 bg-primary-50' : 'text-gray-400'}`}>
          <User size={24} />
          <span className="text-[10px] font-bold mt-1">حسابي</span>
        </button>
      </nav>
    </div>
  );
};

// 3. Admin Interface
const AdminApp: React.FC<{
  menu: MenuItem[];
  orders: Order[];
  notifications: AdminNotification[];
  isStoreOpen: boolean;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onRestock: (itemId: string) => void;
  onMarkUnclaimed: (orderId: string) => void;
  onToggleStore: () => void;
  onAddItem: (item: Omit<MenuItem, 'id' | 'popularity'>) => void;
  onUpdateSeats: (n: number) => void;
  onLogout: () => void;
  onCancelOrder: (orderId: string) => void;
  onClearNotifications: () => void;
}> = ({ menu, orders, notifications, isStoreOpen, onUpdateStatus, onRestock, onMarkUnclaimed, onToggleStore, onAddItem, onUpdateSeats, onLogout, onCancelOrder, onClearNotifications }) => {
  const [view, setView] = useState<'orders' | 'inventory' | 'reviews' | 'logs' | 'notifications'>('orders');
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [pickupId, setPickupId] = useState('');
  
  // Add Item State
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'sandwiches', stock: '', image: '' });
  
  // Empty Seats State
  const [showSeatsModal, setShowSeatsModal] = useState(false);
  const [seatsNum, setSeatsNum] = useState('');

  // Logs State
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Effect to load logs when view is switched
  useEffect(() => {
    if (view === 'logs') {
      const storedLogs = JSON.parse(localStorage.getItem('cft_logs') || '[]');
      setLogs(storedLogs);
    }
  }, [view]);

  const activeOrders = orders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status));
  const filteredOrders = filter === 'all' ? activeOrders : activeOrders.filter(o => o.status === filter);
  const ratedOrders = orders.filter(o => o.rating);

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddItem({
      name: newItem.name,
      price: Number(newItem.price),
      category: newItem.category,
      stock: Number(newItem.stock),
      image: newItem.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
    });
    setNewItem({ name: '', price: '', category: 'sandwiches', stock: '', image: '' });
    alert('تم إضافة المنتج بنجاح');
  };

  const unreadNotifications = notifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-4xl mx-auto bg-gray-100 min-h-screen shadow-2xl flex flex-col md:flex-row">
      
      {/* Sidebar / Topbar */}
      <aside className="bg-gray-900 text-white w-full md:w-64 p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-8 flex items-center gap-2">
            <LayoutDashboard /> Admin
          </h1>
          <nav className="space-y-2">
            <button 
              onClick={() => setView('orders')}
              className={`w-full text-right p-3 rounded-xl font-bold flex items-center gap-3 ${view === 'orders' ? 'bg-primary-600' : 'hover:bg-gray-800'}`}
            >
              <List size={20} /> الطلبات
            </button>
            <button 
              onClick={() => setView('inventory')}
              className={`w-full text-right p-3 rounded-xl font-bold flex items-center gap-3 ${view === 'inventory' ? 'bg-primary-600' : 'hover:bg-gray-800'}`}
            >
              <Package size={20} /> المخزون
            </button>
            <button 
              onClick={() => setView('notifications')}
              className={`w-full text-right p-3 rounded-xl font-bold flex items-center gap-3 justify-between ${view === 'notifications' ? 'bg-primary-600' : 'hover:bg-gray-800'}`}
            >
              <div className="flex items-center gap-3">
                 <Bell size={20} /> التنبيهات
              </div>
              {unreadNotifications > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{unreadNotifications}</span>
              )}
            </button>
            <button 
              onClick={() => setView('reviews')}
              className={`w-full text-right p-3 rounded-xl font-bold flex items-center gap-3 ${view === 'reviews' ? 'bg-primary-600' : 'hover:bg-gray-800'}`}
            >
              <MessageSquare size={20} /> التقييمات
            </button>
            <button 
              onClick={() => setShowSeatsModal(true)}
              className={`w-full text-right p-3 rounded-xl font-bold flex items-center gap-3 hover:bg-gray-800`}
            >
              <Armchair size={20} /> الأماكن الفارغة
            </button>
            <button 
              onClick={() => setView('logs')}
              className={`w-full text-right p-3 rounded-xl font-bold flex items-center gap-3 ${view === 'logs' ? 'bg-primary-600' : 'hover:bg-gray-800'}`}
            >
              <Activity size={20} /> سجل النشاطات
            </button>
          </nav>

          <div className="mt-8 border-t border-gray-700 pt-6">
             <p className="text-xs text-gray-400 mb-2">حالة المتجر</p>
             <button 
               onClick={onToggleStore}
               className={`w-full p-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors ${isStoreOpen ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
             >
               {isStoreOpen ? <Store size={20} /> : <Lock size={20} />}
               {isStoreOpen ? 'مفتوح - استقبال طلبات' : 'مغلق - إيقاف مؤقت'}
             </button>
          </div>
        </div>
        <button onClick={onLogout} className="mt-8 flex items-center gap-2 text-red-400 font-bold hover:text-red-300">
           <LogOut size={20} /> تسجيل خروج
        </button>
      </aside>

      {/* Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {view === 'orders' ? (
          <div className="space-y-6">
            
            {/* Quick Pickup */}
            <div className="bg-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
              <h2 className="font-bold text-gray-700">تسليم الطلب (أنا وصلت)</h2>
              <div className="flex gap-2 w-full md:w-auto">
                 <input 
                   type="text" 
                   placeholder="رقم الطلب..." 
                   className="p-2 border rounded-lg bg-gray-50"
                   value={pickupId}
                   onChange={e => setPickupId(e.target.value)}
                 />
                 <button 
                   onClick={() => {
                     if (pickupId) {
                        onUpdateStatus(pickupId, 'picked_up');
                        setPickupId('');
                     }
                   }}
                   className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700"
                 >
                   تسليم
                 </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(['all', 'pending', 'preparing', 'ready'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${filter === s ? 'bg-primary-600 text-white' : 'bg-white text-gray-600'}`}
                >
                  {s === 'all' ? 'الكل' : s === 'pending' ? 'انتظار' : s === 'preparing' ? 'تحضير' : 'جاهز'}
                </button>
              ))}
            </div>

            {/* Orders List */}
            <div className="grid grid-cols-1 gap-4">
              {filteredOrders.length === 0 && <div className="text-center text-gray-400 py-12">لا توجد طلبات</div>}
              {filteredOrders.map(order => (
                <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-primary-500 relative">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg">#{order.id} <span className="text-sm font-normal text-gray-500">({order.items.length} عناصر)</span></h3>
                      <p className="text-sm text-gray-500">الطالب: {order.studentId}</p>
                      {order.diningMode === 'dine_in' && (
                          <span className="block mt-1 text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded w-fit">
                              🍽️ داخل المطعم ({order.guests} أفراد)
                          </span>
                      )}
                      {order.isDelayed && <span className="inline-block mt-1 bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded">تم التأخير 5د</span>}
                      {order.notes && <p className="mt-2 text-xs bg-yellow-50 p-2 rounded text-yellow-800">📝 {order.notes}</p>}
                    </div>
                    <div className="text-left">
                       <span className="block font-bold text-primary-600">{formatCurrency(order.total)}</span>
                       <span className="text-xs text-gray-400">{new Date(order.timestamp).toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-2 rounded mb-4 text-sm">
                    {order.items.map((i, idx) => (
                      <span key={idx} className="block text-gray-700">• {i.quantity}x {i.name}</span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {order.status === 'pending' && (
                      <>
                      <button onClick={() => onUpdateStatus(order.id, 'preparing')} className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700">
                        بدء التحضير
                      </button>
                      <button onClick={() => onCancelOrder(order.id)} className="px-3 bg-red-100 text-red-600 rounded-lg font-bold hover:bg-red-200" title="إلغاء الطلب">
                        <X size={18} />
                      </button>
                      </>
                    )}
                    {order.status === 'preparing' && (
                      <button onClick={() => onUpdateStatus(order.id, 'ready')} className="flex-1 bg-green-500 text-white py-2 rounded-lg font-bold hover:bg-green-600">
                        جاهز للاستلام
                      </button>
                    )}
                    {order.status === 'ready' && (
                      <>
                      <button onClick={() => onUpdateStatus(order.id, 'picked_up')} className="flex-1 bg-gray-800 text-white py-2 rounded-lg font-bold hover:bg-gray-900">
                        تم التسليم
                      </button>
                      <button onClick={() => onMarkUnclaimed(order.id)} className="px-3 bg-red-100 text-red-600 rounded-lg font-bold hover:bg-red-200" title="لم يستلم">
                        <AlertTriangle size={18} />
                      </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : view === 'notifications' ? (
            <div className="space-y-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">التنبيهات</h2>
                    {notifications.length > 0 && (
                        <button onClick={onClearNotifications} className="text-sm text-red-600 font-bold hover:underline">مسح الكل</button>
                    )}
                </div>
                {notifications.length === 0 ? (
                    <div className="text-center text-gray-400 py-12">لا توجد تنبيهات</div>
                ) : (
                    <div className="space-y-4">
                        {notifications.map(note => (
                            <div key={note.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-yellow-500 flex gap-4 items-start">
                                <AlertTriangle className="text-yellow-500 shrink-0" />
                                <div>
                                    <p className="font-bold text-gray-800">{note.message}</p>
                                    <p className="text-xs text-gray-400 mt-1">{new Date(note.timestamp).toLocaleString('ar-EG')}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        ) : view === 'inventory' ? (
          <div className="space-y-8">
            {/* Add New Item */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Plus size={20}/> إضافة منتج جديد</h3>
              <form onSubmit={handleAddItemSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <input 
                   required
                   placeholder="اسم المنتج"
                   className="p-3 border rounded-xl bg-gray-50"
                   value={newItem.name}
                   onChange={e => setNewItem({...newItem, name: e.target.value})}
                 />
                 <input 
                   required
                   type="number"
                   placeholder="السعر (جنيه)"
                   className="p-3 border rounded-xl bg-gray-50"
                   value={newItem.price}
                   onChange={e => setNewItem({...newItem, price: e.target.value})}
                 />
                 <select 
                   className="p-3 border rounded-xl bg-gray-50"
                   value={newItem.category}
                   onChange={e => setNewItem({...newItem, category: e.target.value})}
                 >
                   <option value="sandwiches">ساندويتشات</option>
                   <option value="drinks">مشروبات</option>
                   <option value="sides">جانبية</option>
                 </select>
                 <input 
                   required
                   type="number"
                   placeholder="الكمية الأولية"
                   className="p-3 border rounded-xl bg-gray-50"
                   value={newItem.stock}
                   onChange={e => setNewItem({...newItem, stock: e.target.value})}
                 />
                 <div className="md:col-span-2 relative">
                    <ImageIcon className="absolute top-3 left-3 text-gray-400" size={20} />
                    <input 
                      placeholder="رابط الصورة (اختياري)"
                      className="p-3 pl-10 border rounded-xl bg-gray-50 w-full"
                      value={newItem.image}
                      onChange={e => setNewItem({...newItem, image: e.target.value})}
                    />
                 </div>
                 <button type="submit" className="md:col-span-2 bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-gray-800">
                   إضافة للمنيو
                 </button>
              </form>
            </div>

            {/* Inventory List */}
            <div>
              <h2 className="text-2xl font-bold mb-4">المنتجات الحالية</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menu.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-4 border border-gray-100">
                      <div className="relative">
                        <img src={item.image} className={`w-16 h-16 rounded-lg object-cover bg-gray-100 ${item.stock === 0 ? 'grayscale' : ''}`} />
                        {item.stock === 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">نفذ</span>}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800">{item.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-sm font-bold ${item.stock < 5 ? 'text-red-500' : 'text-gray-600'}`}>
                            الكمية: {item.stock}
                          </span>
                          {item.stock < 5 && <BatteryWarning size={16} className="text-red-500 animate-pulse" />}
                        </div>
                      </div>
                      <button 
                        onClick={() => onRestock(item.id)}
                        className="bg-primary-100 text-primary-700 p-2 rounded-lg hover:bg-primary-200"
                        title="إعادة تعبئة"
                      >
                        <Plus size={20} />
                      </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : view === 'reviews' ? (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold mb-4">تقييمات الطلاب</h2>
            {ratedOrders.length === 0 ? (
               <div className="text-center text-gray-400 py-12">لا توجد تقييمات بعد</div>
            ) : (
               <div className="grid grid-cols-1 gap-4">
                 {ratedOrders.map(order => (
                   <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <div className="flex justify-between items-start mb-2">
                         <div className="flex items-center gap-2">
                            <div className="bg-yellow-100 text-yellow-600 p-2 rounded-full font-bold flex gap-1">
                               {order.rating} <Star fill="currentColor" size={16} />
                            </div>
                            <span className="font-bold text-gray-700">طلب #{order.id}</span>
                         </div>
                         <span className="text-xs text-gray-400">{new Date(order.timestamp).toLocaleDateString('ar-EG')}</span>
                      </div>
                      <p className="text-gray-600 bg-gray-50 p-4 rounded-xl italic">
                        "{order.feedback || 'لا توجد ملاحظات'}"
                      </p>
                   </div>
                 ))}
               </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold mb-4">سجل النشاطات</h2>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-right">
                   <thead className="bg-gray-50 text-gray-700 font-bold">
                     <tr>
                       <th className="p-4">الوقت</th>
                       <th className="p-4">المستخدم</th>
                       <th className="p-4">الحدث</th>
                       <th className="p-4">التفاصيل</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                     {logs.length === 0 ? (
                       <tr><td colSpan={4} className="p-8 text-center text-gray-400">لا يوجد سجلات</td></tr>
                     ) : logs.map((log, idx) => (
                       <tr key={idx} className="hover:bg-gray-50">
                         <td className="p-4 text-gray-500 whitespace-nowrap" dir="ltr">{log.time}</td>
                         <td className="p-4 font-bold">{log.user}</td>
                         <td className="p-4">
                           <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs font-bold">
                             {log.action}
                           </span>
                         </td>
                         <td className="p-4 text-gray-600">{log.details}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Empty Seats Modal */}
      {showSeatsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-slide-up">
           <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
             <h2 className="text-xl font-bold mb-4 text-center">تحديث الأماكن الفارغة</h2>
             <input
               type="number"
               value={seatsNum}
               onChange={(e) => setSeatsNum(e.target.value)}
               placeholder="عدد الكراسي الفارغة"
               className="w-full p-3 border rounded-xl bg-gray-50 mb-4"
             />
             <div className="flex gap-2">
               <button 
                 onClick={() => setShowSeatsModal(false)} 
                 className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200"
               >
                 إلغاء
               </button>
               <button
                 onClick={() => {
                    onUpdateSeats(Number(seatsNum));
                    setShowSeatsModal(false);
                 }}
                 className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700"
               >
                 حفظ
               </button>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};


// 4. Main Controller
const App: React.FC = () => {
  const [role, setRole] = useState<Role>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>(INITIAL_MENU);
  const [user, setUser] = useState<StudentProfile>(MOCK_USER);
  const [isStoreOpen, setIsStoreOpen] = useState(true);
  const [emptySeats, setEmptySeats] = useState(50);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  // Load state from local storage on mount
  useEffect(() => {
    const savedOrders = localStorage.getItem('cft_orders');
    const savedMenu = localStorage.getItem('cft_menu');
    const savedStoreStatus = localStorage.getItem('cft_store_open');
    const savedSeats = localStorage.getItem('cft_empty_seats');
    const savedNotifications = localStorage.getItem('cft_notifications');

    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedMenu) setMenu(JSON.parse(savedMenu));
    if (savedStoreStatus) setIsStoreOpen(JSON.parse(savedStoreStatus));
    if (savedSeats) setEmptySeats(Number(savedSeats));
    if (savedNotifications) setNotifications(JSON.parse(savedNotifications));

    // JWT Auth Check
    const token = localStorage.getItem('cft_token');
    const payload = validateToken(token);
    
    if (payload) {
       // Valid Token
       if (payload.role === 'admin') {
         setRole('admin');
       } else {
         // Load student data
         const allUsers = JSON.parse(localStorage.getItem('cft_users') || '{}');
         const userEmail = payload.identity;
         if (allUsers[userEmail]) {
           setUser(allUsers[userEmail]);
           setRole('student');
         }
       }
    } else {
      // Invalid or Expired Token -> Logout
      localStorage.removeItem('cft_token');
      localStorage.removeItem('cft_current_user'); // cleanup legacy
      setRole(null);
    }
  }, []);

  // Save state updates
  useEffect(() => {
    localStorage.setItem('cft_orders', JSON.stringify(orders));
    localStorage.setItem('cft_menu', JSON.stringify(menu));
    localStorage.setItem('cft_store_open', JSON.stringify(isStoreOpen));
    localStorage.setItem('cft_empty_seats', String(emptySeats));
    localStorage.setItem('cft_notifications', JSON.stringify(notifications));
    
    // Update the specific user in cft_users when user state changes (e.g., violations)
    if (user && user.email) {
       const allUsers = JSON.parse(localStorage.getItem('cft_users') || '{}');
       if (allUsers[user.email]) {
         allUsers[user.email] = user;
         localStorage.setItem('cft_users', JSON.stringify(allUsers));
       }
    }
  }, [orders, menu, user, isStoreOpen, emptySeats, notifications]);

  // Actions
  const handleCreateOrder = (items: CartItem[], notes: string, payment: 'cash'|'online', diningMode: DiningMode, guests: number) => {
    if (user.isLocked) {
      alert('حسابك موقوف مؤقتاً بسبب كثرة المخالفات');
      return;
    }
    
    // Seat Logic (Double check for race conditions in real app, simplified here)
    if (diningMode === 'dine_in') {
        setEmptySeats(prev => Math.max(0, prev - guests));
    }

    // Deduct stock and update popularity + check notifications
    const newNotifications: AdminNotification[] = [];
    const newMenu = menu.map(m => {
      const cartItem = items.find(c => c.id === m.id);
      if (cartItem) {
        const newStock = m.stock - cartItem.quantity;
        
        // Stock Alert Logic
        if (newStock <= 5) {
            newNotifications.push({
                id: Date.now() + Math.random().toString(),
                message: `⚠️ تنبيه مخزون: المنتج (${m.name}) أوشك على النفاد. الكمية المتبقية: ${newStock}`,
                timestamp: Date.now(),
                isRead: false,
                type: 'stock'
            });
        }

        return { 
          ...m, 
          stock: newStock,
          popularity: m.popularity + cartItem.quantity // Increment popularity
        };
      }
      return m;
    });
    
    setMenu(newMenu);
    if (newNotifications.length > 0) {
        setNotifications(prev => [...newNotifications, ...prev]);
    }

    const newOrder: Order = {
      id: Math.floor(Math.random() * 10000).toString(),
      studentId: user.id,
      items,
      total: items.reduce((a,b)=>a+(b.price*b.quantity), 0),
      status: 'pending',
      paymentMethod: payment,
      timestamp: Date.now(),
      estimatedTime: 15,
      notes,
      diningMode,
      guests: diningMode === 'dine_in' ? guests : 0,
      isSeated: diningMode === 'dine_in' // User occupies seat immediately upon ordering/confirming (reserved)
    };
    setOrders(prev => [newOrder, ...prev]);
    
    addLog(user.email || user.id, 'order_created', `Placed order #${newOrder.id} (${diningMode === 'dine_in' ? 'Dine In' : 'Takeaway'})`);
  };

  const handleFinishEating = (orderId: string) => {
      const order = orders.find(o => o.id === orderId);
      if (order && order.isSeated && order.guests) {
          setEmptySeats(prev => prev + (order.guests || 0));
          setOrders(prev => prev.map(o => o.id === orderId ? { ...o, isSeated: false } : o));
          addLog(user.email || 'student', 'finish_eating', `Finished eating. Released ${order.guests} seats.`);
      }
  };

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    addLog('admin', 'status_update', `Order #${orderId} changed to ${status}`);
  };

  const handleDelayOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, isDelayed: true, estimatedTime: (o.estimatedTime || 0) + 5 } : o));
    addLog(user.email || 'student', 'extend_time', `Extended pickup time for order #${orderId}`);
  };

  const handleCancelOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
       // Return stock
       const newMenu = menu.map(m => {
         const item = order.items.find(i => i.id === m.id);
         if (item) return { ...m, stock: m.stock + item.quantity };
         return m;
       });
       setMenu(newMenu);

       // Return seats if seated (cancelled before eating finished)
       if (order.isSeated && order.guests) {
           setEmptySeats(prev => prev + (order.guests || 0));
       }
    }
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled', isSeated: false } : o));
    
    const actor = role === 'admin' ? 'admin' : (user.email || 'student');
    addLog(actor, 'order_cancelled', `Cancelled order #${orderId}`);
  };

  const handleRestock = (itemId: string) => {
    setMenu(prev => prev.map(m => m.id === itemId ? { ...m, stock: m.stock + 10 } : m));
    const itemName = menu.find(i => i.id === itemId)?.name || itemId;
    addLog('admin', 'restock', `Refilled stock for ${itemName}`);
  };

  const handleAddItem = (item: Omit<MenuItem, 'id' | 'popularity'>) => {
    const newItem: MenuItem = {
      ...item,
      id: Math.floor(Math.random() * 10000).toString(),
      popularity: 0
    };
    setMenu(prev => [...prev, newItem]);
    addLog('admin', 'add_item', `Added new item: ${item.name}`);
  };

  const handleRateOrder = (orderId: string, rating: number, feedback: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, rating, feedback } : o));
    addLog(user.email || 'student', 'rate_order', `Rated order #${orderId}: ${rating} stars`);
  };

  const handleMarkUnclaimed = (orderId: string) => {
    handleUpdateStatus(orderId, 'unclaimed');
    // Add violation
    setUser(prev => {
      const newViolations = prev.violations + 1;
      return { 
        ...prev, 
        violations: newViolations, 
        isLocked: newViolations >= 3 
      };
    });
    // Move items to discount (simulate)
    setMenu(prev => {
      const order = orders.find(o => o.id === orderId);
      if(!order) return prev;
      return prev.map(m => {
         const inOrder = order.items.find(i => i.id === m.id);
         if(inOrder) return { ...m, stock: m.stock + inOrder.quantity, isDiscounted: true };
         return m;
      })
    });
    addLog('admin', 'order_unclaimed', `Marked order #${orderId} as unclaimed`);
  };

  const handleUpdateSeats = (n: number) => {
    setEmptySeats(n);
    addLog('admin', 'update_seats', `Updated empty seats count to ${n}`);
  };

  const handleToggleStore = () => {
    const newState = !isStoreOpen;
    setIsStoreOpen(newState);
    addLog('admin', 'toggle_store', `Store status changed to ${newState ? 'Open' : 'Closed'}`);
  }

  const handleToggleFavorite = (itemId: string) => {
    const isFav = user.favorites.includes(itemId);
    const newFavs = isFav 
      ? user.favorites.filter(id => id !== itemId)
      : [...user.favorites, itemId];
    
    const updatedUser = { ...user, favorites: newFavs };
    setUser(updatedUser);
    
    // Persist user
    const allUsers = JSON.parse(localStorage.getItem('cft_users') || '{}');
    if (user.email && allUsers[user.email]) {
        allUsers[user.email] = updatedUser;
        localStorage.setItem('cft_users', JSON.stringify(allUsers));
    }
    
    addLog(user.email || 'student', 'toggle_favorite', `${isFav ? 'Removed' : 'Added'} item ${itemId} to favorites`);
  };

  const handleClearNotifications = () => {
      setNotifications([]);
  };

  const handleLoginSuccess = (role: Role, userData?: StudentProfile) => {
    setRole(role);
    if (userData) {
      setUser(userData);
    }
  };

  const handleLogout = () => {
    addLog(role === 'admin' ? 'admin' : (user.email || 'student'), 'logout', 'User logged out');
    setRole(null);
    localStorage.removeItem('cft_token');
    localStorage.removeItem('cft_current_user');
  };

  if (!role) return <WelcomeScreen onLoginSuccess={handleLoginSuccess} />;

  if (role === 'student') {
    if (user.isLocked) {
      return (
         <div className="min-h-screen flex items-center justify-center p-6 text-center">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm">
               <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
               <h2 className="text-2xl font-bold text-gray-800 mb-2">الحساب موقوف</h2>
               <p className="text-gray-600 mb-6">تم إيقاف حسابك مؤقتاً لمدة شهرين بسبب تجاوز حد المخالفات (عدم استلام الطلبات).</p>
               <button onClick={handleLogout} className="text-primary-600 font-bold">عودة</button>
            </div>
         </div>
      )
    }
    return (
      <StudentApp 
        user={user} 
        menu={menu} 
        orders={orders}
        isStoreOpen={isStoreOpen}
        emptySeats={emptySeats}
        onCreateOrder={handleCreateOrder}
        onFinishEating={handleFinishEating}
        onDelayOrder={handleDelayOrder}
        onCancelOrder={handleCancelOrder}
        onRateOrder={handleRateOrder}
        onLogout={handleLogout}
        onToggleFavorite={handleToggleFavorite}
      />
    );
  }

  return (
    <AdminApp 
      menu={menu} 
      orders={orders} 
      notifications={notifications}
      isStoreOpen={isStoreOpen}
      onUpdateStatus={handleUpdateStatus}
      onRestock={handleRestock}
      onAddItem={handleAddItem}
      onToggleStore={handleToggleStore}
      onMarkUnclaimed={handleMarkUnclaimed}
      onUpdateSeats={handleUpdateSeats}
      onLogout={handleLogout}
      onCancelOrder={handleCancelOrder}
      onClearNotifications={handleClearNotifications}
    />
  );
};

export default App;