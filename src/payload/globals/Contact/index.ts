import { GlobalConfig } from "payload"

export const Contact: GlobalConfig = {
  slug: "contact",
  label: "Elérhetőség",
  access: {
    read: () => true,
  },
  admin: {
    group: "Beállítások",
  },
  fields: [
    {
      name: "companyName",
      type: "text",
      label: "Cég neve",
      required: true,
      defaultValue: "Med.Vet. Állatorvosi Rendelő",
      localized: true,
      admin: {
        description: "Megjelenik a footerben, az oldal címében és a meta adatokban",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "phoneNumber",
          type: "text",
          label: "Telefonszám",
          required: true,
          admin: { width: "50%" },
        },
        {
          name: "email",
          type: "email",
          label: "Email cím",
          required: true,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "address",
      type: "text",
      label: "Lakcím",
      required: true,
      localized: true,
    },
    {
      name: "googleMapsUrl",
      type: "text",
      label: "Google Maps URL (opcionális)",
      admin: {
        description: "Hagyd üresen ha azt szeretnéd, hogy a lakcím mezőből generálja ki",
      },
    },
    {
      type: "collapsible",
      label: "Google és keresőoptimalizálás (SEO)",
      admin: {
        initCollapsed: true,
        description:
          "Ezeket az adatokat a Google olvassa ki a weboldalból. Segítenek, hogy a rendelő a helyi keresésekben (pl. „állatorvos 13. kerület”) megjelenjen.",
      },
      fields: [
        {
          name: "profileLinks",
          type: "array",
          label: "Online profilok",
          labels: { singular: "Profil", plural: "Profilok" },
          admin: {
            description:
              "A rendelő Google cégprofilja (Google Térkép → a rendelő → Megosztás → Link másolása), Facebook, Instagram stb. Így a Google tudja, hogy ezek ugyanahhoz a rendelőhöz tartoznak.",
          },
          fields: [
            {
              name: "url",
              type: "text",
              label: "Link",
              required: true,
              validate: (value: string | null | undefined) =>
                !value || /^https?:\/\/\S+$/.test(value)
                  ? true
                  : "Teljes linket adj meg, https://-sel kezdve.",
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "latitude",
              type: "number",
              label: "Szélesség (latitude)",
              admin: {
                width: "33%",
                step: 0.000001,
                description:
                  "Google Térképen jobb klikk a rendelő bejáratára: az első sor két száma közül az első (pl. 47.5170).",
              },
            },
            {
              name: "longitude",
              type: "number",
              label: "Hosszúság (longitude)",
              admin: {
                width: "33%",
                step: 0.000001,
                description: "Ugyanabból a sorból a második szám (pl. 19.0530).",
              },
            },
            {
              name: "foundingYear",
              type: "number",
              label: "Alapítás éve",
              min: 1900,
              max: 2100,
              admin: { width: "33%" },
            },
          ],
        },
      ],
    },
    {
      name: "developerLinkClicks",
      type: "number",
      label: "Developer Link Clicks",
      defaultValue: 0,
      admin: {
        readOnly: true,
        description: "A fejlesztő linkjére történt kattintások száma",
      },
    },
    {
      type: "collapsible",
      label: "Kapcsolat oldal szövegek",
      admin: {
        initCollapsed: true,
        description: "A kapcsolat oldalon megjelenő szekció címek és üzenetek",
      },
      fields: [
        {
          name: "formHeading",
          type: "text",
          label: "Űrlap cím",
          defaultValue: "Írjon nekünk",
          localized: true,
        },
        {
          name: "formSuccessMessage",
          type: "text",
          label: "Sikeres küldés üzenet",
          defaultValue: "Köszönjük megkeresését! Hamarosan felvesszük Önnel a kapcsolatot.",
          localized: true,
        },
        {
          type: "row",
          fields: [
            {
              name: "addressTitle",
              type: "text",
              label: "Cím kártya címe",
              defaultValue: "Keresse fel rendelőnket",
              localized: true,
              admin: { width: "50%" },
            },
            {
              name: "phoneTitle",
              type: "text",
              label: "Telefon kártya címe",
              defaultValue: "Hívjon bennünket",
              localized: true,
              admin: { width: "50%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "hoursTitle",
              type: "text",
              label: "Nyitvatartás kártya címe",
              defaultValue: "Nyitvatartás",
              localized: true,
              admin: { width: "50%" },
            },
            {
              name: "emailTitle",
              type: "text",
              label: "Email kártya címe",
              defaultValue: "Írjon e-mailt",
              localized: true,
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "emailNote",
          type: "text",
          label: "Email megjegyzés",
          defaultValue: "1-2 munkanapon belül válaszolunk Önnek",
          localized: true,
        },
      ],
    },
    {
      type: "collapsible",
      label: "Kapcsolat űrlap mezők",
      admin: {
        initCollapsed: true,
        description: "Az űrlap mezőinek címkéi, placeholder szövegei és gombjai",
      },
      fields: [
        {
          name: "formErrorMessage",
          type: "text",
          label: "Hibaüzenet",
          defaultValue: "Hiba történt az üzenet küldése közben.",
          localized: true,
        },
        {
          type: "row",
          fields: [
            {
              name: "formNameLabel",
              type: "text",
              label: "Név mező címke",
              defaultValue: "Név",
              admin: { width: "50%" },
              localized: true,
            },
            {
              name: "formNamePlaceholder",
              type: "text",
              label: "Név mező placeholder",
              defaultValue: "Teljes név",
              admin: { width: "50%" },
              localized: true,
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "formEmailLabel",
              type: "text",
              label: "Email mező címke",
              defaultValue: "Email",
              admin: { width: "50%" },
              localized: true,
            },
            {
              name: "formEmailPlaceholder",
              type: "text",
              label: "Email mező placeholder",
              defaultValue: "pelda@email.hu",
              admin: { width: "50%" },
              localized: true,
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "formPhoneLabel",
              type: "text",
              label: "Telefon mező címke",
              defaultValue: "Telefonszám",
              admin: { width: "50%" },
              localized: true,
            },
            {
              name: "formPhonePlaceholder",
              type: "text",
              label: "Telefon mező placeholder",
              defaultValue: "+36 30 123 4567",
              admin: { width: "50%" },
              localized: true,
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "formSubjectLabel",
              type: "text",
              label: "Tárgy mező címke",
              defaultValue: "Tárgy",
              admin: { width: "50%" },
              localized: true,
            },
            {
              name: "formSubjectPlaceholder",
              type: "text",
              label: "Tárgy mező placeholder",
              defaultValue: "Miben segíthetünk?",
              admin: { width: "50%" },
              localized: true,
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "formMessageLabel",
              type: "text",
              label: "Üzenet mező címke",
              defaultValue: "Üzenet",
              admin: { width: "50%" },
              localized: true,
            },
            {
              name: "formMessagePlaceholder",
              type: "text",
              label: "Üzenet mező placeholder",
              defaultValue: "Írja le kérdését vagy üzenetét...",
              admin: { width: "50%" },
              localized: true,
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "formSubmitButton",
              type: "text",
              label: "Küldés gomb szöveg",
              defaultValue: "Üzenet küldése",
              admin: { width: "50%" },
              localized: true,
            },
            {
              name: "formSubmittingButton",
              type: "text",
              label: "Küldés közben gomb szöveg",
              defaultValue: "Küldés...",
              admin: { width: "50%" },
              localized: true,
            },
          ],
        },
      ],
    },
  ],
}
