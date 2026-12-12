"use client";

import Accordion from "@/components/annnimate/accordion/accordion";

/** Terms, one open at a time; the answer's lines rise in as it opens. */
export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Accordion allowMultiple={false} duration={0.8} ease="expo.inOut" iconMode="both" iconRotation={-180}>
      {items.map((t, i) => (
        <Accordion.Item
          key={t.q}
          defaultOpen={i === 0}
          duration={0.8}
          ease="expo.inOut"
          iconMode="both"
          iconRotation={-180}
          enableStagger
          staggerDuration={0.6}
          staggerDelay={0.15}
          staggerEase="expo.out"
          staggerYPercent={110}
          staggerStartDelay={200}
        >
          {({ toggle, isOpen, contentRef, iconRef, verticalBarRef }) => (
            <>
              <button onClick={toggle} className="accordion_trigger" aria-expanded={isOpen}>
                <span className="accordion_title">{t.q}</span>
                <svg ref={iconRef} className="accordion_icon" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path ref={verticalBarRef} d="M8 1V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M1 8H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <div ref={contentRef} className="accordion_content">
                <p className="accordion_text">{t.a}</p>
              </div>
            </>
          )}
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
