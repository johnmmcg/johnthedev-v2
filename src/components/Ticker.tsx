import { useEffect, useRef } from "react";
import "./Ticker.css";

const SPECIALTIES = [
  "building user interfaces 💻",
  "React ⚛",
  "TypeScript & JavaScript",
  "implementing APIs",
  "CSS flexbox & grid",
  "CSS animations 🎨",
  "global state management 🌐",
  "writing documentation 📝",
  "implementing designs",
  "code review 🕵🏼‍♂️",
  "cross-team communication 🗣️",
  "getting the job done 😎",
];

const SPECIALTIES_REVERSED = [...SPECIALTIES].reverse();

const SCROLL_TO_BOTTOM_TIMING = {
  easing: "cubic-bezier(0.68, -0.6, 0.32, 1)",
  duration: 1750,
  iterations: 1,
};

export default function Ticker({ items = SPECIALTIES_REVERSED }) {
  const listRef = useRef<HTMLUListElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const bottom = `-${items.length * 100 - 100}%`;

  // With reduced motion on, the text swaps without sliding.
  const move = (keyframes: Keyframe[], timing: KeyframeAnimationOptions) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    listRef.current?.animate(keyframes, timing);
  };

  const scrollToBottom = (el: HTMLUListElement) => {
    move(
      [
        { top: "0%", filter: "blur(0px)" },
        { filter: "blur(2px)" },
        { top: bottom, filter: "blur(0px)" },
      ],
      SCROLL_TO_BOTTOM_TIMING,
    );
    el.style.top = bottom;
  };

  const scrollToNext = () => {
    const el = listRef.current;
    if (!el) return;
    if (el.style.top === "0%") return scrollToBottom(el);

    const next = `${parseInt(el.style.top) + 100}%`;
    move([{ top: el.style.top }, { top: next }], {
      easing: "cubic-bezier(0.68, -0.6, 0.32, 1)",
      duration: 1000,
    });
    el.style.top = next;
  };

  const restartInterval = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(scrollToNext, 4000);
  };

  useEffect(() => {
    if (listRef.current) scrollToBottom(listRef.current);
    restartInterval();
    return () => clearInterval(intervalRef.current);
  }, [bottom]);

  const handleClick = () => {
    scrollToNext();
    restartInterval();
  };

  return (
    <button className="tickerContainer" onClick={handleClick}>
      <ul className="ticker" ref={listRef}>
        {items.map((item) => (
          <li
            key={item}
            className="list-none p-2 text-xl font-bold text-slate-700 sm:text-2xl"
          >
            {item}
          </li>
        ))}
      </ul>
    </button>
  );
}
