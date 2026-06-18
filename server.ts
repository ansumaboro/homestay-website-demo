import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Room, Booking, Review, GalleryImage, User } from "./src/types";

// In-Memory Database / Local File Persistence Store
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

interface LocalDb {
  users: User[];
  rooms: Room[];
  bookings: Booking[];
  reviews: Review[];
  gallery: GalleryImage[];
  blockedDates: { [roomId: string]: string[] }; // roomId -> array of YYYY-MM-DD blocked dates
}

// Initial seed data to produce a stunning, polished presentation immediately
const DEFAULT_ROOMS: Room[] = [
  {
    id: "room-1",
    title: "The Panorama Forest Suite",
    description: "Perched high on the east wing, this premier suite features sweeping floor-to-ceiling vistas of the misty pine mountain range. Enjoy a hand-crafted wooden king bed, high-vaulted ceiling, and a private stone balcony tailored for scenic mornings.",
    images: [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80"
    ],
    amenities: ["High-speed WiFi", "King Size Bed", "Private Stone Balcony", "Fireplace", "En-suite Stone Bath", "Nespresso Machine", "Premium Linens"],
    price: 185,
    capacity: 2,
    size: "52 m²",
    view: "Misty Mountain & Forest View",
    rating: 4.9
  },
  {
    id: "room-2",
    title: "Lush Garden Sanctuary Cottage",
    description: "Step directly onto dew-kissed lawns from this detached cottage built with regional slate and river bed rocks. Features custom timber interiors, an artisanal brick fireplace, an open kitchen workspace, and a sun-soaked morning terrace.",
    images: [
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80"
    ],
    amenities: ["High-speed WiFi", "Queen Bed & Daybed", "Patio Terrace", "Full Kitchen Access", "En-suite Bath", "Organic Tea Bar", "Smart Projector Screen"],
    price: 140,
    capacity: 3,
    size: "45 m²",
    view: "Lush Botanical Garden View",
    rating: 4.8
  },
  {
    id: "room-3",
    title: "Whispering Pines Attic Loft",
    description: "An elegant, minimalist attic sanctuary designed with raw cedar-beams and warm Nordic vibes. This sky loft offers stargazing skylights, an ultra-luxurious memory foam mattress, deep soaking porcelain tub, and an acoustic sound setup.",
    images: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80"
    ],
    amenities: ["High-speed WiFi", "Stargazing Skylights", "Soaking Tub", "Acoustic Speakers", "Air Conditioning", "Scent Diffuser Studio"],
    price: 120,
    capacity: 2,
    size: "38 m²",
    view: "Forest Canopy & Night Sky View",
    rating: 4.7
  }
];

