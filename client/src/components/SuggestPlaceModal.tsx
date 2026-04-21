import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, CheckCircle2, UtensilsCrossed, Palette, ShoppingBag, Calendar } from "lucide-react";
import { useCurrentUser } from "@/lib/userContext";

interface SuggestPlaceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: "eat-drink",           label: "Eat & Drink",          icon: UtensilsCrossed },
  { id: "arts-culture",        label: "Arts & Culture",        icon: Palette },
  { id: "shops-boutiques",     label: "Shops & Boutiques",     icon: ShoppingBag },
  { id: "experiences-events",  label: "Experiences & Events",  icon: Calendar },
];

export default function SuggestPlaceModal({ isOpen, onClose }: SuggestPlaceModalProps) {
  const { currentUser } = useCurrentUser();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setName("");
    setCategory("");
    setNeighborhood("");
    setNotes("");
    setError("");
    setSuccess(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Please enter the name of the place.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: currentUser?.id ?? null,
          name: name.trim(),
          category: category || null,
          neighborhood: neighborhood.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-[900]"
            onClick={handleClose}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed bottom-0 left-0 right-0 z-[910] bg-[#fdfbf7] rounded-t-[28px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-gray-300 rounded-full" />
            </div>

            <div className="px-5 pb-8 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5 pt-2">
                <div>
                  <h2 className="text-xl font-display font-bold text-gray-900">Suggest a Spot</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Know a place we should add? Tell us about it.</p>
                </div>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
                  data-testid="button-close-suggest-modal"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              </div>

              {success ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                  data-testid="suggestion-success"
                >
                  <div className="w-16 h-16 rounded-full bg-[#9B2335]/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-[#9B2335]" />
                  </div>
                  <h3 className="text-lg font-display font-bold text-gray-900 mb-2">Thank you!</h3>
                  <p className="text-sm text-gray-500 max-w-xs mx-auto leading-relaxed">
                    Our team will look into it. If it's a great fit, it might show up on the map — and we'll let you know.
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-6 px-8 py-2.5 bg-[#9B2335] text-white rounded-full text-sm font-medium"
                    data-testid="button-close-success"
                  >
                    Done
                  </button>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                      Name of the place <span className="text-[#9B2335]">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Russ & Daughters"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setError(""); }}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9B2335]/20 focus:border-[#9B2335] bg-white transition-all"
                      data-testid="input-suggest-name"
                    />
                    {error && (
                      <p className="text-xs text-red-500 mt-1" data-testid="text-suggest-error">{error}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Category</label>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const active = category === cat.id;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => setCategory(active ? "" : cat.id)}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                              active
                                ? "border-[#9B2335] bg-[#9B2335]/8 text-[#9B2335]"
                                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                            }`}
                            data-testid={`suggest-category-${cat.id}`}
                          >
                            <Icon className="h-4 w-4 flex-shrink-0" />
                            <span className="text-xs leading-tight">{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Neighborhood</label>
                    <input
                      type="text"
                      placeholder="e.g. Lower East Side, Brooklyn"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9B2335]/20 focus:border-[#9B2335] bg-white transition-all"
                      data-testid="input-suggest-neighborhood"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Why do you love it?</label>
                    <textarea
                      placeholder="Tell us what makes this place special..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9B2335]/20 focus:border-[#9B2335] bg-white resize-none transition-all"
                      data-testid="input-suggest-notes"
                    />
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !name.trim()}
                    className="w-full bg-[#9B2335] text-white rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#7a1c29] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-submit-suggestion"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending…" : "Submit Suggestion"}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
