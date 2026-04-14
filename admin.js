// Validate Authenticated
if (localStorage.getItem('adminAuth') !== 'true') {
    window.location.href = 'admin-login.html';
}

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.setItem('adminAuth', 'false');
    localStorage.removeItem('adminToken');
    window.location.href = 'admin-login.html';
});

// Navigation Toggle
document.querySelectorAll('#sidebar-menu a[data-target]').forEach(link => {
    link.addEventListener('click', (e) => {
        document.querySelectorAll('#sidebar-menu a').forEach(a => a.classList.remove('active'));
        e.target.classList.add('active');
        const target = e.target.getAttribute('data-target');

        document.querySelectorAll('.section-card').forEach(s => s.classList.remove('active'));
        document.getElementById(target).classList.add('active');
    });
});

async function renderDashboard() {
    const trips = await getTrips();
    const bookings = await getBookings();
    const items = await getMarketplace();
    const heroes = await getHeroImages();
    const reviews = await getReviews();
    const currentLogo = await getSiteConfig('logo');

    const logoPreview = document.getElementById('currentLogoPreview');
    if (currentLogo && logoPreview) logoPreview.src = currentLogo;

    // Bind Content Form Values Natively
    document.getElementById('cfgHeroTitle').value = await getSiteConfig('heroTitle') || 'Experience The Magic of Kashmir';
    document.getElementById('cfgHeroSub').value = await getSiteConfig('heroSub') || 'Journey to paradise on earth with customized tours of Dal Lake, Gulmarg, Pahalgam, and more.';
    document.getElementById('cfgAboutTitle').value = await getSiteConfig('aboutTitle') || 'Welcome to Chinar Charms';
    document.getElementById('cfgAboutText').value = await getSiteConfig('aboutText') || 'We are a premier travel agency based in the heart of Kashmir. Our mission is to provide you with an unforgettable experience of the snow-capped mountains, crystal clear lakes, and the vibrant culture of our heaven on earth.';
    document.getElementById('cfgPhone').value = await getSiteConfig('phone') || '7780998217';
    document.getElementById('cfgEmail').value = await getSiteConfig('email') || 'adnankhurshidbhat12@gmail.com';
    document.getElementById('cfgAddress').value = await getSiteConfig('address') || 'Srinagar, Kashmir';

    document.getElementById('stat-trips').innerText = trips.length;
    document.getElementById('stat-bookings').innerText = bookings.filter(b => b.status === 'Pending').length;
    document.getElementById('stat-items').innerText = items.length;

    // Render Hero Images
    const hBody = document.getElementById('heroTableBody');
    hBody.innerHTML = '';
    heroes.forEach(h => {
        hBody.innerHTML += `
            <tr>
                <td><img src="${h.url}" class="table-img" style="width: 150px; height: auto;" loading="lazy"></td>
                <td><button class="btn btn-small" onclick="deleteHeroImage('${h.id}')" style="background:#EF4444">Delete</button></td>
            </tr>`;
    });

    // Render Trips
    const tBody = document.getElementById('tripsTableBody');
    tBody.innerHTML = '';
    trips.forEach(t => {
        tBody.innerHTML += `
            <tr>
                <td><img src="${t.image}" class="table-img" loading="lazy"></td>
                <td>${t.title}</td>
                <td>₹${t.price}</td>
                <td>${t.maxPeople}</td>
                <td>${t.hotels}</td>
                <td><button class="btn btn-small" onclick="deleteTrip('${t.id}')" style="background:#EF4444">Delete</button></td>
            </tr>`;
    });

    // Render Bookings
    const bBody = document.getElementById('bookingsTableBody');
    bBody.innerHTML = '';
    bookings.forEach(b => {
        bBody.innerHTML += `
            <tr>
                <td>${b.id.substring(0, 6)}</td>
                <td>${b.customer}</td>
                <td>${b.tripTitle}</td>
                <td>${b.peopleCount}</td>
                <td>${b.date}</td>
                <td><span class="badge ${b.status.toLowerCase()}">${b.status}</span></td>
                <td>
                    ${b.status === 'Pending' ? `<button class="btn btn-small btn-success" onclick="acceptBooking('${b.id}')">Accept</button>` : 'Completed'}
                </td>
            </tr>`;
    });

    // Render Marketplace
    const mBody = document.getElementById('itemsTableBody');
    mBody.innerHTML = '';
    items.forEach(i => {
        mBody.innerHTML += `
            <tr>
                <td><img src="${i.image}" class="table-img" loading="lazy"></td>
                <td>${i.name}</td>
                <td><span class="badge" style="background:var(--secondary);">${i.category || 'General'}</span></td>
                <td>₹${i.price}</td>
                <td><span class="badge" style="background:#4a4a4a;">${i.stock} in stock</span></td>
                <td><button class="btn btn-small" onclick="deleteItem('${i.id}')" style="background:#EF4444">Delete</button></td>
            </tr>`;
    });

    // Render Reviews
    const rBody = document.getElementById('reviewsTableBody');
    if (rBody) {
        rBody.innerHTML = '';
        reviews.forEach(r => {
            rBody.innerHTML += `
                <tr>
                    <td><img src="${r.image || 'assets/logo.webp'}" class="table-img" loading="lazy" style="border-radius:50%"></td>
                    <td>${r.name}</td>
                    <td>${r.stars} Stars</td>
                    <td><p style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${r.text}</p></td>
                    <td><button class="btn btn-small" onclick="deleteReview('${r.id}')" style="background:#EF4444">Delete</button></td>
                </tr>`;
        });
    }
}

// Add Hero Form
const heroFormContainer = document.getElementById('heroFormContainer');
document.getElementById('addHeroBtn').addEventListener('click', () => heroFormContainer.classList.add('active'));
document.getElementById('cancelHeroBtn').addEventListener('click', () => heroFormContainer.classList.remove('active'));

