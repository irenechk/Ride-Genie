# RideGenie 🧞‍♂️

RideGenie is a next-generation ride-booking application powered by **Google Gemini 2.5 Flash**. It features a highly interactive UI with custom 3D map visualizations, real-time ride simulation, and AI-powered interactions.

![RideGenie Banner](https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2613&auto=format&fit=crop)

## ✨ Key Features

### 🧠 AI-Powered by Google Gemini
- **Smart Destination Facts**: Receive bite-sized, fun facts about your drop-off location using `gemini-2.5-flash`.
- **Contextual Driver Chat**: Chat with a simulated driver AI that responds based on their persona, car model, and current traffic context.
- **Personalized Receipts**: Generates unique, warm thank-you notes at the end of every trip.

### 🗺️ Immersive 3D Map
- **Performance Optimized**: Custom-built 3D city visualization using CSS 3D transforms and direct DOM manipulation for 60fps performance.
- **Dynamic Camera**: "Chase mode" camera that follows the vehicle and banks into turns.
- **Neon Aesthetics**: Cyberpunk-inspired "blueprint" visual style.

### 🚗 Smart Booking Experience
- **Dual Modes**: Choose between standard **City Rides** or multi-day **Rentals**.
- **Vehicle Variety**: Extensive fleet selection including Bikes, Autos, Hatchbacks, SUVs, and Luxury cars.
- **Smart Filters**: Filter vehicles by type (Sedan, SUV, etc.) or seat capacity.
- **Voice Search**: Simulated voice input for setting destinations.

### 🛡️ Safety & Utility
- **Ride OTP**: Secure start-code verification system to ensure you are in the right car.
- **SOS Emergency**: Quick access to Police, Ambulance, and trusted contacts.
- **Live Progress**: Smooth progress bar and real-time status updates.

## 🛠️ Tech Stack

- **Frontend**: React 19
- **Styling**: Tailwind CSS (Glassmorphism UI)
- **Icons**: Lucide React
- **AI Integration**: Google GenAI SDK (`@google/genai`)
- **Build Tooling**: ES Modules (via `index.html` import maps)

## 🚀 Getting Started

### Prerequisites

You will need a Google Gemini API Key. Get one at [aistudio.google.com](https://aistudio.google.com).

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ridegenie.git
   ```

2. **Set up Environment Variables**
   The application requires the API key to be available in `process.env.API_KEY`.
   
   If running in a local development environment that supports `.env`:
   ```env
   API_KEY=your_google_gemini_api_key
   ```

3. **Run the Application**
   Serve the directory using any static file server (e.g., `npx serve`, `python3 -m http.server`, or VS Code Live Server).
   
   ```bash
   npx serve .
   ```

## 📂 Project Structure

- **`App.tsx`**: Main application logic, state management (Ride flow, Trip details), and UI layout.
- **`components/MapVisualization.tsx`**: The core 3D map engine. Handles the city generation grid, animation loop, and camera logic.
- **`components/UIComponents.tsx`**: Reusable UI atoms (Buttons, Cards, Inputs).
- **`services/geminiService.ts`**: Interface with Google's Gemini API for text generation.
- **`types.ts`**: TypeScript definitions for Drivers, Vehicles, and Trip data.

## 🎨 UI Highlights

- **Glassmorphism**: Extensive use of `backdrop-blur` and translucent backgrounds for a modern feel.
- **Micro-interactions**: Subtle animations on buttons, inputs, and state transitions using Tailwind `animate-*` classes.
- **Confetti Celebration**: Custom particle effect upon ride completion.

## 📄 License

MIT License.