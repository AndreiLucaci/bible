import { getPassage as getBalancedPassage } from "./programs/balanced";
import { getPassage as getLegacyPassage } from "./programs/legacy";

export const PROGRAM_STORAGE_KEY = "scriptum-deus:reading-program";
export const PROGRAMS = {
  LEGACY: "legacy",
  BALANCED: "balanced",
};

export const getDefaultProgram = (date = new Date()) =>
  date.getFullYear() >= 2027 ? PROGRAMS.BALANCED : PROGRAMS.LEGACY;

export const getProgramStorageKey = (date = new Date()) => `${PROGRAM_STORAGE_KEY}:${date.getFullYear()}`;

export const getPassage = (inputDate = undefined, language = "en", program = undefined) => {
  const date = inputDate || new Date();
  const activeProgram = program || getDefaultProgram(date);
  const getProgramPassage = activeProgram === PROGRAMS.BALANCED ? getBalancedPassage : getLegacyPassage;

  return getProgramPassage(date, language);
};

export const passage = (inputDate = undefined, language = "en", program = undefined) => {
  const { forToday, date } = getPassage(inputDate, language, program);

  return {
    forToday,
    display: {
      static: "Pasajul zile pentru:",
      date,
    },
  };
};
