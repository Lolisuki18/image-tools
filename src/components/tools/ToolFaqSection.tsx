"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useZenMode } from "@/hooks/useZenMode";
import JsonLd from "@/components/seo/JsonLd";

export interface FaqItem {
  question: string;
  answer: string;
}

interface ToolFaqSectionProps {
  faqs: FaqItem[];
  title?: string;
  description?: string;
}

export default function ToolFaqSection({
  faqs,
  title = "Câu hỏi thường gặp",
  description = "Những thắc mắc phổ biến về tính năng, độ an toàn và cách sử dụng công cụ",
}: ToolFaqSectionProps) {
  const [openIndices, setOpenIndices] = useState<number[]>([0]); // Mở sẵn câu đầu tiên
  const zenMode = useZenMode();

  const toggleIndex = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  if (!faqs || faqs.length === 0 || zenMode) return null;

  return (
    <section className="mt-14 space-y-5">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }}
      />
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
            <HelpCircle size={16} />
          </span>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {title}
          </h2>
        </div>
        {description && (
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndices.includes(index);

          return (
            <div
              key={faq.question}
              className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                isOpen
                  ? "border-primary/30 bg-white shadow-sm ring-1 ring-primary/10 dark:border-blue-500/30 dark:bg-[#111726] dark:ring-blue-500/20"
                  : "border-slate-200/80 bg-white/70 hover:border-slate-300 hover:bg-white dark:border-slate-800/80 dark:bg-[#111726]/60 dark:hover:border-slate-700 dark:hover:bg-[#111726]"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleIndex(index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors"
              >
                <span
                  className={`text-sm font-semibold transition-colors ${
                    isOpen
                      ? "text-primary dark:text-blue-400"
                      : "text-slate-800 dark:text-slate-200"
                  }`}
                >
                  {faq.question}
                </span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ${
                    isOpen
                      ? "rotate-180 bg-primary-light text-primary dark:bg-blue-950 dark:text-blue-300"
                      : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  <ChevronDown size={14} />
                </span>
              </button>

              <div
                className={`grid transition-all duration-200 ease-in-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-slate-100 px-5 pt-3 pb-4 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-slate-800/80 dark:text-slate-300">
                    {faq.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
