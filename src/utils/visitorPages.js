/** Pages of the side menu that need an account. A visitor reads here what they do, in the same frame. */
export const VISITOR_PAGES = {
  "/revision": {
    title: "Revision", width: "narrow",
    description: "A problem you get wrong comes back after 1, 3, 7, 15 and 30 days. Answer it correctly each time and it leaves the list.",
    steps: [["Solve as usual", "A wrong answer joins your list by itself."], ["It comes back", "First the next day, then after longer and longer breaks."], ["It leaves the list", "After five correct rounds you know it."]],
  },
  "/mistakes": {
    title: "Mistake log",
    description: "Every question you got wrong, and why. Find the reason that comes up most, and you know what to change.",
    steps: [["Get one wrong", "The question is kept here for you."], ["Say what happened", "A concept, a calculation, or no time left?"], ["See the pattern", "The log shows which reasons and chapters cost you the most."]],
  },
  "/notebook": {
    title: "Notebook",
    description: "Your own notes, each one beside its question. Before the exam you read one book instead of ten.",
    steps: [["Solve a question", "Every question has a place for a note."], ["Write what helped", "A formula, a trick, or the step you forgot."], ["Read it again", "The notes stand in one book, sorted by chapter."]],
  },
  "/groups": {
    title: "Study groups",
    description: "Practise with friends. Everyone sees who solved how many new problems this week, and it starts again on Monday.",
    steps: [["Make a group", "Choose a name and a goal for the week."], ["Send the link", "Friends from school, coaching or the hostel join with it."], ["Solve together", "Every new problem counts until Sunday."]],
  },
};
