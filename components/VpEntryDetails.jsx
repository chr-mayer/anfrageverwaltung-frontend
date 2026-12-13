import React, {useEffect, useState, useRef} from "react";
import {api, usesTestDB} from "../api/axios";
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {ProgressSpinner} from 'primereact/progressspinner';
//import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {InputText} from 'primereact/inputtext';
import {Dialog} from 'primereact/dialog';
import {InputTextarea} from 'primereact/inputtextarea';
import {Button} from "primereact/button";
import {Dropdown} from "primereact/dropdown";
import {Checkbox} from "primereact/checkbox";
import {classNames} from "primereact/utils";
import {Tooltip} from "primereact/tooltip";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {Toast} from 'primereact/toast';

export default function VpEntryDetails({
                                           userInfo,
                                           visible,
                                           setVisible,
                                           selectedId
                                       }) {
    const queryClient = useQueryClient();
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const clVersandAnredeInitialState = "Sehr geehrte/r ";
    const toast = useRef(null);

    const fetchEntry = async () => {
        if (!selectedId) { return []; }
        const response = await api.get("api/vertriebspartner/getById/" + selectedId)
        return response.data;
    }
    const {
        data: eintrag,
        error: error_eintragMl,
        isLoading: loading_eintragMl,
    } = useQuery({
        queryKey: ['eintragMl', selectedId],
        queryFn: fetchEntry,
    })

    const headerContent = (<div
        className="w-fit px-2 text-white font-bold font-mono bg-[#06B6D4] font-mono font-bold text-[#4B5156] text-[19px] tracking-[0.5px] p-1 rounded-md">
        Eintrag {selectedId} erstellt&nbsp;
        am {eintrag?.resultRow?.date_created?.split(" ")[0]}&nbsp;
        um {eintrag?.resultRow?.date_created?.split(" ")[1]} Uhr&nbsp;
        von {eintrag?.resultRow?.created_by}</div>);
    const headerContentDialogLoeschen = (<div
        className="w-fit px-2 mx-1 text-white font-bold font-mono tracking-widest bg-[#FB422C] font-mono font-bold text-[#4B5156] text-[17px] tracking-[0.5px] p-1 rounded-md">Eintrag
        löschen</div>);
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
                className="font-sans non-italic font-bold text-[14.5px]">{eintrag?.lastChanges?.dateOfLastChange.split(" ")[0]}</span> um&nbsp;
            <span
                className="font-sans non-italic font-bold text-[14.5px]">{eintrag?.lastChanges?.dateOfLastChange.split(" ")[1]}</span> Uhr
            von&nbsp;
            <span className="font-sans non-italic font-bold">{eintrag?.lastChanges?.userOfLastChange}</span></div>);

    const schema1 = yup.object().shape({
        firma: yup.string().required("Firma ist ein Pflichtfeld!"),
        anrede: yup.string().when('nachname', {
            is: (val) => val && val.length > 0,
            then: (schema) => schema.required("Anrede ist ein Pflichtfeld, wenn ein Nachname angegeben ist!"),
            otherwise: (schema) => schema.notRequired()
        }),
        titel_vor: yup.string().notRequired(),
        vorname: yup.string().notRequired(),
        nachname: yup.string().when(['vorname', 'titel_vor', 'titel_nach', 'anrede'], {
            is: (vorname, titel_vor, titel_nach, anrede) =>
                (vorname && vorname.length > 0) ||
                (anrede && anrede.length > 0) ||
                (titel_vor && titel_vor.length > 0) ||
                (titel_nach && titel_nach.length > 0),
            then: (schema) => schema.required("Nachname ist ein Pflichtfeld!"),
            otherwise: (schema) => schema.notRequired()
        }),
        titel_nach: yup.string().notRequired(),
        strasse_hausnr: yup.string().required("Straße ist ein Pflichtfeld!"),
        plz: yup.string().required("PLZ ist ein Pflichtfeld!"),
        ort: yup.string().required("Ort ist ein Pflichtfeld!"),
        telefon: yup.string().notRequired(),
        email: yup.string().notRequired().email("ungültige email Adresse"),
        anmerkung: yup.string().notRequired(),
        vermittelt_von: yup.string().notRequired(),
        keine_Werbung: yup.string().notRequired()
    }, [
        ['vorname', 'nachname'],
        ['anrede', 'nachname'],
        ['titel_vor', 'nachname'],
        ['titel_nach', 'nachname'],
        ['nachname', 'anrede']
    ])
    const schema3 = yup.object().shape({
        id: yup.string().required("Id ist ein Pflichtfeld!")
    })

    const {
        control: control1,
        register: register1,
        handleSubmit: handleSubmit1,
        formState: {errors: errors1},
        reset: reset1,
        watch: watch1
    } = useForm({
        resolver: yupResolver(schema1), defaultValues: {
            firma: eintrag?.resultRow?.firma,
            anrede: eintrag?.resultRow?.anrede,
            titel_vor: eintrag?.resultRow?.titel_vor,
            vorname: eintrag?.resultRow?.vorname,
            nachname: eintrag?.resultRow?.nachname,
            titel_nach: eintrag?.resultRow?.titel_nach,
            strasse_hausnr: eintrag?.resultRow?.strasse_hausnr,
            plz: eintrag?.resultRow?.plz,
            ort: eintrag?.resultRow?.ort,
            telefon: eintrag?.resultRow?.telefon,
            email: eintrag?.resultRow?.email,
            anmerkung: eintrag?.resultRow?.anmerkung,
            vermittelt_von: eintrag?.resultRow?.vermittelt_von,
            keine_Werbung: eintrag?.resultRow?.keine_Werbung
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
            id: eintrag?.resultRow?.vorname
        }
    })


    useEffect(() => {
        reset1(eintrag?.resultRow);
        reset3(eintrag?.resultRow);

    }, [eintrag]);


    const postEntry = async (data) => {
        const response = await api.post('api/vertriebspartner/edit/' + selectedId, data);
        return response.data;
    }
    const {
        mutate: mutatePostEntry,
        data: data_postEntry,
        error: error_postEntry,
    } = useMutation({
        mutationFn: postEntry,
        onSuccess: () => {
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
            queryClient.invalidateQueries(['allEntriesVertriebspartnerliste']);
        },
    })


    const handleFormEditEntry = (data) => {
        data['username'] = userInfo?.username;
        mutatePostEntry(data);
    }

    const deleteEntry = async (data) => {
        const response = await api.post('api/vertriebspartner/delete', data);
        return response.data;
    }
    const {
        mutate: mutateDeleteEntry,
        data: data_deleteEntry,
        error: error_deleteEntry,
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
            queryClient.invalidateQueries(['allEntriesVertriebspartnerliste']);
        },
    })

    const handleFormLoeschen = (data) => {
        data['username'] = userInfo?.username;
        mutateDeleteEntry(data);
    }

    return (<>
        <Toast ref={toast}/>
        <Dialog header={headerContent}
                //footer={footerContent}
                visible={visible}
                maximizable={true}
                maximized={true}
                resizable={true}
                style={{width: '50vw', border: '4px solid', borderRadius: '14px'}}
                className={!usesTestDB() ? "border-[#06B6D4]!" : "border-[#00C950]!"}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    reset1();
                }}>

            <div id="formEditEntryWrapper" className="flex flex-col gap-4 justify-between">
                <form id="formEditEntry"
                      name="formEditEntry"
                      onSubmit={handleSubmit1(handleFormEditEntry)}>
                    <div className="flex flex-col gap-4">

                        <div className="firma-kundennr-container flex flex-row gap-4 justify-start mt-2">
                            <div className="field flex flex-col basis-[65%]">
                                <label htmlFor="firma">Firma: </label>
                                <InputText id="firma"
                                           name="firma"
                                           className={errors1.firma ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                           {...register1("firma")}/>
                            </div>
                            <div className="field flex flex-col basis-[5%]">
                                <label htmlFor="kundennr">Kundennr: </label>
                                <InputText id="kundennr"
                                           name="kundennr"
                                           className="w-[60px] opacity-100"
                                           disabled={true}
                                           {...register1("kundennr")}/>
                            </div>
                            <div className="field flex flex-col basis-[5%]">
                                <Tooltip className="th-tooltip"
                                         target={".label_anz_verm_auftr"}
                                         content="Anzahl vermittelter Aufträge"
                                         position="top"/>
                                <label htmlFor="anz_verm_auftr" className="label_anz_verm_auftr">Anzahl: </label>
                                <InputText id="anz_verm_auftr"
                                           name="anz_verm_auftr"
                                           className="w-[35px] opacity-100"
                                           disabled={true}
                                           {...register1("anz_verm_auftr")}/>
                            </div>
                            <div className="field flex flex-col basis-[10%]">
                                <label htmlFor="vermittelt_von">via MA1: </label>
                                <Controller name="vermittelt_von"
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
                            <div className="field flex flex-col basis-[15%]">
                                <label htmlFor="keine_werbung">keine Werbung: </label>
                                <Controller name="keine_werbung"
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
                        <div className="str-plz-ort-container flex flex-row gap-4 justify-start mt-2">
                            <div className="field flex flex-col basis-[50%]">
                                <label htmlFor="strasse_hausnr">Straße: </label>
                                <InputText id="strasse_hausnr"
                                           name="strasse_hausnr"
                                           className={errors1.strasse_hausnr ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                           {...register1("strasse_hausnr")}/>
                            </div>
                            <div className="field flex flex-col">
                                <label htmlFor="plz">PLZ: </label>
                                <InputText id="plz"
                                           name="plz"
                                           className={errors1.plz ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-[70px]"}
                                           {...register1("plz")}/>
                            </div>
                            <div className="field flex flex-col basis-[50%]">
                                <label htmlFor="ort">Ort: </label>
                                <InputText id="ort"
                                           name="ort"
                                           className={errors1.ort ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                           {...register1("ort")}/>
                            </div>
                        </div>
                        <div className="anrede-name-container flex flex-row gap-4 justify-start mt-2">
                            <div className="field flex flex-col">
                                <label htmlFor="anrede">Anrede: </label>
                                <Controller name="anrede"
                                            control={control1}
                                            render={({field, fieldState}) => (<Dropdown id={field.name}
                                                                                        value={field.value}
                                                                                        onChange={(e) => field.onChange(e.value)}
                                                                                        options={["Herr", "Frau", ""]}
                                                                                        checkmark={true}
                                                                                        selectOnFocus={false}
                                                                                        showClear={false}
                                                                                        className={classNames({'p-invalid': fieldState.invalid}) + " bg-[#fcfcfc]!"}/>)}/>
                            </div>
                            <div className="field flex flex-col">
                                <label htmlFor="titel_vor">Titel_vor: </label>
                                <InputText id="titel_vor"
                                           name="titel_vor"
                                           className="w-[100px]"
                                           {...register1("titel_vor")}/>
                            </div>
                            <div className="field flex flex-col basis-[40%]">
                                <label htmlFor="vorname">Vorname: </label>
                                <InputText id="vorname"
                                           name="vorname"
                                           {...register1("vorname")}/>
                            </div>
                            <div className="field flex flex-col basis-[40%]">
                                <label htmlFor="nachname">Nachname: </label>
                                <InputText id="nachname"
                                           name="nachname"
                                           className={errors1.nachname ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                           {...register1("nachname")}/>
                            </div>
                            <div className="field flex flex-col">
                                <label htmlFor="titel_nach">Titel_nach: </label>
                                <InputText id="titel_nach"
                                           name="titel_nach"
                                           className="w-[100px]"
                                           {...register1("titel_nach")}/>
                            </div>
                        </div>
                        <div className="tel-email-container flex flex-row gap-4 justify-start mt-2">
                            <div className="field flex flex-col basis-1/3">
                                <label htmlFor="telefon">Telefon: </label>
                                <InputText id="telefon"
                                           name="telefon"
                                           {...register1("telefon")}/>
                            </div>
                            <div className="field flex flex-col basis-2/3">
                                <label htmlFor="email">E-Mail: </label>
                                <InputText id="email"
                                           name="email"
                                           className={errors1.email ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                           {...register1("email")}/>
                            </div>
                        </div>
                        <div className="anmerkung-container flex flex-row gap-4 justify-start mt-2">
                            <div className="field flex flex-col basis-[100%]">
                                <label htmlFor="anmerkung">Anmerkung: </label>
                                <InputTextarea id="anmerkung"
                                               name="anmerkung"
                                               autoResize={true}
                                               {...register1("anmerkung")}/>
                            </div>
                        </div>

                    </div>
                </form>
                <div className="bottom-container flex flex-row gap-4 justify-between items-center mt-4">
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

                            {loading_eintragMl && <ProgressSpinner style={{
                                width: '130px',
                                height: '130px',
                                position: "fixed",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%)"
                            }} strokeWidth="0.3" animationDuration="25s"/>}

                            <form id="formDeleteEntry"
                                  name="formDeleteEntry"
                                  onSubmit={handleSubmit3(handleFormLoeschen)}>
                                <div className="">
                                    <div className="Vertriebspartnerdaten">
                                        <div className="">
                                            <input id="id"
                                                   name="id"
                                                   type="hidden"
                                                   {...register3("id")}/>
                                            <p className="font-bold">Eintrag {eintrag?.resultRow?.id + ", Kundennummer " + eintrag?.resultRow?.kundennr}</p>
                                            <p>{eintrag?.resultRow?.firma}</p>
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
                        <button type="button" onClick={() => {
                            reset1();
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
                </div>
            </div>

            {loading_eintragMl && <ProgressSpinner style={{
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