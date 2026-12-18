ProductHub – MERN E-Commerce Application

ProductHub is a full-stack e-commerce web application built using the MERN stack. It allows customers to browse products, manage their shopping cart, place orders, and view their order history. Administrators can manage products and customer orders through a dedicated dashboard.

Features

Customer Features

- User registration and login
- Secure password hashing
- Browse and view products
- Add and remove products from the shopping cart
- Place orders
- View personal order history

Admin Features

- Admin-only dashboard
- Add, edit, and delete products
- View customer orders
- Update order statuses
- View product and order statistics

Technologies Used

Frontend

- React
- Vite
- React Router
- Axios
- Bootstrap

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

Project Structure

ProductHub/
├── ProductHub-frontend/
│   └── src/
├── ProductHub-backend/
│   ├── middleware/
│   ├── model/
│   └── app.js
└── README.md

Installation and Setup

1. Clone the repository

git clone https://github.com/Harishkv619/ProductHub.git
cd ProductHub

2. Backend Setup

cd ProductHub-backend
npm install

Create a ".env" file inside "ProductHub-backend":

MONGODB_URL=your_mongodb_connection_string
PORT=3000
JWT_SECRET=your_secret_key

Start the backend:

node app.js

3. Frontend Setup

Open another terminal:

cd ProductHub/ProductHub-frontend
npm install
npm run dev

Open the local URL displayed by Vite in your browser.

Database

ProductHub uses MongoDB to store user accounts, product information, and customer orders.

Authentication and Authorization

- Passwords are hashed before being stored.
- JWT is used for authentication.
- Role-based authorization restricts admin operations to administrators.

Future Improvements

- Online payment gateway integration
- Product search and filtering
- Product reviews and ratings
- Improved responsive design

Author

Harish K V

GitHub: https://github.com/Harishkv619

Project Repository

https://github.com/Harishkv619/ProductHub