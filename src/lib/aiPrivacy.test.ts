import { describe, expect, it } from "vitest";
import { pseudonymize } from "./aiPrivacy";

describe("pseudonymize", () => {
  const cv = `Mario Rossi
mario.rossi@example.com • +39 333 1234567 • Milano
Tel. ufficio 02-1234567, cell. 333 123 4567
Esperienza 2015-2019-2021, 01/2020 - 03/2021, RAL 30.000 - 40.000 €
Contatto secondario: MARIO.ROSSI@example.com`;

  it("toglie email e telefoni, lascia date e importi", () => {
    const { text } = pseudonymize(cv);
    expect(text).not.toContain("mario.rossi@example.com");
    expect(text).not.toContain("333 1234567");
    expect(text).not.toContain("02-1234567");
    expect(text).not.toContain("333 123 4567");
    expect(text).toContain("[EMAIL_1]");
    expect(text).toContain("[EMAIL_2]");
    expect(text).toContain("[TEL_3]");
    expect(text).toContain("2015-2019-2021");
    expect(text).toContain("01/2020 - 03/2021");
    expect(text).toContain("30.000 - 40.000");
    expect(text).toContain("Mario Rossi");
  });

  it("stesso valore, stesso segnaposto", () => {
    const { text } = pseudonymize("a@example.com e di nuovo a@example.com");
    expect(text).toBe("[EMAIL_1] e di nuovo [EMAIL_1]");
  });

  it("rimette i contatti nella risposta, anche dentro JSON", () => {
    const { text, restore } = pseudonymize(cv);
    const email = text.match(/\[EMAIL_1\]/)![0];
    const phone = text.match(/\[TEL_1\]/)![0];
    const output = JSON.stringify({ email, phone, nota: "invariato" });
    expect(JSON.parse(restore(output))).toEqual({ email: "mario.rossi@example.com", phone: "+39 333 1234567", nota: "invariato" });
  });
});
