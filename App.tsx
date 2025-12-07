import React, { useState, useEffect, useRef } from 'react';
import { 
  Car, 
  CreditCard, 
  Star, 
  User as UserIcon, 
  Navigation,
  Phone,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  MapPin,
  Smartphone,
  Banknote,
  Loader2,
  QrCode,
  Calendar,
  Clock,
  Filter,
  Plus,
  Minus,
  Users,
  Bike,
  Zap,
  Mic,
  CloudRain,
  MessageSquare,
  Siren,
  Ambulance,
  Heart,
  XCircle,
  AlertTriangle,
  KeyRound,
  Play
} from 'lucide-react';
import { Button, Input, Card } from './components/UIComponents';
import { MapVisualization } from './components/MapVisualization';
import { RideStatus, Driver, VehicleOption, TripDetails, User } from './types';
import { getDestinationInfo, generateDriverChat, generateRideReceipt } from './services/geminiService';

// --- Types & Dummy Data ---

type VehicleType = 'All' | 'Bike' | 'Auto' | 'Hatchback' | 'Sedan' | 'SUV' | 'Luxury';
type SeaterOption = 'All' | '1' | '3' | '4' | '6';

const VEHICLE_TYPES: VehicleType[] = ['All', 'Bike', 'Auto', 'Hatchback', 'Sedan', 'SUV', 'Luxury'];
const SEATER_OPTIONS: SeaterOption[] = ['All', '1', '3', '4', '6'];

const AVAILABLE_VEHICLES: (VehicleOption & { type: VehicleType })[] = [
  { id: 'bike', name: 'Genie Bike', price: 45.00, eta: 2, capacity: 1, image: '🏍️', description: 'Fastest way through traffic', type: 'Bike' },
  { id: 'auto', name: 'Genie Auto', price: 89.00, eta: 3, capacity: 3, image: '🛺', description: 'Doorstep pickup, no haggling', type: 'Auto' },
  { id: 'econ', name: 'Genie Mini', price: 149.00, eta: 5, capacity: 4, image: '🚗', description: 'Comfy, economical hatchbacks', type: 'Hatchback' },
  { id: 'sedan', name: 'Genie Prime', price: 289.50, eta: 7, capacity: 4, image: '🚙', description: 'Spacious sedans, top drivers', type: 'Sedan' },
  { id: 'suv', name: 'Genie SUV', price: 449.00, eta: 10, capacity: 6, image: '🚐', description: 'Perfect for groups & luggage', type: 'SUV' },
  { id: 'lux1', name: 'Genie Lux', price: 899.00, eta: 12, capacity: 4, image: '🚘', description: 'Premium luxury experience', type: 'Luxury' },
  { id: 'lux2', name: 'Genie Royal', price: 1500.00, eta: 15, capacity: 4, image: '🏎️', description: 'Top-tier executive travel', type: 'Luxury' },
];

const AVAILABLE_RENTALS: (VehicleOption & { type: VehicleType })[] = [
  { id: 'r-bike', name: 'Royal Bike', price: 800.00, eta: 30, capacity: 1, image: '🏍️', description: 'Cruiser for weekend trips', type: 'Bike' },
  { id: 'r-hatch', name: 'Swift Rental', price: 1200.00, eta: 45, capacity: 4, image: '🚙', description: 'Self-drive hatchback', type: 'Hatchback' },
  { id: 'r-sedan', name: 'City Rental', price: 2200.00, eta: 60, capacity: 5, image: '🚗', description: 'Premium sedan', type: 'Sedan' },
  { id: 'r-suv', name: 'Thar Rental', price: 3500.00, eta: 60, capacity: 4, image: '🚙', description: 'Off-road beast', type: 'SUV' },
  { id: 'r-creta', name: 'Creta Rental', price: 3200.00, eta: 55, capacity: 5, image: '🚙', description: 'Comfortable SUV', type: 'SUV' },
  { id: 'r-lux', name: 'Merc Rental', price: 8500.00, eta: 120, capacity: 4, image: '🏎️', description: 'Luxury experience', type: 'Luxury' },
  { id: 'r-innova', name: 'Innova Rental', price: 4000.00, eta: 70, capacity: 7, image: '🚐', description: 'Large family mover', type: 'SUV' },
];

const LOCATION_SUGGESTIONS = [
  'Indira Gandhi International Airport (DEL)',
  'Connaught Place, New Delhi',
  'Cyber Hub, Gurgaon',
  'Sector 18, Noida',
  'Hauz Khas Village, New Delhi',
  'Select Citywalk, Saket',
  'DLF Mall of India, Noida',
  'India Gate, New Delhi',
  'Terminal 3, Airport',
  'Rajiv Chowk Metro Station',
  'Ambience Mall, Vasant Kunj',
  'Fortis Hospital, Gurgaon',
  'Tech Park, Bengaluru',
  'Koramangala, Bengaluru',
  'Indiranagar, Bengaluru',
  'Gateway of India, Mumbai',
  'Marine Drive, Mumbai',
  'Bandra Kurla Complex, Mumbai'
];

const FEEDBACK_TAGS = [
    'Clean Car',
    'Safe Driving',
    'Polite Driver',
    'Good Route',
    'Great Music',
    'AC Perfect',
    'Helpful'
];

const EMERGENCY_NUMBERS = [
    { label: 'Police', number: '100', icon: <Siren className="w-5 h-5 text-red-500" /> },
    { label: 'Ambulance', number: '102', icon: <Ambulance className="w-5 h-5 text-blue-500" /> },
    { label: 'Women Helpline', number: '1091', icon: <ShieldCheck className="w-5 h-5 text-purple-500" /> },
    { label: 'Trusted Contact', number: '+91 98765 43210', icon: <Heart className="w-5 h-5 text-pink-500" /> },
];

