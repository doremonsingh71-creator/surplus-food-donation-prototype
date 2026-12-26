# SharePlate — Surplus Food Donation Prototype

A clean, interactive **two-panel web prototype** connecting **Food Donors** (restaurants, wedding planners, hotels, supermarkets, hostels) with **NGOs / Food Takers** (NGOs, orphanages, night shelters, local communities).

## Features
- **Panel 1 — Food Donor Portal**
  - Post surplus food with donor category, location, contact, Veg/Vegan/Non-Veg/Packaged tag, servings count, and safe pickup window (TTL).
  - Auto-generates a 4-digit **Pickup OTP** and tracks batch status (`Available`, `Claimed - Awaiting Pickup`, `Delivered`).
- **Panel 2 — NGO / Food Taker Portal**
  - Switch between verified recipient profiles (Orphanage, NGO, Night Shelter, Local Kitchen).
  - Filter available surplus food by category or urgency (`< 3 hrs left`).
  - Claim food atomically and view the handover **Pickup OTP** to complete delivery.
- **Live Impact Counters:** Tracks Meals Rescued, Available Batches, In-Pickup Batches, and estimated CO2 prevented (`localStorage` persisted).

## Run Locally
Open `index.html` directly in any modern browser—no build step or dependencies required.
