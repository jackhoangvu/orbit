import { Github, Twitter, Linkedin, Facebook, Globe, Instagram, Youtube } from "lucide-react";

export const getSocialIcon = (url) => {
  const lowerUrl = url.toLowerCase();

  if (lowerUrl.includes("github.com")) return { icon: <Github size={18} />, name: "GitHub", color: "#333" };
  if (lowerUrl.includes("twitter.com") || lowerUrl.includes("x.com")) return { icon: <Twitter size={18} />, name: "X / Twitter", color: "#1DA1F2" };
  if (lowerUrl.includes("linkedin.com")) return { icon: <Linkedin size={18} />, name: "LinkedIn", color: "#0077B5" };
  if (lowerUrl.includes("facebook.com")) return { icon: <Facebook size={18} />, name: "Facebook", color: "#1877F2" };
  if (lowerUrl.includes("instagram.com")) return { icon: <Instagram size={18} />, name: "Instagram", color: "#E4405F" };
  if (lowerUrl.includes("youtube.com")) return { icon: <Youtube size={18} />, name: "YouTube", color: "#FF0000" };

  return { icon: <Globe size={18} />, name: "Website", color: "#64748B" };
};

export const formatUrl = (url) => {
  return url.replace(/(^\w+:|^)\/\//, '').replace('www.', '');
};
