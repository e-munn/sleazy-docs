"use client";
import { Accordion } from "@base-ui/react/accordion";
export default function Demo() {
return (<Accordion.Root className="w-60"><Accordion.Item value="one"><Accordion.Header><Accordion.Trigger className="w-full border-b border-current/10 py-3 text-left text-sm">What is a taste kit? +</Accordion.Trigger></Accordion.Header><Accordion.Panel className="py-3 text-sm opacity-65">Your favorite components, together.</Accordion.Panel></Accordion.Item></Accordion.Root>);
}
