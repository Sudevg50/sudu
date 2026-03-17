Project: sudus_trip – Smart Trip Planner

A minimal travel planning website that helps users plan trips, discover places, and find rooms near their destination.

🎨 UI Theme

Color style

Background → Beige (#F5F1E6)

Primary elements → Light Olive Green (#A3B18A)

Buttons → Olive Green (#6B8E23)

Cards → Soft Cream

Text → Dark Olive / Charcoal

Design style

Minimalist

Soft rounded cards

Clean travel dashboard layout

🧭 Main Workflow

User enters:

1️⃣ Destination location
2️⃣ Number of days staying

Then the website generates a trip planning dashboard.

🏠 Section 1 — Trip Input

Fields:

Destination location

Start date

Number of days

Budget (optional)

Button:

Plan My Trip

📍 Section 2 — Tourist Spots Nearby

After entering destination:

Show tourist attractions nearby.

Data Source
Google Maps Places API.

Display:

Attraction name

Distance from destination

Rating

Photo

Map link

Layout:
Card grid.

Example card:

📍 Echo Point
⭐ 4.5 Rating
📏 3.2 km away
[View on Map]
🏨 Section 3 — Rooms Available

Pull room data from travel sites API such as:

Possible sources:

Booking.com

Expedia

Hotels API

RapidAPI travel APIs

Show:

Room image

Hotel name

Price per night

Rating

Location



🔎 Room Filters (Top Right)

Add filter options:

Sort by

Price Low → High

Price High → Low

Rating

Distance

Additional filters

Budget range

Rating

Free breakfast

Free cancellation

🗺️ Section 4 — Map View

Interactive map showing:

Destination

Tourist spots

Hotels

Use:

Google Maps
or

Mapbox

📅 Section 5 — Trip Summary

Automatically calculate:

Total days

Estimated room cost

Suggested places per day

Example:

Day 1 → City center attractions
Day 2 → Nature spots
Day 3 → Cultural places
📱 UI Layout
HEADER
sudus_trip

--------------------------------

Trip Planner Input

--------------------------------

Tourist Spots Nearby

--------------------------------

Available Rooms
   (Filter: Price / Rating)

--------------------------------

Map View

--------------------------------

Trip Summary
⚙️ Tech Stack (Best for your learning)

Frontend

HTML

CSS

JavaScript

APIs

Google Maps Places API

Hotel API (RapidAPI)

Optional Later

Save trips

Budget planner

Weather forecast