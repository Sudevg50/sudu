document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const tripForm = document.getElementById('trip-form');
    const dashboard = document.getElementById('dashboard');
    const loader = document.getElementById('loader');

    // Summary elements
    const sumDest = document.getElementById('sum-dest');
    const sumDays = document.getElementById('sum-days');
    const sumCost = document.getElementById('sum-cost');
    const itineraryList = document.getElementById('itinerary-list');

    // Grids & Targets
    const spotsGrid = document.getElementById('spots-grid');
    const loadMoreSpotsBtn = document.getElementById('load-more-spots');
    const spotsLoadingIndicator = document.getElementById('spots-loading-indicator');
    const allSpotsLoadedText = document.getElementById('all-spots-loaded-text');
    const roomsGrid = document.getElementById('rooms-grid');
    const sortRooms = document.getElementById('sort-rooms');
    const downloadBtn = document.getElementById('download-btn');

    // Default dates config
    const startDateInput = document.getElementById('start-date');
    const today = new Date().toISOString().split('T')[0];
    startDateInput.setAttribute('min', today);
    startDateInput.value = today;

    // Data Store
    let currentRooms = [];
    let allSpots = [];
    let displayedSpotsCount = 0;
    const SPOTS_PER_PAGE = 5;
    let map = null;
    let markers = [];

    // Fast CDN Image Fallbacks
    const fastRoomImages = [
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&q=80",
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80",
        "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&q=80",
        "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400&q=80",
        "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400&q=80",
        "https://images.unsplash.com/photo-1542314831-c6a420325142?w=400&q=80",
        "https://images.unsplash.com/photo-1551882547-ff40c0d125fa?w=400&q=80",
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=400&q=80",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80",
        "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=400&q=80"
    ];

    const fastSpotImages = [
        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&q=80", // Paris
        "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=80", // Mountains
        "https://images.unsplash.com/photo-1507408316625-78c6eebbaaa5?w=400&q=80", // Beach
        "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=400&q=80", // Road
        "https://images.unsplash.com/photo-1481681033668-9af17a10294e?w=400&q=80", // Culture
        "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=400&q=80", // Beach landscape
        "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400&q=80", // Greece town
        "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&q=80", // Explorer map
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&q=80", // Landscape
        "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=400&q=80", // Venice
    ];

    // --- Mock Data Generators ---
    const generateSpots = (destination) => {
        const spotTypes = ["Temple", "Park", "Museum", "Market", "Viewpoint", "Historic Site", "Palace", "Bridge"];
        const adjectives = ["Grand", "Royal", "Central", "Hidden", "Sunset", "National", "Ancient", "Sacred"];
        const spots = [];
        const numSpots = Math.floor(Math.random() * 6) + 15; // 15 to 20 spots

        for (let i = 0; i < numSpots; i++) {
            const type = spotTypes[Math.floor(Math.random() * spotTypes.length)];
            const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
            const id = Math.floor(Math.random() * 1000) + 1;

            const rating = (Math.random() * 1.5 + 3.5).toFixed(1); // 3.5 to 5.0
            const reviews = Math.floor(Math.random() * 14950) + 50;
            const touristPopularity = (Math.random() * 9 + 1).toFixed(1); // 1.0 to 10.0
            const sightseeingRelevance = (Math.random() * 9 + 1).toFixed(1); // 1.0 to 10.0
            const popularityScore = (parseFloat(rating) * 2) + Math.min(reviews / 1000, 10) + parseFloat(touristPopularity) + parseFloat(sightseeingRelevance);

            spots.push({
                name: `${adj} ${destination} ${type}`,
                rating: rating,
                reviews: reviews,
                touristPopularity: touristPopularity,
                sightseeingRelevance: sightseeingRelevance,
                popularityScore: popularityScore,
                distance: (Math.random() * 10 + 0.5).toFixed(1), // 0.5 to 10.5 km
                imgUrl: fastSpotImages[Math.floor(Math.random() * fastSpotImages.length)],
                lat: null,
                lng: null
            });
        }
        return spots.sort((a, b) => b.popularityScore - a.popularityScore);
    };

    const generateRooms = (destination, days, budget) => {
        const brands = ["Grand", "Plaza", "Resort", "Suites", "Inn", "Boutique", "Lodge", "Retreat"];
        const rooms = [];
        const numRooms = Math.floor(Math.random() * 4) + 6; // 6 to 9 rooms

        let basePrice = 4500; // Base price in INR (approx $55)
        if (budget) {
            basePrice = (budget / days) * 0.4;
            basePrice = Math.max(1500, Math.min(basePrice, 50000)); // Clamp values to Rupees range
        }

        for (let i = 0; i < numRooms; i++) {
            const brand = brands[Math.floor(Math.random() * brands.length)];
            const isPremium = Math.random() > 0.7;
            const price = Math.round(basePrice * (isPremium ? 1.5 : (Math.random() * 0.4 + 0.8)));
            const id = Math.floor(Math.random() * 1000) + 2000;

            rooms.push({
                name: `${destination} ${brand} Hotel`,
                price: price,
                rating: (Math.random() * 1.5 + 3.5).toFixed(1), // 3.5 to 5.0
                location: `${(Math.random() * 5 + 0.5).toFixed(1)} km from center`,
                imgUrl: fastRoomImages[Math.floor(Math.random() * fastRoomImages.length)],
                id: i
            });
        }
        return rooms;
    };

    const fetchSpots = async (destination, lat, lng) => {
        try {
            // 1. Fetch nearby Wikipedia articles (limited to 60 for fast load)
            const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=10000&gslimit=60&format=json&origin=*`);
            const data = await res.json();
            
            if (data.query && data.query.geosearch && data.query.geosearch.length > 0) {
                const places = data.query.geosearch;
                
                // 2. Fetch page images in one fast batch (all 60 fit in a single request)
                let imagesMap = {};
                try {
                    const pageIds = places.map(p => p.pageid).join('|');
                    const imgData = await fetch(`https://en.wikipedia.org/w/api.php?action=query&pageids=${pageIds}&prop=pageimages&piprop=thumbnail|original&pithumbsize=600&format=json&origin=*`)
                        .then(r => r.json());

                    if (imgData.query && imgData.query.pages) {
                        Object.values(imgData.query.pages).forEach(page => {
                            const src = page?.original?.source || page?.thumbnail?.source;
                            if (src) imagesMap[page.pageid] = src;
                        });
                    }
                } catch (imgErr) {
                    console.error("Failed to fetch Wikipedia images", imgErr);
                }

                // 3. Build spot list — instantly assign CDN image for anything still missing
                const mappedSpots = places.map((p) => {
                    const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
                    const reviews = Math.floor(Math.random() * 14950) + 50;
                    const touristPopularity = (Math.random() * 9 + 1).toFixed(1);
                    const sightseeingRelevance = (Math.random() * 9 + 1).toFixed(1);
                    const popularityScore = (parseFloat(rating) * 2) + Math.min(reviews / 1000, 10) + parseFloat(touristPopularity) + parseFloat(sightseeingRelevance);
                    
                    return {
                        name: p.title,
                        rating,
                        reviews,
                        touristPopularity,
                        sightseeingRelevance,
                        popularityScore,
                        distance: (p.dist / 1000).toFixed(1),
                        imgUrl: imagesMap[p.pageid] || fastSpotImages[Math.floor(Math.random() * fastSpotImages.length)],
                        lat: p.lat,
                        lng: p.lon
                    };
                });

                return mappedSpots.sort((a, b) => b.popularityScore - a.popularityScore);
            }
        } catch (e) {
            console.error("Wikipedia API failed", e);
        }
        // Fallback
        return generateSpots(destination);
    };


    // --- Render Functions ---
    const renderSpots = (spots, append = false) => {
        if (!append) {
            spotsGrid.innerHTML = '';
            displayedSpotsCount = 0;
            if (allSpotsLoadedText) allSpotsLoadedText.classList.add('hidden');
            if (loadMoreSpotsBtn) loadMoreSpotsBtn.classList.remove('hidden');
        }

        const spotsToRender = spots.slice(displayedSpotsCount, displayedSpotsCount + SPOTS_PER_PAGE);
        
        spotsToRender.forEach((spot, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            // Add fade-in animation for smoothly revealing items
            card.style.opacity = '0';
            card.style.animation = `fadeIn 0.6s ease-out forwards`;
            card.style.animationDelay = `${(index % SPOTS_PER_PAGE) * 0.1}s`;
            
            card.innerHTML = `
                <div class="card-img-container">
                    <img src="${spot.imgUrl}" alt="${spot.name}" class="card-img" loading="lazy">
                    <div class="card-badge" title="Rating & Reviews"><i class="fas fa-star"></i> ${spot.rating} (${spot.reviews > 1000 ? (spot.reviews/1000).toFixed(1) + 'k' : spot.reviews})</div>
                </div>
                <div class="card-content">
                    <h3 class="card-title">${spot.name}</h3>
                    <div class="card-meta" style="flex-direction: column; align-items: flex-start; gap: 0.4rem; margin-bottom: 0.8rem;">
                        <span style="font-size: 0.85rem; color: #555;"><i class="fas fa-fire" style="color:#e74c3c;"></i> Popularity Score: <b>${spot.popularityScore.toFixed(1)}/40</b></span>
                        <span style="font-size: 0.85rem; color: #555;"><i class="fas fa-ruler-horizontal"></i> ${spot.distance} km away</span>
                    </div>
                    <div class="card-footer">
                        <a href="javascript:void(0)" class="btn-card" onclick="panToMap(event, ${spot.lat}, ${spot.lng})"><i class="fas fa-map-marker-alt"></i> View on Map</a>
                    </div>
                </div>
            `;
            spotsGrid.appendChild(card);
            
            // If map exists and append is true, add marker for new spot
            if (append && map && spot.lat && spot.lng) {
                const spotMarker = L.circleMarker([spot.lat, spot.lng], {
                    color: '#6B8E23',
                    fillColor: '#A3B18A',
                    fillOpacity: 0.8,
                    radius: 8
                }).addTo(map)
                    .bindPopup(`<b>${spot.name}</b>`);
                markers.push(spotMarker);
            }
        });

        displayedSpotsCount += spotsToRender.length;

        if (displayedSpotsCount >= spots.length) {
            if (loadMoreSpotsBtn) loadMoreSpotsBtn.classList.add('hidden');
            if (allSpotsLoadedText) allSpotsLoadedText.classList.remove('hidden');
        } else {
            if (loadMoreSpotsBtn) loadMoreSpotsBtn.classList.remove('hidden');
            if (allSpotsLoadedText) allSpotsLoadedText.classList.add('hidden');
        }
    };

    // Event Listener for Manual Load More
    if (loadMoreSpotsBtn) {
        loadMoreSpotsBtn.addEventListener('click', () => {
            if (loadMoreSpotsBtn) loadMoreSpotsBtn.classList.add('hidden');
            if (spotsLoadingIndicator) spotsLoadingIndicator.classList.remove('hidden');
            
            // Add a brief timeout to show the loading animation
            setTimeout(() => {
                renderSpots(allSpots, true);
                if (spotsLoadingIndicator) spotsLoadingIndicator.classList.add('hidden');
                // renderSpots already removes the hidden class from the button if there are more spots
            }, 600);
        });
    }

    const renderRooms = (rooms) => {
        roomsGrid.innerHTML = '';
        rooms.forEach((room, index) => {
            // Slight delay in animation based on index
            const card = document.createElement('div');
            card.className = 'card';
            card.style.animationDelay = `${index * 0.05}s`;
            card.innerHTML = `
                <div class="card-img-container">
                    <img src="${room.imgUrl}" alt="${room.name}" class="card-img" loading="lazy">
                    <div class="card-badge"><i class="fas fa-star"></i> ${room.rating}</div>
                </div>
                <div class="card-content">
                    <h3 class="card-title">${room.name}</h3>
                    <div class="card-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${room.location}</span>
                    </div>
                    <div class="card-footer">
                        <div class="card-price">₹${room.price}<span>/night</span></div>
                    </div>
                </div>
            `;
            roomsGrid.appendChild(card);
        });
    };

    const renderItinerary = (days, spots) => {
        itineraryList.innerHTML = '';
        const themes = [
            "City Exploration & Center Attractions",
            "Nature & Scenic Views",
            "Cultural Heritage & Monuments",
            "Local Markets & Cuisine",
            "Leisure & Wellness",
            "Adventure & Thrill Day",
            "Hidden Gems Discovery"
        ];

        for (let i = 1; i <= Math.min(days, 7); i++) {
            const li = document.createElement('li');
            const theme = themes[(i - 1) % themes.length];
            const spotName = spots[i % spots.length]?.name || 'Local sights';
            li.innerHTML = `<strong>Day ${i}:</strong> ${theme} <br><small style="color:var(--text-muted)">Visit ${spotName} and nearby places</small>`;
            itineraryList.appendChild(li);
        }

        if (days > 7) {
            const li = document.createElement('li');
            li.innerHTML = `<strong>...and ${days - 7} more days of adventure await!</strong>`;
            itineraryList.appendChild(li);
        }
    };

    // --- Sorting Logic ---
    sortRooms.addEventListener('change', (e) => {
        const val = e.target.value;
        let sorted = [...currentRooms];
        if (val === 'price-low') {
            sorted.sort((a, b) => a.price - b.price);
        } else if (val === 'price-high') {
            sorted.sort((a, b) => b.price - a.price);
        } else if (val === 'rating') {
            sorted.sort((a, b) => b.rating - a.rating);
        }
        renderRooms(sorted);
    });

    // --- Map Logic ---
    const initMap = (destName, destLat, destLng, spots) => {
        if (!map) {
            map = L.map('map-container').setView([destLat, destLng], 13);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(map);
        }

        // Remove old markers
        markers.forEach(m => map.removeLayer(m));
        markers = [];

        setTimeout(() => {
            // Destination marker with standout star icon
            const destIcon = L.divIcon({
                className: '',
                html: `<div style="background:#6B8E23;color:#fff;border:3px solid #fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 3px 10px rgba(0,0,0,0.3);">⭐</div>`,
                iconSize: [36, 36],
                iconAnchor: [18, 18]
            });

            const destMarker = L.marker([destLat, destLng], { icon: destIcon })
                .addTo(map)
                .bindPopup(`<b style="font-size:0.95rem">${destName}</b><br><span style="color:#6B8E23">📍 Your Destination</span>`)
                .openPopup();
            markers.push(destMarker);

            // Plot ONLY spots with real, precise coordinates (from Wikipedia geosearch)
            const bounds = [[destLat, destLng]];

            if (spots && spots.length > 0) {
                spots.forEach(spot => {
                    // Only use verified real coordinates — never random
                    if (!spot.lat || !spot.lng) return;

                    const spotIcon = L.divIcon({
                        className: '',
                        html: `<div style="background:#A3B18A;color:#2A3B24;border:2px solid #6B8E23;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,0.25);">📷</div>`,
                        iconSize: [26, 26],
                        iconAnchor: [13, 13]
                    });

                    const spotMarker = L.marker([spot.lat, spot.lng], { icon: spotIcon })
                        .addTo(map)
                        .bindPopup(`
                            <div style="min-width:160px">
                                <b style="font-size:0.9rem">${spot.name}</b><br>
                                <span style="color:#FFB020;">★</span> ${spot.rating} &nbsp;·&nbsp; ${spot.distance} km away
                            </div>
                        `);

                    markers.push(spotMarker);
                    bounds.push([spot.lat, spot.lng]);
                });
            }

            // Pan and auto-fit all markers into view
            if (bounds.length > 1) {
                map.flyTo([destLat, destLng], 13, { duration: 1.5 });
                setTimeout(() => {
                    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
                }, 1800);
            } else {
                map.flyTo([destLat, destLng], 13, { duration: 1.5 });
            }
        }, 500);
    };

    // Exposed Map Pan helper
    window.panToMap = (e, lat, lng) => {
        e.preventDefault();

        const mapSection = document.getElementById('map-view');
        mapSection.scrollIntoView({ behavior: 'smooth' });

        if (map && lat !== null && lat !== 'null' && lng !== null && lng !== 'null') {
            // Wait for scroll to fully complete, then recalculate map size and fly to target
            setTimeout(() => {
                map.invalidateSize(); // fix any rendering offset from scroll
                map.flyTo([parseFloat(lat), parseFloat(lng)], 16, { duration: 1.2 });
            }, 800);
        }
    };

    // --- Main Submission Handler ---
    tripForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const dest = document.getElementById('destination').value;
        const tripTypeEl = document.getElementById('trip-type');
        const tripType = tripTypeEl ? tripTypeEl.value : 'any';
        const days = parseInt(document.getElementById('days').value);
        const budget = document.getElementById('budget').value ? parseInt(document.getElementById('budget').value) : null;

        // Validation format Dest string visually
        const formatDest = dest.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

        // UI Transition
        dashboard.classList.add('hidden');
        loader.classList.remove('hidden');

        // Smooth scroll to loader roughly
        window.scrollBy({ top: 300, behavior: 'smooth' });

        // We will fake a minimum loading time for wow factor, concurrently with API calls
        const loadingPromise = new Promise(resolve => setTimeout(resolve, 1500));

        let lat = (Math.random() * 80 - 40);
        let lng = (Math.random() * 240 - 120);

        try {
            const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formatDest)}&limit=1`);
            const geoData = await geoRes.json();
            if (geoData && geoData.length > 0) {
                lat = parseFloat(geoData[0].lat);
                lng = parseFloat(geoData[0].lon);
            }
        } catch (err) {
            console.error("Geocoding failed", err);
        }

        // Generate Data
        allSpots = await fetchSpots(formatDest, lat, lng);
        currentRooms = generateRooms(formatDest, days, budget);

        await loadingPromise; // Ensure at least 1.5s passed

        loader.classList.add('hidden');
        dashboard.classList.remove('hidden');

        // Render UI Components
        renderSpots(allSpots);
        renderRooms(currentRooms);
        renderItinerary(days, allSpots);

        // Update Summary Card
        sumDest.textContent = formatDest;
        sumDays.textContent = `${days} Days`;

        // Calculate est. room cost based on top 3 cheapest rooms average
        const cheapestRooms = [...currentRooms].sort((a, b) => a.price - b.price).slice(0, 3);
        const avgRoomPrice = cheapestRooms.reduce((acc, curr) => acc + curr.price, 0) / cheapestRooms.length;

        if (budget && (avgRoomPrice * days) > budget) {
            sumCost.textContent = `₹${Math.round(avgRoomPrice * days)} (Over Budget)`;
            sumCost.style.color = '#e74c3c';
        } else {
            sumCost.textContent = `₹${Math.round(avgRoomPrice * days)}`;
            sumCost.style.color = 'var(--secondary)';
        }

        // Init map — pass ALL spots for accurate full coverage
        initMap(formatDest, lat, lng, allSpots);

        // Reset filters
        sortRooms.value = 'recommended';

        // Reveal dashboard smoothly
        setTimeout(() => {
            dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            // Leaflet needs to know container size changed from hidden to visible
            if (map) map.invalidateSize();
        }, 100);
    });

    // --- Download Functionality ---
    const downloadItinerary = () => {
        const destination = document.getElementById('sum-dest').innerText;
        const duration = document.getElementById('sum-days').innerText;
        const totalCost = document.getElementById('sum-cost').innerText;
        const itineraryItems = Array.from(document.querySelectorAll('#itinerary-list li'))
            .map(li => li.innerText.replace('\n', ' - '))
            .join('\n');

        const content = `
╔══════════════════════════════════════════════════════════════╗
║                SUDUS_TRIP - YOUR TRIP ITINERARY              ║
╚══════════════════════════════════════════════════════════════╝

Destination : ${destination}
Duration    : ${duration}
Est. Cost   : ${totalCost}

----------------------------------------------------------------
DAILY SCHEDULE:
----------------------------------------------------------------
${itineraryItems}

----------------------------------------------------------------
Generated by sudus_trip | Build your dream adventure!
----------------------------------------------------------------
        `.trim();

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `itinerary-${destination.toLowerCase().replace(/\s+/g, '-')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (downloadBtn) {
        downloadBtn.addEventListener('click', downloadItinerary);
    }
});
