//import 'primereact/resources/primereact.min.css';
import React, {useEffect, useRef, useState} from "react";
import {api, usesTestDB} from "../api/axios";
import {ProgressSpinner} from 'primereact/progressspinner';
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {DataTable} from 'primereact/datatable';
import {Column} from 'primereact/column';
import {MultiSelect} from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import {Dialog} from 'primereact/dialog';
import {Button} from 'primereact/button';
import { SelectButton } from 'primereact/selectbutton';
import {addLocale, FilterMatchMode} from 'primereact/api';
import {IconField} from 'primereact/iconfield';
import {InputIcon} from 'primereact/inputicon';
import {InputText} from 'primereact/inputtext';
import AnfrageEntryDetails from "./AnfrageEntryDetails.jsx";
import AnfrageAddEntry from "./AnfrageAddEntry.jsx";
import {Tooltip} from 'primereact/tooltip';
import iconCLChecked from '../assets/clChecked.jpg';
import iconCLUnchecked from '../assets/clUnchecked.jpg';
import iconKVChecked from '../assets/kvChecked.jpg';
import iconKVUnchecked from '../assets/kvUnchecked.jpg';
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import {Toast} from 'primereact/toast';
import useDebounce from "../hooks/useDebounce";
import {apiBaseUrl, getCellStyleOfAngebotsstatus, devFeaturesAreEnabled, testFeaturesAreEnabled} from "../utils/helpers";
import SortIcon from "./SortIcon.jsx";
import * as XLSX from "xlsx-js-style";
import iconXLSX from "../assets/excel-256.png";

