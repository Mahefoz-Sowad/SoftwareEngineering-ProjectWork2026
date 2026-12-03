const firebaseConfig = {
    apiKey: "AIzaSyDgGDd4gqMqoszCsJ-1a5NUbdw2WPt8Umc",
    authDomain: "softwareengineering-pw2026.firebaseapp.com",
    projectId: "softwareengineering-pw2026",
    storageBucket: "softwareengineering-pw2026.firebasestorage.app",
    messagingSenderId: "512565267869",
    appId: "1:512565267869:web:432726aeebb71edafff374",
    measurementId: "G-3KECGQLP1H"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    const contactStatus = document.getElementById('contactStatus');

    if (contactForm) {
        contactForm.addEventListener('submit', async function (event) {
            event.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            const contactData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value.trim(),
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            try {
                await db.collection("contacts").add(contactData);
                if (contactStatus) {
                    contactStatus.style.color = '';
                    contactStatus.textContent = 'Thank you for contacting us.';
                }
                contactForm.reset();
            } catch (error) {
                console.error("Error writing contact message to database: ", error);
                if (contactStatus) {
                    contactStatus.style.color = '#ef4444';
                    contactStatus.textContent = 'Failed to send message. Please check your connection and try again.';
                }
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }
});