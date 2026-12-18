import React, { useEffect, useState } from "react";
import styles from "./RegisterDialog.module.css";

const REGISTRATION_URL =
  "https://www.pharmmaexregistration.in/Pharmaex/visitor.aspx";
const POPUP_STORAGE_KEY = "pharmmaex-popup-tridha-2027-v2";

const RegisterDialog = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(POPUP_STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return undefined;

    const timer = setTimeout(() => {
      setOpen(true);
      try {
        localStorage.setItem(POPUP_STORAGE_KEY, "1");
      } catch {
        // Private mode can block storage; still show the poster once.
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={() => setOpen(false)}>
      <div
        className={styles.frame}
        role="dialog"
        aria-modal="true"
        aria-label="Tridha Choudhury, Chief Guest at PharmmaEx 2027"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={styles.close}
          aria-label="Close"
          onClick={() => setOpen(false)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M3 3l10 10M13 3L3 13"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <a
          className={styles.link}
          href={REGISTRATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
        >
          <img
            className={styles.poster}
            src="/assests/img/popup-tridha-2027.jpg"
            alt="Star presence at PharmmaEx 2027. Tridha Choudhury, Chief Guest. 8–9 January 2027, 10:00 AM, Vigyan Bhawan, Science City, Ahmedabad. Free entry for visitors."
          />
        </a>
      </div>
    </div>
  );
};

export default RegisterDialog;
