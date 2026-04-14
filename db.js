window.firebaseConfig = {
    apiKey: "AIzaSyBlUfPN4ceFKzLUxH5mpaQmOchL1Mzpq_E",
    authDomain: "chinarcharms.firebaseapp.com",
    projectId: "chinarcharms",
    storageBucket: "chinarcharms.firebasestorage.app",
    messagingSenderId: "326367053095",
    appId: "1:326367053095:web:84f421c69a4cef044e5502"
};

window.isFirebaseReady = false;
window.db = null;

if (window.firebaseConfig.apiKey !== "YOUR_API_KEY_HERE") {
    try {
        firebase.initializeApp(window.firebaseConfig);
        window.db = firebase.firestore();
        window.isFirebaseReady = true;
        console.log("Firebase initialized successfully. Running on Cloud Backend.");
    } catch (e) {
        console.error("Firebase config error:", e);
    }
} else {
    console.warn("Firebase not configured. Running gracefully on LocalStorage Fallback.");
}

// --- HERO IMAGES API ---
window.getHeroImages = async function () {
    if (!window.isFirebaseReady) return JSON.parse(localStorage.getItem('heroImages') || '[]');
    const snap = await window.db.collection('heroImages').get();
    return snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
window.addHeroImage = async function (imgUrl) {
    const imgObj = { url: imgUrl };
    if (!window.isFirebaseReady) {
        const imgs = JSON.parse(localStorage.getItem('heroImages') || '[]');
        imgObj.id = Date.now().toString();
        imgs.push(imgObj);
        localStorage.setItem('heroImages', JSON.stringify(imgs));
        return imgObj.id;
    } else {
        const docRef = await window.db.collection('heroImages').add(imgObj);
        return docRef.id;
    }
}
window.removeHeroImage = async function (id) {
    if (!window.isFirebaseReady) {
        let imgs = JSON.parse(localStorage.getItem('heroImages') || '[]');
        imgs = imgs.filter(i => i.id !== id);
        localStorage.setItem('heroImages', JSON.stringify(imgs));
    } else {
        await window.db.collection('heroImages').doc(id).delete();
    }
}

// --- TRIPS API ---
window.getTrips = async function () {
    if (!window.isFirebaseReady) return JSON.parse(localStorage.getItem('trips') || '[]');
    const snap = await window.db.collection('trips').get();
    return snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
window.addTrip = async function (trip) {
    if (!window.isFirebaseReady) {
        const trips = JSON.parse(localStorage.getItem('trips') || '[]');
        trip.id = Date.now().toString();
        trips.push(trip);
        localStorage.setItem('trips', JSON.stringify(trips));
        return trip.id;
    } else {
        const docRef = await window.db.collection('trips').add(trip);
        return docRef.id;
    }
}
window.removeTrip = async function (id) {
    if (!window.isFirebaseReady) {
        let trips = JSON.parse(localStorage.getItem('trips') || '[]');
        trips = trips.filter(t => t.id !== id);
        localStorage.setItem('trips', JSON.stringify(trips));
    } else {
        await window.db.collection('trips').doc(id).delete();
    }
}

// --- MARKETPLACE API ---
window.getMarketplace = async function () {
    if (!window.isFirebaseReady) return JSON.parse(localStorage.getItem('marketplace') || '[]');
    const snap = await window.db.collection('marketplace').get();
    return snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
window.addItem = async function (item) {
    if (!window.isFirebaseReady) {
        const items = JSON.parse(localStorage.getItem('marketplace') || '[]');
        item.id = Date.now().toString();
        items.push(item);
        localStorage.setItem('marketplace', JSON.stringify(items));
        return item.id;
    } else {
        const docRef = await window.db.collection('marketplace').add(item);
        return docRef.id;
    }
}
window.removeItem = async function (id) {
    if (!window.isFirebaseReady) {
        let items = JSON.parse(localStorage.getItem('marketplace') || '[]');
        items = items.filter(i => i.id !== id);
        localStorage.setItem('marketplace', JSON.stringify(items));
    } else {
        await window.db.collection('marketplace').doc(id).delete();
    }
}
window.decrementStock = async function (id) {
    // Only locally simulate stock reduction for mock since Firebase needs robust transactions
    if (!window.isFirebaseReady) {
        let items = JSON.parse(localStorage.getItem('marketplace') || '[]');
        const idx = items.findIndex(i => i.id === id);
        if (idx !== -1 && items[idx].stock > 0) {
            items[idx].stock -= 1;
            localStorage.setItem('marketplace', JSON.stringify(items));
        }
    }
}

// --- BOOKINGS API ---
window.getBookings = async function () {
    if (!window.isFirebaseReady) return JSON.parse(localStorage.getItem('bookings') || '[]');
    const snap = await window.db.collection('bookings').get();
    return snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
window.addBookingReq = async function (booking) {
    if (!window.isFirebaseReady) {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        booking.id = Math.random().toString(36).substr(2, 9);
        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        return booking.id;
    } else {
        const docRef = await window.db.collection('bookings').add(booking);
        return docRef.id;
    }
}
window.submitBookingStatus = async function (id, newStatus) {
    if (!window.isFirebaseReady) {
        let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const b = bookings.find(x => x.id === id);
        if (b) b.status = newStatus;
        localStorage.setItem('bookings', JSON.stringify(bookings));
    } else {
        await window.db.collection('bookings').doc(id).update({ status: newStatus });
    }
}

// --- SITE CONFIG API ---
window.getSiteConfig = async function (key) {
    if (!window.isFirebaseReady) {
        const config = JSON.parse(localStorage.getItem('siteConfig') || '{}');
        return config[key];
    } else {
        const docRef = await window.db.collection('siteConfig').doc(key).get();
        if (docRef.exists) return docRef.data().value;
        return null;
    }
}
window.setSiteConfig = async function (key, value) {
    if (!window.isFirebaseReady) {
        try {
            const config = JSON.parse(localStorage.getItem('siteConfig') || '{}');
            config[key] = value;
            localStorage.setItem('siteConfig', JSON.stringify(config));
        } catch (e) {
            alert("Storage Memory Full! The logo image file is too large to save natively. Please paste a remote 'Image URL' instead, or connect the Firebase Database!");
            console.error(e);
        }
    } else {
        await window.db.collection('siteConfig').doc(key).set({ value: value });
    }
}

// --- REVIEWS API ---
window.getReviews = async function () {
    if (!window.isFirebaseReady) return JSON.parse(localStorage.getItem('reviews') || '[]');
    const snap = await window.db.collection('reviews').get();
    return snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
window.addReview = async function (review) {
    if (!window.isFirebaseReady) {
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        review.id = Date.now().toString();
        reviews.push(review);
        localStorage.setItem('reviews', JSON.stringify(reviews));
        return review.id;
    } else {
        const docRef = await window.db.collection('reviews').add(review);
        return docRef.id;
    }
}
window.removeReview = async function (id) {
    if (!window.isFirebaseReady) {
        let reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        reviews = reviews.filter(r => r.id !== id);
        localStorage.setItem('reviews', JSON.stringify(reviews));
    } else {
        await window.db.collection('reviews').doc(id).delete();
    }
}

