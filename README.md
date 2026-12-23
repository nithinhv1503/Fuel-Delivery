# ⛽ Fuel Delivery Management System

A full-stack web application for on-demand fuel delivery, built using the MERN stack (MongoDB, Express, React, Node.js). 

Customers place orders and follow their status. Drivers accept orders, see a route map and mark them as delivered. Order lists refresh every five seconds.

---

## 🌟 Key Features

- **Multi-Role Dashboards**: Separate screens for customers and drivers, with JWT authentication and role-based API access. The API also supports an admin role, which cannot be chosen at sign-up.
- **Route Map**: Shows the route from the driver to the delivery address. The driver's position is a fixed demo location; live GPS tracking is not built yet.
- **Map Interface**: Built with Leaflet and Leaflet Routing Machine.
- **Dynamic Order Workflows**: Orders move from Pending to Accepted to Delivered.

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, React-Router-DOM, React-Leaflet, Zustand (State Management)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Mongoose

---

## 🚀 Setup & Installation Instructions

Follow these steps to run the complete MERN application on your local machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the Repository
Open your terminal and clone the repository:
```bash
git clone https://github.com/nithinhv1503/Fuel-Delivery.git
cd Fuel-Delivery
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install all required Node.js dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` folder and add the following configuration values:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=your-mongodb-connection-string
   JWT_SECRET=supersecretjwtkey_replace_me_in_production
   ```
   *(Be sure to replace the `MONGO_URI` with your actual local or MongoDB Atlas connection string).*
   
4. Start the backend server:
   ```bash
   node server.js
   ```
   *(Or use `npm run dev` if you have `nodemon` configured in your `package.json`)*. Your backend API should now be running locally on `http://localhost:5000`.

### 3. Frontend Setup
1. Open a **new terminal window** and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install all React and Vite dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```

### 4. Running the App
Once both servers are running:
- Open your browser and navigate to the frontend URL: `http://localhost:5173` (or the port Vite provides in the terminal).
- You can now log into your accounts and experience the full Fuel Delivery lifecycle!
