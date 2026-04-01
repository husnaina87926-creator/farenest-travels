// Global airports database
let airportsDatabase = [];

// Load airports data
async function loadAirports() {
    try {
        const response = await fetch('https://raw.githubusercontent.com/jbrooksuk/JSON-Airports/master/airports.json');
        const data = await response.json();
        airportsDatabase = data
            .filter(apt => apt.iata && apt.iata !== '')
            .map(apt => ({
                iata: apt.iata.toUpperCase(),
                name: apt.name,
                city: apt.city || apt.municipality || '',
                country: apt.country,
                countryCode: apt.iso_country ? apt.iso_country.toLowerCase() : 'xx'
            }));
        
        // UK airports first in order
        const ukAirports = airportsDatabase.filter(apt => apt.countryCode === 'gb');
        const otherAirports = airportsDatabase.filter(apt => apt.countryCode !== 'gb');
        airportsDatabase = [...ukAirports, ...otherAirports];
        
        console.log(`Loaded ${airportsDatabase.length} airports`);
    } catch (error) {
        console.error('Error loading airports:', error);
        // Fallback airports
        airportsDatabase = getFallbackAirports();
    }
}

function getFallbackAirports() {
    return [
        { iata: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'United Kingdom', countryCode: 'gb' },
        { iata: 'LGW', name: 'Gatwick Airport', city: 'London', country: 'United Kingdom', countryCode: 'gb' },
        { iata: 'MAN', name: 'Manchester Airport', city: 'Manchester', country: 'United Kingdom', countryCode: 'gb' },
        { iata: 'BHX', name: 'Birmingham Airport', city: 'Birmingham', country: 'United Kingdom', countryCode: 'gb' },
        { iata: 'GLA', name: 'Glasgow Airport', city: 'Glasgow', country: 'United Kingdom', countryCode: 'gb' },
        { iata: 'EDI', name: 'Edinburgh Airport', city: 'Edinburgh', country: 'United Kingdom', countryCode: 'gb' },
        { iata: 'JFK', name: 'John F. Kennedy Airport', city: 'New York', country: 'USA', countryCode: 'us' },
        { iata: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'UAE', countryCode: 'ae' },
        { iata: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'France', countryCode: 'fr' },
        { iata: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', countryCode: 'de' },
        { iata: 'AMS', name: 'Schiphol Airport', city: 'Amsterdam', country: 'Netherlands', countryCode: 'nl' },
        { iata: 'SIN', name: 'Changi Airport', city: 'Singapore', country: 'Singapore', countryCode: 'sg' },
        { iata: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', countryCode: 'th' },
        { iata: 'DEL', name: 'Indira Gandhi Intl', city: 'Delhi', country: 'India', countryCode: 'in' },
        { iata: 'SYD', name: 'Sydney Airport', city: 'Sydney', country: 'Australia', countryCode: 'au' }
    ];
}

// Airport search functionality
function initAirportSearch(inputId, dropdownId, hiddenId) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    const hidden = document.getElementById(hiddenId);
    
    input.addEventListener('click', () => {
        showAirportSuggestions('', dropdown, input, hidden);
    });
    
    input.addEventListener('input', (e) => {
        showAirportSuggestions(e.target.value, dropdown, input, hidden);
    });
    
    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('active');
        }
    });
}

function showAirportSuggestions(searchTerm, dropdown, input, hidden) {
    const filtered = airportsDatabase.filter(apt => 
        apt.iata.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.city.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 15);
    
    if (filtered.length === 0) {
        dropdown.innerHTML = '<div class="dropdown-item">No airports found</div>';
        dropdown.classList.add('active');
        return;
    }
    
    dropdown.innerHTML = filtered.map(apt => `
        <div class="dropdown-item" data-iata="${apt.iata}" data-name="${apt.name}" data-country="${apt.countryCode}">
            <img class="flag-icon" src="https://flagcdn.com/w40/${apt.countryCode}.png" alt="${apt.country}">
            <div>
                <strong>${apt.iata}</strong> - ${apt.name}<br>
                <small>${apt.city}, ${apt.country}</small>
            </div>
        </div>
    `).join('');
    
    dropdown.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', () => {
            const iata = item.dataset.iata;
            const name = item.dataset.name;
            input.value = `${iata} - ${name}`;
            hidden.value = iata;
            dropdown.classList.remove('active');
        });
    });
    
    dropdown.classList.add('active');
}