const CANCELLATION_REASONS = [
    "Changed my plans",
    "Driver is taking too long",
    "Driver asked to cancel",
    "Found another ride",
    "Booked by mistake"
];

// Confetti Component
const Confetti = () => {
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
            {Array.from({ length: 50 }).map((_, i) => (
                <div
                    key={i}
                    className="absolute w-2 h-2 rounded-full animate-fall"
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `-${Math.random() * 20}%`,
                        backgroundColor: ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][Math.floor(Math.random() * 5)],
                        animationDuration: `${Math.random() * 3 + 2}s`,
                        animationDelay: `${Math.random() * 2}s`
                    }}
                />
            ))}
            <style>{`
                @keyframes fall {
                    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                    100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
                }
                .animate-fall { animation: fall linear forwards; }
            `}</style>
        </div>
    );
};

// Random Driver Generator
const generateRandomDriver = (): Driver => {
  const firstNames = ['Rahul', 'Vikram', 'Amit', 'Priya', 'Sarah', 'Arjun', 'Deepak', 'Neha', 'Mohammed', 'Suresh'];
  const lastNames = ['Sharma', 'Singh', 'Patel', 'Kumar', 'Verma', 'Reddy', 'Khan', 'Gupta', 'Malhotra', 'Yadav'];
  const cars = ['Swift Dzire', 'Toyota Etios', 'Hyundai Aura', 'Honda Amaze', 'Wagon R'];
  const colors = ['White', 'Silver', 'Grey', 'Red', 'Blue'];
  
  const r = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
  const name = `${r(firstNames)} ${r(lastNames)}`;
  
  return {
    id: `d-${Date.now()}`,
    name: name,
    rating: (Math.random() * (5.0 - 4.2) + 4.2).toFixed(1) as unknown as number,
    carModel: r(cars),
    carColor: r(colors),
    plateNumber: `${r(['MH', 'DL', 'KA', 'TN'])}-${Math.floor(Math.random()*99).toString().padStart(2,'0')}-${r(['AB','XY','ZZ'])}-${Math.floor(Math.random()*9999).toString().padStart(4,'0')}`,
    photoUrl: `https://ui-avatars.com/api/?name=${name}&background=random&color=fff&size=128` 
  };
};

