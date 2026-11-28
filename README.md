# GrainLedger — Grain Business Management System

A responsive front-end prototype for the SE1001 Introduction to Software Engineering project.

## Features
- Customer creation, search, customer classification and eligible temporary-customer archiving.
- Grain type and dated rate management.
- Grain Given, Grain Received, Cash Received and Cash Given transaction entry.
- Transaction value calculation and stored applied-rate snapshot.
- Customer ledger with date/type filters and calculated running balances.
- Dashboard summary and local audit events.
- Browser Local Storage persistence.
- Responsive layout for desktop and mobile.

## Run locally
1. Download and extract the project folder.
2. Open the folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The app opens in your browser. Data is saved in that browser's Local Storage.

You can also use a local static web server. Because the JavaScript uses ES modules, do not open `index.html` directly using a `file://` URL.

## Demo data
The first launch includes clearly labelled fictional demonstration records: 12 sample customers, 4 grain types, and 28 sample transactions. Use **Reset demo data** in the sidebar to restore these records. Use **Reset demo data** in the sidebar to restore the original sample data.

## Important academic prototype limitations
- This is a client-side academic prototype. Local Storage is not a secure production database.
- The balance sign convention is explicitly provisional: Grain Given and Cash Given increase the debit balance; Grain Received and Cash Received decrease it. Confirm the convention with the business owner before real accounting use.
- The UI does not implement secure server-side authentication or real role-based authorization.
- Posted transactions are not editable or deletable. A production system should implement authorized compensating corrections with a reason and audit trail.
- Audit events are stored locally and are not tamper-proof.
- Data exists only in the current browser profile/device; there is no cloud synchronization or backup service.

## Suggested GitHub Pages deployment
1. Create a GitHub repository and upload all project files, preserving the `css` and `js` folders.
2. Open repository **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish and copy the public URL.

## Project structure
```text
GrainLedger/
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── app.js
    ├── ledger.js
    └── storage.js
```
