import { useState } from "react";
import toast from "react-hot-toast";
import { Ban, Gift, KeyRound, LogOut, Send, Shield, ShieldOff, UserCheck } from "lucide-react";
import api from "../../api";
import { isAdmin } from "../../utils/admin";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import ActionModal from "./ActionModal";

const KINDS = [["coins", "OrbitCoins"], ["premium", "Premium, in days"], ["tickets", "Streak tickets"]];
const whole = (value) => Number.isInteger(Number(value)) && Number(value) !== 0;

/**
 * Everything an admin can do with an account. `itemsFor(user, isMe)` are the entries for a menu, and `dialog` has to stand somewhere on the page.
 * `onChange` gets the user and what is new after each change.
 */
export default function useUserActions(onChange) {
  const [asked, setAsked] = useState(null); // { what, user }
  const close = () => setAsked(null);
  const ask = (what, user) => () => setAsked({ what, user });

  /** First a question, then the request. `done` is said when the server has no sentence of its own. */
  const confirmed = (user, question, request, patch, done) => async () => {
    if (!(await confirmAction(question))) return;
    try {
      const { data } = await request();
      toast.success(data?.message || done);
      onChange(user, patch || {});
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };
  const put = (user, path, body) => () => api.put(`/admin/users/${user._id}/${path}`, body);
  const post = (user, path) => () => api.post(`/admin/users/${user._id}/${path}`);

  const itemsFor = (user, isMe) => {
    const admin = isAdmin(user);
    const roles = admin ? user.roles.filter((role) => role !== "admin") : [...new Set([...(user.roles || ["user"]), "admin"])];
    return [
      ["Send a message", Send, ask("message", user)],
      ["Give or take away", Gift, ask("grant", user)],
      ["Email a new password link", KeyRound, confirmed(user, { title: `Email a password link to ${user.username}?`, text: `The link goes to ${user.email}. The old password works until a new one is chosen.`, action: "Send the email" }, post(user, "reset-password"))],
      ["Sign out everywhere", LogOut, confirmed(user, { title: `Sign ${user.username} out everywhere?`, text: "Every phone and computer has to sign in again.", action: "Sign out" }, post(user, "sign-out"))],
      !isMe && [
        admin ? "Take admin access away" : "Make admin", admin ? ShieldOff : Shield,
        confirmed(user, admin
          ? { title: `Take admin access away from ${user.username}?`, text: "The account becomes a normal one.", action: "Take away", danger: true }
          : { title: `Make ${user.username} an admin?`, text: "Admins can change everything here: users, questions, contests, coins and payments.", action: "Make admin" }, put(user, "role", { roles }), { roles }, admin ? `${user.username} is a normal account now` : `${user.username} is an admin now`),
      ],
      !isMe && (user.isBanned
        ? ["Lift the ban", UserCheck, confirmed(user, { title: `Lift the ban of ${user.username}?`, text: "The student can sign in again.", action: "Lift the ban" }, put(user, "ban", { isBanned: false }), { isBanned: false, banReason: "" }, `${user.username} can sign in again`)]
        : ["Ban", Ban, ask("ban", user), true]),
    ];
  };

  const { what, user } = asked || {};
  const id = user && `/admin/users/${user._id}`;
  const dialog = asked && {
    message: (
      <ActionModal
        title={`Message to ${user.username}`} description="It comes to the bell at the top of the site." action="Send" onClose={close}
        fields={[
          { name: "message", label: "Message", as: "textarea", rows: 4, maxLength: 300, required: true, hint: ({ message }) => `${message.length} of 300 letters` },
          { name: "link", label: "Link (optional)", placeholder: "/contests", hint: "A page of Orbit or a full address." },
        ]}
        onSubmit={async (values) => (await api.post(`${id}/message`, { message: values.message, link: values.link || undefined })).data.message}
      />
    ),
    grant: (
      <ActionModal
        title={`Give ${user?.username} something`} description="The student gets a message with your reason." action="Save" onClose={close}
        ready={({ amount }) => whole(amount)}
        fields={[
          { name: "kind", label: "What", value: "coins", options: KINDS },
          { name: "amount", label: "How many", type: "number", step: 1, required: true, hint: "A number below zero takes it away." },
          { name: "reason", label: "Reason", required: true, maxLength: 200 },
        ]}
        onSubmit={async ({ kind, amount, reason }) => {
          const { data } = await api.post(`${id}/grant`, { kind, amount: Number(amount), reason });
          onChange(user, data.user || {});
          return data.message;
        }}
      />
    ),
    ban: (
      <ActionModal
        title={`Ban ${user?.username}?`} description="The student is signed out and cannot use the account until you lift the ban." action="Ban" danger onClose={close}
        fields={[{ name: "reason", label: "Reason", as: "textarea", rows: 3, required: true, maxLength: 300, hint: "The student reads this when signing in." }]}
        onSubmit={async ({ reason }) => {
          const { data } = await api.put(`${id}/ban`, { isBanned: true, reason });
          onChange(user, { isBanned: true, banReason: reason });
          return data.message || `${user.username} is banned`;
        }}
      />
    ),
  }[what];

  return { itemsFor, dialog, ask };
}