const formatINR = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const App: React.FC = () => {
  // --- State ---
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<RideStatus>(RideStatus.IDLE);
  
  const [trip, setTrip] = useState<TripDetails>({
    pickup: '',
    dropoff: '',
    progress: 0,
    bookingType: 'ride', // 'ride' or 'rental'
    rentalDays: 1,
    rideStarted: false,
    otp: ''
  });

  // Filters
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<VehicleType>('All');
  const [seaterFilter, setSeaterFilter] = useState<SeaterOption>('All');
  const [priorityPickup, setPriorityPickup] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);

  // Interaction State
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'user'|'driver', text: string}[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [receiptMessage, setReceiptMessage] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('online');
  const [showEmergency, setShowEmergency] = useState(false);
  
  // Cancellation State
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedCancelReason, setSelectedCancelReason] = useState('');
  const matchingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Rating State
  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [feedbackText, setFeedbackText] = useState('');

  // Auth State
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authInput, setAuthInput] = useState(''); 
  const [authPassword, setAuthPassword] = useState('');

  // Autocomplete State
  const [focusedInput, setFocusedInput] = useState<'pickup' | 'dropoff' | null>(null);

  // --- Handlers ---

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (authInput) {
        setUser({
            email: authInput.includes('@') ? authInput : 'user@ridegenie.in',
            name: authInput.split('@')[0] || 'User',
            phone: '9876543210'
        });
        setStatus(RideStatus.SELECTING_DESTINATION);
    }
  };

  const startBooking = () => {
    if (!trip.pickup) return;
    if (trip.bookingType === 'ride' && !trip.dropoff) return;
    
    // Reset filters
    setVehicleTypeFilter('All');
    setSeaterFilter('All');
    setPriorityPickup(false);

    setIsCalculating(true);
    setTimeout(() => {
        setIsCalculating(false);
        setStatus(RideStatus.SELECTING_VEHICLE);
    }, 1500);
  };

  const handleVoiceSearch = () => {
    setIsVoiceListening(true);
    // Simulate voice recognition
    setTimeout(() => {
        setIsVoiceListening(false);
        const destinations = ['City Center Mall', 'Airport Terminal 3', 'Central Station', 'Tech Park', 'Grand Hotel'];
        setTrip(prev => ({...prev, dropoff: destinations[Math.floor(Math.random() * destinations.length)]}));
    }, 2000);
  };

  const selectVehicle = (vehicle: VehicleOption) => {
    let calculatedFare = vehicle.price;
    if (trip.bookingType === 'rental' && trip.rentalDays) {
        calculatedFare = vehicle.price * trip.rentalDays;
    }
    // Priority surcharge
    if (priorityPickup) {
        calculatedFare *= 1.2;
    }

    setTrip(prev => ({ ...prev, vehicle, fare: calculatedFare }));
    setStatus(RideStatus.FINDING_DRIVER);
    
    // Clear any previous timeout
    if (matchingTimeoutRef.current) clearTimeout(matchingTimeoutRef.current);

    // Simulate matching
    matchingTimeoutRef.current = setTimeout(async () => {
      setStatus(RideStatus.ON_TRIP);
      const newDriver = generateRandomDriver();
      const otp = Math.floor(1000 + Math.random() * 9000).toString(); // Generate 4-digit OTP

      // If rental, override car model with selected vehicle
      if (trip.bookingType === 'rental') {
        newDriver.carModel = vehicle.name + " (Delivery)";
      } else if (vehicle.type === 'Bike') {
          newDriver.carModel = "Honda Activa"; // Override for bike
      } else if (vehicle.type === 'Auto') {
          newDriver.carModel = "Bajaj RE"; // Override for Auto
      }

      setTrip(prev => ({ 
        ...prev, 
        driver: newDriver,
        otp,
        rideStarted: false,
        progress: 0
      }));
      
      if (trip.bookingType === 'ride' && trip.dropoff) {
         const info = await getDestinationInfo(trip.dropoff);
         setTrip(prev => ({ ...prev, destinationInfo: info }));
      } else if (trip.bookingType === 'rental') {
         setTrip(prev => ({ ...prev, destinationInfo: "Don't forget to check the fuel level before you start your journey!" }));
      }
    }, 3500);
  };

  // Ride Simulation
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (status === RideStatus.ON_TRIP && trip.rideStarted) {
      interval = setInterval(() => {
        setTrip(prev => {
          const increment = Math.random() * 1.5 + 0.2;
          const newProgress = prev.progress + increment;
          if (newProgress >= 100) {
            clearInterval(interval);
            setStatus(RideStatus.PAYMENT);
            return { ...prev, progress: 100 };
          }
          return { ...prev, progress: newProgress };
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [status, trip.rideStarted]);

  const handleStartRideSimulation = () => {
      setTrip(prev => ({ ...prev, rideStarted: true }));
  };

  const handleCancelRide = () => {
    if (matchingTimeoutRef.current) {
        clearTimeout(matchingTimeoutRef.current);
    }
    // Reset relevant trip details but keep locations for easier rebooking
    setTrip(prev => ({ ...prev, driver: undefined, vehicle: undefined, progress: 0, otp: '', rideStarted: false }));
    setChatHistory([]);
    setStatus(RideStatus.SELECTING_DESTINATION);
    setShowCancelModal(false);
    setSelectedCancelReason('');
  };

  const completePayment = () => {
    setStatus(RideStatus.RATING);
  };

  const handleRating = (star: number) => {
      setRating(star);
  };

  const toggleTag = (tag: string) => {
      setSelectedTags(prev => 
          prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
      );
  };

  const submitRating = async () => {
    if (trip.driver) {
        const receiptMsg = await generateRideReceipt(trip.driver.name, trip.driver.carModel);
        setReceiptMessage(receiptMsg);
    }
    setStatus(RideStatus.COMPLETED);
  };

  const resetApp = () => {
    setTrip({ pickup: '', dropoff: '', progress: 0, bookingType: 'ride', rentalDays: 1, otp: '', rideStarted: false });
    setChatHistory([]);
    setReceiptMessage('');
    setRating(0);
    setSelectedTags([]);
    setFeedbackText('');
    setStatus(RideStatus.SELECTING_DESTINATION);
    setVehicleTypeFilter('All');
  };

  const sendChatToDriver = async () => {
      if(!chatMessage.trim()) return;
      const msg = chatMessage;
      setChatMessage('');
      setChatHistory(prev => [...prev, {sender: 'user', text: msg}]);
      setLoadingAI(true);
      const reply = await generateDriverChat(trip.driver?.name || 'Driver', msg);
      setChatHistory(prev => [...prev, {sender: 'driver', text: reply}]);
      setLoadingAI(false);
  };

  const handleCallDriver = () => {
      alert(`Calling ${trip.driver?.name}...`);
  };

  const handleEmergencyCall = (number: string, label: string) => {
      alert(`Calling ${label} (${number})...`);
      setShowEmergency(false);
  };

  const incrementDays = () => setTrip(p => ({...p, rentalDays: Math.min((p.rentalDays || 1) + 1, 30)}));
  const decrementDays = () => setTrip(p => ({...p, rentalDays: Math.max((p.rentalDays || 1) - 1, 1)}));

  // Auto-suggestion Helpers
  const getSuggestions = (query: string) => {
      if (!query) return [];
      return LOCATION_SUGGESTIONS.filter(loc => loc.toLowerCase().includes(query.toLowerCase()));
  };

  const handleSuggestionClick = (field: 'pickup' | 'dropoff', value: string) => {
      setTrip(prev => ({ ...prev, [field]: value }));
      setFocusedInput(null);
  };

  // Filter Logic
  const filteredVehicles = (trip.bookingType === 'ride' ? AVAILABLE_VEHICLES : AVAILABLE_RENTALS).filter(v => {
    if (vehicleTypeFilter !== 'All' && v.type !== vehicleTypeFilter) return false;
    if (seaterFilter !== 'All') {
        if (seaterFilter === '1' && v.capacity !== 1) return false;
        if (seaterFilter === '3' && v.capacity !== 3) return false;
        if (seaterFilter === '4' && v.capacity > 4) return false;
        if (seaterFilter === '6' && v.capacity < 6) return false;
    }
    return true;
  });

  // --- Renders ---

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2613&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="w-full max-w-md space-y-8 relative z-10">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-indigo-600 text-white mb-6 shadow-lg shadow-indigo-500/50 animate-bounce">
                <Car className="w-12 h-12" />
            </div>
            <h1 className="text-5xl font-black text-white tracking-tight">RideGenie</h1>
            <p className="text-slate-300 text-lg">Future of Mobility</p>
          </div>

          <Card className="p-8 border-slate-700/60 shadow-2xl bg-slate-900/80 backdrop-blur-md">
             <div className="flex mb-6 bg-slate-800 p-1 rounded-xl">
                <button onClick={() => setIsLoginMode(true)} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${isLoginMode ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>Login</button>
                <button onClick={() => setIsLoginMode(false)} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${!isLoginMode ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>Sign Up</button>
             </div>

             <form onSubmit={handleAuth} className="space-y-4">
                <Input 
                    className="!bg-slate-800 !border-slate-700 !text-white placeholder:!text-slate-500" 
                    label="Email / Mobile" 
                    placeholder="user@example.com" 
                    value={authInput} 
                    onChange={e => setAuthInput(e.target.value)} 
                    required 
                />
                <Input 
                    className="!bg-slate-800 !border-slate-700 !text-white placeholder:!text-slate-500" 
                    label="Password" 
                    type="password" 
                    placeholder="••••••••" 
                    value={authPassword} 
                    onChange={e => setAuthPassword(e.target.value)} 
                    required 
                />
                {/* Fixed visibility by using primary variant which enforces indigo bg and white text */}
                <Button type="submit" variant="primary" fullWidth className="mt-4 font-bold h-12 text-lg shadow-xl shadow-indigo-900/20">
                    {isLoginMode ? 'Enter City' : 'Create Account'}
                </Button>
             </form>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden flex flex-col bg-slate-50 font-sans">
        
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-30 p-4 flex justify-between items-start pointer-events-none">
            <button onClick={() => setUser(null)} className="pointer-events-auto bg-white/90 backdrop-blur shadow-sm p-3 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors border border-slate-100">
                <LogOut className="w-5 h-5" />
            </button>
            <div className="flex flex-col items-end gap-2">
                 {/* Emergency Button */}
                 {status !== RideStatus.IDLE && (
                     <div className="pointer-events-auto relative">
                         <button 
                             onClick={() => setShowEmergency(!showEmergency)}
                             className="bg-red-500 text-white p-3 rounded-full shadow-lg shadow-red-200 hover:bg-red-600 hover:scale-105 transition-all animate-pulse"
                         >
                             <ShieldCheck className="w-6 h-6" />
                         </button>
                         {showEmergency && (
                             <div className="absolute top-full right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 w-64 p-2 animate-in fade-in slide-in-from-top-5 z-50">
                                 <div className="text-xs font-bold text-slate-400 uppercase p-2">Emergency SOS</div>
                                 <div className="grid gap-1">
                                     {EMERGENCY_NUMBERS.map((item, i) => (
                                         <button 
                                             key={i}
                                             onClick={() => handleEmergencyCall(item.number, item.label)}
                                             className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors text-left"
                                         >
                                             <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                                                 {item.icon}
                                             </div>
                                             <div>
                                                 <div className="text-sm font-bold text-slate-800">{item.label}</div>
                                                 <div className="text-xs font-mono text-slate-500">{item.number}</div>
                                             </div>
                                         </button>
                                     ))}
                                 </div>
                             </div>
                         )}
                     </div>
                 )}

                {status !== RideStatus.IDLE && (
                     <div className="pointer-events-auto flex items-center gap-2 bg-white/90 backdrop-blur px-4 py-2 rounded-full border border-slate-100 shadow-sm text-xs font-bold text-slate-600">
                        <CloudRain className="w-4 h-4 text-indigo-500" /> 
                        <span>Light Rain • 24°C</span>
                     </div>
                )}
            </div>
        </div>

        {/* Map Layer */}
        <div className="absolute inset-0 z-0">
            <MapVisualization 
                active={status === RideStatus.ON_TRIP} 
                progress={trip.progress}
                showPickup={status !== RideStatus.IDLE}
                showDropoff={trip.bookingType === 'ride' && !!trip.dropoff}
            />
        </div>

        {/* Bottom Panel */}
        <div className="absolute bottom-0 left-0 right-0 z-20 p-4 md:p-6 flex justify-center pointer-events-none">
            <div className="w-full max-w-lg pointer-events-auto transition-all duration-500">
                
                {/* --- CANCELLATION MODAL --- */}
                {showCancelModal ? (
                    <Card className="shadow-2xl p-6 animate-in zoom-in-95 bg-white/95 backdrop-blur-xl z-50">
                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4 ring-4 ring-red-50">
                                <AlertTriangle className="w-8 h-8" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">Cancel Ride?</h2>
                            <p className="text-slate-500 text-sm mt-1">Please select a reason for cancellation</p>
                        </div>

                        <div className="space-y-2 mb-6">
                            {CANCELLATION_REASONS.map((reason) => (
                                <button
                                    key={reason}
                                    onClick={() => setSelectedCancelReason(reason)}
                                    className={`w-full p-4 rounded-xl text-sm font-bold text-left transition-all border ${
                                        selectedCancelReason === reason 
                                        ? 'bg-red-50 text-red-700 border-red-200 ring-1 ring-red-200' 
                                        : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        {reason}
                                        {selectedCancelReason === reason && <CheckCircle2 className="w-4 h-4 text-red-600" />}
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-3">
                            <Button variant="outline" fullWidth onClick={() => setShowCancelModal(false)}>
                                Don't Cancel
                            </Button>
                            <Button 
                                variant="primary" 
                                fullWidth 
                                disabled={!selectedCancelReason}
                                onClick={handleCancelRide}
                                className="bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200"
                            >
                                Cancel Ride
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <>
                        {/* --- STEP 1: DESTINATION & TYPE --- */}
                        {status === RideStatus.SELECTING_DESTINATION && (
                            <Card className="shadow-2xl shadow-indigo-900/20 border-t border-slate-100 relative overflow-hidden bg-white/95 backdrop-blur-xl">
                                {isCalculating && (
                                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in">
                                        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-3" />
                                        <p className="text-base font-bold text-slate-800 animate-pulse">
                                            {trip.bookingType === 'ride' ? 'Calculating best route...' : 'Checking inventory...'}
                                        </p>
                                    </div>
                                )}

                                {/* Mode Toggle */}
                                <div className="flex p-1.5 bg-slate-100 rounded-2xl mb-6 shadow-inner">
                                    <button onClick={() => setTrip(prev => ({...prev, bookingType: 'ride'}))} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${trip.bookingType === 'ride' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>
                                        <Car className="w-4 h-4" /> City Ride
                                    </button>
                                    <button onClick={() => setTrip(prev => ({...prev, bookingType: 'rental'}))} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${trip.bookingType === 'rental' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>
                                        <Calendar className="w-4 h-4" /> Rental
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {/* Pickup Input with Autocomplete */}
                                    <div className="relative z-20">
                                        <Input 
                                            icon={<MapPin className="w-4 h-4 text-indigo-600" />}
                                            placeholder="Pickup Location"
                                            value={trip.pickup}
                                            onChange={(e) => setTrip(prev => ({...prev, pickup: e.target.value}))}
                                            onFocus={() => setFocusedInput('pickup')}
                                            onBlur={() => setTimeout(() => setFocusedInput(null), 200)}
                                            className="font-medium bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                        />
                                        {focusedInput === 'pickup' && trip.pickup.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-100 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
                                                {getSuggestions(trip.pickup).map((loc, i) => (
                                                    <button 
                                                        key={i} 
                                                        onClick={() => handleSuggestionClick('pickup', loc)}
                                                        className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3 transition-colors border-b border-slate-50 last:border-0"
                                                    >
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                                            <MapPin className="w-4 h-4 text-slate-500" />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-slate-800">{loc.split(',')[0]}</div>
                                                            <div className="text-xs text-slate-500">{loc.split(',').slice(1).join(',')}</div>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    
                                    {trip.bookingType === 'ride' ? (
                                        <div className="relative z-10">
                                            <Input 
                                                icon={<Navigation className="w-4 h-4 text-indigo-600" />}
                                                placeholder={isVoiceListening ? "Listening..." : "Where to?"}
                                                value={trip.dropoff}
                                                onChange={(e) => setTrip(prev => ({...prev, dropoff: e.target.value}))}
                                                onFocus={() => setFocusedInput('dropoff')}
                                                onBlur={() => setTimeout(() => setFocusedInput(null), 200)}
                                                className={`font-semibold bg-slate-50 border-slate-200 focus:bg-white transition-colors ${isVoiceListening ? 'placeholder:text-indigo-500 animate-pulse' : ''}`}
                                            />
                                            <button 
                                                onClick={handleVoiceSearch}
                                                className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${isVoiceListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-slate-200 text-slate-500'}`}
                                            >
                                                <Mic className="w-4 h-4" />
                                            </button>
                                            {focusedInput === 'dropoff' && trip.dropoff.length > 0 && (
                                                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-100 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
                                                    {getSuggestions(trip.dropoff).map((loc, i) => (
                                                        <button 
                                                            key={i} 
                                                            onClick={() => handleSuggestionClick('dropoff', loc)}
                                                            className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3 transition-colors border-b border-slate-50 last:border-0"
                                                        >
                                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                                                <MapPin className="w-4 h-4 text-slate-500" />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-bold text-slate-800">{loc.split(',')[0]}</div>
                                                                <div className="text-xs text-slate-500">{loc.split(',').slice(1).join(',')}</div>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                            <div className="flex justify-between items-center mb-4">
                                                <div className="flex items-center gap-2 text-slate-700 font-bold">
                                                    <Clock className="w-5 h-5 text-indigo-600" />
                                                    <span>Rental Duration</span>
                                                </div>
                                                <div className="text-indigo-600 font-bold text-lg">{trip.rentalDays} Days</div>
                                            </div>
                                            <div className="flex items-center justify-between gap-4">
                                                <button onClick={decrementDays} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-slate-200 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"><Minus className="w-5 h-5" /></button>
                                                <div className="flex-1 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center relative overflow-hidden">
                                                    <div className="absolute inset-0 bg-indigo-50 w-[10%] h-full transition-all" style={{ width: `${(trip.rentalDays || 1) / 30 * 100}%` }} />
                                                    <span className="relative z-10 font-bold text-slate-800">{trip.rentalDays} Days</span>
                                                </div>
                                                <button onClick={incrementDays} className="w-12 h-12 flex items-center justify-center bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200 text-white hover:bg-indigo-700 active:scale-95 transition-all"><Plus className="w-5 h-5" /></button>
                                            </div>
                                            <div className="flex justify-between mt-3 text-xs font-medium text-slate-400 px-1">
                                                <span>1 Day</span>
                                                <span>30 Days</span>
                                            </div>
                                        </div>
                                    )}
                                    
                                    <Button 
                                        fullWidth 
                                        disabled={!trip.pickup || (trip.bookingType === 'ride' && !trip.dropoff)} 
                                        onClick={startBooking}
                                        className="bg-slate-900 hover:bg-slate-800 mt-4 h-14 text-lg shadow-xl"
                                    >
                                        {trip.bookingType === 'ride' ? 'Find a Ride' : 'Search Vehicles'}
                                    </Button>
                                </div>
                            </Card>
                        )}

                        {/* --- STEP 2: SELECT VEHICLE --- */}
                        {status === RideStatus.SELECTING_VEHICLE && (
                            <Card className="shadow-2xl space-y-4 animate-in slide-in-from-bottom-20 fade-in duration-500 bg-white/95 backdrop-blur-xl border-t border-slate-200 h-[70vh] flex flex-col">
                                <div className="flex items-center justify-between pb-2 shrink-0">
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-xl tracking-tight">Select Vehicle</h3>
                                        <p className="text-xs text-slate-500 font-medium">
                                            {trip.bookingType === 'ride' ? 'Smartest way to travel' : `Self-drive for ${trip.rentalDays} days`}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {trip.bookingType === 'ride' && (
                                            <button 
                                                onClick={() => setPriorityPickup(!priorityPickup)}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${priorityPickup ? 'bg-yellow-50 text-yellow-700 border-yellow-200 shadow-sm' : 'bg-slate-50 text-slate-500 border-transparent hover:bg-slate-100'}`}
                                            >
                                                <Zap className={`w-3 h-3 ${priorityPickup ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                                                Priority
                                            </button>
                                        )}
                                        <button onClick={() => setStatus(RideStatus.SELECTING_DESTINATION)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                                            <Minus className="w-5 h-5 text-slate-600" />
                                        </button>
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="shrink-0 flex gap-2 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
                                    <div className="flex items-center gap-2 pr-4">
                                        <Filter className="w-4 h-4 text-slate-400" />
                                        {VEHICLE_TYPES.map(type => (
                                            <button 
                                                key={type} 
                                                onClick={() => setVehicleTypeFilter(type)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${vehicleTypeFilter === type ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                        <div className="w-px h-6 bg-slate-200 mx-1"></div>
                                        {SEATER_OPTIONS.map(opt => (
                                            <button 
                                                key={`seat-${opt}`} 
                                                onClick={() => setSeaterFilter(opt)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${seaterFilter === opt ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                                            >
                                                {opt === 'All' ? 'Any Seat' : opt === '1' ? 'Bike' : `${opt} Seats`}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar pb-4">
                                    {filteredVehicles.length === 0 ? (
                                        <div className="text-center py-10 text-slate-400 flex flex-col items-center">
                                            <Car className="w-12 h-12 mb-2 opacity-20" />
                                            No vehicles match your filters.
                                        </div>
                                    ) : (
                                        filteredVehicles.map(v => (
                                        <button 
                                            key={v.id}
                                            onClick={() => selectVehicle(v)}
                                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-indigo-500 hover:shadow-md hover:shadow-indigo-100 transition-all group active:scale-[0.98]"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform duration-300 ${v.type === 'Luxury' ? 'bg-gradient-to-br from-slate-900 to-slate-700 border border-slate-600' : 'bg-gradient-to-br from-slate-50 to-indigo-50'}`}>
                                                    {v.image}
                                                </div>
                                                <div className="text-left">
                                                    <div className="font-bold text-slate-900 flex items-center gap-2 text-lg">
                                                        {v.name}
                                                        <span className="flex items-center text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-bold border border-indigo-100">
                                                            <Users className="w-3 h-3 mr-1" /> {v.capacity}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1">
                                                        {v.type} • 
                                                        <span className={priorityPickup ? 'text-green-600 font-bold' : ''}>
                                                            {priorityPickup ? Math.max(1, v.eta - 2) : v.eta} mins
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-black text-slate-900 text-xl tracking-tight flex flex-col items-end">
                                                    {formatINR((trip.bookingType === 'ride' ? v.price : v.price * (trip.rentalDays || 1)) * (priorityPickup ? 1.2 : 1))}
                                                    {priorityPickup && <span className="text-[9px] bg-yellow-100 text-yellow-700 px-1 rounded uppercase font-bold tracking-wider">Fast</span>}
                                                </div>
                                                {trip.bookingType === 'rental' && (
                                                    <div className="text-[10px] text-slate-400 font-bold">
                                                        {formatINR(v.price)}/day
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    )))}
                                </div>
                            </Card>
                        )}

                        {/* --- STEP 3: FINDING DRIVER --- */}
                        {status === RideStatus.FINDING_DRIVER && (
                            <Card className="shadow-2xl py-10 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300 bg-white/90 backdrop-blur">
                                <div className="relative mb-8">
                                    {/* Radar Effect */}
                                    <div className="absolute inset-0 rounded-full bg-indigo-500 animate-ping opacity-20" />
                                    <div className="absolute inset-[-10px] rounded-full border border-indigo-500/30 animate-pulse" />
                                    <div className="relative bg-white p-6 rounded-full shadow-2xl text-indigo-600 z-10 ring-4 ring-indigo-50">
                                        <Loader2 className="w-10 h-10 animate-spin" />
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">
                                    {trip.bookingType === 'ride' ? 'Broadcasting Request...' : 'Confirming Availability...'}
                                </h3>
                                <p className="text-slate-500 text-sm mt-2 font-medium">
                                Matching you with the best nearby driver
                                </p>
                                
                                <Button 
                                    variant="ghost" 
                                    className="mt-6 text-red-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100" 
                                    onClick={() => setShowCancelModal(true)}
                                >
                                    Cancel Request
                                </Button>
                            </Card>
                        )}

                        {/* --- STEP 4: ON TRIP --- */}
                        {status === RideStatus.ON_TRIP && trip.driver && (
                            <Card className="shadow-2xl overflow-hidden p-0 animate-in slide-in-from-bottom-20 duration-500 border-0 bg-white/95 backdrop-blur-xl">
                                {/* Progress Bar - Only visible when ride started */}
                                {trip.rideStarted ? (
                                    <div className="h-1.5 w-full bg-slate-100">
                                        <div 
                                            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 bg-[length:200%_100%] animate-pulse transition-all duration-300 ease-out shadow-[0_0_15px_rgba(99,102,241,0.6)]"
                                            style={{ width: `${trip.progress}%` }}
                                        />
                                    </div>
                                ) : (
                                    <div className="h-1.5 w-full bg-yellow-400 animate-pulse" />
                                )}
                                
                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="text-[10px] font-black uppercase tracking-widest mb-1 text-indigo-600 flex items-center gap-1">
                                                <div className={`w-1.5 h-1.5 rounded-full ${trip.rideStarted ? 'bg-indigo-600 animate-pulse' : 'bg-yellow-500'}`} />
                                                {trip.rideStarted 
                                                    ? (trip.bookingType === 'ride' ? 'Heading to Destination' : 'Delivery in Progress')
                                                    : (trip.bookingType === 'ride' ? 'Driver Arriving' : 'Vehicle Arriving')
                                                }
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 leading-tight mt-1 truncate max-w-[200px]">
                                                {trip.bookingType === 'ride' ? trip.dropoff : trip.pickup}
                                            </h3>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <div className="relative inline-block">
                                                <img src={trip.driver.photoUrl} alt="Driver" className="w-16 h-16 rounded-full object-cover ring-4 ring-white shadow-lg ml-auto mb-2" />
                                                <div className="absolute bottom-1 right-0 bg-green-500 w-4 h-4 rounded-full border-2 border-white shadow-sm" />
                                            </div>
                                            <div className="font-bold text-slate-900">{trip.driver.name}</div>
                                            <div className="flex items-center justify-end text-xs text-slate-500 font-bold bg-yellow-50 px-2 py-0.5 rounded-full inline-flex mt-1">
                                                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1" /> {trip.driver.rating}
                                            </div>
                                        </div>
                                    </div>

                                    {/* PRE-RIDE: OTP & START BUTTON */}
                                    {!trip.rideStarted && (
                                        <div className="mb-6 bg-slate-50 rounded-xl p-4 border border-slate-200 shadow-inner flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Start Code</div>
                                                <div className="text-3xl font-black text-slate-900 tracking-widest font-mono flex items-center gap-2">
                                                    {trip.otp}
                                                    <KeyRound className="w-5 h-5 text-indigo-400 opacity-50" />
                                                </div>
                                                <div className="text-[10px] font-bold text-indigo-600 mt-1">Share with driver to start</div>
                                            </div>
                                            <button 
                                                onClick={handleStartRideSimulation}
                                                className="bg-slate-900 text-white px-4 py-3 rounded-xl font-bold text-xs shadow-lg shadow-slate-300 hover:bg-slate-800 transition-all active:scale-95 flex flex-col items-center gap-1"
                                            >
                                                <Play className="w-4 h-4 fill-white" />
                                                <span>Simulate Start</span>
                                            </button>
                                        </div>
                                    )}

                                    {/* Ride Details / Chat */}
                                    {trip.rideStarted && (
                                        <>
                                            {trip.destinationInfo && (
                                                <div className="mb-4 p-3 bg-gradient-to-r from-indigo-50 to-white rounded-l-xl border-l-4 border-indigo-500 text-xs text-slate-700 shadow-sm">
                                                    <div className="flex items-center gap-2 font-bold text-indigo-700 mb-1">
                                                        <Smartphone className="w-3 h-3" /> Genie AI
                                                    </div>
                                                    {trip.destinationInfo}
                                                </div>
                                            )}
                                            
                                            <div className="grid grid-cols-2 gap-3 mb-4">
                                                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                    <div className="text-xs text-slate-400 font-bold uppercase mb-1">Car Model</div>
                                                    <div className="text-sm font-bold text-slate-800">{trip.driver.carModel}</div>
                                                    <div className="text-xs font-medium text-slate-500">{trip.driver.carColor}</div>
                                                </div>
                                                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-right">
                                                    <div className="text-xs text-slate-400 font-bold uppercase mb-1">License Plate</div>
                                                    <div className="text-sm font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 inline-block shadow-sm">
                                                        {trip.driver.plateNumber}
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex gap-2 mt-2 justify-end pb-3 border-b border-slate-100 mb-3">
                                        <button 
                                            onClick={() => setShowCancelModal(true)} 
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-full text-xs font-bold transition-all border border-red-100"
                                        >
                                            <XCircle className="w-3 h-3" /> Cancel
                                        </button>
                                        <button 
                                            onClick={handleCallDriver}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-green-200"
                                        >
                                            <Phone className="w-3 h-3" /> Call
                                        </button>
                                    </div>

                                    {/* Chat */}
                                    <div className="">
                                        <div className="max-h-24 overflow-y-auto space-y-2 mb-3 pr-1 scroll-smooth custom-scrollbar">
                                            {chatHistory.map((msg, i) => (
                                                <div key={i} className={`text-xs font-medium p-2.5 rounded-2xl max-w-[85%] shadow-sm animate-in zoom-in-95 ${msg.sender === 'user' ? 'bg-indigo-600 text-white ml-auto rounded-br-none' : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'}`}>
                                                    {msg.text}
                                                </div>
                                            ))}
                                            {loadingAI && <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider ml-2 flex items-center gap-1 animate-pulse"><div className="w-1.5 h-1.5 bg-slate-400 rounded-full" /> Typing...</div>}
                                        </div>
                                        <div className="flex gap-2 relative">
                                            <input 
                                                className="flex-1 bg-slate-100/50 text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:bg-white focus:border-indigo-200 focus:ring-4 focus:ring-indigo-50 transition-all placeholder:text-slate-400"
                                                placeholder="Message driver..."
                                                value={chatMessage}
                                                onChange={e => setChatMessage(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && sendChatToDriver()}
                                            />
                                            <button 
                                                onClick={sendChatToDriver}
                                                disabled={loadingAI || !chatMessage}
                                                className="w-12 h-12 rounded-xl bg-indigo-600 text-white disabled:opacity-50 disabled:grayscale flex items-center justify-center hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-indigo-200"
                                            >
                                                <MessageSquare className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {/* --- STEP 5: PAYMENT --- */}
                        {status === RideStatus.PAYMENT && trip.vehicle && (
                            <Card className="shadow-2xl p-6 animate-in zoom-in-95 duration-300 bg-white/95 backdrop-blur-xl">
                                <div className="flex flex-col items-center mb-6">
                                    <div className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center mb-4 shadow-xl shadow-green-200 ring-4 ring-green-50">
                                        <CheckCircle2 className="w-10 h-10" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900">Ride Complete</h2>
                                    <p className="text-slate-500 font-medium">Time to pay</p>
                                </div>

                                <div className="bg-slate-50 rounded-2xl p-6 mb-6 border border-slate-100 shadow-inner">
                                    <div className="flex justify-between items-end mb-6">
                                        <span className="text-slate-500 font-bold text-sm uppercase tracking-wide">Total Fare</span>
                                        <div className="text-right">
                                            <span className="text-4xl font-black text-slate-900 block tracking-tight">{formatINR(trip.fare || trip.vehicle.price)}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-xl border border-slate-200 shadow-sm mb-4">
                                        <button onClick={() => setPaymentMethod('online')} className={`py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${paymentMethod === 'online' ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'text-slate-400 hover:text-slate-600'}`}>
                                            <CreditCard className="w-4 h-4" /> Online
                                        </button>
                                        <button onClick={() => setPaymentMethod('cash')} className={`py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${paymentMethod === 'cash' ? 'bg-green-50 text-green-700 ring-1 ring-green-200' : 'text-slate-400 hover:text-slate-600'}`}>
                                            <Banknote className="w-4 h-4" /> Cash
                                        </button>
                                    </div>
                                    
                                    {paymentMethod === 'online' ? (
                                        <div className="flex flex-col items-center animate-in fade-in slide-in-from-top-2">
                                            <div className="p-3 bg-white border border-slate-200 rounded-2xl shadow-sm mb-3">
                                                <img 
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=upi://pay?pa=ridegenie@business&pn=RideGenie&am=${trip.fare}&cu=INR`} 
                                                    alt="UPI QR" 
                                                    className="w-32 h-32 rounded-lg mix-blend-multiply" 
                                                />
                                            </div>
                                            <span className="text-xs font-bold text-slate-400">Scan with any UPI App</span>
                                        </div>
                                    ) : (
                                        <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 text-center animate-in fade-in slide-in-from-top-2">
                                            <div className="text-sm font-bold text-orange-800">Pay Cash to Driver</div>
                                            <div className="text-xs text-orange-600/80 mt-1">Please ensure exact change if possible.</div>
                                        </div>
                                    )}
                                </div>

                                <Button fullWidth onClick={completePayment} className="bg-slate-900 hover:bg-slate-800 h-14 text-lg shadow-xl">
                                    {paymentMethod === 'online' ? `Verify & Pay ${formatINR(trip.fare || 0)}` : 'Confirm Cash Payment'}
                                </Button>
                            </Card>
                        )}

                        {/* --- STEP 6: RATING & FEEDBACK --- */}
                        {status === RideStatus.RATING && trip.driver && (
                            <Card className="shadow-2xl p-6 text-center animate-in slide-in-from-bottom-10 bg-white/95 backdrop-blur-xl">
                                <img 
                                    src={trip.driver.photoUrl} 
                                    alt={trip.driver.name}
                                    className="w-20 h-20 rounded-full object-cover mx-auto mb-3 ring-4 ring-slate-50 shadow-xl"
                                />
                                <h2 className="text-xl font-bold text-slate-900">How was {trip.driver.name.split(' ')[0]}?</h2>
                                
                                <div className="flex justify-center gap-2 my-5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button 
                                            key={star} 
                                            onClick={() => handleRating(star)}
                                            className="transition-all hover:scale-110 active:scale-95 focus:outline-none"
                                        >
                                            <Star 
                                                className={`w-10 h-10 ${star <= rating ? 'fill-yellow-400 text-yellow-400 drop-shadow-md' : 'text-slate-200'}`} 
                                            />
                                        </button>
                                    ))}
                                </div>

                                {/* Feedback Tags */}
                                {rating > 0 && (
                                    <div className="animate-in fade-in slide-in-from-top-2">
                                        <div className="flex flex-wrap justify-center gap-2 mb-4">
                                            {FEEDBACK_TAGS.map(tag => (
                                                <button
                                                    key={tag}
                                                    onClick={() => toggleTag(tag)}
                                                    className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${
                                                        selectedTags.includes(tag) 
                                                        ? 'bg-slate-800 text-white border-slate-800' 
                                                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                    }`}
                                                >
                                                    {tag}
                                                </button>
                                            ))}
                                        </div>

                                        <textarea
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none placeholder:text-slate-400"
                                            placeholder="Write a thank you note or feedback..."
                                            rows={2}
                                            value={feedbackText}
                                            onChange={(e) => setFeedbackText(e.target.value)}
                                        />
                                    </div>
                                )}

                                <Button fullWidth onClick={submitRating} className="h-12 text-base mt-4" disabled={rating === 0}>
                                    Submit Feedback
                                </Button>
                            </Card>
                        )}

                        {/* --- STEP 7: THANK YOU --- */}
                        {status === RideStatus.COMPLETED && (
                            <Card className="shadow-2xl p-8 text-center animate-in zoom-in-95 bg-white/95 backdrop-blur-xl relative overflow-hidden">
                                <Confetti />
                                <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-6 mx-auto relative z-10">
                                    <CheckCircle2 className="w-10 h-10" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2 relative z-10">All Done!</h2>
                                <div className="bg-slate-50 p-6 rounded-2xl mb-6 border border-slate-100 relative overflow-hidden group z-10">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                                    <p className="text-slate-600 italic font-medium leading-relaxed relative z-10">
                                        "{receiptMessage || 'Thanks for riding with Genie.'}"
                                    </p>
                                </div>
                                <Button variant="outline" onClick={resetApp} className="w-full h-12 relative z-10">Book Another Ride</Button>
                            </Card>
                        )}
                    </>
                )}
            </div>
        </div>
    </div>
  );
};

export default App;