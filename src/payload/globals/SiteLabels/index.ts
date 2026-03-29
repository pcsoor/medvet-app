import { GlobalConfig } from "payload"

export const SiteLabels: GlobalConfig = {
  slug: "site-labels",
  label: "Oldal szövegek",
  access: {
    read: () => true,
  },
  admin: {
    group: "Beállítások",
    description: "Az oldalon megjelenő feliratok, címkék és gombok szövegeinek szerkesztése.",
  },
  fields: [
    {
      type: "collapsible",
      label: "Rendelési naptár",
      admin: {
        initCollapsed: true,
        description: "A heti rendelési naptárban megjelenő feliratok és navigációs gombok",
      },
      fields: [
        {
          name: "calendarDayNames",
          type: "text",
          label: "Napok nevei",
          defaultValue: "Hétfő, Kedd, Szerda, Csütörtök, Péntek, Szombat, Vasárnap",
          admin: {
            description: "A hét napjai vesszővel elválasztva, hétfőtől vasárnapig",
          },
        },
        {
          type: "row",
          fields: [
            {
              name: "calendarClosed",
              type: "text",
              label: '"Zárva" felirat',
              defaultValue: "Zárva",
              admin: { width: "50%" },
            },
            {
              name: "calendarNoSchedule",
              type: "text",
              label: '"Nincs beosztás" felirat',
              defaultValue: "Még nincs beosztás",
              admin: { width: "50%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "calendarDoctorFallbackPosition",
              type: "text",
              label: "Orvos pozíció (ha nincs megadva)",
              defaultValue: "Állatorvos",
              admin: { width: "50%" },
            },
            {
              name: "calendarCurrentWeek",
              type: "text",
              label: '"Aktuális hét" jelző',
              defaultValue: "Aktuális",
              admin: { width: "50%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "calendarPrevWeek",
              type: "text",
              label: '"Előző hét" gomb',
              defaultValue: "Előző hét",
              admin: { width: "33%" },
            },
            {
              name: "calendarNextWeek",
              type: "text",
              label: '"Következő hét" gomb',
              defaultValue: "Következő hét",
              admin: { width: "33%" },
            },
            {
              name: "calendarToday",
              type: "text",
              label: '"Ma" gomb',
              defaultValue: "Ma",
              admin: { width: "33%" },
            },
          ],
        },
        {
          name: "calendarTodayAriaLabel",
          type: "text",
          label: '"Ma" gomb leírása (akadálymentesség)',
          defaultValue: "Ugrás a mai napra",
          admin: {
            description: "Képernyőolvasók számára megjelenő leírás",
          },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Lista kártyák",
      admin: {
        initCollapsed: true,
        description: "A blog bejegyzések és orvos kártyákon megjelenő link szövegek",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "blogCardReadMore",
              type: "text",
              label: "Blog kártya link",
              defaultValue: "Tovább olvasom",
              admin: { width: "50%" },
            },
            {
              name: "doctorCardReadMore",
              type: "text",
              label: "Orvos kártya link",
              defaultValue: "Bővebben",
              admin: { width: "50%" },
            },
          ],
        },
      ],
    },
    {
      type: "collapsible",
      label: "Nyitvatartás kártya",
      admin: {
        initCollapsed: true,
        description: "Az oldalsávban megjelenő nyitvatartás kártya feliratai",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "bhCardTitle",
              type: "text",
              label: "Kártya cím",
              defaultValue: "Nyitvatartás",
              admin: { width: "50%" },
            },
            {
              name: "bhCardPhoneLabel",
              type: "text",
              label: "Telefonszám felirat",
              defaultValue: "Telefonszám:",
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "bhCardHoursSubtitle",
          type: "text",
          label: "Nyitvatartás alcím",
          defaultValue: "Nyitvatartás:",
        },
      ],
    },
    {
      type: "collapsible",
      label: "Orvos profil oldal",
      admin: {
        initCollapsed: true,
        description: "Az egyes orvosok profil oldalán megjelenő feliratok",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "doctorWeeklySchedule",
              type: "text",
              label: '"E heti időpontok" felirat',
              defaultValue: "E heti időpontok",
              admin: { width: "50%" },
            },
            {
              name: "doctorNotAvailable",
              type: "text",
              label: '"Nem rendel" felirat',
              defaultValue: "nem rendel",
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "doctorSidebarTitle",
          type: "text",
          label: "Oldalsáv cím",
          defaultValue: "Elérhetőség",
          admin: {
            description:
              "Az orvos profil oldalán, az oldalsávban megjelenő nyitvatartás kártya címe",
          },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Hibaoldalak",
      admin: {
        initCollapsed: true,
        description: "A 404 (nem található) és egyéb hibaoldalakon megjelenő szövegek",
      },
      fields: [
        {
          name: "notFoundTitle",
          type: "text",
          label: '"Nem található" oldal címe',
          defaultValue: "Az oldal nem található",
        },
        {
          name: "notFoundMessage",
          type: "text",
          label: '"Nem található" oldal üzenete',
          defaultValue: "A keresett oldal nem létezik vagy áthelyezésre került.",
        },
        {
          name: "notFoundButton",
          type: "text",
          label: '"Nem található" oldal gombja',
          defaultValue: "Vissza a főoldalra",
        },
        {
          name: "errorTitle",
          type: "text",
          label: "Hibaoldal címe",
          defaultValue: "Hiba történt",
        },
        {
          name: "errorMessage",
          type: "text",
          label: "Hibaoldal üzenete",
          defaultValue:
            "Sajnáljuk, váratlan hiba történt az oldal betöltése közben. Kérjük, próbálja újra.",
        },
        {
          name: "errorButton",
          type: "text",
          label: "Hibaoldal gombja",
          defaultValue: "Újrapróbálás",
        },
      ],
    },
    {
      type: "collapsible",
      label: "Egyéb feliratok",
      admin: {
        initCollapsed: true,
        description: "Gombok, menü és akadálymentességi szövegek",
      },
      fields: [
        {
          name: "backButtonLabel",
          type: "text",
          label: '"Vissza" gomb felirata',
          defaultValue: "Vissza",
        },
        {
          name: "mapTitleSuffix",
          type: "text",
          label: "Térkép cím utótag",
          defaultValue: "térkép",
          admin: {
            description:
              'A kapcsolat oldalon a térkép címében jelenik meg (pl. "Med.Vet. - térkép")',
          },
        },
        {
          name: "menuOpenLabel",
          type: "text",
          label: "Menü megnyitás szövege (akadálymentesség)",
          defaultValue: "Menü megnyitása",
        },
        {
          name: "menuCloseLabel",
          type: "text",
          label: "Menü bezárás szövege (akadálymentesség)",
          defaultValue: "Menü bezárása",
        },
        {
          name: "mobileNavLabel",
          type: "text",
          label: "Mobil navigáció neve (akadálymentesség)",
          defaultValue: "Mobil navigáció",
        },
      ],
    },
  ],
}
