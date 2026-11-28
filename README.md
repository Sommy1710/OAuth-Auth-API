# OAuth Authentication API

A backend authentication API built with **Node.js, Express.js, MongoDB, and Google OAuth 2.0**.

This project was developed as a practical learning project to understand authentication, authorization, OAuth 2.0, JWT (JSON Web Tokens), Passport.js, and how third-party authentication providers can be integrated into a backend application.

The API supports traditional email/password authentication and Google authentication, allowing users to register and log in using either method.

## Table of Contents

- [Project Overview](#project-overview)
- [Technologies Used](#technologies-used)
- [Features](#features)
- [How Authentication Works](#how-authentication-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Google OAuth Configuration](#google-oauth-configuration)
- [API Endpoints](#api-endpoints)
- [Testing with Postman](#testing-with-postman)
- [JWT Authentication](#jwt-authentication)
- [Database Structure](#database-structure)
- [Key Concepts Learned](#key-concepts-learned)
- [Future Improvements](#future-improvements)

## Project Overview

The purpose of this project is to build a backend authentication system that supports two authentication methods:

1. **Traditional authentication:** Users can register and log in using their email address and password.
2. **Google OAuth 2.0:** Users can authenticate using their Google accounts without creating or providing a password to this application.

For Google authentication, Passport.js handles the OAuth authentication flow. Once Google successfully verifies a user's identity, the application retrieves or creates the corresponding user record in MongoDB and generates a JWT.

The API also includes a protected endpoint that allows authenticated users to retrieve their account information.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend web framework |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling |
| Passport.js | Authentication middleware |
| passport-google-oauth20 | Google OAuth 2.0 strategy |
| express-session | Session management for OAuth state |
| JSON Web Token (JWT) | API authentication |
| bcrypt | Password hashing |
| dotenv | Environment variable management |
| Postman | API testing |

## Features

### 1. Email and Password Registration

- Users can create accounts using their name, email, and password.
- Passwords are hashed before being stored in MongoDB.
- Email addresses are normalized to lowercase.
- Email uniqueness is enforced.

### 2. Email and Password Login

- Users can log in using their registered email and password.
- The submitted password is compared against the stored hashed password.
- A JWT is generated after successful authentication.

### 3. Google OAuth 2.0 Authentication

- Users can authenticate using their Google accounts.
- Passport.js handles the Google OAuth authentication process.
- Google provides the authenticated user's profile information.
- The application checks whether the Google account already exists.
- If the user does not exist, an account is automatically created.
- If the user already exists with the same Google ID, the existing account is used.
- A JWT is generated after successful Google authentication.

### 4. Automatic Account Creation

The application supports both Google sign-up and Google login through the same authentication flow.

When a user authenticates with Google for the first time, the backend creates their account in MongoDB using their Google profile information.

Users do not need to complete a separate registration form when signing up with Google.

### 5. JWT Authentication

- JWTs are generated after successful authentication.
- Tokens contain the authenticated user's ID.
- Tokens have a configurable expiration period.
- JWTs are used to access protected endpoints.

### 6. Protected Routes

The application includes authentication middleware that:

- Extracts the JWT from the Authorization header.
- Verifies the token using the application's JWT secret.
- Retrieves the authenticated user from MongoDB.
- Attaches the user to the request object.
- Rejects requests with missing, invalid, or expired tokens.

### 7. Authenticated User Endpoint

Authenticated users can retrieve their account information through a protected `/me` endpoint.

## How Authentication Works

### Email and Password Authentication

The traditional authentication flow works as follows:

1. A user submits their registration details.
2. The backend validates the submitted information.
3. The password is hashed using bcrypt.
4. The user is saved in MongoDB.
5. During login, the backend retrieves the user by email.
6. bcrypt compares the submitted password with the stored hash.
7. If the credentials are valid, the backend generates a JWT.
8. The user can use the JWT to access protected routes.

### Google OAuth 2.0 Authentication

The Google OAuth flow works as follows:

1. The user visits the Google authentication endpoint.
2. The backend redirects the user to Google's authentication page.
3. The user selects a Google account and grants the requested permissions.
4. Google redirects the user to the application's callback URL with an authorization code.
5. Passport.js exchanges the authorization code for the necessary Google credentials and profile information.
6. The backend checks MongoDB for an existing user using their Google ID.
7. If the user exists, the existing account is retrieved.
8. If the user does not exist, the backend checks whether the email already belongs to another account.
9. If no conflicting account exists, a new user is created.
10. The backend generates a JWT.
11. The authenticated user's information and JWT are returned in the response.

**Important:** Google handles the user's Google account authentication. The application does not need to collect or store the user's Google password.

## Project Structure

The application uses a modular folder structure to organize its backend functionality.

The general structure is:

```text
Oauth-auth-api/
│
├── config/
│   └── passport.js
│
├── modules/
│   └── auth/
│       ├── user.controller.js
│       ├── user.routes.js
│       └── ...
│
├── middleware/
│   └── auth.middleware.js
│
├── models/
│   └── User.js
│
├── server.js
├── main.js
├── .env
├── .gitignore
└── package.json
```

*Note: This is a documentation overview. Actual filenames and locations may differ depending on the final project structure.*

### Important Files

- **main.js:** Application entry point and environment configuration.
- **server.js:** Configures Express, middleware, sessions, Passport initialization, and application routes.
- **config/passport.js:** Configures the Google OAuth strategy and user authentication logic.
- **modules/auth/:** Contains authentication-related routes and controllers.
- **models/User.js:** Defines the MongoDB user schema.
- **middleware/:** Contains authentication middleware for protecting routes.

## Getting Started

### Prerequisites

Before running the application, ensure you have installed:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas account)
- Git
- Postman
- A Google Cloud account

### 1. Clone the Repository

```bash
git clone (https://github.com/Sommy1710/OAuth-Auth-API.git)
```

Navigate into the project directory:

```bash
cd Oauth-auth-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory of the project.

Add the required environment variables:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

SESSION_SECRET=your_session_secret

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

Replace the placeholder values with your actual configuration.

Never commit your `.env` file or expose your Google client secret, JWT secret, or database credentials.

### 4. Configure Google OAuth

To enable Google authentication:

1. Visit the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a Google Cloud project.
3. Configure the OAuth consent screen.
4. Create an OAuth 2.0 Client ID.
5. Select **Web application** as the application type.
6. Add the following authorized redirect URI:

```text
http://localhost:5000/api/auth/google/callback
```

7. Copy your Google Client ID and Client Secret.
8. Add them to your `.env` file.

The callback URL configured in Google Cloud Console must match the callback URL configured in the application.

### 5. Start the Application

Run the command configured in your `package.json` scripts.

For example, if your project has a development script:

```bash
npm run dev
```

Or, if it has a start script:

```bash
npm start
```

The application runs locally on:

```text
http://localhost:5000
```

The root endpoint can be used to check whether the API is running.

## API Endpoints

Base URL:

```text
http://localhost:5000/api/auth
```

### Authentication Routes

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/register` | Register with email and password | Not required |
| POST | `/login` | Log in with email and password | Not required |
| GET | `/google` | Start Google OAuth authentication | Not required |
| GET | `/google/callback` | Google OAuth callback | Handled by Passport |
| GET | `/google/failed` | Google authentication failure response | Not required |
| GET | `/me` | Retrieve authenticated user information | Required |

### 1. Register

**Endpoint:**

```http
POST /api/auth/register
```

Registers a new user using email and password.

Example request:

```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
}
```

### 2. Login

**Endpoint:**

```http
POST /api/auth/login
```

Authenticates an existing user using their email and password.

Example request:

```json
{
    "email": "john@example.com",
    "password": "Password123"
}
```

On successful authentication, the backend generates a JWT.

### 3. Google OAuth Login and Registration

**Endpoint:**

```http
GET /api/auth/google
```

Open this endpoint in a browser to begin Google authentication.

```text
http://localhost:5000/api/auth/google
```

The user will be redirected to Google's authentication page.

After successful authentication, Google redirects the user to:

```text
http://localhost:5000/api/auth/google/callback
```

The backend then retrieves or creates the user and generates a JWT.

Both Google registration and Google login are handled by this flow.

### 4. Google Authentication Callback

**Endpoint:**

```http
GET /api/auth/google/callback
```

This endpoint receives Google's OAuth callback.

Passport.js processes the callback, retrieves the authenticated user, and passes the user to the application callback controller.

A successful authentication returns a response similar to:

```json
{
    "message": "google authentication successful",
    "token": "YOUR_JWT_TOKEN",
    "user": {
        "id": "USER_ID",
        "name": "John Doe",
        "email": "john@gmail.com",
        "provider": "google"
    }
}
```

### 5. Get Authenticated User

**Endpoint:**

```http
GET /api/auth/me
```

This is a protected endpoint.

It requires a valid JWT in the Authorization header.

Example:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Successful response:

```json
{
    "message": "Authenticated user",
    "user": {
        "id": "USER_ID",
        "name": "John Doe",
        "email": "john@gmail.com",
        "provider": "google"
    }
}
```

Without a valid JWT, the backend rejects the request.

## Testing with Postman

The API can be tested using Postman.

### Testing Email and Password Authentication

1. Send a POST request to `/api/auth/register`.
2. Provide the user's name, email, and password.
3. Send a POST request to `/api/auth/login`.
4. Provide the registered email and password.
5. Copy the JWT returned by the backend.

### Testing Google OAuth

Google OAuth authentication should be initiated through a browser.

1. Start the backend server.
2. Open `http://localhost:5000/api/auth/google` in your browser.
3. Select a Google account.
4. Complete Google's authentication process.
5. Allow Google to redirect you to the backend callback.
6. Copy the JWT returned in the successful authentication response.

### Testing the Protected Endpoint

1. Open Postman.
2. Create a GET request to:

```text
http://localhost:5000/api/auth/me
```

3. Navigate to the Authorization tab.
4. Select **Bearer Token**.
5. Paste the JWT obtained from registration, login, or Google authentication.
6. Send the request.

If the token is valid, the backend returns the authenticated user's information.

## JWT Authentication

JSON Web Tokens are used to authenticate users after they successfully log in.

The application generates a token containing the user's database ID.

Example token generation:

```javascript
jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
);
```

The token is then sent to the client.

For protected routes, the client sends the token through the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The authentication middleware verifies the token and retrieves the associated user from MongoDB.

The configured expiration period is one day (`1d`), meaning the token becomes invalid after 24 hours.

## Database Structure

The application uses MongoDB with Mongoose to manage user records.

A user document follows the general structure below:

```javascript
{
    name: "John Doe",
    email: "john@gmail.com",
    password: null,
    googleId: "GOOGLE_USER_ID",
    provider: "google",
    createdAt: Date,
    updatedAt: Date
}
```

### User Fields

| Field | Description |
|---|---|
| `name` | User's full name |
| `email` | User's email address |
| `password` | Hashed password for local authentication |
| `googleId` | Unique Google account identifier |
| `provider` | Authentication provider: `local` or `google` |
| `createdAt` | Account creation timestamp |
| `updatedAt` | Last account update timestamp |

For Google-only users, the password field can be absent because Google handles their authentication.

The `provider` field identifies the authentication method associated with the account.

## Key Concepts Learned

This project provided practical experience with several important backend development concepts.

### Authentication and Authorization

Understanding how users prove their identities and how protected resources can be restricted to authenticated users.

### OAuth 2.0

Learning how third-party authentication works and how applications can delegate identity verification to providers such as Google.

### Passport.js

Using Passport.js as an authentication middleware and integrating the Google OAuth 2.0 strategy.

### JWT

Generating, signing, verifying, and using JSON Web Tokens to authenticate API requests.

### Password Hashing

Using bcrypt to hash passwords before storing them in the database.

### Express Middleware

Understanding how middleware processes incoming requests and how authentication middleware protects API routes.

### MongoDB and Mongoose

Creating user schemas, storing user information, querying existing accounts, and managing authentication-related data.

### Environment Variables

Using dotenv to manage sensitive configuration values outside the application's source code.

### OAuth Callback Handling

Understanding how authorization codes, redirect URLs, and authentication callbacks work in an OAuth flow.

## Future Improvements

Possible improvements for future versions include:

- Refresh token implementation.
- Logout and token revocation strategies.

## Project Purpose

This is a learning project built to strengthen my backend development skills using Node.js and Express.js.

The main focus was understanding how traditional authentication works alongside OAuth 2.0, how Passport.js integrates third-party authentication, how JWT-based authentication protects API endpoints, and how user accounts are managed with MongoDB.

Rather than relying on a pre-built authentication service, I implemented the authentication flow to understand the underlying concepts and how the different components work together.

---

**Built as a backend development learning project using Node.js, Express.js, MongoDB, Passport.js, Google OAuth 2.0, and JWT.**
