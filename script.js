document.addEventListener('DOMContentLoaded', async () => {
    // Mobile Navigation Toggle
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenu) {
        mobileMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const bars = document.querySelectorAll('.bar');
            if (navLinks.classList.contains('active')) {
                bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
                bars[1].style.opacity = '0';
                bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
            } else {
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            }
        });
    }

    // Dynamic Configurations
    const siteLogo = await getSiteConfig('logo');
    if (siteLogo) {
        document.querySelectorAll('.navLogoImg').forEach(img => img.src = siteLogo);
    }

    const hTitle = await getSiteConfig('heroTitle');
    const hSub = await getSiteConfig('heroSub');
    const aTitle = await getSiteConfig('aboutTitle');
    const aText = await getSiteConfig('aboutText');
    const phone = await getSiteConfig('phone');
    const email = await getSiteConfig('email');
    const addr = await getSiteConfig('address');

    if (hTitle && document.getElementById('dyn-hero-title')) document.getElementById('dyn-hero-title').innerText = hTitle;
    if (hSub && document.getElementById('dyn-hero-sub')) document.getElementById('dyn-hero-sub').innerText = hSub;
    if (aTitle && document.getElementById('dyn-about-title')) document.getElementById('dyn-about-title').innerText = aTitle;
    if (aText && document.getElementById('dyn-about-text')) document.getElementById('dyn-about-text').innerText = aText;

    if (addr) document.querySelectorAll('.dyn-address').forEach(el => el.innerText = addr);
    if (email) document.querySelectorAll('.dyn-email').forEach(el => el.innerText = email);

    window.sitePhone = phone || '7780998217'; // Bind global variable for checkout modules
    if (phone) {
        document.querySelectorAll('.dyn-phone').forEach(el => el.innerText = phone);
        const waIcon = document.getElementById('whatsapp-icon');
        if (waIcon) waIcon.href = `https://wa.me/91${phone.replace(/[^0-9]/g, '')}`;
    }

    // Hero Slideshow Logic
    const heroBg = document.querySelector('.hero');
    if (heroBg) {
        const heroImages = await getHeroImages();
        let currentIndex = 0;
        const defaultImage = "assets/hero.png";
        let imagesToDisplay = heroImages.length > 0 ? heroImages.map(hi => hi.url) : [defaultImage];

        heroBg.style.transition = "background-image 1.5s ease-in-out";
        heroBg.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${imagesToDisplay[0]}')`;

        if (imagesToDisplay.length > 1) {
            setInterval(() => {
                currentIndex = (currentIndex + 1) % imagesToDisplay.length;
                heroBg.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${imagesToDisplay[currentIndex]}')`;
            }, 4500);
        }
    }

    // Modal Logic
    const modal = document.getElementById('bookingModal');
    if (modal) {
        document.querySelector('.close-btn').onclick = () => modal.style.display = "none";
        window.onclick = (e) => { if (e.target == modal) modal.style.display = "none"; }

        document.getElementById('bookingForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const trips = await getTrips();
            const tripId = document.getElementById('bookTripId').value;
            const trip = trips.find(t => t.id === tripId);
            const totalAmount = trip ? trip.price * parseInt(document.getElementById('custPeople').value) : 1000;

            modal.style.display = "none";

            initiatePayment(totalAmount, async (utr) => {
                await addBookingReq({
                    status: 'Pending',
                    tripTitle: document.getElementById('bookTripTitle').value,
                    customer: document.getElementById('custName').value,
                    peopleCount: document.getElementById('custPeople').value,
                    date: document.getElementById('custDate').value,
                    paymentRef: utr
                });
                const wText = encodeURIComponent(`Hello Chinar Charms! I just booked a trip.\n\nTrip: ${document.getElementById('bookTripTitle').value}\nName: ${document.getElementById('custName').value}\nPeople: ${document.getElementById('custPeople').value}\nDate: ${document.getElementById('custDate').value}\nUTR: ${utr}\n\nPlease confirm!`);
                alert("Booking submitted successfully! You will now be redirected to WhatsApp to send us your details.");
                document.getElementById('bookingForm').reset();
                window.open(`https://wa.me/91${window.sitePhone}?text=${wText}`, '_blank');
            });
        });
    }

    // Load Trips
    const tripsContainer = document.getElementById('tripsContainer');
    if (tripsContainer) {
        const trips = await getTrips();
        if (trips.length === 0) { tripsContainer.innerHTML = "<p>No trips available right now.</p>"; }

        trips.forEach(t => {
            const card = document.createElement('div');
            card.className = "card hover-scale fade-in-up";
            card.innerHTML = `
                <div class="card-image-wrapper">
                    <img src="${t.image}" loading="lazy">
                </div>
                <div class="card-content">
                    <h3>${t.title}</h3>
                    <p style="margin-bottom:0.8rem; height:45px; overflow:hidden;">${t.desc}</p>
                    <p style="font-size:0.9rem;"><strong>Hotels:</strong> ${t.hotels}</p>
                    <div style="display:flex; justify-content:space-between; margin-top:0.8rem;">
                       <span style="font-size:0.9rem; font-weight:600;">Max: ${t.maxPeople} pax</span>
                       <span style="color:var(--primary); font-weight:700;">₹${t.price}</span>
                    </div>
                    <button class="cta-button" style="width:100%; margin-top:1rem; padding:0.8rem;" onclick="openBooking('${t.id}', '${t.title}')">Book Now</button>
                </div>
            `;
            tripsContainer.appendChild(card);
        });
    }

    // Load Marketplace
    const marketplaceContainer = document.getElementById('marketplaceContainer');
    if (marketplaceContainer) {
        const items = await getMarketplace();
        if (items.length === 0) { marketplaceContainer.innerHTML = "<p>Marketplace is empty right now. Check back soon!</p>"; }

        items.forEach(i => {
            const card = document.createElement('div');
            card.className = "card hover-scale fade-in-up";

            // Stock logic check
            const stockRemaining = i.stock !== undefined ? parseInt(i.stock) : 999;
            const inStock = stockRemaining > 0;
            const btnHtml = inStock
                ? `<button class="cta-button" style="width:100%; padding:0.8rem" onclick="buyMarketplaceItem(${i.price}, '${i.id}', '${i.name.replace(/'/g, "\\'")}')">Buy Now</button>`
                : `<button class="cta-button" style="width:100%; padding:0.8rem; background:#6b7280; border-color:#6b7280; cursor:not-allowed;" disabled>Out of Stock</button>`;
            const stockLabel = i.stock !== undefined ? `<p style="font-size:0.9rem; color:#4a4a4a; margin-bottom:1rem; font-weight:bold;">Stock: ${stockRemaining} left</p>` : '';

            const categoryBadge = i.category ? `<span class="badge" style="background:var(--secondary); color:white; padding:4px 10px; border-radius:12px; font-size:0.8rem; display:inline-block; margin-bottom:0.5rem;">${i.category}</span>` : '';

            card.innerHTML = `
                <div class="card-image-wrapper">
                    <img src="${i.image}" loading="lazy" style="height: 250px; object-fit: cover;">
                </div>
                <div class="card-content" style="text-align: center;">
                    ${categoryBadge}
                    <h3 style="margin-top:0.5rem;">${i.name}</h3>
                    <h2 style="color:var(--primary); margin:1rem 0 0.2rem 0;">₹${i.price}</h2>
                    ${stockLabel}
                    ${btnHtml}
                </div>
            `;
            marketplaceContainer.appendChild(card);
        });
    }

    // Load Reviews
    const reviewsContainer = document.getElementById('reviewsContainer');
    if (reviewsContainer) {
        const reviews = await getReviews();
        if (reviews.length === 0) { reviewsContainer.innerHTML = "<p style='text-align: center; grid-column: 1 / -1; color: var(--text-light);'>No reviews available at the moment.</p>"; }
        else { reviewsContainer.innerHTML = ""; }

        reviews.forEach(r => {
            const card = document.createElement('div');
            card.className = "review-card fade-in-up";
            
            const targetStars = parseInt(r.stars) || 5;
            let starsHtml = "";
            for(let i=0; i<targetStars; i++) starsHtml += "★";
            
            card.innerHTML = `
                <div class="review-quote">"</div>
                <div class="review-header">
                    <img src="${r.image || 'assets/logo.webp'}" class="review-avatar" loading="lazy" alt="${r.name}">
                    <div>
                        <div class="review-name">${r.name}</div>
                        <div class="review-stars">${starsHtml}</div>
                    </div>
                </div>
                <p class="review-text">${r.text}</p>
            `;
            reviewsContainer.appendChild(card);
        });
    }

    // Sticky Navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 8px 32px 0 rgba(31, 38, 135, 0.2)';
            navbar.style.background = 'rgba(255, 255, 255, 0.85)';
        } else {
            navbar.style.boxShadow = '0 8px 32px 0 rgba(31, 38, 135, 0.15)';
            navbar.style.background = 'rgba(255, 255, 255, 0.75)';
        }
    });

    // Intersection Observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('appear'); }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
});

