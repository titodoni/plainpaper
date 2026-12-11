"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

/** Phones only: a floating jump link to the chat at the end of the page. Hidden once the chat is on screen. */
export default function AskButton() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = document.getElementById("ask");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!visible) return null;
  return (
    <a
      href="#ask"
      className="no-print fixed bottom-4 right-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-5 font-bold text-white shadow-lg hover:bg-brand-dark lg:hidden"
    >
      <Icon name="chat" /> Ask a question
    </a>
  );
}