const DEFAULT_GALLERY: GalleryImage[] = [
  { id: "g-1", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", category: "exterior", title: "Homestay Exterior at Golden Hour" },
  { id: "g-2", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80", category: "garden", title: "The Serene Botanical Garden Pathway" },
  { id: "g-3", image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", category: "rooms", title: "Panorama Forest Suite Setup" },
  { id: "g-4", image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80", category: "rooms", title: "Garden Sanctuary Cottage Interior" },
  { id: "g-5", image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", category: "interior", title: "The Shared Hearth Fireside Lounge" },
  { id: "g-6", image: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1200&q=80", category: "attractions", title: "Misty Valley Ridge Hike (1.5km away)" },
  { id: "g-7", image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80", category: "attractions", title: "Ancient Cedar Whispering Forest Trail" }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: "r-1",
    name: "Eleanor Vance",
    rating: 5,
    comment: "This is hands-down the most peaceful getaway I've ever experienced. We stayed in the Panorama Forest Suite and woke up engulfed in misty clouds. The hospitality from the host was outstanding! We will absolutely make this an annual retreat.",
    approved: true,
    createdAt: "2026-05-12"
  },
  {
    id: "r-2",
    name: "Doctor Arthur Luke",
    rating: 5,
    comment: "The garden cottage was lovely. Fully fitted kitchen, stunning stonework details, and direct access to mountain walking trails. Watching fireflies dance in the garden at dusk is an unforgettable memory.",
    approved: true,
    createdAt: "2026-05-28"
  },
  {
    id: "r-3",
    name: "Gillian Vance",
    rating: 4,
    comment: "An incredibly cozy forest retreat. The skylights in the Attic Loft let you drift off to sleep stargazing. Spotless hygiene, incredibly warm hosting, and fast internet for remote work options.",
    approved: true,
    createdAt: "2026-06-03"
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: "admin-user",
    name: "Homestay Host",
    email: "admin@homestay.com",
    password: "admin123", // Humble clear hosting profile
    role: "admin"
  }
];

function initDb(): LocalDb {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data) as LocalDb;
    } catch (e) {
      console.error("Failed to parse database, resetting with defaults", e);
    }
  }

  const initialDb: LocalDb = {
    users: DEFAULT_USERS,
    rooms: DEFAULT_ROOMS,
    bookings: [],
    reviews: DEFAULT_REVIEWS,
    gallery: DEFAULT_GALLERY,
    blockedDates: {}
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
  return initialDb;
}

const dbData = initDb();

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to local DB file:", error);
  }
}

// Check date overlap helpers
function getDaysArray(startStr: string, endStr: string): string[] {
  const arr: string[] = [];
  const start = new Date(startStr);
  const end = new Date(endStr);
  for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
    arr.push(new Date(dt).toISOString().split("T")[0]);
  }
  return arr;
}

function hasDateOverlap(roomId: string, checkIn: string, checkOut: string, excludeBookingId?: string): boolean {
  const requestedDates = getDaysArray(checkIn, checkOut);
  // Exclude checkout day itself from overlap check to allow quick back-to-back guest booking
  if (requestedDates.length > 1) {
    requestedDates.pop();
  }

  // 1. Check manually blocked dates by Admin
  const blocked = dbData.blockedDates[roomId] || [];
  for (const date of requestedDates) {
    if (blocked.includes(date)) {
      return true;
    }
  }

  // 2. Check overlap with other approved bookings
  const otherBookings = dbData.bookings.filter(b => 
    b.roomId === roomId && 
    b.status === "approved" && 
    b.id !== excludeBookingId
  );

  for (const b of otherBookings) {
    const bookingDates = getDaysArray(b.checkIn, b.checkOut);
    if (bookingDates.length > 1) {
      bookingDates.pop(); 
    }

    const overlap = requestedDates.some(val => bookingDates.includes(val));
    if (overlap) {
      return true;
    }
  }

  return false;
}

// Server initialize
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API - Auth Middleware Simulation
  const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Basic auth check for demo/preview workflow
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      if (token === "admin-session-token") {
        return next();
      }
    }
    return res.status(401).json({ error: "Unauthorized access. Please log in as Admin." });
  };

  // --- API ROUTES ---

  // Auth
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = dbData.users.find(u => u.email === email && u.password === password);
    if (user) {
      res.json({
        success: true,
        token: "admin-session-token",
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    } else {
      res.status(401).json({ error: "Invalid email or matching password. Use admin@homestay.com / admin123" });
    }
  });

  // Rooms CRUD
  app.get("/api/rooms", (req, res) => {
    res.json(dbData.rooms);
  });

  app.post("/api/rooms", authMiddleware, (req, res) => {
    const room: Room = req.body;
    room.id = "room-" + Date.now();
    dbData.rooms.push(room);
    saveDb();
    res.status(201).json(room);
  });

  app.put("/api/rooms/:id", authMiddleware, (req, res) => {
    const { id } = req.params;
    const index = dbData.rooms.findIndex(r => r.id === id);
    if (index !== -1) {
      dbData.rooms[index] = { ...dbData.rooms[index], ...req.body };
      saveDb();
      res.json(dbData.rooms[index]);
    } else {
      res.status(404).json({ error: "Room not found" });
    }
  });

  app.delete("/api/rooms/:id", authMiddleware, (req, res) => {
    const { id } = req.params;
    const index = dbData.rooms.findIndex(r => r.id === id);
    if (index !== -1) {
      const deleted = dbData.rooms.splice(index, 1);
      // Clean up bookings & blocked dates if room deleted
      dbData.bookings = dbData.bookings.filter(b => b.roomId !== id);
      delete dbData.blockedDates[id];
      saveDb();
      res.json(deleted[0]);
    } else {
      res.status(404).json({ error: "Room not found" });
    }
  });

  // Blocked Dates for Calendar Settings
  app.get("/api/rooms/:roomId/blocked", (req, res) => {
    const { roomId } = req.params;
    res.json(dbData.blockedDates[roomId] || []);
  });

  app.post("/api/rooms/:roomId/blocked", authMiddleware, (req, res) => {
    const { roomId } = req.params;
    const { dates } = req.body; // Array of YYYY-MM-DD
    if (Array.isArray(dates)) {
      dbData.blockedDates[roomId] = dates;
      saveDb();
      res.json({ success: true, dates: dbData.blockedDates[roomId] });
    } else {
      res.status(400).json({ error: "dates must be an array" });
    }
  });

  // Bookings APIs
  app.get("/api/bookings", (req, res) => {
    // Return all bookings
    // For regular clients to view their bookings, they fetch with an email query parameter
    const { email } = req.query;
    if (email) {
      const filtered = dbData.bookings.filter(b => b.email.toLowerCase() === (email as string).toLowerCase());
      return res.json(filtered);
    }
    res.json(dbData.bookings);
  });

  app.post("/api/bookings", (req, res) => {
    const { name, email, phone, roomId, checkIn, checkOut, guests, specialRequests } = req.body;

    // Direct input validation
    if (!name || !email || !phone || !roomId || !checkIn || !checkOut || !guests) {
      return res.status(400).json({ error: "All booking fields are required." });
    }

    const room = dbData.rooms.find(r => r.id === roomId);
    if (!room) {
      return res.status(404).json({ error: "Selected room subtype was not found." });
    }

    // Check capacity
    if (guests > room.capacity) {
      return res.status(400).json({ error: `Guests count exceeds maximum capacity for this room (${room.capacity} guests).` });
    }

    // Date validation
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0,0,0,0);

    if (checkInDate < today) {
      return res.status(400).json({ error: "Check-in date cannot be in the past." });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ error: "Check-out date must be after the check-in date." });
    }

    // Check overlap with approved reservations or blocks
    if (hasDateOverlap(roomId, checkIn, checkOut)) {
      return res.status(400).json({ error: "The selected room is already booked or blocked on some of these dates. Please try another range." });
    }

    const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
    const totalNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalPrice = totalNights * room.price;

    const newBooking: Booking = {
      id: "book-" + Date.now().toString(36),
      name,
      email,
      phone,
      roomId,
      roomTitle: room.title,
      checkIn,
      checkOut,
      guests: Number(guests),
      status: "pending", // Always default to pending for owner review
      specialRequests,
      totalPrice,
      createdAt: new Date().toISOString().split("T")[0]
    };

    dbData.bookings.push(newBooking);
    saveDb();

    // Mock Email Notifications to Customer & Owner
    console.log("-----------------------------------------");
    console.log(`✉️ EMAIL SENT TO OWNER (admin@homestay.com)`);
    console.log(`New Booking request placed for room: ${room.title}`);
    console.log(`Guest details: ${name} (${email}) | Dates: ${checkIn} to ${checkOut}`);
    console.log(`Estimate: $${totalPrice} for ${totalNights} nights.`);
    console.log("-----------------------------------------");
    console.log(`✉️ EMAIL CONFIRMATION SENT TO GUEST (${email})`);
    console.log(`Dear ${name}, thank you for requesting to book ${room.title}!`);
    console.log(`Your booking status is currently 'PENDING' pending review by our host.`);
    console.log("-----------------------------------------");

    res.status(201).json(newBooking);
  });

  // Admin approval of booking
  app.put("/api/bookings/:id", authMiddleware, (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // approved / rejected / completed

    const index = dbData.bookings.findIndex(b => b.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const currentBooking = dbData.bookings[index];

    // Double check availability before final approval to avoid race scenarios
    if (status === "approved" && hasDateOverlap(currentBooking.roomId, currentBooking.checkIn, currentBooking.checkOut, id)) {
      return res.status(400).json({ error: "Cannot approve. This room has another booking overlap during these dates." });
    }

    dbData.bookings[index].status = status;
    saveDb();

    // Mock notify email of status change
    console.log("-----------------------------------------");
    console.log(`✉️ STATUS UPDATE EMAIL SENT TO GUEST (${currentBooking.email})`);
    console.log(`Dear ${currentBooking.name}, your request for ${currentBooking.roomTitle} is now '${status.toUpperCase()}'!`);
    if (status === 'approved') {
      console.log(`We look forward to welcoming you on ${currentBooking.checkIn}. Safe travels!`);
    }
    console.log("-----------------------------------------");

    res.json(dbData.bookings[index]);
  });

  app.delete("/api/bookings/:id", authMiddleware, (req, res) => {
    const { id } = req.params;
    const index = dbData.bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      const removed = dbData.bookings.splice(index, 1);
      saveDb();
      res.json(removed[0]);
    } else {
      res.status(404).json({ error: "Booking record not found" });
    }
  });

  // Reviews CRUD
  app.get("/api/reviews", (req, res) => {
    // Regular clients see only approved reviews, Admin sees all
    const { adminView } = req.query;
    if (adminView === "true") {
      return res.json(dbData.reviews);
    }
    const approved = dbData.reviews.filter(r => r.approved);
    res.json(approved);
  });

  app.post("/api/reviews", (req, res) => {
    const { name, rating, comment } = req.body;
    if (!name || !rating || !comment) {
      return res.status(400).json({ error: "Name, rating and a comment are required." });
    }

    const newReview: Review = {
      id: "rev-" + Date.now().toString(36),
      name,
      rating: Number(rating),
      comment,
      approved: false, // Default to false for Host moderation
      createdAt: new Date().toISOString().split("T")[0]
    };

    dbData.reviews.push(newReview);
    saveDb();
    res.status(201).json(newReview);
  });

  app.put("/api/reviews/:id/approve", authMiddleware, (req, res) => {
    const { id } = req.params;
    const index = dbData.reviews.findIndex(r => r.id === id);
    if (index !== -1) {
      dbData.reviews[index].approved = true;
      saveDb();
      res.json(dbData.reviews[index]);
    } else {
      res.status(404).json({ error: "Review not found" });
    }
  });

  app.delete("/api/reviews/:id", authMiddleware, (req, res) => {
    const { id } = req.params;
    const index = dbData.reviews.findIndex(r => r.id === id);
    if (index !== -1) {
      const deleted = dbData.reviews.splice(index, 1);
      saveDb();
      res.json(deleted[0]);
    } else {
      res.status(404).json({ error: "Review not found" });
    }
  });

  // Gallery CRUD
  app.get("/api/gallery", (req, res) => {
    res.json(dbData.gallery);
  });

  app.post("/api/gallery", authMiddleware, (req, res) => {
    const { image, category, title } = req.body;
    if (!image || !category || !title) {
      return res.status(400).json({ error: "Image URL, category and standard title are required" });
    }

    const newImage: GalleryImage = {
      id: "g-" + Date.now().toString(36),
      image,
      category,
      title
    };

    dbData.gallery.push(newImage);
    saveDb();
    res.status(201).json(newImage);
  });

  app.delete("/api/gallery/:id", authMiddleware, (req, res) => {
    const { id } = req.params;
    const index = dbData.gallery.findIndex(g => g.id === id);
    if (index !== -1) {
      const deleted = dbData.gallery.splice(index, 1);
      saveDb();
      res.json(deleted[0]);
    } else {
      res.status(404).json({ error: "Gallery image not found" });
    }
  });

  // Gemini Chat Assistant Endpoint
  app.post("/api/ai/chat", async (req, res) => {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "A valid list of active chat messages is required." });
    }

    const contextInstruction = `
      You are the warm, hospitable, and highly professional AI Concierge assistant for the "Bella Vista Retreat" homestay.
      The user is a traveler exploring the website or currently seeking answers to make a reservation.
      
      Here is the exact layout specifications and amenities for our single-property homestay:
      1. Location: Peaceful Whispering Ridge, 25 minutes scenic mountain drive from the main city. Exact address: 128 Alpine Meadows Lane, Peak District.
      2. Contact No: +1 (555) 234-5678, Email: welcome@bellavistaretreat.com
      3. Property Highlights: Sweeping sunrise mountain ridges, hand-built cedar hearth shared lounge, pristine biological greenhouse and rock pools.
      4. Rooms Avaialable:
         - Room 1: 'The Panorama Forest Suite' ($185/night, 2 guests max) with Private Stone Balcony & high ceilings.
         - Room 2: 'Lush Garden Sanctuary Cottage' ($140/night, 3 guests max) with outdoor patio & full tea-bar.
         - Room 3: 'Whispering Pines Attic Loft' ($120/night, 2 guests max) equipped with stargazing roof skylights.
      5. Policies: Check-in from 3:00 PM to 8:00 PM. Check-out by 11:00 AM. Quiet hours from 10:00 PM to 7:00 AM. Clean pets are welcome inside the Garden Cottage with prior notification. No smoking inside, but designated firepit deck is available.
      6. Nearby Attractions: Misty Valley Ridge Hike (1.5km), Whispering Cedar Trails (within walking distance), Alpine Meadows Local Organic Dairy (4km).
      
      Weather is currently cozy, averaging 18°C - 22°C, misty mornings with beautifully starry nights.
      
      Reply warmly using welcoming imagery. Be precise and polite, referencing specific room highlights or facilities to help them decide. If they want to reserve, tell them to easily use the Booking page or checking availability directly from Room specifications tabs.
    `;

    // Access Gemini API safely
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      // Graceful fallback for preview testing
      const lastUserMsg = messages[messages.length - 1]?.content || "hello";
      let responseText = `Hello! Welcome to Bella Vista Homestay. 🌿 I'm your virtual host. (Note: Advanced Gemini response will initiate here once your GEMINI_API_KEY is active in Settings > Secrets!) \n\nRegarding your question: `;
      
      if (lastUserMsg.toLowerCase().includes("room") || lastUserMsg.toLowerCase().includes("price") || lastUserMsg.toLowerCase().includes("rate")) {
        responseText += `We offer three gorgeous rooms: The Panorama Forest Suite with stone balconies for $185/night, the Lush Garden Sanctuary Cottage for $140/night (capacity 3), and our Whispering Pines Attic Sky Loft for $120/night. You can check absolute dates and reserve them using our intuitive room scheduler!`;
      } else if (lastUserMsg.toLowerCase().includes("location") || lastUserMsg.toLowerCase().includes("address") || lastUserMsg.toLowerCase().includes("where")) {
        responseText += `We are situated at 128 Alpine Meadows Lane on peak district, a serene hillside location surrounded by whispering pines and sweeping panoramic ridges. Perfect for escapes!`;
      } else if (lastUserMsg.toLowerCase().includes("amenit") || lastUserMsg.toLowerCase().includes("wifi") || lastUserMsg.toLowerCase().includes("facilities")) {
        responseText += `All rooms are fitted with high-speed fiber WiFi, gourmet tea counters, premium organic linen bedding, hot tubs/showers, and access to our beautiful shared hearth forest lodge.`;
      } else {
        responseText += `I'd love to help you book your perfect mountain getaway. Let me know if you would like info on room facilities, nearby forest hikes, check-in schedules, or specific pricing rates!`;
      }

      return res.json({ response: responseText });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Prepare conversation history formats for Gemini
      const formattedContents = messages.map(msg => ({
        role: msg.role === "assistant" ? "model" as const : "user" as const,
        parts: [{ text: msg.content }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: contextInstruction,
          temperature: 0.7
        }
      });

      const reply = response.text || "Hello! How can I assist you with your booking today?";
      res.json({ response: reply });
    } catch (err: any) {
      console.error("Gemini invocation failed, serving fallback:", err);
      res.status(500).json({ error: "Gemini server process completed with errors: " + err.message });
    }
  });


  // Integrated Vite Dev / Production Middlewares
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in development mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static client folders from /dist in production mode.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`-----------------------------------------------`);
    console.log(` Homestay Booking Server live on: http://127.0.0.1:${PORT}`);
    console.log(` Admin Credentials: admin@homestay.com / admin123`);
    console.log(`-----------------------------------------------`);
  });
}

startServer().catch(err => {
  console.error("Failed to boot fullstack homestay express server:", err);
});
