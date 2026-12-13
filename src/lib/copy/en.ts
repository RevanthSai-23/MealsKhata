/** All visible text lives here so the app can be translated later. */
export const t = {
  nav: { home: "Home", customers: "Customers", tomorrow: "Tomorrow", payments: "Payments", settings: "Settings" },
  common: {
    addCustomer: "Add customer",
    signOut: "Sign out",
    cancel: "Cancel",
    save: "Save",
    close: "Close",
    retry: "Try again",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    somethingWrong: "Something went wrong",
    somethingWrongBody: "We could not load this. Check your internet and try again.",
  },
  status: { paid: "Paid", unpaid: "Not paid", partial: "Part paid", paused: "Paused", stopped: "Stopped", active: "Active" },
  food: { VEG: "Veg", NON_VEG: "Non-veg" },
  meal: { BREAKFAST: "Breakfast", LUNCH: "Lunch", DINNER: "Dinner", ALL: "All day" },
  plan: {
    BREAKFAST: "Breakfast",
    LUNCH: "Lunch",
    DINNER: "Dinner",
    BREAKFAST_LUNCH: "Breakfast + Lunch",
    LUNCH_DINNER: "Lunch + Dinner",
    BREAKFAST_LUNCH_DINNER: "All 3 meals",
  },
  method: { CASH: "Cash", BANK_TRANSFER: "Bank transfer", CARD: "Card", OTHER: "Other" },
} as const;
