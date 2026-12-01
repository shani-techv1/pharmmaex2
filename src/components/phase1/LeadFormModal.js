import React, { useEffect, useState } from "react";
import styles from "./Phase1.module.css";
import { focusFirstError, getSubmitErrorMessage, validateForm } from "@/src/shared/validation";

const FORM_META = {
  stall: {
    title: "Book Your Stall",
    sub: "Reserve your spot at India's leading pharma expo. Our team will confirm availability within 24 hours.",
    cta: "Submit & Reserve",
    fields: ["name", "company", "phone", "email", "city", "stallSize"],
    storageKey: "pharmmaex_book_stall",
  },
  brochure: {
    title: "Download Brochure",
    sub: "Get the full PharmmaEx 2027 brochure — pricing, floor plans, exhibitor list and more.",
    cta: "Download Brochure",
    fields: ["name", "company", "phone", "email"],
    storageKey: "pharmmaex_brochure",
    optional: true,
    downloadUrl: "https://agiledigitaledge.dev/pharmmaex/Brochure-kolkata.pdf",
  },
  callback: {
    title: "Request a Callback",
    sub: "Leave your details and our team will call you back within 1 business hour.",
    cta: "Request Callback",
    fields: ["name", "phone", "preferredTime"],
    storageKey: "pharmmaex_callback",
  },
};

const LABELS = {
  name: "Full Name",
  company: "Company Name",
  phone: "Phone Number",
  email: "Email Address",
  city: "Preferred City",
  stallSize: "Stall Size (sq.m)",
  preferredTime: "Best Time to Call",
};

const PLACEHOLDERS = {
  name: "Rajesh Kumar",
  company: "ABC Pharma Pvt. Ltd.",
  phone: "+91 98765 43210",
  email: "you@company.com",
  city: "Ahmedabad",
  stallSize: "9 sq.m / 18 sq.m / Custom",
  preferredTime: "e.g. Today 4 PM",
};

const FIELD_RULES = {
  name: { type: "name", minLength: 2, maxLength: 60 },
  company: { minLength: 2, maxLength: 100 },
  phone: { type: "phone" },
  email: { type: "email", maxLength: 100 },
  city: { minLength: 2, maxLength: 50 },
  stallSize: { maxLength: 30 },
  preferredTime: { maxLength: 50 },
};

// Optional forms (e.g. brochure) skip required checks but still validate the format of anything entered.
const validate = (fields, data, optional = false) =>
  validateForm(
    data,
    Object.fromEntries(
      fields.map((f) => [f, { ...FIELD_RULES[f], label: LABELS[f], required: !optional }])
    )
  );

const LeadFormModal = ({ type, prefill, onClose }) => {
  const meta = FORM_META[type];
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (prefill && prefill.city) setData((d) => ({ ...d, city: prefill.city }));
  }, [prefill]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!meta) return null;

  const handleChange = (f) => (e) => {
    setData({ ...data, [f]: e.target.value });
    if (errors[f]) setErrors({ ...errors, [f]: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const errs = validate(meta.fields, data, meta.optional);
    if (Object.keys(errs).length) {
      setErrors(errs);
      focusFirstError(e.currentTarget, errs);
      return;
    }
    setSubmitError("");

    if (type === "stall") {
      setSubmitting(true);
      try {
        const stallMailUrl = "https://apis.pharmmaex.com/send-stall-mail";
        const res = await fetch(stallMailUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.name?.trim(),
            company: data.company?.trim(),
            phone: data.phone?.trim(),
            email: data.email?.trim(),
            city: data.city?.trim(),
            stallSize: data.stallSize?.trim(),
          }),
        });
        if (!res.ok) {
          setSubmitError(getSubmitErrorMessage(res.status));
          return;
        }
        if (typeof window !== "undefined" && window.fbq) {
          window.fbq("track", "Lead", { content_name: type });
        }
        setSubmitted(true);
      } catch {
        setSubmitError(getSubmitErrorMessage());
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      const utm = JSON.parse(localStorage.getItem("pharmmaex_utm") || "{}");
      const list = JSON.parse(localStorage.getItem(meta.storageKey) || "[]");
      list.push({ ...data, type, ts: new Date().toISOString(), ...utm });
      localStorage.setItem(meta.storageKey, JSON.stringify(list));
      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "Lead", { content_name: type });
      }
    } catch {}
    if (meta.downloadUrl) {
      const fileName = meta.downloadUrl.split("/").pop() || "brochure.pdf";
      fetch(meta.downloadUrl)
        .then((r) => r.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        })
        .catch(() => {
          window.open(meta.downloadUrl, "_blank", "noopener,noreferrer");
        });
    }
    setSubmitted(true);
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <button className={styles.modalClose} onClick={onClose} aria-label="Close">
          ×
        </button>
        {submitted ? (
          <div className={styles.modalSuccess}>
            <div className={styles.successIcon}>✓</div>
            <h3>Thank You!</h3>
            <p>Your request has been received. Our team will reach out shortly.</p>
            <button className={styles.btnPrimaryLg} onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <>
            <h3 className={styles.modalTitle}>{meta.title}</h3>
            <p className={styles.modalSub}>{meta.sub}</p>
            <form onSubmit={handleSubmit} noValidate>
              {meta.fields.map((f) => (
                <div key={f} className={styles.formField}>
                  <label htmlFor={`f-${f}`}>{LABELS[f]}</label>
                  <input
                    id={`f-${f}`}
                    name={f}
                    type={f === "email" ? "email" : f === "phone" ? "tel" : "text"}
                    placeholder={PLACEHOLDERS[f]}
                    value={data[f] || ""}
                    onChange={handleChange(f)}
                    className={errors[f] ? styles.inputError : ""}
                    aria-invalid={Boolean(errors[f])}
                    aria-describedby={errors[f] ? `f-${f}-error` : undefined}
                  />
                  {errors[f] && (
                    <span id={`f-${f}-error`} className={styles.errorMsg}>
                      {errors[f]}
                    </span>
                  )}
                </div>
              ))}
              <button type="submit" className={styles.btnPrimaryFull} disabled={submitting}>
                {submitting ? "Submitting..." : meta.cta}
              </button>
              {submitError && <span className={styles.errorMsg}>{submitError}</span>}
              <p className={styles.formNote}>
                We respect your privacy. Your details will not be shared with third parties.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default LeadFormModal;
