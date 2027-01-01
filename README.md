Orbit – Physics Learning Platform (Frontend)

This repository contains the React + Vite frontend for Orbit — featuring daily physics challenges, dashboards, contests, animations, LaTeX equation rendering, and a clean dark UI.

🚀 Tech Stack

- **React 19**
- **React Router DOM 7**
- **TailwindCSS 4**
- **Vite**
- **Axios**
- **Framer Motion**
- **Google OAuth** (@react-oauth/google)
- **jwt-decode**
- **date-fns**
- **react-tooltip**, **lucide-react**

📁 Project Structure

```
frontendOrbit/
├─ src/
│ ├─ admin/
│ ├─ assets/
│ ├─ components/
│ ├─ context/
│ ├─ pages/
│ │ ├─ contest/
│ │ └─ ...
│ ├─ routes/
│ ├─ utils/
│ ├─ App.jsx
│ └─ main.jsx
├─ .env
├─ package.json
└─ README.md
```

🔧 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:4000/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

📌 Frontend Routes

| Route | Page | Description |
| :--- | :--- | :--- |
| `/` | Home | Landing page |
| `/problems` | Problem List | Main problem library with advanced filters |
| `/daily` | Daily Problem | Daily physics challenge |
| `/problems/:id` | Problem Detail | Solve a specific problem |
| `/dashboard` | Dashboard | User stats & heatmap (Protected) |
| `/contests` | Contest List | Upcoming and past contests |
| `/contest/:contestId` | Contest Detail | Contest info & registration |
| `/contest/:contestId/arena` | Contest Arena | Live contest environment (Protected) |
| `/contest/:contestId/result` | Contest Result | Score, solutions, and a replay of how the paper was sat (Protected) |
| `/list/:listId?` | My Lists | Custom problem collections & favorites |
| `/notebook` | Notebook | Personal notes on problems |
| `/progress` | Progress | Detailed analytics and solve statistics |
| `/points` | Points | OrbitCoin balance and transaction history |
| `/store` | Store | Redeem OrbitCoins for study materials & swag |
| `/settings` | Settings | Profile management & customization |
| `/features` | Beta Lab | Preview upcoming and experimental features |
| `/premium` | Premium | What Premium opens, how to get it, and the membership |
| `/discuss` | Discuss | Community discussions and solutions |
| `/quest` | Quest | Structured learning paths |
| `/study-plan` | Study Plan | Curated study tracks |
| `/syllabus` | Syllabus | The learning path, every JEE chapter, how often it is asked, and your progress |
| `/syllabus/:chapter` | Chapter | Its six levels, what to study first, and a formula sheet |
| `/lab`, `/lab/:id` | Experiments | 34 movable experiments with goals, predictions, a notebook and a link to every setup |
| `/practice`, `/practice/:id` | Practice Sets | Short sets from chosen chapters, weak chapters or mistakes |
| `/mistakes` | Mistake Log | Every wrong answer and the reason for it (Protected) |
| `/rank-estimator` | Rank Estimator | Marks to percentile and rank, from JEE Main 2026 estimates |
| `/groups`, `/groups/:id` | Study Groups | Weekly goal and ranking with friends (Protected) |
| `/join/:code` | Join Group | The page behind a group link |
| `/report` | Weekly Report | One week of practice, with a link for parents (Protected) |
| `/report/:token` | Shared Report | The same report without an account |
| `/invite` | Invite Friends | Your code and the friends who joined with it (Protected) |
| `/admin` | Admin Overview | Active students, the next contest, open work and the last changes |
| `/admin/growth` | Growth | Sign-ups, active students and how many come back |
| `/admin/users`, `/admin/users/:id` | Users | Search, coins, messages, bans and roles, and a page for each user |
| `/admin/posts` | Posts | Discussions, comments and solutions |
| `/admin/contributions` | Contributions | Review what students sent in |
| `/admin/announcements` | Announcements | A message to a group of students |
| `/admin/problems` | Problems | Search, change and retire questions |
| `/admin/problems/quality` | Question Quality | Questions that may have a mistake |
| `/admin/problems/gaps` | Question Gaps | Chapters that need more questions |
| `/admin/problems/import` | Import Questions | Add many questions from a CSV or JSON file |
| `/admin/contests` | Contests | Papers, students, fair play and settings of each contest |
| `/admin/orders`, `/admin/redeem-codes` | Store | Send orders and make codes for coins |
| `/admin/payments`, `/admin/coins` | Money | Payments for Premium, and coins earned and spent |
| `/admin/log`, `/admin/system` | System | What admins changed, and whether everything runs |

⭐ Features

- **Daily Problem Feed**: Fresh physics challenges every day.
- **Interactive Problem Solving**: LaTeX support for equations, markdown descriptions.
- **Contest System**: Real-time contests with live leaderboards and auto-scheduling.
- **Exam Replay**: After a contest, the paper minute by minute, where time and marks went, and a better order for the next one.
- **New Numbers**: The same question with other values (`/problems/:id?numbers=3`), also used by revision and practice sets.
- **Drawings**: Almost every question has a drawing in `src/components/figures/bank`, one file for each chapter, by the second half of the question's `code`. It shows only what the question tells. Once the solution is open it plays the answer. `stage.jsx` holds the frame and graphs, `things.jsx`, `circuit.jsx`, `light.jsx`, `quanta.jsx`, `chem.jsx`, `organic.jsx`, `life.jsx` and `maths.jsx` the parts. Without a drawing, the picture in the question is shown.
- **Experiments**: Drawings to drag in `src/components/Lab`. `science.js` holds the laws, `parts.jsx` the shared bench, `experiments.js` the list. A new one needs its own file, a row in `experiments.js` and `scenes.js`, a moving picture in `Sketch.jsx`, hints in `hints.js` and questions in `questions.js`. What a student reaches is saved by `src/utils/labProgress.js` on the device and with the account (`PUT /lab`).
- **Custom Lists**: Create, manage, and fork problem collections (LeetCode-style).
- **Notebook**: Save and manage personal notes for any problem.
- **Progress Analytics**: Deep dive into your solve stats, difficulty breakdown, and ranking.
- **Orbit Store**: Earn OrbitCoins through missions and redeem them for rewards.
- **Theme Support**: Full compatibility with Light and Dark themes (Pure Black mode available).
- **Premium**: 20 of the 34 experiments, advice after every contest, larger practice sets, a monthly ticket and more coins. `experiments.js` says which experiments are free, and one Premium experiment is open to everybody each week. `askPremium()` in `src/utils/premium.js` opens the dialog. The limits come from the server.
- **Guests**: Without an account the first page, the problem list (first 20 of every filter), today's problem, contests, Premium and the help pages are open. `src/utils/gates.js` lists the pages that show only their top with a way to sign up in front (`GuestGate.jsx`). Pages with a student's own data are behind `PrivateRoute`.
- **Phones**: The bar at the bottom has a menu with every page of the side panel (`PhoneMenu.jsx`). Both read `src/components/ProblemList/pages.js`.
- **Level Medals**: `src/components/Rating/LevelMedal.jsx` draws the six medals from the levels in `src/utils/rating.js`.
- **Responsive Design**: Optimized for all screen sizes with a premium, modern UI.
- **Smooth Animations**: Powered by Framer Motion for an interactive user experience.

🛠️ Setup Instructions

1. **Clone repository**
   ```bash
   git clone https://github.com/MohitSingh250/frontendorbit.git
   cd frontendorbit
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Preview build**
   ```bash
   npm run preview
   ```

🌐 Deployment

Recommended: **Vercel**

1. Import repository to Vercel.
2. Add environment variables (`VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`).
3. Deploy!
