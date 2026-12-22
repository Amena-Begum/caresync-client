# CareSync: Telehealth & Specialist Care Booking Platform (Client)

CareSync connects patients with verified medical specialists. Patients search doctors by department, condition, city or fee, book a real open slot, pay through SSLCommerz and receive their prescription online. Doctors run their schedule and patient queue. Admins check medical licenses and watch platform revenue.

- **Live website:** https://caresync-telehealth.vercel.app
- **Live API:** https://caresync-telehealth-api.vercel.app
- **Client repository:** https://github.com/Amena-Begum/caresync-client
- **Server repository:** https://github.com/Amena-Begum/caresync-server

## Test credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor / Operator | `doctor@caresync.com` | `Doctor@1234` |
| Patient | `patient@caresync.com` | `Patient@1234` |

The login page has a button for each of them. Payments run in the SSLCommerz sandbox, so no real money moves.

## Key features

**Everyone**
- Hero drawn as an ECG strip where every peak is a real open slot from MongoDB. Tap a peak to book that time.
- Specialist directory with search, department, city, fee range, visit type, sorting and pagination. Filters live in the URL.
- Doctor profiles with license number, reviews and a visual time ruler of free and booked hours.
- AI Health Assistant that asks about symptoms, recommends a department, suggests doctors with open times and points emergencies to 999. Works in English and Bangla.
- Clinics & Departments, How It Works, About and Contact (support tickets, hotlines, map).
- Light "ECG paper" theme and dark "bedside monitor" theme, remembered per device.

**Patients**
- Appointments with live status, video link, cancel and retry payment.
- Payment history with PDF receipts, downloadable prescriptions and consultation notes.
- Saved specialists and reviews after a completed visit.

**Doctors / Operators**
- Create, edit and remove slots. Overlapping times are refused.
- Patient queue with symptoms, history, attendance, progress (Pending, In-Progress, Completed), digital prescriptions and file attachments.
- Earnings, monthly volume and patient ratings from a MongoDB aggregation.
- License documents and professional profile.

**Admins**
- Review applications and license documents, approve or reject, toggle the verified badge, suspend or reactivate accounts, change roles.
- Platform revenue, users, active appointments and top specialties.
- Departments, all bookings, transaction audit and support tickets.

## Optional requirements included

1. Dark and light theme with saved preference
2. PDF consultation invoice with doctor registration number and fee breakdown
3. Saved specialists

## Technology

| Area | Packages |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui, Lucide icons, Sonner toasts, next-themes |
| Animation | Motion |
| Auth | Better Auth with the MongoDB adapter, Google OAuth, `jose` |
| PDF and images | jsPDF, ImgBB (through a server route) |

## How login reaches the API

Better Auth keeps the session in an httpOnly cookie. The route `/api/token` turns that session into a 10 minute JWT, which the browser sends to the Express API as a Bearer token. The API verifies the token and reads the current role from MongoDB on every request. Dashboard sections also check the role on the server, so private pages survive a reload and stay closed to other roles.

## Local setup

Start the [API](https://github.com/Amena-Begum/caresync-server) first, then:

```bash
git clone https://github.com/Amena-Begum/caresync-client.git
cd caresync-client
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this site |
| `NEXT_PUBLIC_API_URL` | URL of the Express API |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Better Auth |
| `MONGODB_URI`, `DB_NAME` | Same database as the API |
| `JWT_SECRET` | Same value as the API |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login. Redirect URI: `<site>/api/auth/callback/google` |
| `IMGBB_API_KEY` | Image uploads, used only on the server |

## Credits

Doctor photos are stock images from Unsplash contributors, used under the Unsplash License. Doctors, clinics and patients are fictional.
