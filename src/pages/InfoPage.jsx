import React from "react";
import { Link } from "react-router-dom";

const PAGES = {
  help: {
    title: "Help Center",
    sections: [
      ["How do I start?", "Open Problems, pick a subject and solve. You can try problems without an account, but you need one to submit answers and save progress."],
      ["How do contests work?", "Register on the contest page, enter the arena when it starts, and submit all your answers together. If the time runs out, they are submitted for you as long as the page is open. Finished contests can be taken again in virtual mode."],
      ["How do mock tests work?", "Choose a ready-made paper or build your own on the Mock tests page. Answers are saved while you work. When the time is up the test is submitted for you, and you get every solution."],
      ["What is the revision list?", "A problem you answer wrongly comes back after 1, 3, 7, 15 and 30 days. It leaves the list when you get it right each time."],
      ["How do streaks work?", "A streak grows each day you solve a problem. Days follow Indian time."],
      ["What are OrbitCoins?", "You earn coins from missions and contests and spend them in the store. The Earn page lists every way to get them."],
      ["Something is wrong with a problem", "Send it as a content issue on the Contribute page. You earn coins if the report is right."],
    ],
    link: ["/contribute?type=issue", "Report an issue"],
  },
  jobs: {
    title: "Jobs",
    sections: [["Open positions", "There are no open positions right now. If you like writing JEE questions, you can already contribute them and earn OrbitCoins."]],
    link: ["/contribute?type=question", "Contribute a question"],
  },
  "bug-bounty": {
    title: "Bug Reports",
    sections: [
      ["Found a bug?", "Tell us what you did, what you expected and what happened instead. Useful reports earn OrbitCoins. There is no cash reward."],
      ["Security problems", "Send the report through the Contribute page, which only admins can read. Please do not post it in Discuss, and do not open or change other people's data."],
    ],
    link: ["/contribute?type=issue", "Send a report"],
  },
  students: {
    title: "For Students",
    sections: [
      ["Free to use", "Practice problems, contests, study plans, quests and discussions are free. Only problems marked Premium need a subscription."],
      ["Where to begin", "Follow a study plan if you want an order to work in, or solve the daily problem to build a habit."],
    ],
    link: ["/study-plan", "See study plans"],
  },
  terms: {
    title: "Terms of Use",
    sections: [
      ["Your account", "Keep your password private. You are responsible for what happens in your account."],
      ["Fair play", "Do not cheat in contests, share answers while a contest is running, or use several accounts to gain coins or rating. Accounts that do this can be suspended."],
      ["What you post", "You keep your rights to what you write. By posting it, you let Orbit show it on the site. Do not post anything illegal, abusive or copied without permission. We can remove posts that break these rules."],
      ["OrbitCoins", "Coins have no cash value and cannot be sold or moved to another account. If we cannot deliver a store order, we give the coins back."],
      ["Premium", "Premium opens the problems marked Premium for the period you bought."],
      ["No guarantee", "Orbit helps you practise. It does not promise an exam result, and questions or solutions can contain mistakes."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["What we keep", "Your username, email, password in hashed form, and the profile details you choose to add. We also keep your answers, mock tests, notes, lists, posts, contest results and coin history."],
      ["What others can see", "Your username, picture, state, profile details, rating, contest results, solved problems, daily activity and posts are public. Your email, notes and private lists are not."],
      ["Store orders", "If you order something that has to be posted, we keep the name, phone number and address you enter. Admins use them to send it."],
      ["Other services", "Google handles Google sign-in and usage statistics. Cloudinary stores uploaded pictures. Razorpay handles payments, and Orbit does not receive your card details."],
      ["In your browser", "Your sign-in, theme and unfinished contest answers are stored in your browser."],
    ],
  },
};

export default function InfoPage({ page }) {
  const { title, sections, link } = PAGES[page];
  return (
    <div className="max-w-3xl w-full mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold mb-10">{title}</h1>
      <div className="space-y-8">
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="text-lg font-semibold mb-2">{heading}</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
      {link && (
        <Link to={link[0]} className="inline-block mt-10 px-6 py-2.5 rounded-xl bg-[var(--brand-orange)] text-black font-bold">{link[1]}</Link>
      )}
    </div>
  );
}
