import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import OrbitArt from "../components/ui/OrbitArt";
import Page from "../components/ui/Page";
import SearchBox from "../components/ui/SearchBox";

const PAGES = {
  help: {
    title: "Help",
    description: "Short answers to what students ask most.",
    sections: [
      ["How do I start?", "Open Problems, pick a subject and solve. You can try problems without an account, but you need one to submit answers and save progress."],
      ["How do contests work?", "Register on the contest page and enter when it starts. There is a JEE Main contest every Sunday at 9 AM and a JEE Advanced contest every second Saturday at 8 PM, Indian time. Your answers are saved while you work, and the paper is handed in for you when the time is up. Finished contests can be taken again in virtual mode."],
      ["When do I see my score?", "Scores, ranks and solutions come out for everyone right after the contest ends. Ratings and coins follow two hours later, so that admins can check answers and unusual papers first."],
      ["How does the contest rating work?", "Everybody starts at 1,500. After a contest Orbit compares your rank with the rank that all ratings would suggest: a better one brings points, a worse one costs some. The first contests move the rating a lot, later ones less. Right after the results you see a forecast. There are six levels, from Aspirant to Legend; the global ranking page shows them all."],
      ["Do I have to register every week?", "No. Turn on \"Register me for every contest\" on the page of a contest, once for JEE Main and once for JEE Advanced. You can still cancel a single one."],
      ["What is the revision list?", "A problem you answer wrongly comes back after 1, 3, 7, 15 and 30 days. It leaves the list when you get it right each time."],
      ["How do formula cards work?", "Say the formula, then turn the card. A forgotten one comes back tomorrow, one you knew after 3, 7, 15 and 30 days. Every chapter has its own cards."],
      ["What are the experiments?", "Drawings that you can move: drag a point or a slider, and the numbers, the graph and the formula follow. Each one has three goals, questions to predict and a notebook for your measurements. Your goals and right predictions are saved with your account when you are signed in, and on this device when you are not. The notebook always stays on this device."],
      ["What does \"Same question, new numbers\" do?", "It gives you the same problem with other values, so you have to know the method and not the answer. You find it under many number questions once you have tried them. The revision list and practice sets use it too. Each question still counts as solved once."],
      ["What is the replay after a contest?", "It shows your paper minute by minute: which question you had open, when you answered it, and what cost you marks. Below it is a better order for the next paper. Contests from before this feature have no replay."],
      ["What is a practice set?", "A few questions from chapters you choose. You answer each one once and read the solution straight away. You can stop in the middle and go on later."],
      ["Where do the chapter weights come from?", "They are the average of all 19 JEE Main papers of 2025. The rank estimator uses marks that students reported after JEE Main 2026. NTA publishes neither, so treat both as a guide."],
      ["Who can see my weekly report?", "Only you, until you make a link for your parents or a teacher. You can switch the link off at any time on the report page."],
      ["How do streaks work?", "A streak grows on every day with a solved problem, in practice or in a contest. A wrong answer alone does not count. Days follow Indian time."],
      ["Can I save a streak after a missed day?", "Yes, with a Time Travel ticket from the store. Open the problem of the day you missed, solve it, then use the ticket on the OrbitCoins page. The day counts as done, and the streak goes on as if you had not missed it."],
      ["Can Orbit remind me?", "Yes. In Settings, under Reminders, you can turn on notifications for each phone or computer, and choose what they are about. On an iPhone or iPad, add Orbit to the home screen first."],
      ["What are OrbitCoins?", "You earn them with new problems, the problem of the day, streaks, contests and contributions, and spend them in the store. The Earn page shows every amount and how far you are."],
      ["When do my coins arrive?", "At once for problems and streaks. Two hours after the end for contests, together with the new rating. For contributions, as soon as an admin has approved them. The history on the OrbitCoins page has a line for each."],
      ["Why did a right answer bring no coins?", "A problem pays once, the first time you solve it, and not at all if you opened its solution before. New problems also stop paying when you reach the limit of the day; the Earn page shows it."],
      ["Why was my contest prize smaller?", "The full prizes need a certain number of students, which the contest page shows. A smaller contest pays its share: with half of them, half the coins. You also need a score above zero and at least one student behind you."],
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
      ["Free to use", "Problems with their solutions, contests, study plans, quests and discussions are free. Premium adds more experiments, advice after every contest and longer practice sets."],
      ["Where to begin", "Follow a study plan if you want an order to work in, or solve the daily problem to build a habit."],
    ],
    link: ["/study-plan", "See study plans"],
  },
  terms: {
    title: "Terms of Use",
    description: "The rules of Orbit in plain words.",
    sections: [
      ["Your account", "Keep your password private. You are responsible for what happens in your account."],
      ["Fair play", "In contests, work alone: no AI tools, no help from others, no searching for solutions, and no sharing of questions or answers before the end. Do not use several accounts to gain coins or rating. We disqualify papers that break these rules and can suspend the account."],
      ["What you post", "You keep your rights to what you write. By posting it, you let Orbit show it on the site. Do not post anything illegal, abusive or copied without permission. We can remove posts that break these rules."],
      ["OrbitCoins", "Coins have no cash value and cannot be sold or moved to another account. If we cannot deliver a store order, we give the coins back."],
      ["Premium", "Premium opens everything on the Premium page for the period you bought, earned with OrbitCoins or got for an invitation."],
      ["No guarantee", "Orbit helps you practise. It does not promise an exam result, and questions or solutions can contain mistakes."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    description: "What Orbit keeps about you, and who can see it.",
    sections: [
      ["What we keep", "Your username, email, password in hashed form, and the profile details you choose to add. We also keep your answers, notes, lists, posts, contest results and coin history."],
      ["During contests", "We count how often you leave the contest page, for how long, and on how many devices you opened the paper. We also compare papers with each other. Admins use this to look into cheating."],
      ["What others can see", "Your username, picture, state, profile details, rating, contest results, solved problems, daily activity and posts are public. Your email, notes and private lists are not."],
      ["Study groups and reports", "Members of your study group see your username, picture, rating, streak and how many new problems you solved in a week. If you make a link to your weekly report, everyone who has the link can read your reports until you switch it off."],
      ["Store orders", "If you order something that has to be posted, we keep the name, phone number and address you enter. Admins use them to send it."],
      ["Reminders", "If you turn reminders on, we keep the address that your browser gives us for them. The message travels, encrypted, through the push service of your browser: Google, Apple, Mozilla or Microsoft. Turning reminders off or signing out deletes the address. Every reminder email has a link that stops them."],
      ["Other services", "Google handles Google sign-in and usage statistics. Cloudinary stores uploaded pictures. Razorpay handles payments, and Orbit does not receive your card details."],
      ["In your browser", "Your sign-in and theme are stored in your browser. Contest answers that could not be sent yet wait there too."],
    ],
  },
};

const idOf = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Questions that open one by one, with a search over all of them. */
function Questions({ sections }) {
  const [text, setText] = useState("");
  const wanted = text.trim().toLowerCase();
  const found = sections.filter(([heading, answer]) => `${heading} ${answer}`.toLowerCase().includes(wanted));

  return (
    <>
      <SearchBox value={text} onChange={setText} label="Search the help" className="block w-full mb-5" />
      {found.length === 0 && <p className="card px-6 py-10 text-center text-muted">Nothing about that yet. Ask in <Link to="/discuss" className="link">Discuss</Link>.</p>}
      <div className="space-y-2.5">
        {found.map(([heading, answer]) => (
          <details key={heading} open={Boolean(wanted) || undefined} name={wanted ? undefined : "help"} className="group card overflow-hidden">
            <summary className="flex items-center gap-4 px-5 sm:px-6 py-[18px] list-none [&::-webkit-details-marker]:hidden hover:bg-fill/60 transition-colors">
              <h2 className="flex-1 min-w-0 text-base">{heading}</h2>
              <Plus size={18} aria-hidden="true" className="shrink-0 text-faint transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="px-5 sm:px-6 pb-6 max-w-[70ch] text-muted leading-relaxed">{answer}</p>
          </details>
        ))}
      </div>
    </>
  );
}

/** A longer text with its headings beside it. */
function Article({ sections }) {
  return (
    <div className="grid gap-x-14 desk:grid-cols-[220px_minmax(0,1fr)] items-start">
      <nav aria-label="On this page" className="max-desk:hidden sticky top-[calc(var(--header-h)+24px)]">
        <ol className="space-y-1 border-l border-line">
          {sections.map(([heading]) => <li key={heading}><a href={`#${idOf(heading)}`} className="block -ml-px pl-4 py-1 border-l border-transparent text-sm text-muted hover:text-ink hover:border-brand transition-colors">{heading}</a></li>)}
        </ol>
      </nav>
      <div className="card divide-y divide-line-soft px-6 sm:px-9">
        {sections.map(([heading, text], i) => (
          <section key={heading} id={idOf(heading)} className="py-7 flex gap-5">
            <span aria-hidden="true" className="bubble max-sm:hidden">{i + 1}</span>
            <div>
              <h2 className="text-lg">{heading}</h2>
              <p className="mt-1.5 max-w-[66ch] text-muted leading-relaxed">{text}</p>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/** One or two short notes. */
function Notes({ sections, link }) {
  return (
    <div className="card relative overflow-hidden p-7 sm:p-10">
      <OrbitArt className="scale-[1.35] origin-top-right max-sm:hidden" />
      <div className="relative space-y-7 max-w-[56ch]">
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="text-xl">{heading}</h2>
            <p className="mt-2 text-muted leading-relaxed">{text}</p>
          </section>
        ))}
        <Link to={link[0]} className="btn btn-primary">{link[1]} <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
}

export default function InfoPage({ page }) {
  const { title, description, sections, link } = PAGES[page];
  const long = page === "terms" || page === "privacy";
  if (page === "help") {
    return (
      <Page title={title} description={description} width="narrow" actions={<Link to={link[0]} className="btn btn-secondary">{link[1]}</Link>}>
        <Questions sections={sections} />
      </Page>
    );
  }
  return <Page title={title} description={description} width={long ? "default" : "narrow"}>{long ? <Article sections={sections} /> : <Notes sections={sections} link={link} />}</Page>;
}
