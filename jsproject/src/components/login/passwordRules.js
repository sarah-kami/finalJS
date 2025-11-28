export const PASSWORD_RULE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const PASSWORD_RULE_MESSAGE =
  "Password must be 8+ chars and include upper, lower, number, and symbol.";
