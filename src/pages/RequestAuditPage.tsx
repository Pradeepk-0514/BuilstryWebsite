import { useEffect, useState, type ChangeEvent } from "react";
import type { SiteCopy } from "../data/translations";
import type { Lang } from "../types/site";

interface RequestAuditPageProps {
  lang: Lang;
  copy: SiteCopy["audit"];
}

interface AuditFormValues {
  audit_name: string;
  audit_surname: string;
  audit_email: string;
  audit_phone: string;
  audit_company: string;
  audit_notes: string;
}

const INITIAL_VALUES: AuditFormValues = {
  audit_name: "",
  audit_surname: "",
  audit_email: "",
  audit_phone: "",
  audit_company: "",
  audit_notes: "",
};

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_REGEX = /^[0-9,/+\s]{8,15}?$/;

export function RequestAuditPage({ lang, copy }: RequestAuditPageProps) {
  const [values, setValues] = useState<AuditFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof AuditFormValues, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setIsSubmitting(false);
    setIsSuccess(false);
    setRevealedCount(0);

    const timers: number[] = [];
    for (let i = 1; i <= 8; i++) {
      timers.push(
        window.setTimeout(() => {
          setRevealedCount(i);
        }, i * 65)
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [lang]);

  const animClass = (step: number) =>
    revealedCount >= step ? "audit-anim come-in" : "audit-anim";

  const handleFieldChange =
    (field: keyof AuditFormValues) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const nextValue = e.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: false }));
      }
    };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof AuditFormValues, boolean>> = {};

    if (!values.audit_name.trim()) {
      nextErrors.audit_name = true;
    }
    if (!values.audit_surname.trim()) {
      nextErrors.audit_surname = true;
    }
    if (!EMAIL_REGEX.test(values.audit_email.trim())) {
      nextErrors.audit_email = true;
    }
    const phone = values.audit_phone.trim();
    if (phone.length <= 7 || !PHONE_REGEX.test(phone)) {
      nextErrors.audit_phone = true;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = () => {
    if (isSubmitting || isSuccess) return;
    if (!validate()) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 300);
  };

  return (
    <div
      className="section-prlx section-pastel section-r-a-u-intro"
      style={{ opacity: 1, pointerEvents: "auto" }}
    >
      <div className="section-wrap section-with-standard-margins">
        <div className="audit-form-block">
          <h1
            className={`audit-form-title ${animClass(1)}`}
            style={
              isSuccess
                ? { opacity: 0, transition: "opacity 0.35s ease" }
                : undefined
            }
          >
            {copy.title}
          </h1>

          <form
            className={`audit-form${isSubmitting ? " disabled-field" : ""}`}
            action=""
            method="post"
            noValidate
            id="formaAudit"
            style={
              isSuccess
                ? { opacity: 0, pointerEvents: "none", transition: "opacity 0.35s ease" }
                : undefined
            }
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            <input type="hidden" name="lang" value={lang} />

            <div className="audit-form-grid">
              <div
                className={`form-field ${animClass(2)}${errors.audit_name ? " error-field" : ""}`}
              >
                <input
                  type="text"
                  name="audit_name"
                  placeholder={copy.namePlaceholder}
                  className="audit-input"
                  required
                  value={values.audit_name}
                  onChange={handleFieldChange("audit_name")}
                />
              </div>

              <div
                className={`form-field ${animClass(3)}${errors.audit_surname ? " error-field" : ""}`}
              >
                <input
                  type="text"
                  name="audit_surname"
                  placeholder={copy.surnamePlaceholder}
                  className="audit-input"
                  required
                  value={values.audit_surname}
                  onChange={handleFieldChange("audit_surname")}
                />
              </div>

              <div
                className={`form-field ${animClass(4)}${errors.audit_email ? " error-field" : ""}`}
              >
                <input
                  type="email"
                  name="audit_email"
                  placeholder={copy.emailPlaceholder}
                  className="audit-input"
                  required
                  value={values.audit_email}
                  onChange={handleFieldChange("audit_email")}
                />
              </div>

              <div
                className={`form-field ${animClass(5)}${errors.audit_phone ? " error-field" : ""}`}
              >
                <input
                  type="tel"
                  name="audit_phone"
                  placeholder={copy.phonePlaceholder}
                  className="audit-input"
                  required
                  value={values.audit_phone}
                  onChange={handleFieldChange("audit_phone")}
                />
              </div>

              <div className={`form-field audit-input-full ${animClass(6)}`}>
                <input
                  type="text"
                  name="audit_company"
                  placeholder={copy.companyPlaceholder}
                  className="audit-input audit-input-full"
                  value={values.audit_company}
                  onChange={handleFieldChange("audit_company")}
                />
              </div>

              <div className={`form-field audit-input-full ${animClass(7)}`}>
                <textarea
                  name="audit_notes"
                  placeholder={copy.notesPlaceholder}
                  className="audit-input audit-textarea audit-input-full"
                  value={values.audit_notes}
                  onChange={handleFieldChange("audit_notes")}
                />
              </div>
            </div>

            <button
              type="button"
              className={`audit-submit-btn ${animClass(8)} poppins-extrabold cursor-pointer`}
              id="submitForm"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              <span className="audit-submit-border" />
              <span className="audit-submit-bg">
                <span />
              </span>
              <div className="audit-submit-txt-wrap">
                <span className="audit-submit-txt">
                  <span data-btn={copy.submitLabel}>{copy.submitLabel}</span>
                </span>
              </div>
            </button>
          </form>

          <div className={`success-message${isSuccess ? " successful" : ""}`}>
            <div className="sm-h poppins-extrabold">{copy.successTitle}</div>
            <div className="sm-h2 poppins-extrabold">{copy.successSubtitle}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
