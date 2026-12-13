import React, {useState} from "react";
import { api } from "../api/axios";
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {ProgressSpinner} from 'primereact/progressspinner';
import 'primeicons/primeicons.css';
//import 'primereact/resources/primereact.min.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {InputText} from 'primereact/inputtext';
import {Dropdown} from 'primereact/dropdown';
import {InputTextarea} from 'primereact/inputtextarea';
import {Checkbox} from "primereact/checkbox";
import {classNames} from "primereact/utils";
import {useMutation, useQueryClient} from "@tanstack/react-query";

export default function VpAddEntry({
                                       userInfo,
                                       setVisible,
                                       toast
                                   }) {
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);

    const schema = yup.object().shape({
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
                (titel_vor && titel_vor.length > 0) ||
                (titel_nach && titel_nach.length > 0) ||
                (anrede && anrede.length > 0),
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
        ['titel_vor', 'nachname'],
        ['titel_nach', 'nachname'],
        ['anrede', 'nachname'],
        ['nachname', 'anrede']
    ])

    const {control, register, handleSubmit, formState: {errors}, reset, watch} = useForm({
        resolver: yupResolver(schema),
        defaultValues: {}
    })

    const postNewEntry = async (data) => {
        const response = await api.post('api/vertriebspartner/add', data);
        return response.data;
    }
    const {
        mutate: mutatePostNewEntryMl,
        data: data_postNewEntry,
        error: error_postNewEntry,
    } = useMutation({
        mutationFn: postNewEntry,
        onSuccess: () => {
            toast.current.show({
                severity: 'success',
                summary: 'Aktualisierung erfolgreich!',
                detail: "Eintrag wurde hinzugefügt.",
                life: 3000
            });
            setLoading(false);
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
            queryClient.invalidateQueries(['allEntriesVertriebspartnerliste']);
        },
    })

    const handleFormAddEntry = (data) => {
        setLoading(true)
        data['username'] = userInfo?.username;
        mutatePostNewEntryMl(data);
    }

    return (
        <>
            <form id="formAddEntry"
                  name="formAddEntry"
                  onSubmit={handleSubmit(handleFormAddEntry)}>
                <div className="flex flex-col gap-4">

                    <div className="firma-kundennr-container flex flex-row gap-4 justify-start mt-2">
                        <div className="field flex flex-col basis-[70%]">
                            <label htmlFor="firma">Firma: </label>
                            <InputText id="firma"
                                       name="firma"
                                       className={errors.firma ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                       {...register("firma")}/>
                        </div>
                        <div className="field flex flex-col basis-[15%]">
                            <label htmlFor="vermittelt_von">via MA1: </label>
                            <Controller name="vermittelt_von"
                                        control={control}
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
                                        control={control}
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
                                       className={errors.strasse_hausnr ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                       {...register("strasse_hausnr")}/>
                        </div>
                        <div className="field flex flex-col">
                            <label htmlFor="plz">PLZ: </label>
                            <InputText id="plz"
                                       name="plz"
                                       className={errors.plz ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-[70px]"}
                                       {...register("plz")}/>
                        </div>
                        <div className="field flex flex-col basis-[50%]">
                            <label htmlFor="ort">Ort: </label>
                            <InputText id="ort"
                                       name="ort"
                                       className={errors.ort ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                       {...register("ort")}/>
                        </div>
                    </div>
                    <div className="anrede-name-container flex flex-row gap-4 justify-start mt-2">
                        <div className="field flex flex-col">
                            <label htmlFor="anrede">Anrede: </label>
                            <Controller name="anrede"
                                        control={control}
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
                                       {...register("titel_vor")}/>
                        </div>
                        <div className="field flex flex-col basis-[40%]">
                            <label htmlFor="vorname">Vorname: </label>
                            <InputText id="vorname"
                                       name="vorname"
                                       {...register("vorname")}/>
                        </div>
                        <div className="field flex flex-col basis-[40%]">
                            <label htmlFor="nachname">Nachname: </label>
                            <InputText id="nachname"
                                       name="nachname"
                                       className={errors.nachname ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                       {...register("nachname")}/>
                        </div>
                        <div className="field flex flex-col">
                            <label htmlFor="titel_nach">Titel_nach: </label>
                            <InputText id="titel_nach"
                                       name="titel_nach"
                                       className="w-[100px]"
                                       {...register("titel_nach")}/>
                        </div>
                    </div>
                    <div className="tel-email-container flex flex-row gap-4 justify-start mt-2">
                        <div className="field flex flex-col basis-1/3">
                            <label htmlFor="telefon">Telefon: </label>
                            <InputText id="telefon"
                                       name="telefon"
                                       {...register("telefon")}/>
                        </div>
                        <div className="field flex flex-col basis-2/3">
                            <label htmlFor="email">E-Mail: </label>
                            <InputText id="email"
                                       name="email"
                                       className={errors.email ? "w-full focus:border-2! focus:border-red-600! enabled:focus:shadow-red-600!" : "w-full"}
                                       {...register("email")}/>
                        </div>
                    </div>
                    <div className="anmerkung-container flex flex-row gap-4 justify-start mt-2">
                        <div className="field flex flex-col basis-[100%]">
                            <label htmlFor="anmerkung">Anmerkung: </label>
                            <InputTextarea id="anmerkung"
                                           name="anmerkung"
                                           autoResize={true}
                                           {...register("anmerkung")}/>
                        </div>
                    </div>

                    <div className="buttons-container">
                        <button type="button" onClick={() => {
                            reset();
                            //setColorAngebotsstatus("#fcfcfc");
                        }}
                                className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                            Reset
                        </button>
                        <button type="button" onClick={() => setVisible(false)}
                                className="bg-[#6C757D] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#5C636A] mr-4">
                            Abbrechen
                        </button>
                        <button type="submit" autoFocus
                                className="bg-[#008BD0] text-white px-[12px] py-[6px] rounded-md self-center hover:cursor-pointer hover:bg-[#026596]">
                            Speichern
                        </button>
                    </div>
                </div>


            </form>

            {loading && <ProgressSpinner style={{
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