window.openBooking = (id, title) => {
    document.getElementById('bookTripId').value = id;
    document.getElementById('bookTripTitle').value = title;
    document.getElementById('bookingModal').style.display = "flex";
};

window.buyMarketplaceItem = (price, id, name) => {
    initiatePayment(price, async (utr) => {
        await decrementStock(id);
        const wText = encodeURIComponent(`Hello Chinar Charms! I just purchased an item from the marketplace.\n\nItem: ${name}\nAmount Paid: ₹${price}\nUTR: ${utr}\n\nPlease let me know the shipping details!`);
        alert('Payment Complete! (UTR: ' + utr + '). Redirecting to WhatsApp to complete your order...');
        window.open(`https://wa.me/91${window.sitePhone}?text=${wText}`, '_blank');
        location.reload();
    });
};

function initiatePayment(amount, onSuccess) {
    const overlay = document.createElement('div');
    overlay.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); z-index:9999; display:flex; justify-content:center; align-items:center;";
    overlay.innerHTML = `
        <div style="background:white; padding:2rem; border-radius:12px; width:90%; max-width:400px; text-align:center; box-shadow:0 10px 25px rgba(0,0,0,0.5);">
            <div style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 1rem;">
                <h2 style="color:#1a1a1a; margin:0;">Pay via Mobile / UPI</h2>
                <span style="font-size:1.5rem; cursor:pointer;" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
            </div>
            <p style="font-size:1.1rem; margin-bottom:1rem; color:#4a4a4a;">Amount to pay: <strong style="color:var(--primary); font-size:1.4rem;">₹${amount}</strong></p>
            
            <div style="background:#f3f4f6; padding:1.5rem; border-radius:8px; margin-bottom:1.5rem; border:1px solid #e5e7eb;">
                <p style="font-weight:bold; margin-bottom:0.5rem; color:#374151;">Send payment to:</p>
                <h3 style="color:var(--secondary); letter-spacing:2px; font-size:1.8rem; margin-bottom:1rem;">${window.sitePhone}</h3>
                <a href="upi://pay?pa=${window.sitePhone}@upi&pn=Chinar%20Charms&am=${amount}&cu=INR" style="display:block; background:#1E3A8A; color:white; padding:0.8rem; border-radius:6px; text-decoration:none; font-weight:bold; box-shadow:0 4px 6px rgba(0,0,0,0.1);">Open UPI App (Mobile Only)</a>
                <p style="font-size:0.85rem; color:#6b7280; margin-top:0.5rem;">Or transfer manually via GPay/PhonePe to the number above.</p>
            </div>

            <div style="text-align:left; margin-bottom:1.5rem;">
                <label style="display:block; margin-bottom:0.5rem; font-weight:bold; color:#374151;">Enter Transaction ID (UTR)</label>
                <input type="text" id="utrInput" placeholder="e.g. 123456789012" style="width:100%; padding:0.8rem; border:1px solid #ccc; border-radius:6px;" required>
            </div>
            
            <button id="verifyBtn" style="background:#10B981; color:white; border:none; padding:1rem; width:100%; border-radius:6px; font-weight:bold; cursor:pointer; font-size:1.1rem; transition:0.3s; box-shadow:0 4px 6px rgba(16, 185, 129, 0.3);">Submit Payment Details</button>
            <p id="payStatus" style="margin-top:1rem; color:#4a4a4a; display:none;"></p>
        </div>
    `;
    document.body.appendChild(overlay);

    const verifyBtn = document.getElementById('verifyBtn');
    const utrInput = document.getElementById('utrInput');

    verifyBtn.onclick = () => {
        if (!utrInput.value.trim()) {
            alert("Please enter the Transaction ID to verify your payment.");
            return;
        }

        verifyBtn.style.display = 'none';
        const st = document.getElementById('payStatus');
        st.style.display = 'block';
        st.innerText = "Saving Transaction Details...";

        setTimeout(() => {
            st.style.color = "#10B981";
            st.style.fontWeight = "bold";
            st.innerText = "Payment Details Saved! Proceeding...";

            setTimeout(() => {
                document.body.removeChild(overlay);
                onSuccess(utrInput.value.trim()); // Pass the UTR code back to the form handling
            }, 1000);
        }, 1000);
    }
}
