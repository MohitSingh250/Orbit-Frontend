import { Link } from "react-router-dom";
import Page from "../components/ui/Page";

const PAGES = {
  help: {
    title: "Help",
    sections: [
      ["How do I start?", "Open Problems, pick a subject and solve. You can try problems without an account, but you need one to submit answers and save progress."],
      ["How do contests work?", "Register on the contest page and enter when it starts. There is a JEE Main contest every Sunday at 9 AM and a JEE Advanced contest every second Saturday at 8 PM, Indian time. Your answers are saved while you work, and the paper is handed in for you when the time is up. Finished contests can be taken again in virtual mode."],
      ["When do I see my score?", "Scores, ranks and solutions come out for everyone right after the contest ends. Ratings and coins follow two hours later, so that admins can check answers and unusual papers first."],
      ["What is the revision list?", "A problem you answer wrongly comes back after 1, 3, 7, 15 and 30 days. It leaves the list when you get it right each time."],
      ["What is a practice set?", "A few questions from chapters you choose. You answer each one once and read the solution straight away. You can stop in the middle and go on later."],
      ["Where do the chapter weights come from?", "They are the average of all 19 JEE Main papers of 2025. The rank estimator uses marks that students reported after JEE Main 2026. NTA publishes neither, so treat both as a guide."],
      ["Who can see my weekly report?", "Only you, until you make a link for your parents or a teacher. You can switch the link off at any time on the report page."],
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
      ["Fair play", "In contests, work alone: no AI tools, no help from others, no searching for solutions, and no sharing of questions or answers before the end. Do not use several accounts to gain coins or rating. We disqualify papers that break these rules and can suspend the account."],
      ["What you post", "You keep your rights to what you write. By posting it, you let Orbit show it on the site. Do not post anything illegal, abusive or copied without permission. We can remove posts that break these rules."],
      ["OrbitCoins", "Coins have no cash value and cannot be sold or moved to another account. If we cannot deliver a store order, we give the coins back."],
      ["Premium", "Premium opens the problems marked Premium for the period you bought."],
      ["No guarantee", "Orbit helps you practise. It does not promise an exam result, and questions or solutions can contain mistakes."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["What we keep", "Your username, email, password in hashed form, and the profile details you choose to add. We also keep your answers, notes, lists, posts, contest results and coin history."],
      ["During contests", "We count how often you leave the contest page, for how long, and on how many devices you opened the paper. We also compare papers with each other. Admins use this to look into cheating."],
      ["What others can see", "Your username, picture, state, profile details, rating, contest results, solved problems, daily activity and posts are public. Your email, notes and private lists are not."],
      ["Study groups and reports", "Members of your study group see your username, picture, rating, streak and how many new problems you solved in a week. If you make a link to your weekly report, everyone who has the link can read your reports until you switch it off."],
      ["Store orders", "If you order something that has to be posted, we keep the name, phone number and address you enter. Admins use them to send it."],
      ["Other services", "Google handles Google sign-in and usage statistics. Cloudinary stores uploaded pictures. Razorpay handles payments, and Orbit does not receive your card details."],
      ["In your browser", "Your sign-in and theme are stored in your browser. Contest answers that could not be sent yet wait there too."],
    ],
  },
};

export default function InfoPage({ page }) {
  const { title, sections, link } = PAGES[page];
  return (
    <Page title={title} width="narrow">
      <div className="space-y-8">
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="text-lg">{heading}</h2>
            <p className="mt-1.5 max-w-[68ch] text-muted leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
      {link && <Link to={link[0]} className="btn btn-primary mt-10">{link[1]}</Link>}
    </Page>
  );
}
