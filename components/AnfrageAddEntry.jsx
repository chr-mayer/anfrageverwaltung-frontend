import React, {useState, useRef, useEffect} from "react";
import { api } from "../api/axios";
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {ProgressSpinner} from 'primereact/progressspinner';
import 'primeicons/primeicons.css';
//import 'primereact/resources/primereact.min.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {usesTestDB} from "../api/axios";
import emailIcon from "/src/assets/email.png";
import {Button} from 'primereact/button';
import {InputText} from 'primereact/inputtext';
import {Dropdown} from 'primereact/dropdown';
import {InputTextarea} from 'primereact/inputtextarea';
import {Calendar} from 'primereact/calendar';
import {Checkbox} from "primereact/checkbox";
import {classNames} from "primereact/utils";
import {Tooltip} from "primereact/tooltip";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {Dialog} from 'primereact/dialog';
import {createICS, downloadICS} from "../utils/icsHelper.js";
import {apiBaseUrl, getBgColorOfAngebotsstatus} from "../utils/helpers";

export default function AnfrageAddEntry({
                                       userInfo,
                                       setVisible,
                                       colOptions,
                                       optionsVermittler,
                                       selectedYear,
                                       selectedMonth,
                                       pageSize,
                                       toast,
                                       mailto_subject, mailto_body1, mailto_body2, mailto_body3,
                                   }) {
    const formAutoComplete = !usesTestDB() ? "off" : "on";
    const queryClient = useQueryClient();
    const [colorAngebotsstatus, setColorAngebotsstatus] = useState("");
    const [statusZK, setStatusZK] = useState(false);
    const [createAddDialogVisible, setCreateAddDialogVisible] = useState(false);

    const optionsTermindauer = [{"name": "0:30", "value": "30"}, {"name": "1:00", "value": "60"}, {
        "name": "1:30",
        "value": "90"
    }, {"name": "2:00", "value": "120"}];

    const schema1 = yup.object().shape({
        datum: yup.string().required("Datum ist ein Pflichtfeld!"),
        uhrzeitAnfrage: yup.string().required("Zeitpunkt Anfrage ist ein Pflichtfeld").matches(/([01][0-9]|2[0-3]):[0-5][0-9]/, "ZA: Zeitangabe im Format HH:MM"),
        //uhrzeitBeantwortung: yup.string().required("Zeitpunkt Kontaktaufnahme ist ein Pflichtfeld").matches(/([01][0-9]|2[0-3]):[0-5][0-9]/, "ZK: Zeitangabe im Format HH:MM"),
        uhrzeitBeantwortung: yup.string().when("marketingkanal", {
            is: (val) => !val === "1",
            then: () => yup.string().required("Zeitpunkt Kontaktaufnahme ist ein Pflichtfeld").matches(/([01][0-9]|2[0-3]):[0-5][0-9]/, "ZK: Zeitangabe im Format HH:MM"),
            otherwise: () => yup.string().notRequired()
        }),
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

    const {control: control1, register: register1, handleSubmit: handleSubmit1, formState: {errors: errors1, isValid: isValid1}, reset: reset1, watch: watch1} = useForm({
        resolver: yupResolver(schema1),
        defaultValues: {
            datum: new Date().toISOString().split('T')[0]
        },
        mode: "onChange"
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
        control: control4,
        register: register4,
        handleSubmit: handleSubmit4,
        formState: {errors: errors4},
        reset: reset4,
        watch: watch4
    } = useForm({
        resolver: yupResolver(schema4),
        defaultValues: {
            zeitpunkt_termin: watch1("termin"),
            dauer_termin: "60",
            anmerkung: watch1("anmerkung") ?? "",
            notizVermerk: watch1("notizVermerk") ?? "",
            nachname: watch1("nachname") ?? "",
            vorname: watch1("vorname") ?? "",
            ort: watch1("ort") ?? "",
            plz: watch1("plz") ?? "",
            strasse_hausnr: watch1("strasse_hausnr") ?? "",
            PREIS: watch1("PREIS") ?? "",
            email: watch1("email") ?? "",
            telefon: watch1("telefon") ?? "",
            auftrag: watch1("auftrag"),
            angebotsstatus: watch1("angebotsstatus"),
        }
    })

    const emailValue = watch1("email");
    const nachnameValue = watch1("nachname");
    const emailHasError = !!errors1.email;
    const emailReady = emailValue && !emailHasError;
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
            PREIS: watch1("PREIS") ?? "",
            email: watch1("email") ?? "",
            telefon: watch1("telefon") ?? "",
            auftrag: watch1("auftrag"),
            angebotsstatus: watch1("angebotsstatus"),
        })
    }

    const postNewEntry = async (data) => {
        const response = await api.post('api/add', data);
        return response.data;
    }
    const {
        mutate: mutatePostNewEntryTp,
        data: data_postNewEntry,
        error: error_postNewEntry,
        isPending: isPending_postNewEntry,
        isloading: isLoading_postNewEntry,
    } = useMutation({
        mutationFn: postNewEntry,
        onSuccess: () => {
            toast.current.show({
                severity: 'success',
                summary: 'Aktualisierung erfolgreich!',
                detail: "Eintrag wurde hinzugefügt.",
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
                detail: "Der Eintrag konnte nicht hinzugefügt werden!",
                life: 3000
            });
            setVisible(false);
        },
        onSettled: () => {
            queryClient.invalidateQueries(["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, pageSize]);
        },
    })

    const handleFormAddEntry = (data) => {
        data['username'] = userInfo?.username;
        if (data['PREIS'].trim() == '') {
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
        if (data['marketingkanal'] == "1") {
            data['uhrzeitBeantwortung'] = data['uhrzeitAnfrage']
        }
        mutatePostNewEntryTp(data);
    }

    const headerContentCreateEvent = (<div
        className="w-fit px-2 mx-1 text-white font-bold font-mono tracking-widest bg-[#3e8c3c] font-mono font-bold text-[#4B5156] text-[17px] tracking-[0.5px] p-1 rounded-md">Kalendereintrag
        erstellen</div>);

    const handleFormCreateEvent = (data) => {
        const angebotsstatusObj = colOptions?.optAngebotsstatus?.find(
            (e) => String(e.id) === String(data.angebotsstatus)
        );
        const auftragObj = colOptions?.optAuftrag?.find(
            (e) => String(e.id) === String(data.auftrag)
        );

        const mergedData = {
            ...data,
            zeitpunkt_termin: terminCurrentValue ?? "",
            anmerkung: data.anmerkung ?? watch1("anmerkung") ?? "",
            notizVermerk: data.notizVermerk ?? watch1("notizVermerk") ?? "",
            nachname: data.nachname ?? watch1("nachname") ?? "",
            vorname: data.vorname ?? watch1("vorname") ?? "",
            ort: data.ort ?? watch1("ort") ?? "",
            plz: data.plz ?? watch1("plz") ?? "",
            strasse_hausnr: data.strasse_hausnr ?? watch1("strasse_hausnr") ?? "",
            PREIS: data.PREIS ?? watch1("PREIS") ?? "",
            email: data.email ?? watch1("email") ?? "",
            telefon: data.telefon ?? watch1("telefon") ?? "",
            auftrag: auftragObj?.bezeichnung ?? "",
            angebotsstatus: angebotsstatusObj?.bezeichnung ?? ""
        };



        console.log("data.zeitpunkt_termin:")
        console.log(data.zeitpunkt_termin)


        /*data.angebotsstatus = angebotsstatusObj?.bezeichnung ?? "";
        data.auftrag = auftragObj?.bezeichnung ?? "";*/

        const ics = createICS(mergedData);
        downloadICS(ics);
    }


    return (
        <>
            <div id="formAddEntryWrapper" className="flex flex-col gap-4 justify-between h-full">
                <form id="formAddEntry"
                      name="formAddEntry"
                      autoComplete={formAutoComplete}
                      onSubmit={handleSubmit1(handleFormAddEntry)}>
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
                                                                            onChange={(e) => {
                                                                                setStatusZK(e.value == '1');
                                                                                field.onChange(e.value);
                                                                            }}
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
                                <div className="field flex flex-col ">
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
                                             target={".label"}
                                             content="Zeitpunkt Anfragebeantwortung"
                                             position="top"/>
                                    <label htmlFor="uhrzeitBeantwortung" className="labelUhrzeitAnfrage">ZK: </label>
                                    <InputText id="uhrzeitBeantwortung"
                                               name="uhrzeitBeantwortung"
                                               style={{width: '80px'}}
                                               disabled={statusZK}
                                               className={errors1.uhrzeitBeantwortung && "focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!"}
                                               {...register1("uhrzeitBeantwortung")}/>
                                </div>
                                <div className="field flex flex-col">
                                    <label htmlFor="raus">CL raus: </label>
                                    <Controller name="raus"
                                                control={control1}
                                                render={({field, fieldState}) => (
                                                    <Checkbox id={field.name}
                                                              value={field.value}
                                                        //inputId={field.name}
                                                              onChange={(e) => field.onChange(e.checked)}
                                                              trueValue="1"
                                                              falseValue="0"
                                                              checked={field.value}
                                                        //className={"bg-[#fcfcfc]!"}
                                                              className={classNames({'p-invalid': fieldState.invalid}) + "bg-[#fcfcfc]!"}
                                                    />
                                                )}/>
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
                        <div className="plz-ort-str-container flex flex-row gap-10 justify-between">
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
                                    <a
                                        href={emailReady ? `mailto:${emailValue}?subject=${mailto_subject}&body=` + encodeURIComponent(mailto_body1 + nachnameValue + ",\n" + mailto_body2 + nachnameValue + ",\n\n" + mailto_body3) : "#"}
                                        onClick={(e) => {
                                            if (!emailReady) e.preventDefault();
                                        }}
                                        style={{
                                            pointerEvents: emailReady ? "auto" : "none",
                                            opacity: emailReady ? 1 : 0.4
                                        }}
                                    >
                                        <img src={emailIcon} className="w-[31px]" alt="Email versenden"/>
                                    </a>
                                </div>
                            </div>
                            <div className="field flex flex-col basis-3/8">
                                <label htmlFor="telefon">Telefon: </label>
                                <div className="flex flex-row gap-4">
                                    <InputText id="telefon"
                                               name="telefon"
                                               className="w-full"
                                               {...register1("telefon")}/>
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
                                            render={({field}) => (
                                                <Dropdown id={field.name}
                                                          value={field.value}
                                                          onChange={(e) => field.onChange(e.value)}
                                                          options={colOptions.optAuftrag}
                                                          optionLabel="bezeichnung"
                                                          optionValue="id"
                                                          checkmark={true}
                                                          selectOnFocus={false}
                                                          showClear={false}
                                                          className={"bg-[#fcfcfc]!"}/>
                                            )}/>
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
                                            render={({field}) => (
                                                <Dropdown id={field.name}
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
                                                          showClear={false}/>
                                            )}/>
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
                <div className="buttons-errormessage-container flex flex-row gap-4 justify-end mt-4">
                    <div className="buttons-container flex flex-row gap-4 justify-end mt-4">
                        <div className="formKalendereintrag flex self-center items-center">
                            <Button label="Kalendereintrag erstellen"
                                    icon="pi pi-calendar-plus"
                                    className="bg-[#5eac5c]! text-white font-bold text-[15px] tracking-wide px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#3e8c3c]! mr-4 border-0!"
                                    onClick={(e) => {
                                        resetForm4ToCurrentValues();
                                        setCreateAddDialogVisible(true);
                                        e.preventDefault();
                                    }}
                                    disabled={!terminCurrentValue}/>
                            <Dialog header={headerContentCreateEvent} visible={createAddDialogVisible}
                                    className="bg-white rounded-lg"
                                    style={{width: '50vw', border: '4px solid #4e9c4c', borderRadius: '14px'}}
                                    onHide={() => {
                                        if (!createAddDialogVisible) return;
                                        setCreateAddDialogVisible(false);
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
                                            <Controller name="anmerkung"
                                                        control={control4}
                                                        render={({field}) => (<InputTextarea id={field.name}
                                                                                             value={field.value}
                                                                                             onChange={(e) => field.onChange(e.target.value)}
                                                                                             autoResize
                                                                                             className="w-full"/>)}/>
                                        </div>
                                        <div className="notizVermerk mb-5">
                                            <label htmlFor="notizVermerk">Notiz/Vermerk: </label>
                                            <Controller name="notizVermerk"
                                                        control={control4}
                                                        render={({field}) => (<InputTextarea id={field.name}
                                                                                             value={field.value}
                                                                                             onChange={(e) => field.onChange(e.target.value)}
                                                                                             autoResize
                                                                                             className="w-full"/>)}/>
                                        </div>
                                        <div className="hiddenFields">
                                            <Controller name="nachname"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("nachname")}/>)}/>
                                            <Controller name="vorname"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("vorname")}/>)}/>
                                            <Controller name="ort"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("ort")}/>)}/>
                                            <Controller name="plz"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("plz")}/>)}/>
                                            <Controller name="strasse_hausnr"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("strasse_hausnr")}/>)}/>
                                            <Controller name="PREIS"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("PREIS")}/>)}/>
                                            <Controller name="email"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("email")}/>)}/>
                                            <Controller name="telefon"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("telefon")}/>)}/>
                                            <Controller name="auftrag"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("auftrag")}/>)}/>
                                            <Controller name="angebotsstatus"
                                                        control={control4}
                                                        render={({field}) => (<input id={field.name}
                                                                                     name={field.name}
                                                                                     className="w-full"
                                                                                     readOnly={true}
                                                                                     type="hidden"
                                                                                     value={watch1("angebotsstatus")}/>)}/>
                                        </div>
                                    </div>
                                    <div
                                        className="flex justify-between align-middle border-t border-t-[#DEE2E6] pt-4 mt-1">
                                        <button type="button"
                                                onClick={(e) => {
                                                    setCreateAddDialogVisible(false)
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
                            setColorAngebotsstatus("#fcfcfc");
                        }}
                                className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                            Reset
                        </button>
                        <button type="button" onClick={() => setVisible(false)}
                                className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                            Abbrechen
                        </button>
                        <button type="submit" autoFocus form="formAddEntry"
                                className="bg-[#008BD0] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#026596]">
                            Speichern
                        </button>
                    </div>
                    <div className="errormessage-container flex flex-col">
                        <div className="errormessage">{errors1.uhrzeitAnfrage?.type == 'matches' && errors1.uhrzeitAnfrage.message}</div>
                        <div className="errormessage">{errors1.uhrzeitBeantwortung?.type == 'matches' && errors1.uhrzeitBeantwortung.message}</div>
                    </div>
                </div>
            </div>


            {isPending_postNewEntry && <ProgressSpinner style={{
                width: '70%',
                height: '70%',
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: '99'
            }} strokeWidth="0.3" animationDuration="25s"/>}


        </>
    );


}