export default function Anfragen({
                                             userInfo,
                                             selectedYear,
                                             setSelectedYear,
                                             selectedMonth,
                                             setSelectedYearAndMonthToMostRecent,
                                         }) {
    const [selectedRow, setSelectedRow] = useState(null);
    const [sizeOptions] = useState([
        {label: 'S', value: 'small'},
        {label: 'M', value: 'normal'},
        {label: 'L', value: 'large'}
    ]);
    const [size, setSize] = useState(sizeOptions[0].value);
    const [visibleEntryDetails, setVisibleEntryDetails] = useState(false);
    const [visibleAddEntry, setVisibleAddEntry] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const toast = useRef(null);

    const mailto_subject = "Ihre Anfrage";
    const mailto_body1 = "Sehr geehrte Frau ";
    const mailto_body2 = "Sehr geehrter Herr ";
    const mailto_body3 = "herzlichen Dank für Ihre Anfrage." +
        "\n\nFür allfällige Rückfragen stehen wir jederzeit gerne persönlich zur Verfügung." +
        "\n\n";

    const headerContentAddEntry = (<div
        className="w-fit px-2 text-white font-bold font-mono bg-[#06B6D4] font-mono font-bold text-[#4B5156] text-[19px] tracking-[0.5px] p-1 rounded-md">
        Eintrag hinzufügen</div>);
    const footerContentAddEntry = (<>footercontent</>);

    const table_telefonprotokoll = useRef(null);

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const previousSearchTermRef = useRef('');

    const [plz, setPlz] = useState('');
    const debouncedPlz = useDebounce(plz, 500, 2);

    const [ort, setOrt] = useState('');
    const debouncedOrt = useDebounce(ort, 500, 2);

    const [selectedOptionsMarketingkanal, setselectedOptionsMarketingkanal] = useState([]);
    const [selectedOptionsAngebotsstatus, setSelectedOptionsAngebotsstatus] = useState([]);
    const [selectedOptionsAuftrag, setSelectedOptionsAuftrag] = useState([]);
    const [selectedVermittler, setSelectedVermittler] = useState([]);
    const [orderBy, setOrderBy] = useState('datum');
    const [sortOrder, setSortOrder] = useState('desc')
    const getSortIcon = (order) => {
        if (order === 'desc') {
            return 'pi pi-sort-amount-down';
        } else if (order === 'asc') {
            return 'pi pi-sort-amount-up-alt';
        } else {
            return 'pi pi-sort-alt';
        }
    }


    const [vermittlerDropdownKey, setVermittlerDropdownKey] = useState(0);
    const vermittlerDropdownRef = useRef(null);

    const previousSelectedVermittlerRef = useRef([]);

    addLocale('de', {
        firstDayOfWeek: 1,
        showMonthAfterYear: false,
        dayNames: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
        dayNamesShort: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
        //dayNamesMin: ['S', 'M', 'D', 'M', 'D', 'F', 'S'],
        dayNamesMin: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
        monthNames: ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
        monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
        today: 'Heute',
        clear: 'Löschen'
    });

    /*const filterEintraegeBySelectedYearAndMonth = (unfiltered) => {
        let filtered = [];
        if (selectedYear != "----" && selectedMonth.value != "00") {
            filtered = unfiltered.filter(e => e.datum.substring(0, 4) == selectedYear && e.datum.substring(5, 7) == selectedMonth.value);
        }
        if (selectedYear != "----" && selectedMonth.value == "00") {
            filtered = unfiltered.filter(e => e.datum.substring(0, 4) == selectedYear);
        }
        if (selectedYear == "----") {
            filtered = eintraege;
        }
        return filtered;
    }*/

    const pageSize = "30";
    const fetchAllEntries = async (year, monthNum, searchTerm, plz, ort, selectedOptionsMarketingkanal, selectedOptionsAngebotsstatus, selectedOptionsAuftrag, selectedVermittler, orderBy, sortOrder, pageSize, cursor) => {
        if (year == "----") year = "all";
        if (monthNum == "00") monthNum = "all";
        const response = await api.get("api/getEntries", {
            params: {
                year: year,
                month: monthNum,
                searchTerm: searchTerm,
                plz: plz,
                ort: ort,
                optMarketingkanal: selectedOptionsMarketingkanal,
                optAngebotsstatus: selectedOptionsAngebotsstatus,
                optAuftrag: selectedOptionsAuftrag,
                vermittler: selectedVermittler,
                orderBy: orderBy,
                sortOrder: sortOrder,
                pageSize: pageSize,
                cursor: cursor
            }
        });
        return response.data;
    }
    const fetchPages = ({pageParam = null}) => {
        return fetchAllEntries(selectedYear, selectedMonth?.value, debouncedSearchTerm, debouncedPlz, debouncedOrt, selectedOptionsMarketingkanal, selectedOptionsAngebotsstatus, selectedOptionsAuftrag, selectedVermittler, orderBy, sortOrder, pageSize, pageParam);
    }
    const {
        data: eintraege,
        error: error_allEntries,
        fetchNextPage: fetchNextPage_allEntries,
        hasNextPage: hasNextPage_allEntries,
        isFetching: isFetching_allEntries,
        isFetchingNextPage: isFetchingNextPage_allEntries,
        isLoading: isLoading_allEntries,
        isPending: isPending_allEntries,
        isRefetching: isRefetching_allEntries,
        refetch: refetch_allEntries,
    } = useInfiniteQuery({
        queryKey: ["allEntriesTelefonprotokoll", selectedYear, selectedMonth?.value, debouncedSearchTerm, debouncedPlz, debouncedOrt, selectedOptionsMarketingkanal, selectedOptionsAngebotsstatus, selectedOptionsAuftrag, selectedVermittler, orderBy, sortOrder, pageSize],
        queryFn: fetchPages,
        initialPageParam: null,
        getNextPageParam: (lastPage) => lastPage?.next_cursor ?? null,
        refetchInterval: 1000 * 60 * 5,
    })

        const fetchOptions = async () => {
        const response = await api.get("api/getOptions");
        return response.data;
    }
    const {
        data: colOptions,
        error: error_colOptions,
        isLoading: isLoading_colOptions,
        isPending: isPending_colOptions,
    } = useQuery({
        queryKey: ["colOptions"],
        queryFn: fetchOptions,
        select: (data) => data.options,
        staleTime: Infinity
    })

    const fetchOptionsVermittler = async () => {
        const response = await api.get("api/getOptionsVermittler");
        return response.data;

    }
    const {
        data: optionsVermittler,
        error: error_optionsVermittler,
        isLoading: isLoading_optionsVermittler,
        isPending: isPending_optionsVermittler,
    } = useQuery({
        queryKey: ["optionsVermittler"],
        queryFn: fetchOptionsVermittler,
        select: (data) => data.options,
    })

    const PREISBodyTemplate = (e) => {
        let val = String(e?.PREIS).replace('.', ',');

        return (
            <div
                className={"m-auto size-fit px-3 py-[2px] border rounded-sm shadow-md font-mono" + " " + getCellStyleOfAngebotsstatus(e?.angebotsstatus)}>{val}</div>);
    };
    const RausBodyTemplate = (e) => {
        return (<img className="w-[20px]" src={e?.raus == "1" ? iconCLChecked : iconCLUnchecked} alt="checked"/>)
    }
    const AnmerkungBodyTemplate = (e) => {
        return (<>
            <Tooltip className="anvnb-tooltip" target={".row-" + e?.id + " .col-anmerkung"} content={e?.anmerkung}
                     position="top"/>
            <div className={"col-anmerkung max-w-[200px]"}>{e?.anmerkung}</div>
        </>);
    }
    const EmailBodyTemplate = (e) => {
        return (<>
            <a href={"mailto:" + e?.email + "?subject=" + mailto_subject + "&body=" + encodeURIComponent(mailto_body1 + e?.nachname + ",\n" + mailto_body2 + e?.nachname + ",\n\n" + mailto_body3)}>{e?.email}</a>
        </>);
    }
    const VermittlerBodyTemplate = (e) => {
        return (<>
            <Tooltip className=""
                     target={".row-" + e?.id + " .col-vermittler"}
                     content={e?.vermittler_firma + (e?.vermittler_vorname != null ? ", " + e?.vermittler_vorname : "") + (e?.vermittler_nachname != null ? " " + e?.vermittler_nachname : "")}
                     position="top"/>
            <div className={"col-vermittler max-w-[200px]"}>{e?.vermittler}</div>
        </>);
    }
    const NotizVermerkBodyTemplate = (e) => {
        return (<>
            <Tooltip className="anvnb-tooltip" target={".row-" + e?.id + " .col-notizVermerk"} content={e?.notizVermerk}
                     position="top"/>
            <div className={"col-notizVermerk max-w-[200px]"}>{e?.notizVermerk}</div>
        </>);
    }
    const NachrufBodyTemplate = (e) => {
        return (<>
            <Tooltip className="anvnb-tooltip" target={".row-" + e?.id + " .col-nachruf"} content={e?.nachruf}
                     position="top"/>
            <div className={"col-nachruf max-w-[200px]"}>{e?.nachruf}</div>
        </>);
    }
    const BfvBBodyTemplate = (e) => {
        return (<>
            <Tooltip className="anvnb-tooltip" target={".row-" + e?.id + " .col-bfvb"} content={e?.bfvb}
                     position="top"/>
            <div className={"col-bfvb max-w-[200px]"}>{e?.bfvb}</div>
        </>);
    }
    const OrtBodyTemplate = (e) => {
        return (<>
            <Tooltip className="anvnb-tooltip" target={".row-" + e?.id + " .col-ort"} content={e?.ort}
                     position="top"/>
            <div className={"col-ort max-w-[130px]"}>{e?.ort}</div>
        </>);
    }
    const KaeuferVorhBodyTemplate = (e) => {
        return (
            <img className="w-[20px]" src={e?.kaeufer_vorh == "1" ? iconKVChecked : iconKVUnchecked} alt="checked"/>)
    }

    const marketingkanalItemTemplate = (option) => {
        return (
            <div className="flex align-items-center gap-2">
                <span>{option.bezeichnung}</span>
            </div>
        );
    };
    const onselectedOptionsMarketingkanalChange = (d) => {
        const value = d.target.value;
        setselectedOptionsMarketingkanal(value);
    };
    const marketingkanalRowFilterTemplate = () => {
        return (
            <div className="flex items-center align-middle gap-1">
                <MultiSelect
                    value={selectedOptionsMarketingkanal}
                    loading={isLoading_colOptions}
                    options={Array.isArray(colOptions?.optMarketingkanal) ? colOptions.optMarketingkanal : []}
                    itemTemplate={marketingkanalItemTemplate}
                    onChange={onselectedOptionsMarketingkanalChange}
                    optionLabel="bezeichnung"
                    optionValue="id"
                    placeholder="Alle"
                    className="p-column-filter"
                    //maxSelectedLabels={1}
                    style={{minWidth: '4rem', maxWidth: '8rem'}}
                />
                {selectedOptionsMarketingkanal.length != 0 &&
                    <Button icon="pi pi-filter-slash"
                            className="h-[24px]! w-[24px]!"
                            onClick={() => setselectedOptionsMarketingkanal([])}
                            rounded
                            text
                        //raised
                            severity="secondary"
                            aria-label="Clear Filter"/>}
            </div>
        );
    };


    const plzRowFilterTemplate = () => {
        return (
            <div className="flex items-center align-middle gap-1">
                <InputText className="pl-1! w-[80px]! h-[30.4px]!" value={plz} onChange={onPlzChange}
                           placeholder="PLZ ..."/>
                {plz.length != 0 &&
                    <Button icon="pi pi-filter-slash"
                            className="h-[24px]! w-[24px]!"
                            onClick={() => setPlz('')}
                            rounded
                            text
                        //raised
                            severity="secondary"
                            aria-label="Clear Filter"/>}
            </div>
        );
    };

    const ortRowFilterTemplate = () => {
        return (
            <div className="flex items-center align-middle gap-1">
                <InputText className="pl-1! w-[160px]! h-[30.4px]!" value={ort} onChange={onOrtChange}
                           placeholder="Ort ..."/>
                {ort.length != 0 &&
                    <Button icon="pi pi-filter-slash"
                            className="h-[24px]! w-[24px]!"
                            onClick={() => setOrt('')}
                            rounded
                            text
                        //raised
                            severity="secondary"
                            aria-label="Clear Filter"/>}
            </div>
        );
    };


    const angebotsstatus_bezeichnungItemTemplate = (option) => {
        return (
            <div className="flex align-items-center gap-2">
                <span>{option.bezeichnung}</span>
            </div>
        );
    };
    const onSelectedOptionsAngebotsstatusChange = (d) => {
        const value = d.target.value;
        setSelectedOptionsAngebotsstatus(value);
    };
    const angebotsstatus_bezeichnungRowFilterTemplate = () => {
        return (
            <div className="flex items-center align-middle gap-1">
                <MultiSelect
                    value={selectedOptionsAngebotsstatus}
                    loading={isLoading_colOptions}
                    options={Array.isArray(colOptions?.optAngebotsstatus) ? colOptions.optAngebotsstatus : []}
                    itemTemplate={angebotsstatus_bezeichnungItemTemplate}
                    onChange={onSelectedOptionsAngebotsstatusChange}
                    optionLabel="bezeichnung"
                    optionValue="id"
                    placeholder="Alle"
                    className="p-column-filter"
                    //maxSelectedLabels={1}
                    panelClassName="panel-angebotsstatus"
                    style={{minWidth: '4rem', maxWidth: '8rem'}}
                />
                {selectedOptionsAngebotsstatus.length != 0 &&
                    <Button icon="pi pi-filter-slash"
                            className="h-[24px]! w-[24px]!"
                            onClick={() => setSelectedOptionsAngebotsstatus([])}
                            rounded
                            text
                        //raised
                            severity="secondary"
                            aria-label="Clear Filter"/>}
            </div>
        );
    };

    const auftragItemTemplate = (option) => {
        return (
            <div className="flex align-items-center gap-2">
                <span>{option.bezeichnung}</span>
            </div>
        );
    };
    const onSelectedOptionsAuftragChange = (d) => {
        const value = d.target.value;
        setSelectedOptionsAuftrag(value);
    };
    const auftragRowFilterTemplate = () => {
        return (
            <div className="flex items-center align-middle gap-1">
                <MultiSelect
                    value={selectedOptionsAuftrag}
                    loading={isLoading_colOptions}
                    options={Array.isArray(colOptions?.optAuftrag) ? colOptions.optAuftrag : []}
                    itemTemplate={auftragItemTemplate}
                    onChange={onSelectedOptionsAuftragChange}
                    optionLabel="bezeichnung"
                    optionValue="id"
                    placeholder="Alle"
                    className="p-column-filter"
                    //maxSelectedLabels={1}
                    style={{minWidth: '5rem', maxWidth: '10rem'}}
                />
                {selectedOptionsAuftrag.length != 0 &&
                    <Button icon="pi pi-filter-slash"
                            className="h-[24px]! w-[24px]!"
                            onClick={() => setSelectedOptionsAuftrag([])}
                            rounded
                            text
                        //raised
                            severity="secondary"
                            aria-label="Clear Filter"/>}
            </div>
        );
    };

    const vermittlerItemTemplate = (option) => {
        return (
            <div className="flex align-items-center gap-2">
                <span>{option.bezeichnung}</span>
            </div>
        );
    };
    const onSelectedVermittlerChange = (d) => {
        const value = d.target.value;
        setSelectedVermittler(value == null ? [] : [value]);
    };
    const vermittlerFilterTemplate = () => {
        return (
            <div className="flex items-center align-middle gap-1">
                <Dropdown
                    ref={vermittlerDropdownRef}
                    key={vermittlerDropdownKey}
                    value={selectedVermittler?.[0] ?? null}
                    loading={isLoading_optionsVermittler}
                    options={Array.isArray(optionsVermittler) ? optionsVermittler : []}
                    itemTemplate={vermittlerItemTemplate}
                    onChange={onSelectedVermittlerChange}
                    optionLabel="bezeichnung"
                    optionValue="kundennr"
                    placeholder="Alle"
                    checkmark={true}
                    editable={false}
                    selectOnFocus={false}
                    showClear={false}
                    filter={true}
                    filterDelay={400}
                    showFilterClear={true}
                    className="p-column-filter"
                    //maxSelectedLabels={1}
                    style={{minWidth: '5rem', maxWidth: '10rem'}}
                />
                {selectedVermittler.length != 0 &&
                    <Button icon="pi pi-filter-slash"
                            className="h-[24px]! w-[24px]!"
                            onClick={() => {
                                setSelectedYearAndMonthToMostRecent();
                                setSelectedVermittler([]);
                                setVermittlerDropdownKey((k) => k + 1);
                                if (vermittlerDropdownRef.current?.hide) {
                                    vermittlerDropdownRef.current.hide();
                                }
                            }}
                            rounded
                            text
                        //raised
                            severity="secondary"
                            aria-label="Clear Filter"/>}
            </div>
        );
    };

    const clearAllFilters = () => {
        setPlz('');
        setOrt('');
        setselectedOptionsMarketingkanal([]);
        setSelectedOptionsAngebotsstatus([]);
        setSelectedOptionsAuftrag([]);
        setSelectedVermittler([]);
    }

    const idRowFilterTemplate = () => {
        return (
            <>
                {[plz, ort, selectedOptionsMarketingkanal, selectedOptionsAngebotsstatus, selectedOptionsAuftrag, selectedVermittler].filter(e => e.length != 0).length > 1 &&
                    <div className="flex items-center align-middle gap-1">
                        <Tooltip className="btnClearAllFilters_tooltip" target="#btnClearAllFilters"
                                 content="Alle Filter zurücksetzen" position="right"/>
                        <Button id="btnClearAllFilters"
                                icon="pi pi-filter-slash"
                                className="h-[34px]! w-[34px]!"
                                onClick={clearAllFilters}
                                rounded
                                outlined
                                severity="info"
                                aria-label="Clear All Filters"/>
                    </div>}
            </>
        );
    };

    const columns = [
        {
            field: 'uhrzeitAnfrage',
            header: (<div className="th_ZA">ZA</div>),
            exportHeader: 'Zeitp. Anfrage',
        },
        {
            field: 'uhrzeitBeantwortung',
            header: (<div className="th_ZAB">ZAB</div>),
            exportHeader: 'Zeitp. Anfragebeantwortung',
        },
        {
            field: 'raus',
            header: (<div className="th_WM">WM</div>),
            exportHeader: 'WM',
            body: RausBodyTemplate
        },
        {
            field: 'plz',
            header: (<div className="th_id flex items-center align-middle gap-0">
                <div>PLZ</div>
                <div className="sortButton h-[28px]! w-[28px]!"
                     onClick={() => {
                         if (orderBy === 'plz') {
                             invertSortOrder();
                         } else {
                             setOrderBy('plz');
                         }
                     }}>
                    <SortIcon sortOrder={orderBy === 'plz' ? sortOrder : undefined}/>
                </div>
            </div>),
            exportHeader: 'PLZ',
            filter: testFeaturesAreEnabled(),
            showFilterMenu: false,
            filterField: 'plz',
            filterElement: plzRowFilterTemplate,
            filterMenuStyle: {width: '5rem'},
        },
        {
            field: 'ort',
            header: (<div className="th_id flex items-center align-middle gap-0">
                <div>Ort</div>
                <div className="sortButton h-[28px]! w-[28px]!"
                     onClick={() => {
                         if (orderBy === 'ort') {
                             invertSortOrder();
                         } else {
                             setOrderBy('ort');
                         }
                     }}>
                    <SortIcon sortOrder={orderBy === 'ort' ? sortOrder : undefined}/>
                </div>
            </div>),
            exportHeader: 'Ort',
            filter: testFeaturesAreEnabled(),
            showFilterMenu: false,
            filterField: 'ort',
            filterElement: ortRowFilterTemplate,
            body: OrtBodyTemplate
        },
        {
            field: 'anmerkung',
            header: 'Anmerkung',
            exportHeader: 'Anmerkung',
            body: AnmerkungBodyTemplate
        },
        {
            field: 'kaeufer_vorh',
            header: (<div className="th_gewerblich">GK</div>),
            exportHeader: 'GK',
            body: KaeuferVorhBodyTemplate
        },
        {
            field: 'marketingkanal_bezeichnung',
            header: (<div className="th_marketingkanal">MK</div>),
            exportHeader: 'Marketingkanal',
            filter: testFeaturesAreEnabled(),
            showFilterMenu: false,
            filterField: 'marketingkanal_bezeichnung',
            filterElement: marketingkanalRowFilterTemplate,
            filterMenuStyle: {width: '5rem'},
        },
        {
            field: 'vermittler',
            header: 'Vermittler',
            exportHeader: 'Vermittler',
            sortable: false,
            body: VermittlerBodyTemplate,
            filter: testFeaturesAreEnabled(),
            showFilterMenu: false,
            filterField: 'vermittler',
            filterElement: vermittlerFilterTemplate,
            filterMenuStyle: {width: '5rem'},
        },
        {
            field: 'nachname',
            header: 'Nachname',
            exportHeader: 'Nachname'
        },
        {
            field: 'vorname',
            header: 'Vorname',
            exportHeader: 'Vorname'
        },
        {
            field: 'PREIS',
            header: 'PREIS zzgl MwSt',
            exportHeader: 'PREIS zzgl MwSt',
            body: PREISBodyTemplate,
            style: {textAlign: 'center', fontSize: '1rem'},
            filter: testFeaturesAreEnabled(),
            showFilterMenu: false,
            filterField: 'angebotsstatus_bezeichnung',
            filterElement: angebotsstatus_bezeichnungRowFilterTemplate,
            filterMenuStyle: {width: '5rem'},

        },
        {
            field: 'email',
            header: 'Email',
            exportHeader: 'Email',
            body: EmailBodyTemplate
        },
        {
            field: 'telefon',
            header: 'Telefon',
            exportHeader: 'Telefon'
        },
        {
            field: 'auftrag_bezeichnung',
            header: 'Auftrag',
            className: 'filter-auftrag',
            exportHeader: 'Auftrag',
            filter: true,
            showFilterMenu: false,
            filterField: 'auftrag_bezeichnung',
            filterElement: auftragRowFilterTemplate,
            filterMenuStyle: {width: '13rem'},
        },
        {
            field: 'notizVermerk',
            header: 'Notiz/Vermerk',
            exportHeader: 'Notiz/Vermerk',
            body: NotizVermerkBodyTemplate,
        },
        {
            field: 'nachruf',
            header: 'NACHRUF',
            exportHeader: 'NACHRUF',
            body: NachrufBodyTemplate
        },
        {
            field: 'bfvb',
            header: 'BfvB',
            exportHeader: 'Begr. f. versp. Beantw.',
            body: BfvBBodyTemplate
        }
    ];
    //const [visibleColumnsFields, setVisibleColumnsFields] = useState(columns.map(col => col.field));

    const defaultVisibleColumns = columns
        .filter(col => ![/*'nachruf', 'bfvb'*/].includes(col.field))
        .map(col => col.field);

    const [visibleColumnsFields, setVisibleColumnsFields] = useState(defaultVisibleColumns);

    const onColumnToggle = (event) => {
        let selectedColumns = event.value;
        let selectedFields = selectedColumns.map(col => col.field);
        setVisibleColumnsFields(selectedFields);
    };

    const currentVisibleColumns = columns.filter((col) => visibleColumnsFields.includes(col.field));

    /*    const onGlobalFilterChange = (e) => {
            const value = e.target.value;
            let _filters = {...filters};

            _filters['global'].value = value;

            setFilters(_filters);
            setGlobalFilterValue(value);
        };*/

    const onSearchTermChange = (d) => {
        const value = d.target.value;
        setSearchTerm(value);
    };
    const onPlzChange = (d) => {
        const value = d.target.value;
        setPlz(value);
    };
    const onOrtChange = (d) => {
        const value = d.target.value;
        setOrt(value);
    };

    useEffect(() => {
        const current = debouncedSearchTerm?.trim() ?? "";
        const previous = previousSearchTermRef.current?.trim() ?? "";

        if (previous === "" && current.length >= 3) {
            setSelectedYear("----");
        }

        previousSearchTermRef.current = debouncedSearchTerm;
    }, [debouncedSearchTerm, setSelectedYear]);

    useEffect(() => {
        const current = selectedVermittler ?? [];
        const previous = previousSelectedVermittlerRef.current ?? [];

        if (previous.length === 0 && current.length > 0) {
            setSelectedYear("----");
        }

        previousSelectedVermittlerRef.current = selectedVermittler;
    }, [selectedVermittler, setSelectedYear]);

    const exportExcel = async () => {
        setIsExporting(true);
        try {
            // Fetch ALL pages from the server (the infinite query only holds the pages
            // already scrolled into view), then flatten them into a plain array of rows.
            const rows = [];
            let cursor = null;
            const pageSize = 1000;
            do {
                const page = await fetchAllEntries(selectedYear, selectedMonth?.value, debouncedSearchTerm, debouncedPlz, debouncedOrt, selectedOptionsMarketingkanal, selectedOptionsAngebotsstatus, selectedOptionsAuftrag, selectedVermittler, orderBy, sortOrder, pageSize, cursor);
                rows.push(...(page?.eintraege ?? []));
                cursor = page?.next_cursor ?? null;
            } while (cursor);

            const columnKeys = Object.keys(rows[0] ?? {});
            if (columnKeys.length === 0) {
                toast.current?.show({
                    severity: 'info',
                    summary: 'Export',
                    detail: 'Keine Daten zum Exportieren vorhanden.',
                });
                return;
            }

            // 1. Build a workbook with a real Excel table ("intelligente Tabelle").
            //    ExcelJS is loaded on demand so it stays out of the main bundle.
            const {default: ExcelJS} = await import("exceljs");
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Vertriebspartner");

            // These columns always hold whole numbers → export them as real integers
            // so Excel treats them as numbers (right-aligned, sortable, computable)
            // instead of text.
            const integerColumns = new Set(["id", "kundennr"]);
            const toCellValue = (key, value) => {
                if (value == null || value === "") return null;
                if (integerColumns.has(key)) {
                    const parsed = parseInt(value, 10);
                    return Number.isNaN(parsed) ? value : parsed;
                }
                return value;
            };

            // 2. Add the table: header row + all data rows, with filter buttons and banded rows
            worksheet.addTable({
                name: "Anfragen",
                ref: "A1",
                headerRow: true,
                style: {
                    theme: "TableStyleMedium2",
                    showRowStripes: true,
                    showColumnStripes: false,
                },
                columns: columnKeys.map((key) => ({name: key, filterButton: true})),
                rows: rows.map((row) => columnKeys.map((key) => toCellValue(key, row[key]))),
            });

            // 3. Auto-size columns to fit the longest value (header or cell) per column
            columnKeys.forEach((key, index) => {
                let maxLen = key.length;
                for (const row of rows) {
                    const value = row[key];
                    if (value == null) continue;
                    const len = String(value).length;
                    if (len > maxLen) maxLen = len;
                }
                // +2 padding, clamp so a single huge cell doesn't blow the column out
                worksheet.getColumn(index + 1).width = Math.min(maxLen + 2, 60);
            });

            // 4. Style the header row: bold, light-blue (#F1F5F9) text on the theme's
            //    dark-blue header fill. No custom fill, so the table theme's background stays.
            worksheet.getRow(1).font = {bold: true, color: {argb: "FFF1F5F9"}};

            // 5. Generate XLSX file and trigger download
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const formattedDateTime = `${year}-${month}-${day}-${hours}-${minutes}`;
            const fileName = formattedDateTime + "_" + "Anfragen.xlsx";

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = fileName;
            anchor.click();
            URL.revokeObjectURL(url);
        } finally {
            setIsExporting(false);
        }
    };


    const header = (
        <div className="flex justify-between items-center align-middle" style={{marginBottom: '0rem'}}>
            <Tooltip className="th-tooltip" target=".th_excel" content="Export als Excel Datei"
                     position="top"/>
            <MultiSelect value={columns.filter(col => visibleColumnsFields.includes(col.field))}
                         options={columns}
                         optionLabel="header"
                         onChange={onColumnToggle}
                         className="w-[320px]! sm:w-20rem!"
                         display="chip"
                         placeholder="Spalten"
                         //style={{display: 'none'}}
            />

            {/*<SelectButton id="colSelector" value={size} onChange={(e) => setSize(e.value)} options={sizeOptions}/>*/}

            <IconField className="suche border-1 border-gray-300 rounded-md p-0 flex flex-row items-center">
                <InputIcon className="pi pi-search text-[#6B7280] ml-2"></InputIcon>
                <InputText className="pl-8!" value={searchTerm} onChange={onSearchTermChange}
                           placeholder="Suche ..."/>
                <InputIcon className="pi pi-times text-[#6B7280] hover:cursor-pointer" onClick={e => {
                    setSelectedYearAndMonthToMostRecent()
                    setSearchTerm('')
                }}></InputIcon>
            </IconField>

            <div className="flex flex-row items-center gap-4">
                {usesTestDB() && devFeaturesAreEnabled() && <Button type="button"
                                                                    onClick={exportExcel}
                                                                    className="th_excel p-0! h-[25px]! w-[25px]!"
                                                                    disabled={isExporting}
                                                                    id="exportExcel"
                                                                    style={{backgroundColor: 'unset', border: 'unset'}}>
                    <img alt="logo" src={iconXLSX} className="h-[25px]"></img>
                </Button>}

                <Button label="Hinzufügen" icon="pi pi-plus"
                        onClick={() => setVisibleAddEntry(true)}/>
            </div>
            <Toast ref={toast}/>
            <Dialog header={headerContentAddEntry}
                //footer={footerContentAddEntry}
                    visible={visibleAddEntry}
                    maximizable
                    maximized
                    resizable
                    style={{width: '50vw', border: '4px solid', borderRadius: '14px'}}
                    className={!usesTestDB() ? "border-[#06B6D4]!" : "border-[#00C950]!"}
                    onHide={() => {
                        if (!visibleAddEntry) return;
                        setVisibleAddEntry(false);
                    }}>
                <AnfrageAddEntry
                    userInfo={userInfo}
                    setVisible={setVisibleAddEntry}
                    colOptions={colOptions}
                    optionsVermittler={optionsVermittler}
                    selectedYear={selectedYear}
                    selectedMonth={selectedMonth}
                    pageSize={pageSize}
                    toast={toast}
                    mailto_subject={mailto_subject}
                    mailto_body1={mailto_body1}
                    mailto_body2={mailto_body2}
                    mailto_body3={mailto_body3}/>
            </Dialog>

        </div>
    );

    const onRowClick = (event) => {
        if (selectedRow !== null && selectedRow['id'] == event.data.id) {
            setVisibleEntryDetails(true);
            setSelectedId(event.data.id);
        }

    };

    /*    const onRowUnselect = (event) => {
            /!*setVisible(false);
            setSelectedId(null);*!/
        };*/

    const rows_eintraege = eintraege?.pages.flatMap(p => p?.eintraege) ?? [];

    const onLazyLoad = (event) => {
        const {last} = event;

        // last = index of last rendered row
        if (
            last >= rows_eintraege.length - 1 &&
            hasNextPage_allEntries &&
            !isFetchingNextPage_allEntries
        ) {
            fetchNextPage_allEntries();
        }
    };

    const statusBar = (<div id="statusbar"
                            className="flex justify-end mr-2 items-right mt-0.5 border-t-[#c7dac4] border-b-[#c7dac4] border-b-2 border-t-2 text-[#3B4566] text-sm font-medium pt-1 pb-1">
        <div className="mr-4 content-center font-bold tracking-wide">Summen:</div>
        {eintraege?.pages[0]?.summen.map((e) => {
            return (
                <div key={e?.id ?? e?.bezeichnung ?? e?.summe}
                     className={"mr-4 tracking-normal size-fit px-1 py-[1px] border rounded-sm shadow-md font-mono" + " " + getCellStyleOfAngebotsstatus(e?.id)}>
                    {e.summe?.replace(/\./g, ',')}
                </div>)
        })}
        <div
            className="content-center tracking-[1px] font-bold mr-[4px] ml-[32px]">{eintraege?.pages[0]?.total_number_of_records ?? 0}</div>
        <span
            className="content-center tracking-wide text-[13px]">{eintraege?.pages[0]?.total_number_of_records == 1 ? 'Eintrag' : 'Einträge'}</span>
    </div>)

    const invertSortOrder = () => {
        if (sortOrder === 'desc') {
            setSortOrder('asc');
        } else {
            setSortOrder('desc');
        }
        table_telefonprotokoll.current?.getVirtualScroller()?.scrollToIndex(0);
    }

    if (!error_colOptions && !error_optionsVermittler && !error_allEntries) {
        return (
            <>
                <div>
                    <AnfrageEntryDetails
                        visible={visibleEntryDetails}
                        setVisible={setVisibleEntryDetails}
                        selectedId={selectedId}
                        colOptions={colOptions}
                        optionsVermittler={optionsVermittler}
                        userInfo={userInfo}
                        selectedYear={selectedYear}
                        selectedMonth={selectedMonth}
                        pageSize={pageSize}
                        mailto_subject={mailto_subject}
                        mailto_body1={mailto_body1}
                        mailto_body2={mailto_body2}
                        mailto_body3={mailto_body3}/>
                    <Tooltip className="th-tooltip" target="th > div > span > div.th_KW" content="Kalenderwoche"
                             position="top"/>
                    <Tooltip className="th-tooltip" target="th > div > span > div.th_ZA" content="Zeitpunkt Anfrage"
                             position="top"/>
                    <Tooltip className="th-tooltip" target="th > div > span > div.th_ZAB"
                             content="Zeitpunkt Anfragebeantwortung" position="top"/>
                    <Tooltip className="th-tooltip" target="th > div > span > div.th_WM" content="Werbematerial verschickt"
                             position="top"/>
                    <Tooltip className="th-tooltip" target="th > div > span > div.th_gewerblich" content="Gewerbl. Kunde"
                             position="top"/>
                    <Tooltip className="th-tooltip" target="th > div > span > div.th_marketingkanal" content="Marketingkanal"
                             position="top"/>
                    {/*<Button onClick={fetchNextPage_allEntries}>Next</Button>*/}
                    <DataTable ref={table_telefonprotokoll}
                        //value={eintraege?.pages?.map(page => page?.eintraege).flat(Infinity) ?? []}
                               value={rows_eintraege}
                               header={header}
                               rowClassName={(rowData) => {
                                   const className1 = `row-${rowData?.id}`;
                                   const className2 = rowData?.weekOfYear % 2 === 1 ? 'p-row-oddWeekOfYear' : '';
                                   return className1 + " " + className2;
                               }}
                               size={size}
                               scrollable
                        //scrollHeight="75vh"
                               scrollHeight="calc(100vh - 9.31rem)"
                               virtualScrollerOptions={{
                                   itemSize: 46,
                                   lazy: true,
                                   onLazyLoad: onLazyLoad,
                               }}
                               stripedRows
                               showGridlines
                               selectionMode="single"
                               selection={selectedRow}
                               onSelectionChange={(e) => {
                                   setSelectedRow(e.value);
                               }}
                               dataKey="id"
                               tableStyle={{minWidth: '50rem'}}
                        //paginator={true}
                        //rows={1000}
                        //rowsPerPageOptions={[15, 20, 50, 100, 200, 500, 1000]}
                               resizableColumns
                               columnResizeMode="expand"
                               reorderableColumns
                               removableSort={false}
                               rowHover={false}
                               selectAll={false}
                               onRowClick={onRowClick}
                        //onRowUnselect={onRowUnselect}
                               metaKeySelection={true}
                               //filters={filters}
                               filterDisplay="row"
                               globalFilterFields={['anmerkung', 'vorname', 'nachname', 'email', 'telefon', 'notizVermerk', 'nachruf', 'bfvb']}
                               csvSeparator=";"
                        //loading={isLoading_allEntries}
                               emptyMessage={
                                   isLoading_allEntries
                                       ? "Lade Daten..."
                                       : "Keine Einträge mit diesen Kriterien gefunden."
                               }
                               exportFilename="Anfrageverwaltung"
                               id="telefonprotokoll-table"
                        //footer={footerContent}
                        //stateStorage="local"
                        //stateKey="tp-state-local"
                    >
                        <Column columnKey="id"
                                field="id"
                                header={<div className="th_id flex items-center align-middle gap-0">
                                    <div>id</div>
                                    <div className="sortButton h-[28px]! w-[28px]!"
                                         onClick={() => {
                                        if (orderBy === 'id') {
                                            invertSortOrder();
                                        } else {
                                            setOrderBy('id');
                                        }
                                    }}>
                                        <SortIcon sortOrder={orderBy === 'id' ? sortOrder : undefined}/>
                                    </div>
                                </div>
                                }
                                sortable={false}
                                filter={true}
                                showFilterMenu={false}
                                filterField='id'
                                filterElement={idRowFilterTemplate}
                                filterMenuStyle={{width: '5rem'}}
                        ></Column>
                        <Column columnKey="weekOfYear"
                                field="weekOfYear"
                                header={(<div className="th_KW">KW</div>)}
                                sortable={false}
                                filter={false}
                        ></Column>
                        <Column columnKey="datum"
                                field="datum"
                                header={<div className="th_id flex items-center align-middle gap-0">
                                    <div>Datum</div>
                                    <div className="sortButton h-[28px]! w-[28px]!"
                                         onClick={() => {
                                             if (orderBy === 'datum') {
                                                 invertSortOrder();
                                             } else {
                                                 setOrderBy('datum');
                                             }
                                         }}>
                                        <SortIcon sortOrder={orderBy === 'datum' ? sortOrder : undefined}/>
                                    </div>
                                </div>
                                }
                                sortable={false}
                                filter={false}
                        ></Column>

                        {currentVisibleColumns.map((col) => (
                            <Column key={col.field} columnKey={col.field} field={col.field} header={col.header}
                                    exportHeader={col.exportHeader}
                                    sortable={col.sortable} body={col.body} style={col.style}
                                    className={col.className} filter={col.filter} showFilterMenu={col.showFilterMenu}
                                    filterField={col.filterField} filterElement={col.filterElement}
                                    filterMenuStyle={col.filterMenuStyle}/>
                        ))}
                    </DataTable>
                    {statusBar}

                    {(isLoading_optionsVermittler || isLoading_colOptions || isLoading_allEntries || isFetching_allEntries || isPending_allEntries || isRefetching_allEntries) &&
                        <ProgressSpinner style={{
                            width: '70%',
                            height: '70%',
                            position: "fixed",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            zIndex: '99'
                        }} strokeWidth="0.2" animationDuration="25s"/>}
                    {(isFetchingNextPage_allEntries) &&
                        <ProgressSpinner style={{
                            width: '20%',
                            height: '20%',
                            position: "fixed",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            zIndex: '99'
                        }} strokeWidth="0.3" animationDuration="50s"/>}

                </div>
            </>
        )
    } else {
        return (
            <div className="flex flex-col items-center justify-center my-30">
                <div className="mb-3 text-red-700">Fehler: Es konnten nicht alle Einträge geladen werden.
                </div>
                <Button className="mb-3" onClick={refetch_allEntries}>Erneut versuchen</Button>
            </div>
        )
    }
}






























