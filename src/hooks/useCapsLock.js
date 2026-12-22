import { useState } from "react";

// Returns [isCapsLockOn, handlers]; spread handlers onto a password <input>.
export default function useCapsLock() {
  const [on, setOn] = useState(false);
  const update = (event) => {
    if (event.getModifierState) setOn(event.getModifierState("CapsLock"));
  };
  return [on, { onKeyDown: update, onKeyUp: update, onBlur: () => setOn(false) }];
}
