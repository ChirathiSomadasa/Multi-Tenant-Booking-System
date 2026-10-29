import { describe, it, expect } from "vitest";
import { hhmmToMinutes, minutesToHhmm, formatMinutesTo12h } from "./time";

describe("src/lib/time.ts", () => {
  describe("hhmmToMinutes", () => {
    it("converts start of day '00:00' to 0", () => {
      expect(hhmmToMinutes("00:00")).toBe(0);
    });

    it("converts morning time '09:00' to 540", () => {
      expect(hhmmToMinutes("09:00")).toBe(540);
    });

    it("converts afternoon time '17:30' to 1050", () => {
      expect(hhmmToMinutes("17:30")).toBe(1050);
    });

    it("converts end of day '23:59' to 1439", () => {
      expect(hhmmToMinutes("23:59")).toBe(1439);
    });

    it("converts midnight boundary '24:00' to 1440", () => {
      expect(hhmmToMinutes("24:00")).toBe(1440);
    });

    it("handles whitespace around valid input", () => {
      expect(hhmmToMinutes("  08:15  ")).toBe(495);
    });

    it("throws error for invalid format or out of bounds values", () => {
      expect(() => hhmmToMinutes("25:00")).toThrow();
      expect(() => hhmmToMinutes("12:60")).toThrow();
      expect(() => hhmmToMinutes("9:00")).toThrow(); // missing leading zero
      expect(() => hhmmToMinutes("abcd")).toThrow();
      expect(() => hhmmToMinutes("")).toThrow();
      expect(() => hhmmToMinutes("-01:00")).toThrow();
      expect(() => hhmmToMinutes("24:01")).toThrow();
    });
  });

  describe("minutesToHhmm", () => {
    it("converts 0 to '00:00'", () => {
      expect(minutesToHhmm(0)).toBe("00:00");
    });

    it("converts 540 to '09:00'", () => {
      expect(minutesToHhmm(540)).toBe("09:00");
    });

    it("converts 1050 to '17:30'", () => {
      expect(minutesToHhmm(1050)).toBe("17:30");
    });

    it("converts 1439 to '23:59'", () => {
      expect(minutesToHhmm(1439)).toBe("23:59");
    });

    it("converts 1440 to '24:00'", () => {
      expect(minutesToHhmm(1440)).toBe("24:00");
    });

    it("throws error for negative or out of bounds minutes", () => {
      expect(() => minutesToHhmm(-1)).toThrow();
      expect(() => minutesToHhmm(1441)).toThrow();
      expect(() => minutesToHhmm(1.5)).toThrow();
      // @ts-expect-error test non-number
      expect(() => minutesToHhmm("540")).toThrow();
    });
  });

  describe("formatMinutesTo12h", () => {
    it("formats 0 as '12:00 AM'", () => {
      expect(formatMinutesTo12h(0)).toBe("12:00 AM");
    });

    it("formats 540 as '9:00 AM'", () => {
      expect(formatMinutesTo12h(540)).toBe("9:00 AM");
    });

    it("formats 720 as '12:00 PM'", () => {
      expect(formatMinutesTo12h(720)).toBe("12:00 PM");
    });

    it("formats 1050 as '5:30 PM'", () => {
      expect(formatMinutesTo12h(1050)).toBe("5:30 PM");
    });

    it("formats 1440 as '12:00 AM (next day)'", () => {
      expect(formatMinutesTo12h(1440)).toBe("12:00 AM (next day)");
    });
  });

  describe("roundtrip property", () => {
    it("minutesToHhmm and hhmmToMinutes roundtrip across valid sample minutes", () => {
      const samples = [0, 15, 60, 540, 720, 1050, 1439, 1440];
      for (const m of samples) {
        expect(hhmmToMinutes(minutesToHhmm(m))).toBe(m);
      }
    });
  });
});
