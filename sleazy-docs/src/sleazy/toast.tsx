"use client";

import { Alert02Icon, Cancel01Icon } from "@hugeicons-pro/core-stroke-rounded";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { AccountLink } from "./account";
import { useAccount } from "./sync";

// Shown once, the moment someone first saves something: it only lives in this browser for now,
// with a nudge to sign up.
export function UserToast() {
  const account = useAccount();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const show = () => setShown(true);
    window.addEventListener("sleazy-saved", show);
    return () => window.removeEventListener("sleazy-saved", show);
  }, []);

  if (!shown || account.user || !account.configured) return null;
  return (
    <div className="sleazy-toast" role="status">
      <HugeiconsIcon icon={Alert02Icon} size={18} strokeWidth={2} />
      <p>
        Saved in this browser. Sign in to sync across browsers.
      </p>
      <AccountLink />
      <button type="button" className="sleazy-toast-close" aria-label="Dismiss" onClick={() => setShown(false)}>
        <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
      </button>
    </div>
  );
}