// Generate flight results
function generateFlightResults(from, to, adults, children, infants) {
    const airlines = [
        { name: 'Emirates', logo: 'https://1000logos.net/wp-content/uploads/2018/05/Emirates-Logo.png', price: 450 },
        { name: 'Qatar Airways', logo: 'https://1000logos.net/wp-content/uploads/2018/05/Qatar-Airways-Logo.png', price: 480 },
        { name: 'British Airways', logo: 'https://1000logos.net/wp-content/uploads/2018/10/British-Airways-Logo.png', price: 520 },
        { name: 'Turkish Airlines', logo: 'https://1000logos.net/wp-content/uploads/2021/10/Turkish-Airlines-Logo.png', price: 490 },
        { name: 'Etihad Airways', logo: 'https://1000logos.net/wp-content/uploads/2021/08/Etihad-Airways-Logo.png', price: 470 }
    ];
    
    const results = [];
    for (let i = 0; i < 8; i++) {
        const airline = airlines[i % airlines.length];
        const basePrice = airline.price + (adults * 10) + (children * 5);
        const priceVariation = Math.floor(Math.random() * 100) - 50;
        const finalPrice = Math.max(200, basePrice + priceVariation);
        
        results.push({
            airline: airline.name,
            logo: airline.logo,
            departure: `${10 + Math.floor(Math.random() * 8)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
            arrival: `${14 + Math.floor(Math.random() * 8)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
            duration: `${3 + Math.floor(Math.random() * 6)}h ${Math.floor(Math.random() * 60)}m`,
            stops: Math.random() > 0.7 ? '1 stop' : 'Direct',
            price: finalPrice
        });
    }
    return results;
}

// Display flight results
function displayFlightResults(results, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '<h3 style="margin-bottom: 1rem;">✈️ Available Flights</h3>';
    
    results.forEach(flight => {
        const flightCard = document.createElement('div');
        flightCard.className = 'flight-card';
        flightCard.innerHTML = `
            <div class="airline-info">
                <img src="${flight.logo}" alt="${flight.airline}" class="airline-logo" onerror="this.src='https://via.placeholder.com/50'">
                <strong>${flight.airline}</strong>
            </div>
            <div class="flight-details">
                <div class="flight-times">
                    <span>🛫 ${flight.departure}</span>
                    <span>→</span>
                    <span>🛬 ${flight.arrival}</span>
                    <span>⏱️ ${flight.duration}</span>
                    <span>🔄 ${flight.stops}</span>
                </div>
            </div>
            <div class="flight-price">£${flight.price}</div>
            <button class="whatsapp-book-btn" data-price="${flight.price}" data-airline="${flight.airline}">
                <i class="fab fa-whatsapp"></i> Book via WhatsApp
            </button>
        `;
        container.appendChild(flightCard);
    });
    
    document.querySelectorAll('.whatsapp-book-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const message = `Hi FareNest Travels, I'm interested in booking a ${btn.dataset.airline} flight priced at £${btn.dataset.price}. Please help me with the booking.`;
            window.open(`https://wa.me/447988515953?text=${encodeURIComponent(message)}`, '_blank');
        });
    });
}

// Mobile menu toggle
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navbar = document.querySelector('.navbar');
    
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            navbar.classList.toggle('active');
        });
    }
}

// Smooth scroll
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                if (window.innerWidth <= 768) {
                    document.querySelector('.navbar').classList.remove('active');
                }
            }
        });
    });
}

// Active navigation highlighting
function initActiveNav() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// Contact form handling
function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('contactStatus');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            status.innerHTML = '<p style="color: green;">✓ Message sent! We\'ll get back to you soon.</p>';
            form.reset();
            
            setTimeout(() => {
                status.innerHTML = '';
            }, 5000);
        });
    }
}

// Flight search form handling
function initFlightSearch() {
    const form = document.getElementById('flightSearchForm');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const fromCode = document.getElementById('fromAirportCode').value;
            const toCode = document.getElementById('toAirportCode').value;
            const departureDate = document.getElementById('departureDate').value;
            const returnDate = document.getElementById('returnDate').value;
            const adults = document.getElementById('adults').value;
            const children = document.getElementById('children').value;
            const infants = document.getElementById('infants').value;
            const fullName = document.getElementById('fullName').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            
            if (!fromCode || !toCode) {
                alert('Please select both departure and arrival airports');
                return;
            }
            
            if (!departureDate || !returnDate) {
                alert('Please select both departure and return dates');
                return;
            }
            
            if (!fullName || !email || !phone) {
                alert('Please fill in all personal details');
                return;
            }
            
            const results = generateFlightResults(fromCode, toCode, parseInt(adults), parseInt(children), parseInt(infants));
            displayFlightResults(results, 'flightResults');
            
            document.getElementById('flightResults').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// WhatsApp floating button
function initWhatsAppFloat() {
    const whatsappBtn = document.getElementById('whatsappFloat');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            window.open('https://wa.me/447988515953?text=Hi%2C%20I%27m%20interested%20in%20booking%20a%20flight', '_blank');
        });
    }
}

// Header CTA button
function initHeaderCTA() {
    const ctaBtn = document.getElementById('ctaQuoteBtn');
    if (ctaBtn) {
        ctaBtn.addEventListener('click', () => {
            document.getElementById('flights').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// Hero scroll button
function initHeroScroll() {
    const scrollBtn = document.getElementById('scrollToFormBtn');
    if (scrollBtn) {
        scrollBtn.addEventListener('click', () => {
            document.getElementById('flights').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    await loadAirports();
    initAirportSearch('fromAirportInput', 'fromDropdown', 'fromAirportCode');
    initAirportSearch('toAirportInput', 'toDropdown', 'toAirportCode');
    initMobileMenu();
    initSmoothScroll();
    initActiveNav();
    initContactForm();
    initFlightSearch();
    initWhatsAppFloat();
    initHeaderCTA();
    initHeroScroll();
});