document.getElementById('heroForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const processHero = async (imageUrl) => {
        if (!imageUrl) return alert("Please provide an Image URL or upload a file!");
        await addHeroImage(imageUrl);
        document.getElementById('heroForm').reset();
        heroFormContainer.classList.remove('active');
        renderDashboard();
    };

    const fileInput = document.getElementById('heroImageFile');
    const urlInput = document.getElementById('heroImage').value;

    if (fileInput && fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => processHero(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        processHero(urlInput);
    }
});


// Add Trip Form
const tripFormContainer = document.getElementById('tripFormContainer');
document.getElementById('addTripBtn').addEventListener('click', () => tripFormContainer.classList.add('active'));
document.getElementById('cancelTripBtn').addEventListener('click', () => tripFormContainer.classList.remove('active'));

document.getElementById('tripForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const processTrip = async (imageUrl) => {
        if (!imageUrl) return alert("Please provide an Image URL or upload a file!");
        await addTrip({
            title: document.getElementById('tripTitle').value,
            image: imageUrl,
            desc: document.getElementById('tripDesc').value,
            hotels: document.getElementById('tripHotels').value,
            maxPeople: parseInt(document.getElementById('tripPeople').value),
            price: parseInt(document.getElementById('tripPrice').value)
        });
        document.getElementById('tripForm').reset();
        tripFormContainer.classList.remove('active');
        renderDashboard();
    };

    const fileInput = document.getElementById('tripImageFile');
    const urlInput = document.getElementById('tripImage').value;

    if (fileInput && fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => processTrip(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        processTrip(urlInput);
    }
});

// Add Item Form
const itemFormContainer = document.getElementById('itemFormContainer');
document.getElementById('addItemBtn').addEventListener('click', () => itemFormContainer.classList.add('active'));
document.getElementById('cancelItemBtn').addEventListener('click', () => itemFormContainer.classList.remove('active'));

document.getElementById('itemForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const processItem = async (imageUrl) => {
        if (!imageUrl) return alert("Please provide an Image URL or upload a file!");
        await addItem({
            name: document.getElementById('itemName').value,
            category: document.getElementById('itemCategory').value,
            image: imageUrl,
            price: parseInt(document.getElementById('itemPrice').value),
            stock: parseInt(document.getElementById('itemStock').value)
        });
        document.getElementById('itemForm').reset();
        itemFormContainer.classList.remove('active');
        renderDashboard();
    };

    const fileInput = document.getElementById('itemImageFile');
    const urlInput = document.getElementById('itemImage').value;

    if (fileInput && fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => processItem(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        processItem(urlInput);
    }
});

// Add Review Form
const reviewFormContainer = document.getElementById('reviewFormContainer');
if (reviewFormContainer) {
    document.getElementById('addReviewBtn').addEventListener('click', () => reviewFormContainer.classList.add('active'));
    document.getElementById('cancelReviewBtn').addEventListener('click', () => reviewFormContainer.classList.remove('active'));

    document.getElementById('reviewForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const processReview = async (imageUrl) => {
            await addReview({
                name: document.getElementById('reviewName').value,
                image: imageUrl || '',
                text: document.getElementById('reviewText').value,
                stars: parseInt(document.getElementById('reviewStars').value)
            });
            document.getElementById('reviewForm').reset();
            reviewFormContainer.classList.remove('active');
            renderDashboard();
        };

        const fileInput = document.getElementById('reviewImageFile');
        const urlInput = document.getElementById('reviewImage').value;

        if (fileInput && fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => processReview(e.target.result);
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            processReview(urlInput);
        }
    });
}

// Update Logo Form
document.getElementById('logoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const processLogo = async (imageUrl) => {
        if (!imageUrl) return alert("Please provide an Image URL or upload a file!");
        await setSiteConfig('logo', imageUrl);
        alert("Logo updated successfully! Refresh the main storefront to see changes globally.");
        document.getElementById('logoForm').reset();
        renderDashboard();
    };

    const fileInput = document.getElementById('logoImageFile');
    const urlInput = document.getElementById('logoImageUrl').value;

    if (fileInput && fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => processLogo(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        processLogo(urlInput);
    }
});

// Update Text Content Form
document.getElementById('contentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.innerText = "Saving to Cloud...";

    try {
        await setSiteConfig('heroTitle', document.getElementById('cfgHeroTitle').value);
        await setSiteConfig('heroSub', document.getElementById('cfgHeroSub').value);
        await setSiteConfig('aboutTitle', document.getElementById('cfgAboutTitle').value);
        await setSiteConfig('aboutText', document.getElementById('cfgAboutText').value);
        await setSiteConfig('phone', document.getElementById('cfgPhone').value);
        await setSiteConfig('email', document.getElementById('cfgEmail').value);
        await setSiteConfig('address', document.getElementById('cfgAddress').value);
        alert("Website Text Content fully synchronized and updated successfully!");
    } catch (err) {
        console.error(err);
        alert("Failed to synchronize parameters remotely.");
    }
    btn.innerText = "Save Global Content";
});

// Remote Operations hooks
window.deleteHeroImage = async (id) => {
    await removeHeroImage(id);
    renderDashboard();
};

window.deleteTrip = async (id) => {
    await removeTrip(id);
    renderDashboard();
};

window.deleteItem = async (id) => {
    await removeItem(id);
    renderDashboard();
};

window.acceptBooking = async (id) => {
    await submitBookingStatus(id, 'Accepted');
    renderDashboard();
};

window.deleteReview = async (id) => {
    await removeReview(id);
    renderDashboard();
};

// INITIAL RENDER
renderDashboard();
