function createGoogleMapsLink({zip, city, street}) {
    const address = `${street}, ${zip} ${city}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}


function buildDateTime(date, time) {
    const [year, month, day] = date.split("-");
    const [hour, minute] = time.split(":");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute)
    );
}

function escapeICSText(text = "") {
    return text
        .replace(/\\/g, "\\\\")   // Backslash zuerst!
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
}

function foldICSLines(icsContent) {
    const MAX_LENGTH = 75;

    return icsContent
        .split("\n")
        .map(line => {
            if (line.length <= MAX_LENGTH) return line;

            let result = "";
            while (line.length > MAX_LENGTH) {
                result += line.slice(0, MAX_LENGTH) + "\r\n ";
                line = line.slice(MAX_LENGTH);
            }
            return result + line;
        })
        .join("\r\n");
}

export function createICS(formData) {
    const {
        zeitpunkt_termin,
        dauer_termin,
        anmerkung,
        notizVermerk,
        nachname,
        vorname,
        ort,
        plz,
        strasse_hausnr,
        PREIS,
        email,
        telefon,
        auftrag,
        angebotsstatus
    } = formData;

    const start_isoString = zeitpunkt_termin;
    const start_dateObject = new Date(start_isoString);
    const start = start_dateObject;
    const end = new Date(start.getTime() + dauer_termin * 60 * 1000);

    const safeAnmerkung = escapeICSText(anmerkung);
    const safeNotizVermerk = escapeICSText(notizVermerk);

    const formatDate = (d) =>
        d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const nowStamp = formatDate(new Date());

    const mapsLink = createGoogleMapsLink({"zip": plz, "city": ort, "street": strasse_hausnr});

    const summary = ort?.trim() && plz?.trim()
        ? `${escapeICSText(plz)} ${escapeICSText(ort)}`
        : ` `;

    const descriptionText = `
Name: ${vorname} ${nachname}
Adresse: ${plz} ${ort}, ${strasse_hausnr}
Telefon: ${telefon}
Email: ${email}
PREIS: ${PREIS}
Auftrag: ${auftrag}
Angebotsstatus: ${angebotsstatus}
Anmerkung: ${safeAnmerkung}
Notiz/Vermerk: ${safeNotizVermerk}

Ort auf Google Maps:
${mapsLink}
`.trim();

    const icsRaw = `
BEGIN:VCALENDAR
VERSION:2.0
CALSCALE:GREGORIAN
METHOD:PUBLISH
PRODID:-//My React App//DE
BEGIN:VEVENT
UID:${crypto.randomUUID()}
DTSTAMP:${nowStamp}
CREATED:${nowStamp}
LAST-MODIFIED:${nowStamp}
SEQUENCE:0
STATUS:CONFIRMED
TRANSP:OPAQUE
DTSTART:${formatDate(start)}
DTEND:${formatDate(end)}
SUMMARY:${summary}
DESCRIPTION:${escapeICSText(descriptionText)}
LOCATION:${escapeICSText(`${plz} ${ort}, ${strasse_hausnr}`)}
URL:${mapsLink}
END:VEVENT
END:VCALENDAR
`.trim();

    return foldICSLines(icsRaw);

}


export function downloadICS(icsContent) {
    const blob = new Blob([icsContent], {
        type: "text/calendar;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "termin.ics";
    a.click();
    URL.revokeObjectURL(url);
}
































