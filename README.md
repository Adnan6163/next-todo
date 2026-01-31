# 📝 Next.js Todo Application (Admin & User)

Welcome to the Next.js Todo Project! This is a simplified, beginner-friendly codebase designed to help you understand how a modern web app works.

## 🚀 Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Setup Database**:
    - Ensure WAMP/XAMPP is running.
    - Create a database named `my_todo`.
    - Update your `.env` file with your database credentials.
3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
4.  **Open in Browser**: Visit [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Architecture Overview

### 1. Authentication (Security)
- **Middleware (`src/middleware.ts`)**: The gatekeeper. It checks if you're logged in before letting you see the Dashboard or Admin panel.
- **JWT (JSON Web Tokens)**: A secure "digital ID card" stored in your browser cookies to keep you logged in.

### 2. Database (`src/lib/db.ts`)
- We use **MySQL** with a **Connection Pool**. 
- A Pool is like a group of open phone lines to the database, so we don't have to dial the number every single time. It's much faster!

### 3. API Routes (`src/app/api`)
- These are the "waiters" of our app. The frontend (Customer) asks for data, the API (Waiter) gets it from the Database (Kitchen) and brings it back.
- **Admin APIs**: Found in `/api/admin`, these allow managing users and site stats.

---

## 🛠️ Key Features for Beginners

-   **Soft Deletion**: When you delete a user, they aren't gone forever! They are moved to a "Trash" (setting `deleted_at`) and can be restored.
-   **User Blocking**: Admins can block users from logging in by setting `is_blocked` to `1`.
-   **Responsive Design**: The app uses Tailwind CSS to look great on both mobile and desktop.

---

## ❓ How it works (Example: Login)

1.  User enters email/password.
2.  Frontend sends a `POST` request to `/api/auth/login`.
3.  The API hashes the password and compares it with the database.
4.  If it matches, it creates a JWT and saves it as a `Set-Cookie` in your browser.
5.  The browser now sends this cookie with every request, allowing the Middleware to recognize you.

Happy Coding! 🚀
