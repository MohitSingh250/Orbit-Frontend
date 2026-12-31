// The server says "Not found" to an address that it does not have at all. For the admin area that means it runs an older version.
const isOldServer = (err) => err?.response?.status === 404 && err.response.data?.message === "Not found" && err.config?.url?.startsWith("/admin");

export const errorMessage = (err, fallback = "Something went wrong") => {
  if (isOldServer(err)) return "The server does not have this part yet.";
  return err?.response?.data?.message || (err?.code === "ERR_NETWORK" ? "Could not reach the server. Check your connection." : fallback);
};
