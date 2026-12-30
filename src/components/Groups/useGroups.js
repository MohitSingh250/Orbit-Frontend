import { useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { errorMessage } from "../../utils/errors";

/**
 * The answers of the server by address. They are kept while the student is on other pages, so that a group that was open before
 * is there at once and is only brought up to date.
 */
let store = { user: null, data: {}, errors: {} };
const listeners = new Set();
const newest = {}; // the number of the last request of an address: an older answer that comes late is ignored
const listen = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const change = (next) => {
  store = { ...store, ...next };
  listeners.forEach((listener) => listener());
};
const LIST = "/groups";
const boardOf = (id) => `/groups/${id}`;

const keep = (address, data) => {
  newest[address] = (newest[address] || 0) + 1;
  change({ data: { ...store.data, [address]: data }, errors: { ...store.errors, [address]: null } });
};

async function load(address) {
  const { user } = store;
  const turn = (newest[address] = (newest[address] || 0) + 1);
  const late = () => store.user !== user || newest[address] !== turn;
  try {
    const { data } = await api.get(address);
    if (!late()) keep(address, data);
  } catch (err) {
    if (late()) return;
    const gone = err.response?.status === 404;
    change({ data: gone ? { ...store.data, [address]: null } : store.data, errors: { ...store.errors, [address]: { gone, text: errorMessage(err, "Refresh the page to try again") } } });
    if (gone && address !== LIST) load(LIST);
  }
}

/** All groups of the student and the open one: the one with this id, or without an id the first. */
export default function useGroups(id) {
  const { user } = useContext(AuthContext);
  useState(() => {
    if (store.user !== user?._id) store = { user: user?._id, data: {}, errors: {} };
  });
  const { data, errors } = useSyncExternalStore(listen, () => store);
  const groups = data[LIST];
  const open = id || groups?.[0]?._id;

  useEffect(() => {
    load(LIST);
  }, []);
  useEffect(() => {
    if (open) load(boardOf(open));
  }, [open]);

  const reload = useCallback(() => {
    load(LIST);
    if (open) load(boardOf(open));
  }, [open]);
  /** Puts an answer of the server in its place, and asks for the list again. */
  const keepBoard = useCallback((board) => {
    keep(boardOf(board._id), board);
    load(LIST);
  }, []);
  const forget = useCallback((gone) => {
    keep(boardOf(gone), null);
    if (store.data[LIST]) keep(LIST, store.data[LIST].filter((g) => g._id !== gone));
    load(LIST);
  }, []);

  return {
    groups, open, group: data[boardOf(open)] || null, reload, keepBoard, forget,
    listError: groups ? null : errors[LIST]?.text, error: data[boardOf(open)] ? null : errors[boardOf(open)],
  };
}
