let handler = null;

export const setConfirmHandler = (next) => {
  handler = next;
};

/** Asks before something that cannot be undone. Resolves to true or false. */
export default function confirmAction(options) {
  return handler ? handler(options) : Promise.resolve(window.confirm([options.title, options.text].filter(Boolean).join("\n\n")));
}
