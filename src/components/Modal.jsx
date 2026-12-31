import { useState, useEffect, useCallback } from "react";
import { useData } from "../context/DataContext";

function Modal({ isOpen, onClose, title, children }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      } bg-ink/65`}
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-card bg-card p-6 sm:p-8 shadow-elevated border border-rule transition-transform transition-opacity duration-200 ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-rule">
          <h2 className="text-lg font-display font-semibold text-ink">{title}</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-pill text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer text-base"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function EnquiryForm({ onSuccess, planName = "", itemName = "", type = "general" }) {
  const { addInquiry, brand, contactInfo } = useData();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    goal: "Weight Loss",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const validate = useCallback(() => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required.";
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^\d{10}$/.test(formData.phone.replace(/[^0-9]/g, ''))) {
      newErrors.phone = "Phone must be a valid 10-digit number.";
    }
    if (!formData.message.trim()) newErrors.message = "Message is required.";
    return newErrors;
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    const resolvedType = planName ? "plan_order" : itemName ? "menu_order" : type;
    const res = await addInquiry({
      type: resolvedType,
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      goal: formData.goal,
      planName: planName || "",
      itemName: itemName || "",
      message: formData.message.trim(),
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrors({ submit: res.error || "Could not submit enquiry. Please try again." });
      return;
    }

    const heading = planName
      ? `*${(brand.name || "FITFUEL NUTRITION").toUpperCase()}: PLAN SUBSCRIPTION*`
      : itemName
        ? `*${(brand.name || "FITFUEL NUTRITION").toUpperCase()}: MEAL ORDER*`
        : `*${(brand.name || "FITFUEL NUTRITION").toUpperCase()}: ENQUIRY*`;

    const lines = [
      heading,
      "----------------------------------------",
      planName ? `• Plan: ${planName}` : null,
      itemName ? `• Meal: ${itemName}` : null,
      `• Name: ${formData.name.trim()}`,
      `• Phone: ${formData.phone.trim()}`,
      `• Goal: ${formData.goal}`,
      `• Message: ${formData.message.trim()}`,
      "----------------------------------------",
      `_Submitted via ${brand.name || "FitFuel Nutrition"} Website_`,
    ].filter(Boolean);

    const cleanWa = (contactInfo.whatsapp || "919072743223").replace(/[^0-9]/g, "");
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(lines.join("\n"))}`;

    setWhatsappUrl(waUrl);
    setSubmitted(true);
    window.location.href = waUrl;
    if (onSuccess) {
      // Keep modal briefly visible so user can also click the fallback WhatsApp button
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-6 space-y-3">
        <div className="w-10 h-10 rounded-pill bg-paper-2 text-accent border border-rule flex items-center justify-center mx-auto">
          ✓
        </div>
        <p className="text-sm font-display font-semibold text-ink">
          Enquiry saved & ready on WhatsApp
        </p>
        <p className="text-xs text-muted">
          WhatsApp should open automatically with your details. If not, tap below to send it directly to our {brand.location || "kitchen"} team.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-pill bg-whatsapp hover:bg-whatsapp-dark text-white font-semibold text-xs px-5 py-2.5 transition-colors shadow-xs"
          >
            Open WhatsApp Message
          </a>
          {onSuccess && (
            <button
              type="button"
              onClick={onSuccess}
              className="rounded-pill border border-rule px-5 py-2.5 text-xs font-medium text-ink hover:bg-paper-2 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  const inputClasses =
    "w-full rounded-control border border-rule bg-paper px-3.5 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errors.submit && (
        <div className="p-3 rounded-control bg-error/10 border border-error/30 text-xs text-error">
          {errors.submit}
        </div>
      )}

      <div>
        <label htmlFor="modal-name" className="block text-xs font-medium text-ink mb-1">
          Full Name <span className="text-error">*</span>
        </label>
        <input
          type="text"
          id="modal-name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Arun George"
          className={inputClasses}
        />
        {errors.name && <p className="mt-1 text-xs text-error">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="modal-phone" className="block text-xs font-medium text-ink mb-1">
          Phone Number <span className="text-error">*</span>
        </label>
        <input
          type="tel"
          id="modal-phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="10-digit mobile number"
          className={inputClasses}
        />
        {errors.phone && <p className="mt-1 text-xs text-error">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="modal-goal" className="block text-xs font-medium text-ink mb-1">
          Primary Health Goal
        </label>
        <select
          id="modal-goal"
          name="goal"
          value={formData.goal}
          onChange={handleChange}
          className={inputClasses}
        >
          <option value="Weight Loss">Weight Loss</option>
          <option value="Muscle Gain">Muscle Gain</option>
          <option value="Maintain Weight">Maintain Weight</option>
          <option value="General Wellness">General Wellness</option>
          <option value="Other">Custom Requirements</option>
        </select>
      </div>

      <div>
        <label htmlFor="modal-message" className="block text-xs font-medium text-ink mb-1">
          Message <span className="text-error">*</span>
        </label>
        <textarea
          id="modal-message"
          name="message"
          rows={3}
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell us about your dietary goals or delivery location..."
          className={`${inputClasses} resize-none`}
        />
        {errors.message && <p className="mt-1 text-xs text-error">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-pill bg-accent py-2.5 text-accent-ink font-medium text-xs hover:bg-primary-dark transition-colors cursor-pointer shadow-xs disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit & Open WhatsApp"}
      </button>
    </form>
  );
}

export { Modal, EnquiryForm };
export default Modal;
