STAYNEST - SIMPLE FIREBASE HOSTEL BOOKING WEBSITE

WHAT'S INCLUDED
- Animated student sign up and login form (same user-supplied SVG/GSAP animation in both modes) using Firebase Authentication
- Clear Create account switch under the form; registration asks for full name, email and password
- Room selection: Single / Double
- AC or Normal room, attached/shared bathroom
- Breakfast, lunch and dinner options
- Automatic estimated price calculation
- Booking requests saved in Cloud Firestore
- Admin dashboard with live booking requests
- Admin approve/reject actions
- Student booking status updates live

SETUP
1. Create a Firebase project: https://console.firebase.google.com
2. Add a Web App in Project settings and copy its Firebase config.
3. The supplied animated form is used for both Login and Create account; GSAP is loaded from its CDN.
4. Login and registration use the same Firebase project/configuration as the original StayNest version.
5. Open js/firebase-config.js and replace all PASTE_* values.
6. Change ADMIN_EMAIL in js/firebase-config.js to the admin email you will use.
7. In firestore.rules, replace admin@example.com with that same admin email.
8. In Firebase Authentication > Sign-in method, enable Email/Password.
9. In Firestore Database, create a database and publish firestore.rules.
10. Create the admin account by registering once with the exact admin email.
   The app identifies the admin by the configured email. Do not share that account.
11. Run the folder using a local web server (VS Code Live Server is fine).
   Do not open index.html directly as a file.

IMPORTANT
- This is a small starter project, not a production-ready hostel platform.
- Set real room/meal prices in js/app.js under the `prices` object.
- The displayed price is an estimate; connect a payment provider separately if you need online payments.
- For a real hostel, add room inventory/capacity checks before accepting bookings.
- Firebase email/password accounts should be verified and admin access should ideally use Firebase custom claims for production.
