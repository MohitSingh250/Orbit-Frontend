const KEY = "orbit-invite";

/** An invite code from a link. It is kept for this tab, so it survives a detour over the sign-in page. */
export const rememberInvite = (code) => {
  if (code) sessionStorage.setItem(KEY, code);
};
export const readInvite = () => sessionStorage.getItem(KEY) || "";
export const forgetInvite = () => sessionStorage.removeItem(KEY);
