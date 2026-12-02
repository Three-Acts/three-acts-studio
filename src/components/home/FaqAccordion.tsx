import { Accordion } from "@base-ui/react/accordion";

type Props = {
  items: { q: string; a: string }[];
};

/**
 * Figma "FAQ item" (28:175): accordion item, multiple can be open.
 * Motion: height + opacity 200ms ease-out; instant with prefers-reduced-motion.
 */
export default function FaqAccordion({ items }: Props) {
  return (
    <Accordion.Root multiple defaultValue={[0]} hiddenUntilFound className="flex flex-col">
      {items.map((item, i) => (
        <Accordion.Item key={item.q} value={i} className="border-t border-line">
          <Accordion.Header className="m-0">
            <Accordion.Trigger className="group flex w-full cursor-pointer items-center gap-6 px-4 py-6 text-left text-h6 text-fg outline-none transition-colors hover:bg-surface-subtle/60 focus-visible:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 data-[panel-open]:pb-3">
              <span className="flex-1">{item.q}</span>
              <span aria-hidden="true" className="relative size-5 shrink-0">
                <span className="absolute top-1/2 left-1/2 h-[1.5px] w-3 -translate-x-1/2 -translate-y-1/2 bg-current" />
                <span className="absolute top-1/2 left-1/2 h-3 w-[1.5px] -translate-x-1/2 -translate-y-1/2 bg-current transition-transform duration-200 ease-out group-data-[panel-open]:scale-y-0 motion-reduce:transition-none" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden opacity-100 transition-[height,opacity] duration-200 ease-out data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            <p className="px-4 pb-6 text-body-sm text-fg-muted">{item.a}</p>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
