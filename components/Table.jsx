//Table.jsx
import React, {useEffect, useState} from "react";
import {api, usesTestDB} from "../api/axios";
import { useLogout } from "../hooks/useLogout";
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {Button} from 'primereact/button';
import {Toolbar} from 'primereact/toolbar';
import {Dropdown} from 'primereact/dropdown';
import Anfragen from "./Anfragen.jsx";
import Vertriebspartner from "./Vertriebspartner.jsx";
import Uebersicht from "./Uebersicht.jsx";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import Benutzer from "./Benutzer.jsx";

export default function Table({ userInfo }) {
    const queryClient = useQueryClient();
    const logout = useLogout();

    const handleBtnLogout = async () => {
        logout.mutate();
    };

    const [tableContent, setTableContent] = useState(localStorage.getItem('tableContent') || "Anfragen");

    const allMonths = [
        {name: "----", value: "00"},
        {name: "Januar", value: "01"},
        {name: "Februar", value: "02"},
        {name: "März", value: "03"},
        {name: "April", value: "04"},
        {name: "Mai", value: "05"},
        {name: "Juni", value: "06"},
        {name: "Juli", value: "07"},
        {name: "August", value: "08"},
        {name: "September", value: "09"},
        {name: "Oktober", value: "10"},
        {name: "November", value: "11"},
        {name: "Dezember", value: "12"}]
    const [selectableYears, setSelectableYears] = useState([])
    const [selectableMonths, setSelectableMonths] = useState([])
    const [selectedYear, setSelectedYear] = useState("");
    const [selectedMonth, setSelectedMonth] = useState({});

    const createSelectableYears = (dtRng) => {
        const minYear = dtRng?.min_year;
        const maxYear = dtRng?.max_year;
        let selectableYears = ["----"];
        for (let i = minYear; i <= maxYear; i++) {
            selectableYears.push(i.toString());
        }
        return selectableYears;
    }
    const createSelectableMonths = (dtRng, year, arrayOfAllMonths) => {
        const minYear = dtRng?.min_year;
        const maxYear = dtRng?.max_year;
        const min_month_of_min_year = dtRng?.min_month_of_min_year;
        const max_month_of_max_year = dtRng?.max_month_of_max_year;
        if (year == maxYear) {
            const slice1 = arrayOfAllMonths.slice(0, 1);
            const slice2 = arrayOfAllMonths.slice(1);
            return slice1.concat(slice2.slice(0, max_month_of_max_year));
        }
        if (year == minYear) {
            const slice1 = arrayOfAllMonths.slice(0, 1);
            const slice2 = arrayOfAllMonths.slice(1);
            return slice1.concat(slice2.slice(min_month_of_min_year - 1));
        }
        if (year == "----") {
            return [{name: "----", value: "00"}];
        }
        return arrayOfAllMonths;
    }

    async function fetchDateRange() {
        const response = await api.get("api/getDateRange");
        /*setDateRange(response.data.dateRange);
        setSelectedYear(response.data.dateRange.max_year.toString());
        setSelectedMonth(allMonths.filter(e => {
            return (parseInt(e.value) == response.data.dateRange.max_month_of_max_year)
        })[0]);*/
        return response.data.dateRange;
    }

    const {
        data: dateRange,
        error: error_dateRange
    } = useQuery({
        queryKey: ['dateRange'],
        queryFn: fetchDateRange,
        staleTime: Infinity,
    })

    const setSelectedYearAndMonthToMostRecent = () => {
        setSelectedYear(dateRange?.max_year?.toString());
        setSelectedMonth(allMonths.filter(e => {
            return (parseInt(e.value) == dateRange?.max_month_of_max_year)
        })[0]);
    }

    useEffect(() => {
        setSelectedYearAndMonthToMostRecent()
        setSelectableYears(createSelectableYears(dateRange));
        setSelectableMonths(createSelectableMonths(dateRange, selectedYear, allMonths));
    }, [dateRange]);

    useEffect(() => {
        setSelectableMonths(createSelectableMonths(dateRange, selectedYear, allMonths));
    }, [selectedYear]);

    const startContent = (<div className="flex gap-4">
        <Button label="Anfragen" onClick={() => {
            setTableContent("Anfragen");
            localStorage.setItem('tableContent', "Anfragen")
        }}/>
        <Button label="Vertriebspartner" onClick={() => {
            setTableContent("Vertriebspartner");
            localStorage.setItem('tableContent', "Vertriebspartner")
        }}/>
        <Button label="Übersicht" onClick={() => {
            setTableContent("Uebersicht");
            localStorage.setItem('tableContent', "Uebersicht")
        }}/>
        {userInfo?.id_shield == 1 && <Button label="Benutzer" onClick={() => {
            setTableContent("Benutzer");
            localStorage.setItem('tableContent', "Benutzer")
        }}/>}
    </div>)
    const centerContent = <div className="flex gap-2 md:gap-1" style={{marginTop: '0.5rem'}}>
        <Dropdown value={selectedYear}
                  onChange={(e) => setSelectedYear(e.value)}
                  options={selectableYears}
                  optionLabel="Jahr"
                  className="w-full md:w-14rem bg-[#fff]!"
                  panelClassName="dp_year"/>
        <Dropdown value={selectedMonth?.value}
                  onChange={(e) => {
                      setSelectedMonth(selectableMonths.filter(f => f.value == e.value)[0])
                  }}
                  options={selectableMonths}
                  optionValue="value"
                  optionLabel="name"
                  placeholder="----"
                  className="w-full md:w-14rem bg-[#fff]!"
                  panelClassName="dp_month"/>
    </div>
    const endContent = (<div className="flex justify-end">
        <p className="mr-5 self-center">Angemeldet als: {userInfo?.username}</p>
        <Button label="Logout" icon="pi pi-sign-out" className="p-button-warning ml-2"
                onClick={handleBtnLogout}/>
    </div>)

    return (
        <>
            <Toolbar start={startContent}
                     center={tableContent === "Anfragen" && centerContent}
                     end={endContent}
                     className={"pt-1! pb-2! mb-0.5 bg-[#E5E7EB]! static! top-0!" + (!usesTestDB() ? "" : " bg-green-200!")}/>

            {tableContent === "Anfragen" && <Anfragen userInfo={userInfo}
                                                                      selectedYear={selectedYear}
                                                                      setSelectedYear={setSelectedYear}
                                                                      selectedMonth={selectedMonth}
                                                                      setSelectedMonth={setSelectedMonth}
                                                                      setSelectedYearAndMonthToMostRecent={setSelectedYearAndMonthToMostRecent}
            ></Anfragen>}
            {tableContent === "Vertriebspartner" && <Vertriebspartner userInfo={userInfo}
            ></Vertriebspartner>}
            {tableContent === "Uebersicht" && <Uebersicht userInfo={userInfo}
            ></Uebersicht>}
            {tableContent === "Benutzer" && <Benutzer userInfo={userInfo}
            ></Benutzer>}

        </>


    )
}
