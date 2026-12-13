import React, {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {api, usesTestDB} from "../api/axios";
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {ProgressSpinner} from 'primereact/progressspinner';
//import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {classNames} from 'primereact/utils';
import {Calendar} from "primereact/calendar";
import {InputText} from 'primereact/inputtext';
import {Button} from 'primereact/button';
import {Checkbox} from 'primereact/checkbox';
import {Dropdown} from 'primereact/dropdown';
import {Dialog} from 'primereact/dialog';
import {InputTextarea} from 'primereact/inputtextarea';
import telefonIcon from "/src/assets/headset.webp";
import emailIcon from "/src/assets/email.png";
import {Tooltip} from "primereact/tooltip";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {Toast} from 'primereact/toast';
import {createICS, downloadICS} from "../utils/icsHelper.js"
import {utcToLocalString} from "../utils/helpers.js"
import {apiBaseUrl, getBgColorOfAngebotsstatus} from "../utils/helpers";
    
export default function AnfrageEntryDetails({
                                           visible, setVisible,
                                           selectedId,
                                           colOptions,
                                           optionsVermittler,
                                           userInfo,
                                           selectedYear,
                                           selectedMonth,
                                           pageSize,
                                           mailto_subject, mailto_body1, mailto_body2, mailto_body3,
                                       }) {
    const formAutoComplete = !usesTestDB() ? "off" : "on";
    const queryClient = useQueryClient();
    const [colorAngebotsstatus, setColorAngebotsstatus] = useState("");
    const [clVersandVisible, setClVersandVisible] = useState(false);
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const [createEventDialogVisible, setCreateEventDialogVisible] = useState(false);
    const clVersandAnredeInitialState = "Sehr geehrte/r ";
    const [clVersandAnrede, setClVersandAnrede] = useState(clVersandAnredeInitialState);
    const toast = useRef(null);
    const optionsTermindauer = [{"name": "0:30", "value": "30"}, {"name": "1:00", "value": "60"}, {
        "name": "1:30",
        "value": "90"
    }, {"name": "2:00", "value": "120"}];

    const nachricht = (anrede, nachname) => {
        let textNachricht = "";
        const text1 = "";
        const text2 = "Herzlichen Dank für Ihre Anfrage. <br>" +
            "Anbei die gewünschten Informationen.<br>" +
            "Für allfällige Fragen stehen wir gerne jederzeit persönlich zur Verfügung.<br>" +
            "Mit freundlichen Grüßen<br>";
        const text3 = "";

        if (anrede === "herr") {
            textNachricht = text1 + "Sehr geehrter Herr " + nachname + ",<br>" + text2 + userInfo?.vorname + " " + userInfo?.nachname + text3;
            anrede = "Sehr geehrter Herr " + nachname;
        } else if (anrede === "frau") {
            textNachricht = text1 + "Sehr geehrte Frau " + nachname + ",<br>" + text2 + userInfo?.vorname + " " + userInfo?.nachname + text3;
            anrede = "Sehr geehrte Frau " + nachname;
        } else {
            textNachricht = text1 + "Sehr geehrte/r  _______ " + "<br>" + text2 + userInfo?.vorname + " " + userInfo?.nachname + text3;
            anrede = "Sehr geehrte/r  _______ ";
        }

        let htmlNachricht = "<!DOCTYPE html>\n" +
            "<body>\n" +
            "<html><head>\n" +
            "<meta http-equiv=\"content-type\" content=\"text/html; \">\n" +
            "\t</head>\n" +
            "\t<body><div class=\"moz-text-html\" lang=\"x-unicode\">" + anrede + ",<br><br>Herzlichen Dank für Ihre Anfrage.<br>\n" +
            "\n" +
            "Gerne übermitteln wir im Anhang die gewünschten Informationen.<br>\n" +
            "<br>\n" +
            "<br>\n" +
            "Mit freundlichen Grüßen<br>\n" +
            "" + userInfo?.vorname + " " + userInfo?.nachname + "<br><br>\n" +
            "\n" +
            "<table style=\"font-size:10pt\">\n" +
            "\t<tbody><tr>\n" +
            "\t\t<td>\n" +
            "\t\t\t<span style=\"color:#FF9900;font-weight:bold\">Office GmbH</span><br>\n" +
            "\t\t\tOffice GmbH<br>\n" +
            "\t\t\tTestweg 3<br>\n" +
            "\t\t\t4711 Musterstadt<br>\n" +
            "\t\t\tM +43 699 123 45 678<br>\n" +
            "\t\t\tT +43 4711 12 345\t\t\n" +
            "\t\t</td>\n" +
            "\t\t<td>\n" +
            "\t\t\t<img style=\"float:right; width:150px\" src=\"https://www.test.at/infoversand/officelogo.png\" alt=\"Office-Logo\">\n" +
            "\t\t</td>\n" +
            "\t</tr>\n" +
            "\t<tr>\n" +
            "\t\t<td>\n" +
            "\t\t\t<a href=\"mailto:office@test.at\">office@test.at</a><br>\n" +
            "\t\t\t<a href=\"www.test.at\">www.test.at</a>\n" +
            "\t\t</td>\n" +
            "\t\t<td>\n" +
            "\t\t\t<img style=\"float:right; width: 80px\" src=\"https://www.test.at/infoversand/ingbuero.png\" alt=\"Ing-Büro-Logo\">\n" +
            "\t\t</td>\n" +
            "\t</tr>\n" +
            "</tbody></table></div></body></html>\n"

        return htmlNachricht;
    }
    const [msgBody, setMsgBody] = useState(nachricht('', ''));

    const editor = useRef(null);
    const config = useMemo(
        () => ({
            readonly: false,
            placeholder: 'Start typing...'
        }),
        []
    );
    const handleBlur = useCallback((newContent) => {
        setMsgBody(newContent);
    }, []);
    const handleChange = useCallback((newContent) => {
        setMsgBody(newContent);
    }, []);

    const fetchEntry = async () => {
        if (!selectedId) {
            return [];
        }
        const response = await api.get("api/getById/" + selectedId)
        setColorAngebotsstatus(getBgColorOfAngebotsstatus(response.data?.resultRow?.angebotsstatus));
        return response.data;
    }
    const {
        data: eintrag,
        error: error_eintragTp,
        isLoading: isLoading_eintragTp,
    } = useQuery({
        queryKey: ['eintragTp', selectedId],
        queryFn: fetchEntry,
    })

    useEffect(() => {
        if (!selectedId) {
            return
        }
        setMsgBody(nachricht('', ''))
        /*setColorAngebotsstatus(getBgColorOfAngebotsstatus(eintrag?.resultRow?.angebotsstatus));*/
    }, [selectedId]);


    const headerContent = () => {
        let formatted = "";
        if (eintrag?.resultRow?.date_created) {
            formatted = utcToLocalString(eintrag?.resultRow?.date_created)
        }
        return (<div
            className="w-fit px-2 text-white font-bold font-mono bg-[#06B6D4] font-mono font-bold text-[#4B5156] text-[19px] tracking-[0.5px] p-1 rounded-md">
            Eintrag {selectedId} erstellt&nbsp;
            am {formatted.split(" ")[0]}&nbsp;
            um {formatted.split(" ")[1]} Uhr&nbsp;
            von {eintrag?.resultRow?.created_by}</div>)
    };
    const headerContentClVersand = (<div
        className="w-fit px-2 text-white font-bold font-mono bg-[#06B6D4] font-mono font-bold text-[#4B5156] text-[19px] tracking-[0.5px] p-1 rounded-md">
        {"Infoversand an " + eintrag?.resultRow?.email}
    </div>);
    const headerContentDialogLoeschen = (<div
        className="w-fit px-2 mx-1 text-white font-bold font-mono tracking-widest bg-[#FB422C] font-mono font-bold text-[#4B5156] text-[17px] tracking-[0.5px] p-1 rounded-md">Eintrag
        löschen</div>);
    const headerContentCreateEvent = (<div
        className="w-fit px-2 mx-1 text-white font-bold font-mono tracking-widest bg-[#3e8c3c] font-mono font-bold text-[#4B5156] text-[17px] tracking-[0.5px] p-1 rounded-md">Kalendereintrag
        erstellen</div>);
    const footerContent = ((eintrag?.lastChanges != null) &&
        <div className="font-mono italic border-0 border border-t-1 border-[#b3b6b9]">Zuletzt geändert:&nbsp;
            <span
                className="font-sans not-italic font-bold text-[14.5px] tracking-[1px]">{eintrag?.lastChanges?.tablesOfLastChange?.map((e, i) => {
                if (i == eintrag?.lastChanges.tablesOfLastChange.length - 1) {
                    return e
                } else {
                    return e + ", "
                }
            })}</span><br/>am&nbsp;
            <span
                className="font-sans non-italic font-bold text-[14.5px]">{utcToLocalString(eintrag?.lastChanges?.dateOfLastChange)?.split(" ")[0]}</span> um&nbsp;
            <span
                className="font-sans non-italic font-bold text-[14.5px]">{utcToLocalString(eintrag?.lastChanges?.dateOfLastChange)?.split(" ")[1]}</span> Uhr
            von&nbsp;
            <span className="font-sans non-italic font-bold">{eintrag?.lastChanges?.userOfLastChange}</span></div>);

    const schema1 = yup.object().shape({
        datum: yup.string().required("Datum ist ein Pflichtfeld!"),
        uhrzeitAnfrage: yup.string().required("Zeitpunkt Anfrage ist ein Pflichtfeld").matches(/([01][0-9]|2[0-3]):[0-5][0-9]/, "ZA: Zeitangabe im Format HH:MM"),
        uhrzeitBeantwortung: yup.string().required("Zeitpunkt Kontaktaufnahme ist ein Pflichtfeld").matches(/([01][0-9]|2[0-3]):[0-5][0-9]/, "ZK: Zeitangabe im Format HH:MM"),
        raus: yup.string().notRequired(),
        anmerkung: yup.string().notRequired(),
        kaeufer_vorh: yup.string().notRequired(),
        marketingkanal: yup.string().notRequired(),
        vermittler: yup.string().notRequired(),
        nachname: yup.string().required("Nachname ist ein Pflichtfeld!"),
        vorname: yup.string().notRequired(),
        ort: yup.string().notRequired(),
        plz: yup.string().notRequired(),
        strasse_hausnr: yup.string().notRequired(),
        PREIS: yup.string().notRequired(),
        email: yup.string().notRequired()/*.email("ungültige email Adresse")*/,
        telefon: yup.string().notRequired(),
        termin: yup.string().notRequired(),
        auftrag: yup.string().notRequired(),
        notizVermerk: yup.string().notRequired(),
        nachruf: yup.string().notRequired(),
        bfvb: yup.string().notRequired(),
        angebotsstatus: yup.string().notRequired()
    })
    const schema2 = yup.object().shape({
        //recipient: yup.string().required("Email ist ein Pflichtfeld!").email("Email muss eine gültige Email-Adresse sein!"),
        //recipient: yup.string().notRequired(),
        telefonbezug: yup.string().required(),
        body: yup.string().required(),
        checkliste: yup.string().required(),
        signatur: yup.string().required(),
        anrede: yup.string().required()
    })
    const schema3 = yup.object().shape({
        id: yup.string().required("Id ist ein Pflichtfeld!")
    })
    const schema4 = yup.object().shape({
        zeitpunkt_termin: yup.string().notRequired(),
        dauer_termin: yup.string().notRequired(),
        anmerkung: yup.string().notRequired(),
        notizVermerk: yup.string().notRequired(),
        nachname: yup.string().notRequired(),
        vorname: yup.string().notRequired(),
        ort: yup.string().notRequired(),
        plz: yup.string().notRequired(),
        strasse_hausnr: yup.string().notRequired(),
        PREIS: yup.string().notRequired(),
        email: yup.string().notRequired().email("ungültige email Adresse"),
        telefon: yup.string().notRequired(),
        auftrag: yup.string().notRequired(),
        angebotsstatus: yup.string().notRequired()
    })

    const {
        control: control1,
        register: register1,
        handleSubmit: handleSubmit1,
        formState: {errors: errors1},
        reset: reset1,
        watch: watch1
    } = useForm({
        resolver: yupResolver(schema1),
        defaultValues: {
            //datum: new Date(eintrag?.resultRow?.datum),
            datum: eintrag?.resultRow?.datum,
            uhrzeitAnfrage: eintrag?.resultRow?.uhrzeitAnfrage,
            uhrzeitBeantwortung: eintrag?.resultRow?.uhrzeitBeantwortung,
            raus: eintrag?.resultRow?.raus,
            anmerkung: eintrag?.resultRow?.anmerkung,
            kaeufer_vorh: eintrag?.resultRow?.kaeufer_vorh,
            marketingkanal: eintrag?.resultRow?.marketingkanal,
            vermittler: eintrag?.resultRow?.vermittler,
            nachname: eintrag?.resultRow?.nachname,
            vorname: eintrag?.resultRow?.vorname,
            ort: eintrag?.resultRow?.ort,
            plz: eintrag?.resultRow?.plz,
            strasse_hausnr: eintrag?.resultRow?.strasse_hausnr,
            PREIS: eintrag?.resultRow?.PREIS?.replace(".", ","),
            email: eintrag?.resultRow?.email,
            telefon: eintrag?.resultRow?.telefon,
            termin: eintrag?.resultRow?.termin,
            auftrag: eintrag?.resultRow?.auftrag,
            notizVermerk: eintrag?.resultRow?.notizVermerk,
            nachruf: eintrag?.resultRow?.nachruf,
            bfvb: eintrag?.resultRow?.bfvb,
            angebotsstatus: eintrag?.resultRow?.angebotsstatus
        }
    })

    const {
        control: control2,
        register: register2,
        handleSubmit: handleSubmit2,
        formState: {errors: errors2},
        reset: reset2,
        watch: watch2
    } = useForm({
        resolver: yupResolver(schema2), defaultValues: {
            body: msgBody,
            telefonbezug: "ohne",
            checkliste: "bestand",
            signatur: "pers",
            anrede: ""
        }
    })

    const {
        control: control3,
        register: register3,
        handleSubmit: handleSubmit3,
        formState: {errors: errors3},
        reset: reset3,
        watch: watch3
    } = useForm({
        resolver: yupResolver(schema3), defaultValues: {
            id: eintrag?.resultRow?.id
        }
    })
    const {
        control: control4,
        register: register4,
        handleSubmit: handleSubmit4,
        formState: {errors: errors4},
        reset: reset4,
        watch: watch4
    } = useForm({
        resolver: yupResolver(schema4),
        defaultValues: {
            zeitpunkt_termin: eintrag?.resultRow?.termin?.replace(" ", "T"),
            dauer_termin: "60",
            anmerkung: eintrag?.resultRow?.anmerkung,
            notizVermerk: eintrag?.resultRow?.notizVermerk,
            nachname: eintrag?.resultRow?.nachname,
            vorname: eintrag?.resultRow?.vorname,
            ort: eintrag?.resultRow?.ort,
            plz: eintrag?.resultRow?.plz,
            strasse_hausnr: eintrag?.resultRow?.strasse_hausnr,
            PREIS: eintrag?.resultRow?.PREIS?.replace(".", ","),
            email: eintrag?.resultRow?.email,
            telefon: eintrag?.resultRow?.telefon,
            auftrag: eintrag?.resultRow?.auftrag,
            angebotsstatus: eintrag?.resultRow?.angebotsstatus
        }
    })



    const resetForm1ToCurrentValues = () => {
        reset1({
            datum: eintrag?.resultRow?.datum,
            uhrzeitAnfrage: eintrag?.resultRow?.uhrzeitAnfrage,
            uhrzeitBeantwortung: eintrag?.resultRow?.uhrzeitBeantwortung,
            raus: eintrag?.resultRow?.raus,
            anmerkung: eintrag?.resultRow?.anmerkung,
            kaeufer_vorh: eintrag?.resultRow?.kaeufer_vorh,
            marketingkanal: eintrag?.resultRow?.marketingkanal,
            vermittler: eintrag?.resultRow?.vermittler,
            nachname: eintrag?.resultRow?.nachname,
            vorname: eintrag?.resultRow?.vorname,
            ort: eintrag?.resultRow?.ort,
            plz: eintrag?.resultRow?.plz,
            strasse_hausnr: eintrag?.resultRow?.strasse_hausnr,
            PREIS: eintrag?.resultRow?.PREIS?.replace(".", ","),
            email: eintrag?.resultRow?.email,
            telefon: eintrag?.resultRow?.telefon,
            termin: eintrag?.resultRow?.termin,
            auftrag: eintrag?.resultRow?.auftrag,
            notizVermerk: eintrag?.resultRow?.notizVermerk,
            nachruf: eintrag?.resultRow?.nachruf,
            bfvb: eintrag?.resultRow?.bfvb,
            angebotsstatus: eintrag?.resultRow?.angebotsstatus
        })
    }

    const terminCurrentValue = watch1("termin");

    const resetForm4ToCurrentValues = () => {
        reset4({
            zeitpunkt_termin: watch1("termin") ?? "",
            dauer_termin: "60",
            anmerkung: watch1("anmerkung") ?? "",
            notizVermerk: watch1("notizVermerk") ?? "",
            nachname: watch1("nachname") ?? "",
            vorname: watch1("vorname") ?? "",
            ort: watch1("ort") ?? "",
            plz: watch1("plz") ?? "",
            strasse_hausnr: watch1("strasse_hausnr") ?? "",
            PREIS: watch1("PREIS").replace(".", ",") ?? "",
            email: watch1("email") ?? "",
            telefon: watch1("telefon") ?? "",
            auftrag: watch1("auftrag"),
            angebotsstatus: watch1("angebotsstatus"),
        })
    }

    useEffect(() => {
        resetForm1ToCurrentValues();
        reset3(eintrag?.resultRow);
    }, [eintrag]);

    function utf8ToBase64(str) {
        const encoder = new TextEncoder();
        const data = encoder.encode(str);
        const binaryString = String.fromCharCode.apply(null, data);
        return btoa(binaryString);
    }

    const postEntry = async (data) => {
        const response = await api.post('api/edit/' + selectedId, data);
        return response.data;
    }
    const {
        mutate: mutatePostEntry,
        data: data_postEntry,
        error: error_postEntry,
        isPending: isPending_postEntry,
        isloading: isLoading_postEntry,
    } = useMutation({
        mutationFn: postEntry,
        /*onMutate: async (postedData) => {
            setVisible(false);

            await queryClient.cancelQueries(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize]);

            const currentEntry = queryClient.getQueryData(['eintragTp', selectedId]);

            if (currentEntry) {
                const allEntriesBefore = queryClient.getQueryData(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize]);

                console.log("allEntries before:")
                console.log(allEntriesBefore)

                const allEntriesNew = structuredClone(allEntriesBefore);

                const pages = allEntriesNew.pages.map((page) => {
                    return {
                        eintraege: page.eintraege.map(eintrag => {
                            if (eintrag.id === selectedId) {
                                eintrag.datum = postedData.datum;
                                eintrag.uhrzeitAnfrage = postedData.uhrzeitAnfrage;
                                eintrag.uhrzeitBeantwortung = postedData.uhrzeitBeantwortung;
                                eintrag.raus = postedData.raus;
                                eintrag.anmerkung = postedData.anmerkung;
                                eintrag.marketingkanal = postedData.marketingkanal;
                                eintrag.vermittler = postedData.vermittler;
                                eintrag.nachname = postedData.nachname;
                                eintrag.vorname = "updatedEntry.vorname";
                                eintrag.PREIS = postedData.PREIS;
                                eintrag.email = postedData.email;
                                eintrag.telefon = postedData.telefon;
                                eintrag.auftrag = postedData.auftrag;
                                eintrag.notizVermerk = postedData.notizVermerk;
                                eintrag.nachruf = postedData.nachruf;
                                eintrag.bfvb = postedData.bfvb;
                                eintrag.angebotsstatus = postedData.angebotsstatus;
                                eintrag.angebotsstatus_bezeichnung = colOptions.optAngebotsstatus.filter(e => e.id === postedData.angebotsstatus)[0].bezeichnung;
                                eintrag.id = selectedId;
                            }
                            return eintrag;

                        }),
                        prev_cursor: page.prev_cursor,
                        next_cursor: page.next_cursor
                    }
                })

                allEntriesNew.pages = pages;

                console.log("allEntriesNew:")
                console.log(allEntriesNew)


                queryClient.setQueryData(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize], (allEntriesNew) => {
                    return allEntriesNew;
                });
            }

        },*/
        onSuccess: () => {
            //queryClient.invalidateQueries(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize]);
            toast.current.show({
                severity: 'success',
                summary: 'Aktualisierung erfolgreich!',
                detail: "Eintrag " + selectedId + " wurde erfolgreich bearbeitet.",
                life: 3000
            });
            setVisible(false);
        },
        onError: (error) => {
            console.log("error:")
            console.log(error)
            toast.current.show({
                severity: 'error',
                summary: 'Aktualisierung fehlgeschlagen!',
                detail: "Der Eintrag konnte nicht bearbeitet werden!",
                life: 3000
            });
            setVisible(false);
        },
        onSettled: () => {
            queryClient.invalidateQueries(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize]);
        },
    })


    const handleFormEditEntry = (data) => {
        data['username'] = userInfo?.username;
        if (data['PREIS'] == null) {
            data['PREIS'] = '0'
        }
        data['PREIS'] = data['PREIS'].replace(",", ".");
        if (data['marketingkanal'] == null) {
            data['marketingkanal'] = '6'
        }
        if (data['auftrag'] == null) {
            data['auftrag'] = '20'
        }
        if (data['angebotsstatus'] == null) {
            data['angebotsstatus'] = '1'
        }

        const dateString = data.datum;
        const date = new Date(dateString);
        const formatted = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, '0') + "-" + String(date.getDate()).padStart(2, '0');
        data.datum = formatted;
        mutatePostEntry(data);
    }

    const handleFormClVersand = (data) => {
        data['username'] = userInfo?.username;
        data['recipient'] = eintrag?.resultRow?.email;
        if (data.anrede === "herr") {
            data.anrede = "Sehr geehrter Herr " + eintrag.resultRow.nachname;
        } else if (data.anrede === "frau") {
            data.anrede = "Sehr geehrte Frau " + eintrag.resultRow.nachname;
        } else {
            data.anrede = "Sehr geehrte Damen und Herren";
        }
        data.body = utf8ToBase64(data.body);
        api.post('api/sendCustomerInfo', data).then(response => {
            if (response.data) {
                setClVersandVisible(false);
                reset2();
            }
        }).catch(error => {
            setClVersandVisible(false)
        }).finally(() => {
            setClVersandAnrede(clVersandAnredeInitialState)
            setMsgBody(nachricht('', ''))
        })

    }

    const deleteEntry = async (data) => {
        const response = await api.post('api/delete', data);
        return response.data;
    }
    const {
        mutate: mutateDeleteEntry,
        data: data_deleteEntry,
        error: error_deleteEntry,
        isPending: isPending_deleteEntry,
    } = useMutation({
        mutationFn: deleteEntry,
        onSuccess: () => {
            toast.current.show({
                severity: 'success',
                summary: 'Aktualisierung erfolgreich!',
                detail: "Eintrag " + selectedId + " wurde gelöscht.",
                life: 3000
            });
            setDeleteDialogVisible(false);
            setVisible(false);
        },
        onError: (error) => {
            console.log("error:")
            console.log(error)
            toast.current.show({
                severity: 'error',
                summary: 'Aktualisierung fehlgeschlagen!',
                detail: "Der Eintrag konnte nicht gelöscht werden!",
                life: 3000
            });
            setDeleteDialogVisible(false);
            setVisible(false);
        },
        onSettled: () => {
            queryClient.invalidateQueries(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize]);
        },
    })

    const handleFormLoeschen = (data) => {
        data['username'] = userInfo?.username;
        mutateDeleteEntry(data);
    }

    const handleFormCreateEvent = (data) => {
        const angebotsstatusObj = colOptions?.optAngebotsstatus?.find(
            (e) => String(e.id) === String(data.angebotsstatus)
        );
        const auftragObj = colOptions?.optAuftrag?.find(
            (e) => String(e.id) === String(data.auftrag)
        );

        data.angebotsstatus = angebotsstatusObj?.bezeichnung ?? "";
        data.auftrag = auftragObj?.bezeichnung ?? "";

        data.zeitpunkt_termin = terminCurrentValue ?? "";

        const ics = createICS(data);
        downloadICS(ics);
    }


    return (<>
        <Toast ref={toast}/>
        <Dialog header={headerContent}
                footer={footerContent}
                visible={visible}
                maximizable={true}
                maximized={true}
                resizable={true}
                style={{height: '100%', width: '60vw', border: '4px solid', borderRadius: '14px'}}
                className={!usesTestDB() ? "border-[#06B6D4]!" : "border-[#00C950]!"}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    reset1();
                }}
                closable={true}
                keepInViewport={true}>

            <div id="formEditEntryWrapper" className="flex flex-col gap-4 justify-between h-full">
                <form id="formEditEntry"
                      name="formEditEntry"
                      autoComplete={formAutoComplete}
                      onSubmit={handleSubmit1(handleFormEditEntry)}>
                    <div className="flex flex-col gap-4">

                        <div
                            className="datum-marketingkanal-vermittler-clVersand-container flex flex-row gap-4 justify-between mt-1">
                            <div className="field flex flex-col gap-2 basis-1/8">
                                <label htmlFor="datum">Datum: </label>
                                <Controller name="datum"
                                            control={control1}
                                            render={({field}) => (
                                                <Calendar id={field.name}
                                                          value={new Date(field.value)}
                                                          locale="de"
                                                          showIcon={true}
                                                          className="w-[160px] bg-[#fcfcfc]! border-0]"
                                                          clearButtonClassName="hidden!"
                                                          onChange={(e) => field.onChange(e.value.toLocaleDateString("sv-SE", {timeZone: "CET"}))}
                                                          showButtonBar={true}
                                                          dateFormat="yy-mm-dd"
                                                    //mask="9999-99-99"
                                                    //showIcon
                                                />)}
                                />

                            </div>
                            <div className="field flex flex-col gap-2 basis-1/8">
                                <label htmlFor="marketingkanal">Marketingkanal: </label>
                                <Controller name="marketingkanal"
                                            control={control1}
                                            render={({field}) => (<Dropdown id={field.name}
                                                                            value={field.value}
                                                                            onChange={(e) => field.onChange(e.value)}
                                                                            options={colOptions.optMarketingkanal}
                                                                            optionLabel="bezeichnung"
                                                                            optionValue="id"
                                                                            checkmark={true}
                                                                            selectOnFocus={false}
                                                                            showClear={false}
                                                                            className={"bg-[#fcfcfc]!"}/>)}/>
                            </div>
                            <div className="field flex flex-col gap-2 basis-6/8">
                                <label htmlFor="vermittler">Vermittler: </label>
                                <Controller name="vermittler"
                                            control={control1}
                                            render={({field}) => (
                                                <>
                                                    {/*<Tooltip className="dropdown_vermittler-tooltip"
                                                             target={".dropdown_vermittler"}
                                                             content={optionsVermittler.filter(e => e.kundennr == field.value)[0]?.bezeichnung}
                                                             position="top"/>*/}
                                                    <Dropdown id={field.name}
                                                              value={field.value}
                                                              onChange={(e) => field.onChange(e.value)}
                                                              options={optionsVermittler}
                                                              optionLabel="bezeichnung"
                                                              optionValue="kundennr"
                                                              checkmark={true}
                                                              editable={false}
                                                              selectOnFocus={false}
                                                              showClear={true}
                                                              filter={true}
                                                              filterDelay={400}
                                                              className={"dropdown_vermittler min-w-[380px] bg-[#fcfcfc]!"}/>
                                                </>
                                            )}/>
                            </div>
                        </div>
                        <div className="uhrzeitAnfrage-uhrzeitBeantwortung-raus-anmerkungcontainer flex flex-row gap-4 justify-between mt-2">
                            <div className="uhrzeitAnfrage-uhrzeitBeantwortung-raus-container flex flex-row gap-4 justify-between basis-1/3">
                                <div className="field flex flex-col">
                                    <Tooltip className="th-tooltip"
                                             target={".labelKunde"}
                                             content="Zeitpunkt Anfrage"
                                             position="top"/>
                                    <label htmlFor="uhrzeitAnfrage" className="labelKunde">ZA: </label>
                                    <InputText id="uhrzeitAnfrage"
                                               name="uhrzeitAnfrage"
                                               style={{width: '80px'}}
                                               className={errors1.uhrzeitAnfrage && "focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!"}
                                               {...register1("uhrzeitAnfrage")}/>
                                </div>
                                <div className="field flex flex-col">
                                    <Tooltip className="th-tooltip"
                                             target={".labelUhrzeitAnfrage"}
                                             content="Zeitpunkt Anfragebeantwortung"
                                             position="top"/>
                                    <label htmlFor="uhrzeitBeantwortung" className="labelUhrzeitAnfrage">ZK: </label>
                                    <InputText id="uhrzeitBeantwortung"
                                               name="uhrzeitBeantwortung"
                                               style={{width: '80px'}}
                                               className={errors1.uhrzeitBeantwortung && "focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!"}
                                               {...register1("uhrzeitBeantwortung")}/>
                                </div>
                                <div className="field flex flex-col">
                                    <label htmlFor="raus">CL raus: </label>
                                    <Controller name="raus"
                                                control={control1}
                                                render={({field, fieldState}) => (<Checkbox id={field.name}
                                                                                            value={field.value}
                                                    //inputId={field.name}
                                                                                            onChange={(e) => field.onChange(e.checked)}
                                                                                            trueValue="1"
                                                                                            falseValue="0"
                                                                                            checked={field.value}
                                                    //className={"bg-[#fcfcfc]!"}
                                                                                            className={classNames({'p-invalid': fieldState.invalid}) + "bg-[#fcfcfc]!"}
                                                />)}/>
                                </div>
                                <div className="field flex flex-col">
                                    <label htmlFor="kaeufer_vorh">Käufer vorhanden: </label>
                                    <Controller name="kaeufer_vorh"
                                                control={control1}
                                                render={({field, fieldState}) => (<Checkbox id={field.name}
                                                                                            value={field.value}
                                                    //inputId={field.name}
                                                                                            onChange={(e) => field.onChange(e.checked)}
                                                                                            trueValue="1"
                                                                                            falseValue="0"
                                                                                            checked={field.value}
                                                    //className={"bg-[#fcfcfc]!"}
                                                                                            className={classNames({'p-invalid': fieldState.invalid}) + "bg-[#fcfcfc]!"}
                                                />)}/>
                                </div>
                            </div>
                            <div className="field flex flex-col basis-2/3 ml-12">
                                <label htmlFor="anmerkung">Anmerkung: </label>
                                <InputTextarea id="anmerkung"
                                               name="anmerkung"
                                               autoResize
                                               {...register1("anmerkung")}/>
                            </div>
                        </div>
                        <div className="nachname-vorname-container flex flex-row gap-10 justify-between">
                            <div className="field flex flex-col basis-1/2">
                                <label htmlFor="nachname">Nachname: </label>
                                <InputText id="nachname"
                                           name="nachname"
                                           className={errors1.nachname ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                           {...register1("nachname")}/>
                            </div>
                            <div className="field flex flex-col basis-1/2">
                                <label htmlFor="vorname">Vorname: </label>
                                <InputText id="vorname"
                                           name="vorname"
                                           className="w-full"
                                           {...register1("vorname")}/>
                            </div>
                        </div>
                        <div className="plz-ort-str-container flex flex-row gap-10 justify-between py-5">
                            <div className="field flex flex-col basis-1/12">
                                <label htmlFor="plz">PLZ<span className="text-[11px]">(Objekt)</span>: </label>
                                <InputText id="plz"
                                           name="plz"
                                           className="w-full"
                                           {...register1("plz")}/>
                            </div>
                            <div className="field flex flex-col basis-4/12">
                                <label htmlFor="ort">Ort<span className="text-[11px]">(Objekt)</span>: </label>
                                <InputText id="ort"
                                           name="ort"
                                           className="w-full"
                                           {...register1("ort")}/>
                            </div>
                            <div className="field flex flex-col basis-7/12">
                                <label htmlFor="strasse_hausnr">Straße, Hausnr.<span
                                    className="text-[11px]">(Objekt)</span>: </label>
                                <InputText id="strasse_hausnr"
                                           name="strasse_hausnr"
                                           className="w-full"
                                           {...register1("strasse_hausnr")}/>
                            </div>
                        </div>
                        <div className="email-telefon-termin-container flex flex-row gap-10 justify-between">
                            <div className="field flex flex-col basis-4/8">
                                <label htmlFor="email">Email: </label>
                                <div className="flex flex-row gap-4 items-center">
                                    <InputText id="email"
                                               name="email"
                                               className={errors1.email ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                               {...register1("email")}/>

                                    <a href={"mailto:" + eintrag?.resultRow?.email + "?subject=" + mailto_subject + "&body=" + encodeURIComponent(mailto_body1 + eintrag?.resultRow?.nachname + ",\n" + mailto_body2 + eintrag?.resultRow?.nachname + ",\n\n" + mailto_body3)}>
                                        <img src={emailIcon} className="w-[31px]" alt="Email versenden"/>
                                    </a>
                                </div>
                            </div>
                            <div className="field flex flex-col basis-3/8">
                                <label htmlFor="telefon">Telefon: </label>
                                <div className="flex flex-row gap-4 items-center">
                                    <InputText id="telefon"
                                               name="telefon"
                                               className="w-full"
                                               {...register1("telefon")}/>
                                    <a href={"tel://" + eintrag?.resultRow?.telefon}>
                                        <img src={telefonIcon} className="w-[33px]" alt="Telefon"/>
                                    </a>
                                </div>
                            </div>
                            <div className="field flex flex-col basis-1/8">
                                <label htmlFor="termin">Termin: </label>
                                <Controller name="termin"
                                            control={control1}
                                            render={({field}) => (
                                                <Calendar id={field.name}
                                                          value={field.value ? new Date(field.value) : null}
                                                          locale="de"
                                                          showIcon={true}
                                                          className="w-[220px] bg-[#fcfcfc]! border-0]"
                                                          //clearButtonClassName="hidden!"
                                                          onChange={(e) => {
                                                              if (!e.value) {
                                                                  field.onChange(null);
                                                                  return;
                                                              }

                                                              field.onChange(e.value.toLocaleString("sv-SE", {
                                                                  timeZone: "CET",
                                                                  year: "numeric",
                                                                  month: "2-digit",
                                                                  day: "2-digit",
                                                                  hour: "2-digit",
                                                                  minute: "2-digit",
                                                                  second: "2-digit"
                                                              }).replace(',', ''));
                                                          }}
                                                          showButtonBar={true}
                                                          dateFormat="yy-mm-dd"
                                                          showTime={true}
                                                          hourFormat="24"
                                                    //mask="9999-99-99"
                                                    //showIcon
                                                />)}
                                />

                            </div>
                        </div>
                        <div
                            className="auftrag-PREIS-angebotsstatus-container flex flex-row gap-4 justify-between mt-2">
                            <div className="field">
                                <label htmlFor="auftrag">Auftrag: </label>
                                <Controller name="auftrag"
                                            control={control1}
                                            render={({field}) => (<Dropdown id={field.name}
                                                                            value={field.value}
                                                                            onChange={(e) => field.onChange(e.value)}
                                                                            options={colOptions.optAuftrag}
                                                                            optionLabel="bezeichnung"
                                                                            optionValue="id"
                                                                            checkmark={true}
                                                                            selectOnFocus={false}
                                                                            showClear={false}
                                                                            className={"bg-[#fcfcfc]!"}/>)}/>
                            </div>
                            <div className="field">
                                <label htmlFor="PREIS">PREIS: </label>
                                <InputText id="PREIS"
                                           name="PREIS"
                                           className={"w-[100px] "}
                                           style={{backgroundColor: colorAngebotsstatus}}
                                           {...register1("PREIS")}/>
                            </div>
                            <div className="field">
                                <label htmlFor="angebotsstatus">Angebotsstatus: </label>
                                <Controller name="angebotsstatus"
                                            control={control1}
                                            render={({field}) => (<Dropdown id={field.name}
                                                                            value={field.value}
                                                                            onChange={(e) => {
                                                                                field.onChange(e.value);
                                                                                setColorAngebotsstatus(getBgColorOfAngebotsstatus(e.value));
                                                                            }}
                                                                            options={colOptions.optAngebotsstatus}
                                                                            optionLabel="bezeichnung"
                                                                            optionValue="id"
                                                                            checkmark={true}
                                                                            style={{backgroundColor: colorAngebotsstatus}}
                                                                            panelClassName="panel-angebotsstatus"
                                                                            selectOnFocus={false}
                                                                            showClear={false}/>)}/>
                            </div>
                        </div>
                        <div className="notizVermerk-nachruf-bfvb-container">
                            <div className="field flex flex-col mt-2">
                                <label htmlFor="notizVermerk">Notiz/Vermerk: </label>
                                <InputTextarea id="notizVermerk"
                                               name="notizVermerk"
                                               autoResize
                                               {...register1("notizVermerk")}/>
                            </div>
                            <div className="field flex flex-col mt-2">
                                <label htmlFor="nachruf">Nachruf: </label>
                                <InputTextarea id="nachruf"
                                               name="nachruf"
                                               autoResize
                                               {...register1("nachruf")}/>
                            </div>
                            <div className="field flex flex-col mt-2">
                                <label htmlFor="bfvb">BfvB: </label>
                                <InputTextarea id="bfvb"
                                               name="bfvb"
                                               autoResize
                                               {...register1("bfvb")}/>
                            </div>
                        </div>

                    </div>
                </form>
                <div className="bottom-and-errormessages-container flex flex-col gap-4">
                    <div className="errormessage-container flex flex-col">
                        <div className="errormessage">{errors1.uhrzeitAnfrage?.type == 'matches' && errors1.uhrzeitAnfrage.message}</div>
                        <div className="errormessage">{errors1.uhrzeitBeantwortung?.type == 'matches' && errors1.uhrzeitBeantwortung.message}</div>
                    </div>
                    <div className="bottom-container flex flex-row gap-4 justify-between items-center">
                        <div id="formDeleteWrapper" className="flex flex-col gap-4">
                            <Button label="Löschen" icon="pi pi-trash"
                                    className="bg-[#FB422C]! hover:bg-[#DB3C28]! border-[#DB3C28]! hover:border-[#DB3C28]! text-white"
                                    onClick={(e) => {
                                        setDeleteDialogVisible(true);
                                        e.preventDefault();
                                        /*e.stopPropagation();*/
                                    }}/>
                            <Dialog header={headerContentDialogLoeschen} visible={deleteDialogVisible}
                                    className="bg-white rounded-lg"
                                    style={{width: '25vw', border: '4px solid #06B6D4', borderRadius: '14px'}}
                                    onHide={() => {
                                        if (!deleteDialogVisible) return;
                                        setDeleteDialogVisible(false);
                                    }}>

                                {isPending_deleteEntry && <ProgressSpinner style={{
                                    width: '130px',
                                    height: '130px',
                                    position: "fixed",
                                    top: "50%",
                                    left: "50%",
                                    transform: "translate(-50%, -50%)"
                                }} strokeWidth="0.3" animationDuration="25s"/>}

                                <form id="formDeleteEntry"
                                      name="formDeleteEntry"
                                      autoComplete={formAutoComplete}
                                      onSubmit={handleSubmit3(handleFormLoeschen)}>
                                    <div className="">
                                        <div className="kundendaten">
                                            <div className="">
                                                <input id="id"
                                                       name="id"
                                                       type="hidden"
                                                       {...register3("id")}/>
                                                <p className="font-bold">Eintrag {eintrag?.resultRow?.id}</p>
                                                <p>{eintrag?.resultRow?.vorname} {eintrag?.resultRow?.nachname}</p>
                                                <br></br>
                                                <p>Soll dieser Eintrag gelöscht werden?</p>

                                            </div>
                                        </div>
                                    </div>
                                    <div
                                        className="flex justify-between align-middle border-t border-t-[#DEE2E6] pt-4 mt-1">
                                        {/*<div className="errMsg flex flex-col">
                                            {errorMessage && (
                                                <p className="errMsg self-left justify-self-center text-[#B51917] mr-3 tracking-widest text-left">{errorMessage}</p>)}
                                        </div>*/}

                                        <button type="button"
                                                onClick={() => {
                                                    setDeleteDialogVisible(false)
                                                    reset3();
                                                }}
                                                autoFocus
                                                className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                                            Abbrechen
                                        </button>
                                        <button type="submit" autoFocus form="formDeleteEntry"
                                                className="bg-[#FB422C] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#DB3C28]">
                                            Löschen
                                        </button>
                                    </div>
                                </form>

                            </Dialog>
                        </div>
                        <div className="buttons-form1-wrapper flex flex-row gap-4 justify-start">
                            <div className="formKalendereintrag flex flex-row">
                                <Button label="Kalendereintrag erstellen"
                                        icon="pi pi-calendar-plus"
                                        className="bg-[#5eac5c]! text-white font-bold text-[15px] tracking-wide px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#3e8c3c]! mr-4 border-0!"
                                        onClick={(e) => {
                                            resetForm4ToCurrentValues();
                                            setCreateEventDialogVisible(true);
                                            e.preventDefault();
                                        }}
                                        disabled={!terminCurrentValue}/>
                                <Dialog header={headerContentCreateEvent} visible={createEventDialogVisible}
                                        className="bg-white rounded-lg"
                                        style={{width: '50vw', border: '4px solid #4e9c4c', borderRadius: '14px'}}
                                        onHide={() => {
                                            if (!createEventDialogVisible) return;
                                            setCreateEventDialogVisible(false);
                                            reset4();
                                        }}>
                                    <form id="formCreateEvent"
                                          name="formCreateEvent"
                                          autoComplete={formAutoComplete}
                                          onSubmit={handleSubmit4(handleFormCreateEvent)}>
                                        <div className="flex flex-col gap-8">
                                            <div
                                                className="datum-uhrzeit-dauer-container flex flex-row flex-wrap gap-4 justify-between mt-1">
                                                <div className="field flex flex-col gap-2 basis-1/8">
                                                    <label htmlFor="zeitpunkt_termin">Zeitpunkt: </label>
                                                    <Controller name="zeitpunkt_termin"
                                                                control={control4}
                                                                render={({field}) => (
                                                                    <Calendar id={field.name}
                                                                              value={terminCurrentValue == null ? null : new Date(terminCurrentValue)}
                                                                              locale="de"
                                                                              showIcon={true}
                                                                              className="w-[220px] bg-[#fcfcfc]! border-0]"
                                                                              clearButtonClassName="hidden!"
                                                                              onChange={(e) => field.onChange(e.value)}
                                                                              showButtonBar={true}
                                                                              dateFormat="yy-mm-dd"
                                                                              showTime={true}
                                                                              disabled={true}
                                                                        //inline={true}
                                                                        //showWeek={true}
                                                                        //mask="9999-99-99"
                                                                        //showIcon
                                                                    />)}
                                                    />

                                                </div>
                                                <div className="field flex flex-col gap-2">
                                                    <label htmlFor="dauer_termin">Dauer: </label>
                                                    <Controller name="dauer_termin"
                                                                control={control4}
                                                                render={({field}) => (<Dropdown id={field.name}
                                                                                                value={field.value}
                                                                                                onChange={(e) => field.onChange(e.value)}
                                                                                                options={optionsTermindauer}
                                                                                                optionLabel="name"
                                                                                                optionValue="value"
                                                                                                checkmark={true}
                                                                                                selectOnFocus={false}
                                                                                                showClear={false}
                                                                                                className="bg-[#fcfcfc]! w-[115px]"/>)}/>
                                                </div>
                                            </div>
                                            <div className="anmerkung">
                                                <label htmlFor="anmerkung">Anmerkung: </label>
                                                <InputTextarea id="anmerkung"
                                                               name="anmerkung"
                                                               autoResize
                                                               className="w-full"
                                                               {...register4("anmerkung")}/>
                                            </div>
                                            <div className="notizVermerk mb-5">
                                                <label htmlFor="notizVermerk">Notiz/Vermerk: </label>
                                                <InputTextarea id="notizVermerk"
                                                               name="notizVermerk"
                                                               autoResize
                                                               className="w-full"
                                                               {...register4("notizVermerk")}/>
                                            </div>
                                            <div className="hiddenFields hidden">
                                                <input id="nachname"
                                                       name="nachname"
                                                       type="hidden"
                                                       {...register4("nachname")}/>
                                                <input id="vorname"
                                                       name="vorname"
                                                       type="hidden"
                                                       {...register4("vorname")}/>
                                                <input id="ort"
                                                       name="ort"
                                                       type="hidden"
                                                       {...register4("ort")}/>
                                                <input id="plz"
                                                       name="plz"
                                                       type="hidden"
                                                       {...register4("plz")}/>
                                                <input id="strasse_hausnr"
                                                       name="strasse_hausnr"
                                                       type="hidden"
                                                       {...register4("strasse_hausnr")}/>
                                                <input id="PREIS"
                                                       name="PREIS"
                                                       type="hidden"
                                                       {...register4("PREIS")}/>
                                                <input id="email"
                                                       name="email"
                                                       type="hidden"
                                                       {...register4("email")}/>
                                                <input id="telefon"
                                                       name="telefon"
                                                       type="hidden"
                                                       {...register4("telefon")}/>
                                                <input id="auftrag"
                                                       name="auftrag"
                                                       type="hidden"
                                                       {...register4("auftrag")}/>
                                                <input id="angebotsstatus"
                                                       name="angebotsstatus"
                                                       type="hidden"
                                                       {...register4("angebotsstatus")}/>
                                            </div>
                                        </div>
                                        <div
                                            className="flex justify-between align-middle border-t border-t-[#DEE2E6] pt-4 mt-1">
                                            <button type="button"
                                                    onClick={(e) => {
                                                        setCreateEventDialogVisible(false)
                                                        reset4()
                                                        e.preventDefault();
                                                    }}
                                                    autoFocus
                                                    className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                                                Abbrechen
                                            </button>
                                            <button type="submit" autoFocus form="formCreateEvent"
                                                    className="bg-[#4e9c4c] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#2e7c2c]">
                                                Download .ics
                                            </button>
                                        </div>
                                    </form>
                                </Dialog>
                            </div>
                            <button type="button" onClick={() => {
                                reset1();
                                setColorAngebotsstatus(getBgColorOfAngebotsstatus(eintrag?.resultRow?.angebotsstatus));
                            }}
                                    className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                                Reset
                            </button>
                            <button type="button" onClick={() => {
                                setVisible(false);
                                reset1();
                            }}
                                    className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                                Abbrechen
                            </button>
                            <button type="submit" autoFocus form="formEditEntry"
                                    className="bg-[#008BD0] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#026596]">
                                Speichern
                            </button>
                        </div>
                        {/*<div id="formClVersandWrapper" className="flex flex-col gap-4">
                        <Button label="CL-Versand" icon="pi pi-external-link"
                                className="whitespace-nowrap self-end"
                                onClick={(e) => {
                                    setClVersandVisible(true);
                                    e.preventDefault();}}/>
                        <Dialog header={headerContentClVersand}
                                visible={clVersandVisible}
                                style={{width: '40vw', border: '4px solid #06B6D4', borderRadius: '14px'}}
                                onHide={() => {
                                    if (!clVersandVisible) return;
                                    setClVersandVisible(false);
                                }}
                                position="center"
                                modal={true}>

                            <form id="formClVersand"
                                  name="formClVersand"
                                  autoComplete={formAutoComplete}
                                  onSubmit={handleSubmit2(handleFormClVersand)}>

                                <div className="flex flex-col gap-3">
                                    <div className="flex flex-row gap-4">
                                        <div className="flex flex-1/6 justify-end font-bold items-center">Anrede:</div>
                                        <div className="flex flex-5/6 justify-start items-center">
                                            <span className="mr-2">{clVersandAnrede}</span>
                                            <Controller name="anrede"
                                                        control={control2}
                                                        render={({field}) => (
                                                            <Dropdown id={field.name}
                                                                      value={field.value}
                                                                      className="dropdown-anrede w-[108px]"
                                                                      onChange={(e) => {
                                                                          field.onChange(e.value);
                                                                          if (e.value === "herr") {
                                                                              setClVersandAnrede("Sehr geehrter ");

                                                                          } else if (e.value === "frau") {
                                                                              setClVersandAnrede("Sehr geehrte ");
                                                                          }
                                                                          setMsgBody(nachricht(e.value, eintrag?.resultRow?.nachname));
                                                                      }}
                                                                      options={[{
                                                                          name: 'Herr',
                                                                          id: 'herr'
                                                                      }, {
                                                                          name: 'Frau',
                                                                          id: 'frau'
                                                                      }]}
                                                                      checkmark={true}
                                                                      optionLabel="name"
                                                                      optionValue="id"
                                                                      selectOnFocus={false}
                                                                      showClear={false}/>)}/>
                                            <span className="ml-2">{eintrag?.resultRow?.nachname}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-4 mr-15 ml-15 h-full">
                                        <div className="flex flex-1/6 justify-start font-bold items-center">Nachricht:
                                        </div>
                                        <div className="w-full flex flex-5/6 justify-start items-center">
                                            <Controller name="body"
                                                        control={control2}
                                                        render={({field}) => (
                                                            <JoditEditor id={field.name}
                                                                         ref={editor}
                                                                         value={msgBody}
                                                                         className="editor-cl-versand w-full h-[300px]"
                                                                         config={config}
                                                                         onBlur={handleBlur}
                                                                         onChange={handleChange}
                                                                //onTextChange={(e) => field.onChange(e.htmlValue)}
                                                            />)}/>
                                        </div>
                                    </div>
                                    <div className="flex flex-row gap-4 mr-15 mt-15">
                                        <div className="flex flex-1/3 justify-end font-bold">Telefonbezug:</div>
                                        <div className="flex flex-1/3 justify-end">
                                            <label htmlFor="mitTelefonbezug" className="mr-2">mit: </label>
                                            <Controller
                                                name="telefonbezug"
                                                control={control2}
                                                render={({field}) => (<RadioButton
                                                    //inputId="mit"
                                                    id="mit"
                                                    value="mit"
                                                    onChange={(e) => field.onChange(e.value)}
                                                    checked={field.value === "mit"}
                                                />)}
                                            />
                                        </div>
                                        <div className="flex flex-1/3 justify-end">
                                            <label htmlFor="ohneTelefonbezug" className="mr-2">ohne: </label>
                                            <Controller
                                                name="telefonbezug"
                                                control={control2}
                                                render={({field}) => (<RadioButton
                                                    //inputId="ohne"
                                                    id="ohne"
                                                    value="ohne"
                                                    onChange={(e) => field.onChange(e.value)}
                                                    checked={field.value === "ohne"}
                                                />)}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-row gap-4">
                                        <div className="flex flex-1/6 justify-end font-bold">Checkliste:</div>
                                        <div className="flex flex-2/6 justify-start">
                                            <label htmlFor="bestand" className="mr-2 ml-5">Bestand: </label>
                                            <Controller
                                                name="checkliste"
                                                control={control2}
                                                render={({field}) => (<RadioButton
                                                    //inputId="bestand"
                                                    id="bestand"
                                                    value="bestand"
                                                    onChange={(e) => field.onChange(e.value)}
                                                    checked={field.value === "bestand"}
                                                />)}
                                            />
                                        </div>
                                        <div className="flex flex-3/6 justify-start">
                                            <label htmlFor="neubau" className="mr-2">Neubau: </label>
                                            <Controller
                                                name="checkliste"
                                                control={control2}
                                                render={({field}) => (<RadioButton
                                                    //inputId="neubau"
                                                    id="neubau"
                                                    value="neubau"
                                                    onChange={(e) => field.onChange(e.value)}
                                                    checked={field.value === "neubau"}
                                                />)}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-row gap-4 mr-15">
                                        <div className="flex flex-1/3 justify-end font-bold">Signatur:</div>
                                        <div className="flex flex-1/3 justify-end">
                                            <label htmlFor="pers" className="mr-2">Persönlich: </label>
                                            <Controller
                                                name="signatur"
                                                control={control2}
                                                render={({field}) => (<RadioButton
                                                    //inputId="pers"
                                                    id="pers"
                                                    value="pers"
                                                    onChange={(e) => field.onChange(e.value)}
                                                    checked={field.value === "pers"}
                                                />)}
                                            />
                                        </div>
                                        <div className="flex flex-1/3 justify-end">
                                            <label htmlFor="team" className="mr-2">Team: </label>
                                            <Controller
                                                name="signatur"
                                                control={control2}
                                                render={({field}) => (<RadioButton
                                                    //inputId="team"
                                                    id="team"
                                                    value="team"
                                                    onChange={(e) => field.onChange(e.value)}
                                                    checked={field.value === "team"}
                                                />)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className="buttons-container-clVersand flex flex-row gap-4 justify-between mt-7">
                                    <button type="button" onClick={() => {
                                        reset2();
                                        setClVersandAnrede(clVersandAnredeInitialState);
                                        setMsgBody(nachricht('', ''))
                                    }}
                                            className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                                        Reset
                                    </button>
                                    <button type="button" onClick={() => {
                                        setClVersandVisible(false);
                                        reset2();
                                        setClVersandAnrede(clVersandAnredeInitialState);
                                        setMsgBody(nachricht('', ''))
                                    }}
                                            className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                                        Abbrechen
                                    </button>
                                    <button type="submit" autoFocus form="formClVersand"
                                            className="bg-[#008BD0] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#026596]">
                                        Absenden
                                    </button>
                                </div>
                            </form>
                        </Dialog>
                    </div>*/}
                    </div>
                </div>
            </div>

            {(isLoading_eintragTp || isPending_postEntry) && <ProgressSpinner style={{
                width: '70%',
                height: '70%',
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: '99'
            }} strokeWidth="0.3" animationDuration="25s"/>}
        </Dialog>


    </>);


}















































