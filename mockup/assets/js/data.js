window.MOCK = (() => {
  const inr = (n) => "Rs " + Number(n || 0).toLocaleString("en-IN");

  const user = {
    name: "Aarav Shah",
    handle: "@aaravtravels",
    avatar: "AS",
    upiId: "aarav@oksbi",
  };

  const members = [
    { id: "u1", name: "Aarav", avatar: "AS", color: "orange" },
    { id: "u2", name: "Priya", avatar: "PD", color: "teal" },
    { id: "u3", name: "Rohan", avatar: "RM", color: "indigo" },
    { id: "u4", name: "Tanya", avatar: "TR", color: "rose" },
    { id: "u5", name: "Ishaan", avatar: "IK", color: "green" },
  ];

  const trip = {
    title: "Bangalore to Goa",
    subtitle: "5 days, solo, backpacker",
    route: "BLR -> GOI",
    startDate: "14 May 2026",
    endDate: "18 May 2026",
    budget: 8000,
    tier: "Backpacker",
    status: "Ready to book",
    weather: "Warm, humid, light rain on Day 3",
    health: 86,
    coverClass: "ph-goa",
  };

  const budget = [
    { label: "Transport", value: 5440, target: 4200, color: "orange" },
    { label: "Stays", value: 3000, target: 3200, color: "teal" },
    { label: "Food", value: 4220, target: 3600, color: "amber" },
    { label: "Activities", value: 3400, target: 2800, color: "indigo" },
    { label: "Other", value: 820, target: 1200, color: "rose" },
  ];

  const itinerary = [
    {
      day: 1,
      date: "Thu, 14 May",
      summary: "Overnight travel and Vagator arrival",
      weather: "Cloudy, 32C",
      stops: [
        { time: "21:30", type: "transport", title: "VRL Volvo sleeper bus", place: "Bangalore -> Goa", cost: 1100, source: "RedBus", note: "Overnight route saves one hostel night" },
        { time: "10:00", type: "stay", title: "Zostel Goa check-in", place: "Vagator", cost: 750, source: "Zostel", note: "Dorm bed, rooftop common area" },
        { time: "13:00", type: "cafe", title: "German Bakery lunch", place: "Anjuna", cost: 350, source: "Curated", optional: true },
        { time: "18:00", type: "place", title: "Vagator sunset walk", place: "Vagator Beach", cost: 0, source: "Manual" },
      ],
    },
    {
      day: 2,
      date: "Fri, 15 May",
      summary: "North Goa flea market and beach night",
      weather: "Sunny, 33C",
      stops: [
        { time: "09:00", type: "cafe", title: "Bean Me Up Soul Cafe", place: "Vagator", cost: 420, source: "Instagram + Places" },
        { time: "11:00", type: "place", title: "Anjuna Flea Market", place: "Anjuna", cost: 500, source: "Manual" },
        { time: "15:00", type: "activity", title: "Parasailing", place: "Calangute", cost: 1200, source: "Thrillophilia", optional: true },
        { time: "20:00", type: "cafe", title: "Curlies Beach Shack", place: "Anjuna", cost: 700, source: "Curated" },
      ],
    },
    {
      day: 3,
      date: "Sat, 16 May",
      summary: "Old Goa churches and Panjim lanes",
      weather: "Light rain, 32C",
      stops: [
        { time: "08:30", type: "transport", title: "Scooter rental", place: "Vagator", cost: 400, source: "Local rental" },
        { time: "10:00", type: "place", title: "Basilica of Bom Jesus", place: "Old Goa", cost: 0, source: "Manual" },
        { time: "12:30", type: "cafe", title: "Cafe Tato veg thali", place: "Panjim", cost: 220, source: "Curated" },
        { time: "14:00", type: "place", title: "Fontainhas walk", place: "Panjim", cost: 0, source: "Manual" },
        { time: "18:30", type: "cafe", title: "Joseph Bar", place: "Fontainhas", cost: 600, source: "Instagram + Places", optional: true },
      ],
    },
    {
      day: 4,
      date: "Sun, 17 May",
      summary: "South Goa beach day",
      weather: "Sunny, 33C",
      stops: [
        { time: "07:00", type: "transport", title: "Cab to Palolem", place: "Vagator -> Palolem", cost: 1500, source: "Ola estimate" },
        { time: "10:00", type: "place", title: "Palolem Beach", place: "Palolem", cost: 0, source: "Manual" },
        { time: "14:30", type: "activity", title: "Dolphin spotting boat", place: "Palolem", cost: 500, source: "Local provider" },
        { time: "17:00", type: "cafe", title: "Cafe Inn sunset", place: "Palolem", cost: 450, source: "Curated" },
      ],
    },
    {
      day: 5,
      date: "Mon, 18 May",
      summary: "Slow brunch and return flight",
      weather: "Cloudy, 32C",
      stops: [
        { time: "10:00", type: "cafe", title: "Artjuna brunch", place: "Anjuna", cost: 480, source: "Curated" },
        { time: "17:30", type: "transport", title: "IndiGo flight", place: "GOI -> BLR", cost: 2400, source: "Skyscanner public fare" },
      ],
    },
  ];

  const transport = [
    { mode: "Bus", operator: "VRL Travels", title: "Volvo multi-axle sleeper", dep: "21:30", arr: "08:00", duration: "10h 30m", price: 1100, score: "Best value", source: "RedBus" },
    { mode: "Train", operator: "IRCTC", title: "YPR-Vasco Express SL", dep: "18:30", arr: "08:50", duration: "14h 20m", price: 540, score: "Cheapest", source: "Ixigo" },
    { mode: "Flight", operator: "IndiGo", title: "6E-2348 direct", dep: "06:25", arr: "07:55", duration: "1h 30m", price: 2400, score: "Fastest", source: "MMT" },
    { mode: "Carpool", operator: "BlaBlaCar", title: "Sedan, 3 seats", dep: "22:00", arr: "09:00", duration: "11h", price: 950, score: "Social", source: "BlaBlaCar" },
    { mode: "Bus", operator: "Sugama Tourists", title: "AC seater sleeper", dep: "20:00", arr: "07:30", duration: "11h 30m", price: 850, score: "Low cost", source: "RedBus" },
    { mode: "Flight", operator: "Air India Express", title: "IX-1834 direct", dep: "14:10", arr: "15:40", duration: "1h 30m", price: 2780, score: "Afternoon", source: "Skyscanner" },
  ];

  const localCommute = [
    { mode: "Scooter", provider: "Local rental", fare: "Rs 400/day", eta: "8:00-20:00", best: "Beach hopping" },
    { mode: "Cab", provider: "Ola", fare: "Rs 32/km", eta: "4 min", best: "Late night return" },
    { mode: "Auto", provider: "Rapido Auto", fare: "Rs 24/km", eta: "7 min", best: "Short city hops" },
    { mode: "Bicycle", provider: "Yulu", fare: "Rs 40/hr", eta: "Nearby docks", best: "Panjim lanes" },
  ];

  const stays = [
    { tier: "Hostel", name: "Zostel Goa", area: "Vagator", price: 750, rating: 4.6, tags: ["Dorm", "Rooftop", "Social"], best: true, photo: "ph-zostel" },
    { tier: "Hostel+", name: "goSTOPS Vagator", area: "Vagator", price: 1300, rating: 4.3, tags: ["Co-work", "Pool"], photo: "ph-hostel" },
    { tier: "3-star", name: "The Park Calangute", area: "Calangute", price: 4200, rating: 4.5, tags: ["Beachside", "Pool"], photo: "ph-hotel" },
    { tier: "5-star", name: "W Goa", area: "Vagator", price: 18500, rating: 4.8, tags: ["Luxury", "Spa"], photo: "ph-airbnb" },
    { tier: "Villa", name: "Sunset Villa", area: "Assagao", price: 9800, rating: 4.9, tags: ["Pool", "Group"], photo: "ph-villa" },
    { tier: "Budget", name: "Hosteller Goa", area: "Calangute", price: 650, rating: 4.5, tags: ["Garden", "Dorm"], photo: "ph-zostel" },
  ];

  const cafes = [
    { name: "Bean Me Up Soul Cafe", area: "Vagator", vibe: ["vegan", "cosy", "coffee"], priceForTwo: 850, rating: 4.7, ig: "@beanmeupgoa", mustTry: "Tofu scramble", photo: "ph-cafe-1", near: "Day 2 stop" },
    { name: "Artjuna", area: "Anjuna", vibe: ["mediterranean", "veg", "garden"], priceForTwo: 950, rating: 4.6, ig: "@artjuna", mustTry: "Shakshuka", photo: "ph-cafe-2", near: "Day 5 stop" },
    { name: "German Bakery", area: "Anjuna", vibe: ["bakery", "rooftop", "veg"], priceForTwo: 700, rating: 4.5, ig: "@germanbakery", mustTry: "Apple strudel", photo: "ph-cafe-3", near: "Day 1 stop" },
    { name: "Curlies Beach Shack", area: "Anjuna", vibe: ["beach", "music", "seafood"], priceForTwo: 1400, rating: 4.4, ig: "@curliesbeach", mustTry: "Grilled prawns", photo: "ph-cafe-4", near: "Day 2 stop" },
    { name: "Cafe Tato", area: "Panjim", vibe: ["heritage", "veg", "thali"], priceForTwo: 240, rating: 4.6, ig: "@cafetato", mustTry: "Veg thali", photo: "ph-cafe-5", near: "Day 3 stop" },
    { name: "Joseph Bar", area: "Fontainhas", vibe: ["heritage", "cocktail", "local"], priceForTwo: 1200, rating: 4.7, ig: "@josephbargoa", mustTry: "Feni cocktail", photo: "ph-cafe-6", near: "Day 3 stop" },
  ];

  const activities = [
    { name: "Parasailing", area: "Calangute", price: 1200, duration: "90m", difficulty: "Easy", provider: "Thrillophilia", photo: "ph-paragl" },
    { name: "Scuba diving", area: "Grande Island", price: 3500, duration: "4h", difficulty: "Moderate", provider: "GetYourGuide", photo: "ph-scuba" },
    { name: "Dolphin boat ride", area: "Palolem", price: 500, duration: "90m", difficulty: "Easy", provider: "Local", photo: "ph-raft" },
    { name: "Dudhsagar trek", area: "Mollem", price: 2200, duration: "8h", difficulty: "Hard", provider: "BanBanjara", photo: "ph-trek" },
  ];

  const expenses = [
    { paidBy: "Aarav", amount: 12000, category: "Stay", desc: "Hotel Solang - 2 nights", split: "Equal" },
    { paidBy: "Priya", amount: 4500, category: "Food", desc: "Drifters Inn dinner", split: "Equal" },
    { paidBy: "Rohan", amount: 8500, category: "Transport", desc: "Tempo traveller", split: "Equal" },
    { paidBy: "Tanya", amount: 3800, category: "Food", desc: "Chalet breakfast", split: "Equal" },
    { paidBy: "Ishaan", amount: 6500, category: "Stay", desc: "Kasol homestay", split: "Equal" },
  ];

  const balances = [
    { from: "Priya", to: "Aarav", amount: 1840 },
    { from: "Rohan", to: "Aarav", amount: 920 },
    { from: "Tanya", to: "Rohan", amount: 700 },
    { from: "Ishaan", to: "Rohan", amount: 540 },
  ];

  const checklists = {
    Documents: [
      { label: "Aadhaar or passport", done: true },
      { label: "Driver license", done: true },
      { label: "Hostel screenshots offline", done: false },
      { label: "Emergency contact card", done: false },
    ],
    Weather: [
      { label: "Light rain jacket", done: false, alert: true, note: "Rain likely on Day 3" },
      { label: "Sunscreen SPF 50", done: false, alert: true, note: "33C beach days" },
      { label: "Dry bag for phone", done: false, note: "Water activities" },
      { label: "Cotton t-shirts x3", done: true },
    ],
    Tech: [
      { label: "Powerbank", done: true },
      { label: "Type-C spare cable", done: false },
      { label: "Camera SD card", done: false },
      { label: "Offline maps downloaded", done: true },
    ],
    Money: [
      { label: "Emergency cash Rs 3000", done: false },
      { label: "UPI apps logged in", done: true },
      { label: "Two cards packed", done: true },
    ],
  };

  const media = [
    { day: 2, title: "Anjuna flea", type: "Photo", size: "18 MB", photo: "ph-photo-1" },
    { day: 2, title: "Vagator sunset", type: "Photo", size: "24 MB", photo: "ph-photo-2" },
    { day: 2, title: "Parasail clip", type: "Video", size: "640 MB", photo: "ph-photo-3" },
    { day: 3, title: "Fontainhas walk", type: "Photo", size: "22 MB", photo: "ph-photo-5" },
    { day: 3, title: "Goan thali", type: "Photo", size: "16 MB", photo: "ph-photo-6" },
    { day: 4, title: "Dolphin spot", type: "Video", size: "1.2 GB", photo: "ph-photo-8" },
  ];

  const messages = [
    { from: "agent", text: "Route parsed: Bangalore to Goa, 5 days, solo, backpacker. I kept the plan under a realistic daily cash budget.", time: "09:14" },
    { from: "user", text: "Add aesthetic cafes, but only near planned stops.", time: "09:15" },
    { from: "agent", text: "Added 6 near-stop cafes. Bean Me Up, Cafe Tato and Artjuna are best fits without stretching commute time.", time: "09:15" },
  ];

  return { inr, user, members, trip, budget, itinerary, transport, localCommute, stays, cafes, activities, expenses, balances, checklists, media, messages };
})();
