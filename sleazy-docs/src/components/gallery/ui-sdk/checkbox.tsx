"use client";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";

export default function Demo() {
  return <label className="flex cursor-pointer items-center gap-3 text-sm">
    <Checkbox defaultChecked className="flex size-5 items-center justify-center rounded border border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2">
      <CheckboxIndicator aria-hidden="true">✓</CheckboxIndicator>
    </Checkbox>
    Send me updates
  </label>;
}
