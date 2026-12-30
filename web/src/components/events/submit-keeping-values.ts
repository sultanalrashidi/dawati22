import { startTransition, type FormEvent } from "react";

/**
 * Submits a form action without React's automatic form reset.
 *
 * After every `<form action>` React resets the form, and a reset drops a
 * controlled `<select>` on its FIRST option while its state still holds the
 * right one. On the edit forms that first option is «زفاف»: an admin who saved
 * a عقد قران and pressed save again turned it into a wedding: the card, the
 * event's name and the wallet pass with it. Submitting by hand leaves the
 * fields as they were typed. `action` stays on the form for a page whose
 * script has not loaded yet.
 */
export function submitKeepingValues(formAction: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
}
