# 💒 Wedding Website & Admin Panel — Client Guide

A complete guide designed to help couples understand, customize, and manage their interactive luxury wedding website and content backend.

---

## 📌 Executive Summary

This website is a **modern, high-end, responsive wedding platform** tailored for couples to share their special day with guests. It combines elegant design aesthetics (glassmorphism, ambient typography, gold accents, smooth scroll animations) with a powerful, easy-to-use **Admin Content Management Panel**.

### Key Highlights
- **10 Dedicated Website Sections**: Hero, Our Story, Event Details, Travel & Stay, Wedding Party, Photo Gallery, Digital RSVP, Gift Registry, FAQ, and Footer.
- **Instant Admin Management**: Passkey-protected dashboard (`/admin`) allowing real-time edits to text, photos, milestones, and registry items without touching code.
- **Interactive Digital RSVP System**: Guests can respond online, specify total headcount, select gourmet meal options, and leave song requests.
- **Live RSVP Analytics**: Built-in dashboard to monitor response rates, total guest headcounts, meal preference breakdowns, and song requests.
- **100% Mobile & Desktop Responsive**: Tailored for smartphones, tablets, and desktop displays.

---

## 🌐 Public Website Breakdown (Guest View)

When guests visit the website (`/`), they experience a smooth, single-page luxury experience with floating navigation:

### 1. 🖼️ Hero Section & Live Countdown
- **Visuals**: Full-bleed romantic background photo with dark vignette gradient overlay.
- **Content**: Pre-title line, Couple's Names ("Alexander & Isabella"), Wedding Date, and Venue location.
- **Live Countdown**: Animated real-time clock counting down Days, Hours, Minutes, and Seconds until the wedding.
- **Call to Action**: "Kindly Respond" button jumping directly to the RSVP form.

### 2. 📖 Our Story (Timeline)
- **Concept**: A visual narrative timeline highlighting key moments in the couple's journey.
- **Default Milestones**:
  1. *How We Met* (City rooftop dinner party)
  2. *The First "I Love You"* (Redwood forest hike)
  3. *Moving In Together* (Cozy city apartment)
  4. *The Proposal* (Coastal sunset)
- **Design**: Alternating cards featuring custom milestone photos and romantic story text.

### 3. 📅 Event Details (Ceremony & Reception)
- **Ceremony Block**: Time, exact location (e.g. The Rose Garden), address, and dress code (Black Tie Optional).
- **Reception Block**: Dinner & dancing start time, location (The Grand Ballroom), address, and attire notes.
- **Interactive Map**: Built-in Google Maps preview with a direct "Get Directions" button for guests.

### 4. 🏨 Travel & Accommodation
- **Hotel Cards**: Selected hotel recommendations with star ratings, distance from venue, descriptions, and direct booking links.
- **Transport Tips**: Clear notes regarding airport distance, shuttle schedules, and valet parking.
- **Local Attractions**: Curated list of nearby spots for out-of-town guests (wineries, markets, balloon rides).

### 5. 👥 Wedding Party
- **Sections**: "The Bride's Side" & "The Groom's Side".
- **Member Cards**: Maid of Honor, Best Man, Bridesmaids, and Groomsmen featuring individual portrait photos, roles, and personalized bios.

### 6. 📷 Photo Gallery & Lightbox
- **Grid Layout**: Responsive masonry photo grid.
- **Interactive Lightbox**: Clicking any photo opens a full-screen high-resolution slider with keyboard controls (Arrow keys & Escape to close).

### 7. 📋 Interactive Digital RSVP Form
- **Form Fields**:
  - Full Name & Email Address
  - Attendance Status (*Joyfully Accept* vs. *Regretfully Decline*)
  - Number of Guests (1 to 4)
  - Gourmet Meal Preference (*Filet Mignon, Pan-Seared Salmon, Herb-Roasted Chicken, Garden Risotto, Vegan Stack*)
  - Song Request (*What song will get you on the dance floor?*)
  - Dietary Restrictions & Special Notes
- **Instant Validation**: Clear inline feedback ensuring required fields are completed.

### 8. 🎁 Gift Registry
- **Curated Cards**: Direct links to store registries (e.g., Crate & Barrel, Williams Sonoma) and a custom Honeymoon Fund.
- **Custom Note**: Warm message thanking guests for their presence.

### 9. ❓ FAQ (Frequently Asked Questions)
- **Accordion Style**: Clean Q&A blocks answering top guest questions (dress code, plus-ones, child policies, parking, unplugged ceremony rules).

### 10. 🔗 Footer
- **Monogram & Hashtag**: Custom wedding monogram (e.g., `A & I`) and official event hashtag (`#AlexanderAndIsabella`).
- **Contact Info**: Maid of Honor / Wedding Planner contact email and phone number.

---

## 🔑 Admin Content Management System (`/admin`)

The Admin Panel empowers couples (or wedding planners) to manage 100% of the website content without technical skills.

- **Access URL**: `http://localhost:5173/admin`
- **Default Passkey**: `wedding2026`

### Admin Features & Capabilities

| Section | What You Can Edit / Upload |
| :--- | :--- |
| **🖼️ Hero** | Upload new hero background photo, edit couple names, wedding date & time, venue name, and button text. |
| **📖 Our Story** | Edit titles, descriptions, and upload photos for each milestone; add or remove timeline events. |
| **📅 Events** | Edit ceremony & reception schedules, venue names, addresses, dress codes, and Google Maps links. |
| **🏨 Travel** | Add/edit hotel recommendation cards, transport instructions, and local attraction suggestions. |
| **👥 Wedding Party** | Upload photos, names, roles, and bios for both the Bride's and Groom's sides. |
| **📷 Gallery** | **Drag-and-drop batch photo uploader**, single-click photo deletion, and custom image alt text. |
| **📋 RSVP Dashboard** | Real-time totals (Attending vs. Declined, Total Guests), meal choice charts, song requests list, and RSVP table deletion. |
| **🎁 Registry** | Edit registry card names, descriptions, icons, links, and intro note. |
| **❓ FAQ** | Add, edit, or delete Q&A pairs for guests. |
| **🔗 Footer** | Edit monogram, official hashtag, contact phone/email, and footer credit line. |

---

## 🛠️ Step-by-Step Guide for the Couple

### How to Upload Photos
1. Navigate to `http://localhost:5173/admin` and log in.
2. Select the tab for the photo you wish to update (e.g., **Hero**, **Our Story**, **Wedding Party**, or **Gallery**).
3. Drag & drop your image file onto the upload box (or click to select from your device).
4. Watch the progress bar complete — your uploaded photo will automatically display on the website!

### How to Track Guest RSVPs
1. Open `/admin` and click the **RSVP** tab.
2. Review the top summary cards: **Total Responses**, **Attending**, **Declined**, and **Total Guests**.
3. View the **Meal Preferences** progress bars to forward total counts to your caterer.
4. Scroll through the **Song Requests** list to hand off to your DJ.

---

## ⚙️ Quick Start Commands (For Developers / Hosts)

To run the application locally:

```bash
# 1. Start the Backend API Server (Port 3001)
node server.js

# 2. Start the Frontend Vite Dev Server (Port 5173)
npm run dev
```

---

## 📄 Summary

This project delivers a complete, professional, white-label solution ready for wedding clients. All data is automatically persisted in the `data/` directory as JSON files, making backups simple and straightforward.
