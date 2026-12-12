import { useState } from "react";
import { Button } from "@/components/ui/button";
import { save } from "../api";
import type { PersonRow } from "../types";
import { FormDialog, FormError } from "./FormDialog";
import { PasswordNotice, type Created } from "./peopleDialogs";
import { useAction } from "./useAction";

/** Approve, deactivate or reactivate an account. */
export function AccountButtons({ p }: { p: PersonRow }) {
  const { busy, error, run } = useAction();
  const [confirm, setConfirm] = useState(false);
  const [reset, setReset] = useState<"ask" | Created | null>(null);
  const pending = p.status === "pending";
  const set = (status: "active" | "deactivated") => save("POST", `/people/${p.id}/status`, { status });
  return (
    <>
      {p.status !== "active" && (
        <Button size="sm" disabled={busy} onClick={() => void run(() => set("active"), `${p.name} ${pending ? "approved" : "reactivated"}`)}>
          {pending ? "Approve" : "Reactivate"}
        </Button>
      )}
      {p.status !== "deactivated" && (
        <Button size="sm" variant="ghost" onClick={() => setConfirm(true)}>
          {pending ? "Decline" : "Deactivate"}
        </Button>
      )}
      {p.status === "active" && (
        <Button size="sm" variant="ghost" onClick={() => setReset("ask")}>
          New password
        </Button>
      )}
      {reset === "ask" && (
        <FormDialog
          title={`New password for ${p.name}?`}
          description="Their current password stops working. You get a temporary one to give them."
          submitLabel="Make a new password"
          onCancel={() => setReset(null)}
          onSubmit={async () => setReset(await save<Created>("POST", `/people/${p.id}/password`))}
        />
      )}
      {reset && reset !== "ask" && <PasswordNotice created={reset} title="New temporary password" onClose={() => setReset(null)} />}
      <FormError error={error} />
      {confirm && (
        <FormDialog
          title={`${pending ? "Decline" : "Deactivate"} ${p.name}?`}
          description="They will not be able to sign in. Their records are kept, and you can reactivate the account later."
          submitLabel={pending ? "Decline" : "Deactivate"}
          danger
          done="Account updated"
          onClose={() => setConfirm(false)}
          onSubmit={() => set("deactivated")}
        />
      )}
    </>
  );
}
