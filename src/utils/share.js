import toast from "react-hot-toast";

export const siteUrl = (path) => `${window.location.origin}${path}`;

export async function copyText(text, message = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message);
  } catch {
    toast.error("Could not copy. Select the text and copy it by hand.");
  }
}

export const whatsappUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
