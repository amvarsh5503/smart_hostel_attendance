# [APPROVED] Smart Hostel Attendance System - Backend Integration & Admin Portal

> [!NOTE]
> This plan has been approved by the user. Execution is now in progress.
> Status: Encountered MongoDB connection issue (ReplicaSetNoPrimary). Investigating.


The objective is to architect and integrate a robust backend using Node.js, Express, and MongoDB. This backend will safely store facial recognition data as 128-dimensional floating point descriptors to guarantee privacy and performance. Additionally, it shifts the system to authoritative authentication by restricting user registration exclusively to Administrators through a secure, protected frontend portal, removing public registration entirely.

## User Review Required

> [!IMPORTANT]
> To achieve "perfect" face data saving, the frontend will extract the 128-dimensional facial characteristics (descriptors) using `face-api.js` and securely transmit just the numbers to the backend. We will NOT store raw images of users' faces to ensure privacy and low database overhead.

> [!WARNING]
> Since we are removing the "Sign Up" toggle from the public login page, you will NOT be able to create an account from the login screen anymore. The initial admin account will have to be hardcoded or created via a startup database seed script.

## Proposed Changes

---

### Backend Components

We will set up a new `backend` directory alongside your `src` folder.

#### [NEW] `backend/package.json` & dependencies
- Initialize an Express application with `mongoose`, `cors`, `dotenv`, and `jsonwebtoken`.

#### [NEW] `backend/models/User.js`
- Mongoose schema for user records containing:
  - `studentId` / `adminId` (String, unique)
  - `name` (String)
  - `password` (String, hashed using `bcrypt`)
  - `role` (Enum: 'admin', 'student')
  - `faceDescriptor` (Array of Numbers - 128 dimensions for face-api matching)

#### [NEW] `backend/controllers/authController.js`
- `loginUser()`: Standard login dispensing a JSON Web Token.
- `registerUser()`: Protected endpoint accepting basic user data + faceDescriptor array.

#### [NEW] `backend/controllers/faceController.js`
- `verifyFace()`: Endpoint that accepts a dynamic descriptor from the webcam, calculates the Euclidean distance against the database, and confirms attendance if the match is below `0.4` distance threshold.

#### [NEW] `backend/middleware/auth.js`
- JWT verification middleware restricting routes like registration exclusively to `req.user.role === 'admin'`.

#### [NEW] `backend/server.js`
- The main entry point attaching routes, CORS, and MongoDB connections.

---

### Frontend Components

#### [MODIFY] `src/pages/Auth.jsx`
- Completely remove the registration ("Sign Up") form, state, and toggle.
- Convert login process to call the new backend via `fetch` instead of using `localStorage`.

#### [NEW] `src/pages/AdminRegisterUser.jsx`
- Create a dedicated admin-only registration view.
- Embed a webcam live stream using `face-api.js`.
- During form submission, the system captures their face, computes the descriptor, and sends a JSON payload to the `/api/auth/register` endpoint with the authorization token.

#### [MODIFY] `src/App.jsx`
- Integrate the new `/admin/register` route.
- Wrap it in `<RequireAuth allowedRole="admin">` to enforce the constraint.

## Open Questions

> [!IMPORTANT]
> 1. Should we put the backend in a `backend/` folder inside this current directory (monorepo), or do you want it initialized elsewhere?
> 2. To test this, I can create a setup script that automatically seeds one "Master Admin" account with ID: `ADM-01` and Password: `admin` into the database upon the first run. Does that sound good?

## Verification Plan

### Automated/Dev Tests
- Run `npm run dev` in the backend and frontend simultaneously.
- Hit `/api/auth/login` to confirm the Master Admin works.

### Manual Verification
- Navigate to the default `/auth` route and visually confirm that Registration is impossible for a guest.
- Log in as the Master Admin.
- Navigate to the newly created `/admin/register` page.
- Try registering a dummy student (with dummy face data) and verify it successfully posts to the database.
- Attempt to register a user via an API tool like Postman without an admin token to verify the security constraint works.
