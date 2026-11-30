# 🎙️ BolChallan — Pan-India & Global Voice Wholesale, Credit & Export Assistant

**🌐 Live Web App:** https://riddhi3gwalior.github.io/BolChallan-app/

A hands-free, voice-first order, credit (`udhaar`), advance payment, and domestic/international dispatch challan web app built for Indian wholesale hubs and global exporters.

---

## ✨ Key Features
1. **All-India (28 States + UTs) & Global Export Routing:**
   - **India Domestic (`INR ₹`):** Automatically detects Local (`CGST+SGST`) vs Inter-State (`IGST`) routes across all 28 Indian states and triggers **E-Way Bill (>₹50,000)** compliance alerts.
   - **International Export (`USD $`):** Switches to **Export Commercial Invoice & Packing List** mode with Air/Sea freight tracking (`via DHL Air Cargo`, etc.).
2. **Pre-Order Advance & Outstanding (`Udhaar`) Tracking:** Captures previous pending dues and advance payments by voice to compute exact **Net Balance Due on Dispatch**.
3. **11 Indian Languages + Global English:** Supports Hindi/Hinglish, Gujarati, Marathi, Tamil, Telugu, Kannada, Malayalam, Bengali, Punjabi, Odia, Urdu, Indian English, and Global English.
4. **Market Noise Guardrails:** Detects ambiguous speech (e.g., *"fifty or fifteen peti"*) and asks a targeted confirmation question without resetting the challan.
5. **Zero-API-Key Architecture:** Built with vanilla HTML/CSS/JavaScript (`index.html` + `app.js`) using the browser **Web Speech API** + **SpeechSynthesis**, packaged with Node.js/Express and Docker.

---

## 🗣️ Example Voice Commands

| Mode | Spoken Command | Extracted Output |
| :--- | :--- | :--- |
| **India Inter-State** | *"New order for Sharma Enterprises to Maharashtra: 250 peti A4 paper at 220 rupees, 20 dozen blue gel pens at 85 rupees, send via VRL transport"* | Party, `Maharashtra — Inter-State (IGST)`, `₹56,700` Total + **E-Way Bill Required** |
| **Global Export** | *"Export order for Al Noor Trading to Dubai: 100 carton cotton garments at 45 dollars, 50 box brass hardware at 30 dollars, send via DHL Air Cargo"* | Export Commercial Invoice (`$6,000`), Zero-Rated LUT, Air Freight |
| **Credit & Advance** | *"Previous outstanding 500 and advance paid 2000"* | Updates Udhaar, deducts Advance, computes Net Due |
| **Dispatch Check** | *"Read pending dispatch items for buyer"* | Marks items ✅ verified and speaks loading checklist aloud |

---

## 🚀 Run Locally or with Docker

### Option 1: Run with Docker (Port 3000)
```bash
docker compose up --build
```
Open `http://localhost:3000` in Chrome, Brave, or Edge.

### Option 2: Run with Node.js
```bash
npm install
npm start
```
