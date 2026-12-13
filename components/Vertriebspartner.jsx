import React, {useEffect, useRef, useState} from "react";
import {api, usesTestDB} from "../api/axios";
import {ProgressSpinner} from 'primereact/progressspinner';
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {Column} from "primereact/column";
import {DataTable} from "primereact/datatable";
import VpEntryDetails from "./VpEntryDetails.jsx";
import {Button} from "primereact/button";
import {Dialog} from "primereact/dialog";
import VpAddEntry from "./VpAddEntry.jsx";
import {IconField} from 'primereact/iconfield';
import {InputIcon} from 'primereact/inputicon';
import {InputText} from 'primereact/inputtext';
import {FilterMatchMode} from "primereact/api";
import iconNoAds from "../assets/noads.png";
import iconAdsOkay from "../assets/adsOkay.png";
import iconViaMA1 from "../assets/viaMA1.png";
import iconCSV from "../assets/csv-256.png";
import iconXLSX from "../assets/excel-256.png";
import iconExcelDPD from "../assets/ExcelDPD.png";
//import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
//import { applyPlugin} from "jspdf-autotable";
//applyPlugin(jsPDF);
//import 'jspdf-autotable'
import * as XLSX from "xlsx-js-style"
import {Tooltip} from "primereact/tooltip";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import useDebounce from "../hooks/useDebounce";
import {Toast} from 'primereact/toast';
import {apiBaseUrl, getCellStyleOfAngebotsstatus, devFeaturesAreEnabled, testFeaturesAreEnabled} from "../utils/helpers";
import SortIcon from "./SortIcon.jsx";

export default function Vertriebspartner({
                                        userInfo
                                    }) {
    //const [defaultSortOrder, setDefaultSortOrder] = useState(-1);
    const [selectedRow, setSelectedRow] = useState(null);
    const [sizeOptions] = useState([
        {label: 'S', value: 'small'},
        {label: 'M', value: 'normal'},
        {label: 'L', value: 'large'}
    ]);
    const [size, setSize] = useState(sizeOptions[0].value);
    const [visibleEntryDetails, setVisibleEntryDetails] = useState(false);
    const [visibleAddEntry, setVisibleAddEntry] = useState(false);
    const [visibleDialogAnzahl, setVisibleDialogAnzahl] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const [isExportingDPDEinlieferungsliste, setIsExportingDPDEinlieferungsliste] = useState(false);
    const toast = useRef(null);

    const table_vertriebspartnerliste = useRef(null);

    const headerContentAddEntry = (<div
        className="w-fit px-2 text-white font-bold font-mono bg-[#06B6D4] font-mono font-bold text-[#4B5156] text-[19px] tracking-[0.5px] p-1 rounded-md">
        Vertriebspartner hinzufügen</div>);
    const footerContentAddEntry = (<>footercontent</>);

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const [tableRows, setTableRows] = useState([]);
    const [orderBy, setOrderBy] = useState('id');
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

    const pageSize = "30";
    const fetchAllEntries = async (searchTerm, orderBy, sortOrder, pageSize, cursor) => {
        const response = await api.get("api/vertriebspartner/getEntries", {
            params: {
                searchTerm: searchTerm,
                orderBy: orderBy,
                sortOrder: sortOrder,
                pageSize: pageSize,
                cursor: cursor
            }
        });
        return response.data;
    }
    const fetchPages = ({pageParam = null}) => {
        return fetchAllEntries(debouncedSearchTerm, orderBy, sortOrder, pageSize, pageParam);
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
        queryKey: ["allEntriesVertriebspartnerliste", debouncedSearchTerm, orderBy, sortOrder, pageSize],
        queryFn: fetchPages,
        initialPageParam: null,
        getNextPageParam: (lastPage) => lastPage?.next_cursor ?? null,
        refetchInterval: 1000 * 60 * 5,
    })

    /*const fetchSearchResult = async (searchTerm) => {
        const response = await api.post("api/vertriebspartner/getBySearchTerm", {searchTerm: searchTerm});
        return response.data;
    }
    const {
        data: searchResult,
        error: error_searchResult,
        isLoading: loading_searchResult,
        isPending: isPending_searchResult,
        refetch: refetch_searchResult,
    } = useQuery({
        queryKey: ["searchResultMl", debouncedSearchTerm],
        queryFn: () => fetchSearchResult(debouncedSearchTerm),
        select: (data) => data.searchResult,
        enabled: debouncedSearchTerm != "",
    })*/

    const VermitteltVonTemplate = (e) => {
        return (<img className="w-[20px] mx-auto" src={e.vermittelt_von == "1" ? iconViaMA1 : null} alt=""/>)
    }
    const KeineWerbungTemplate = (e) => {
        return (<img className="w-[20px] mx-auto" src={e.keine_werbung == "1" ? iconNoAds : iconAdsOkay} alt=""/>)
    }
    const AnzahlTemplate = (e) => {
        if (e.anz_verm_auftr) {
            return (
                <span className="hover:cursor-pointer block w-full h-full"
                      onClick={(f) => {
                          setSelectedRow(e);
                          setVisibleDialogAnzahl(true);
                          f.stopPropagation();
                      }}
                >{e.anz_verm_auftr}</span>
            )
        }
    }

    const columns = [
        {
            field: 'firma',
            header: 'Firma',
            exportHeader: 'Firma',
            style: {maxWidth: '12rem'},
            sortable: false
        },
        {
            field: 'anrede',
            header: (<div className="th_anrede_container"><div className="th_anrede">Anr</div></div>),
            exportHeader: 'Anrede',
            sortable: false
        },
        {
            field: 'titel_vor',
            header: (<div className="th_tv_container"><div className="th_tv">TV</div></div>),
            exportHeader: 'Titel vorangestellt',
            style: {maxWidth: '3rem'},
            sortable: false
        },
        {
            field: 'vorname',
            header: 'Vorname',
            exportHeader: 'Vorname',
            style: {maxWidth: '7rem'},
            sortable: false
        },
        {
            field: 'nachname',
            header: 'Nachname',
            exportHeader: 'Nachname',
            style: {maxWidth: '7rem'},
            sortable: false
        },
        {
            field: 'titel_nach',
            header: (<div className="th_tn_container"><div className="th_tn">TN</div></div>),
            exportHeader: 'Titel nachgestellt',
            style: {maxWidth: '3rem'},
            sortable: false
        },
        {
            field: 'strasse_hausnr',
            header: 'Straße',
            exportHeader: 'Straße',
            style: {maxWidth: '10rem'},
            sortable: false
        },
        {
            field: 'plz',
            header: 'PLZ',
            exportHeader: 'PLZ',
            sortable: false
        },
        {
            field: 'ort',
            header: 'Ort',
            exportHeader: 'Ort',
            sortable: false
        },
        {
            field: 'telefon',
            header: 'Telefon',
            exportHeader: 'Telefon',
            style: {maxWidth: '7rem'}
        },
        {
            field: 'email',
            header: 'E-mail',
            exportHeader: 'E-mail',
            style: {maxWidth: '10rem'},
            sortable: false
        },
        {
            field: 'anmerkung',
            header: 'Anmerkung',
            exportHeader: 'Anmerkung',
            style: {maxWidth: '12rem'},
            sortable: false
        },
        {
            field: 'vermittelt_von',
            header: 'via MA1',
            exportHeader: 'via MA1',
            body: VermitteltVonTemplate,
            sortable: false
        },
        {
            field: 'keine_werbung',
            header: 'Werbung',
            exportHeader: 'Werbung',
            body: KeineWerbungTemplate,
            //style: {Width: '2rem'},
            sortable: false
        }
    ];
    const [visibleColumns, setVisibleColumns] = useState(columns);


    const onColumnToggle = (event) => {
        let selectedColumns = event.value;
        let orderedSelectedColumns = columns.filter((col) => selectedColumns.some((sCol) => sCol.field === col.field));
        setVisibleColumns(orderedSelectedColumns);
    };

    const onSearchTermChange = (d) => {
        const value = d.target.value;
        setSearchTerm(value);
    };

    /*const exportCSV = (selectionOnly) => {
        table_vertriebspartnerliste.current.exportCSV({selectionOnly});
    };*/

/*    const exportExcelalt = async () => {
        setIsExporting(true);
        try {
            // Fetch ALL pages from the server (the infinite query only holds the pages
            // already scrolled into view), then flatten them into a plain array of rows.
            const rows = [];
            let cursor = null;
            const pageSize = 1000;
            do {
                const page = await fetchAllEntries(debouncedSearchTerm, orderBy, sortOrder, pageSize, cursor);
                rows.push(...(page?.eintraege ?? []));
                cursor = page?.next_cursor ?? null;
            } while (cursor);
            // 1. Convert JS objects → Worksheet
            const worksheet = XLSX.utils.json_to_sheet(rows);
            // 1b. Auto-size columns to fit the longest value (header or cell) per column
            const columnKeys = Object.keys(rows[0] ?? {});
            worksheet['!cols'] = columnKeys.map((key) => {
                let maxLen = key.length;
                for (const row of rows) {
                    const value = row[key];
                    if (value == null) continue;
                    const len = String(value).length;
                    if (len > maxLen) maxLen = len;
                }
                // +2 padding, clamp so a single huge cell doesn't blow the column out
                return {wch: Math.min(maxLen + 2, 60)};
            });
            // 1c. Make the header row (first row) bold
            columnKeys.forEach((key, index) => {
                const cellAddress = XLSX.utils.encode_cell({r: 0, c: index});
                const cell = worksheet[cellAddress];
                if (cell) cell.s = {font: {bold: true}};
            });
            // 2. Create a new Workbook & append the Worksheet
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Vertriebspartner");
            // 3. Generate XLSX file and trigger download
            XLSX.writeFile(workbook, "Vertriebspartner.xlsx");
        } finally {
            setIsExporting(false);
        }
    };*/


    const exportExcel = async () => {
        setIsExporting(true);
        try {
            // Fetch ALL pages from the server (the infinite query only holds the pages
            // already scrolled into view), then flatten them into a plain array of rows.
            const rows = [];
            let cursor = null;
            const pageSize = 1000;
            do {
                const page = await fetchAllEntries(debouncedSearchTerm, orderBy, sortOrder, pageSize, cursor);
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
                name: "Vertriebspartner",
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
            const fileName = formattedDateTime + "_" + "Vertriebspartner.xlsx";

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

    const fetchAllEntriesDPD = async (searchTerm, orderBy, sortOrder, pageSize, cursor) => {
            const response = await api.get("api/vertriebspartner/getEntriesDPD", {
                params: {
                    searchTerm: searchTerm,
                    orderBy: orderBy,
                    sortOrder: sortOrder,
                    pageSize: pageSize,
                    cursor: cursor
                }
            });
            return response.data;
    }

    const exportExcelDPDEinlieferungsliste = async () => {
        setIsExportingDPDEinlieferungsliste(true);
        try {
            // Fetch ALL pages from the server (the infinite query only holds the pages
            // already scrolled into view), then flatten them into a plain array of rows.
            const rows = [];
            let cursor = null;
            const pageSize = 1000;
            do {
                const page = await fetchAllEntriesDPD("", orderBy, sortOrder, pageSize, cursor);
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
                name: "VertriebspartnerlisteDPD",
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
            const fileName = formattedDateTime + "_" + "Vertriebspartnerliste_DPD.xlsx";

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
            setIsExportingDPDEinlieferungsliste(false);
        }
    };


    /*const exportColumns = columns.map((col) => ({title: col.exportHeader, dataKey: col.field}));
    const headerColumns = columns.map((col) => (col.exportHeader));
    const exportPdf = () => {
        import('jspdf').then((jsPDF) => {
            import('jspdf-autotable').then(() => {
                const doc = new jsPDF.default('landscape', 'mm', [420, 594]);
                //doc.autoTable(exportColumns, eintraege);
                autoTable(doc, {/!*head: headerColumns, *!/body: eintraege, columns: exportColumns});
                doc.save('Vertriebspartner.pdf');
            });
        });
    };*/


    const header = (
        <div className="flex justify-between items-center align-middle" style={{marginBottom: '0rem'}}>
            {/*<MultiSelect value={visibleColumns}
                         options={columns}
                         optionLabel="header"
                         onChange={onColumnToggle}
                         className="w-full sm:w-20rem"
                         display="chip"
                         placeholder="Spalten"
            />*/}

            {/*<SelectButton id="colSelector" value={size} onChange={(e) => setSize(e.value)} options={sizeOptions}/>*/}

            {/*<IconField id="suche_tp" className="border-1 border-gray-300 rounded-md p-0 flex flex-row items-center">
                <i className="pi pi-search text-[#6B7280]"></i>
                <input id="input_suche_tp" value={globalFilterValue} onChange={onGlobalFilterChange}
                       placeholder="Suche ..."/>
                <i className="pi pi-times text-[#6B7280] hover:cursor-pointer" onClick={e => {
                    onGlobalFilterChange(e)
                    setGlobalFilterValue('')
                }}></i>
            </IconField>*/}

            <IconField className="suche border-1 border-gray-300 rounded-md p-0 flex flex-row items-center">
                <InputIcon className="pi pi-search text-[#6B7280] ml-2"></InputIcon>
                <InputText className="pl-8!" value={searchTerm} onChange={onSearchTermChange}
                           placeholder="Suche ..."/>
                <InputIcon className="pi pi-times text-[#6B7280] hover:cursor-pointer" onClick={e => {
                    setSearchTerm('')
                    /*setTableRows(rows_eintraege)*/
                }}></InputIcon>
            </IconField>


            <div className="flex justify-end items-center gap-4">
                <Tooltip className="th-tooltip" target=".th_excel_dpd" content="DPD Einlieferungsliste"
                         position="top"/>
                <Tooltip className="th-tooltip" target=".th_excel" content="Export als Excel Datei"
                         position="top"/>
                {/*<Button type="button"
                        onClick={() => exportCSV(false)}
                        id="exportCSV"
                        className="p-0! h-[25px]! w-[25px]!"
                        style={{backgroundColor: 'unset', border: 'unset'}}>
                    <img alt="logo" src={iconCSV} className="h-[25px]"></img>
                </Button>*/}
                {usesTestDB() && devFeaturesAreEnabled() && <Button type="button"
                         onClick={exportExcel}
                         className="th_excel p-0! h-[25px]! w-[25px]!"
                         disabled={isExporting}
                         id="exportExcel"
                         style={{backgroundColor: 'unset', border: 'unset'}}>
                    <img alt="logo" src={iconXLSX} className="h-[25px]"></img>
                </Button>}
                {usesTestDB() && devFeaturesAreEnabled() && <Button type="button"
                         onClick={exportExcelDPDEinlieferungsliste}
                         className="th_excel_dpd p-0! h-[25px]! w-[25px]!"
                         disabled={isExportingDPDEinlieferungsliste}
                         id="exportExcelDPDEinlieferungsliste"
                         style={{backgroundColor: 'unset', border: 'unset'}}>
                    <img alt="logo" src={iconExcelDPD} className="h-[25px]"></img>
                </Button>}
                {/*<Button type="button"
                        onClick={exportPdf}
                        className="p-0! h-[25px]! w-[25px]!"
                        style={{backgroundColor: 'unset', border: 'unset'}}>
                    <img alt="logo" src={iconPDF} className="h-[25px]"></img>
                </Button>*/}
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
                <VpAddEntry
                    userInfo={userInfo}
                    eintraege={eintraege}
                    setVisible={setVisibleAddEntry}
                    toast={toast}/>
            </Dialog>
        </div>
    );

    const onRowClick = (event) => {
        if (selectedRow !== null && selectedRow['id'] == event.data.id) {
            setVisibleEntryDetails(true);
            setSelectedId(event.data.id);
        }
    };

    const onCellClick = (event) => {
        console.log("onCellClick");
        console.log(event);
    }

    const onRowUnselect = (event) => {
        /*setVisible(false);
        setSelectedId(null);*/
    };

    const datenDerVermAuftr = (selectedRow) => {
        const arrayDerDatenDerVermAuftr = selectedRow?.daten_der_verm_auftr?.toString().split(", ");
        const arrayDerJahre = arrayDerDatenDerVermAuftr?.map((e) => {
            return e.toString().split("-")[0]
        });
        const arrayDerUnterschiedlJahre = [...new Set(arrayDerJahre)];
        let arrayDerDatenDerVermAuftr_gruppiert = [];
        arrayDerUnterschiedlJahre.forEach(j => {
            const filtered = arrayDerDatenDerVermAuftr.filter(e => e.toString().split("-")[0] === j)
            arrayDerDatenDerVermAuftr_gruppiert.push(filtered)
        })

        return arrayDerDatenDerVermAuftr_gruppiert.map((jahresvermittlungen, i) => {
            return (
                <ul key={i} className="p-2 list-disc w-min">
                    {jahresvermittlungen.map((e, j) => {
                        return (<li key={j}>{e}</li>)
                    })}
                </ul>
            )
        })
    }

    const rows_eintraege = eintraege?.pages.flatMap(p => p?.eintraege) ?? [];
    useEffect(() => {
        setTableRows(rows_eintraege)
    }, [eintraege]);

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
        table_vertriebspartnerliste.current?.getVirtualScroller()?.scrollToIndex(0);
    }

    return (
        <>
            <div>
                <Dialog header={
                    <div class="text-[18px] text-gray-600"><div>Kd {selectedRow?.kundennr}, {selectedRow?.firma}</div>
                        <div class="text-[16px]">Daten der vermittelten Aufträge:</div>
                    </div>
                }
                        visible={visibleDialogAnzahl}
                        maximizable={false}
                        resizable={false}
                        style={{minWidth: '30vw', border: '4px solid #06B6D4', borderRadius: '14px'}}
                        onHide={() => {
                            if (!visibleDialogAnzahl) return;
                            setVisibleDialogAnzahl(false);
                        }}
                        className="overflow-y-auto">

                    <div className="flex justify-start items-baseline gap-5">
                        {datenDerVermAuftr(selectedRow)}
                    </div>

                </Dialog>
                <VpEntryDetails
                    userInfo={userInfo}
                    eintraege={eintraege}
                    visible={visibleEntryDetails}
                    setVisible={setVisibleEntryDetails}
                    selectedId={selectedId}/>
                <Tooltip className="th-tooltip" target=".th_anz_verm_auftr"
                         content="Anzahl vermittelter Aufträge"
                         position="top"/>
                <Tooltip className="th-tooltip" target=".th_anrede" content="Anrede"
                         position="top"/>
                <Tooltip className="th-tooltip" target=".th_tv" content="Titel vorangestellt"
                         position="top"/>
                <Tooltip className="th-tooltip" target=".th_tn" content="Titel nachgestellt"
                         position="top"/>
                <DataTable ref={table_vertriebspartnerliste}
                           value={tableRows}
                           header={header}
                           rowClassName={(rowData) => `row-${rowData.id}`}
                           size={size}
                           scrollable
                           scrollHeight="calc(100vh - 8.81rem)"
                           virtualScrollerOptions={{
                               itemSize: 46,
                               lazy: true,
                               onLazyLoad: onLazyLoad,
                           }}
                           stripedRows
                           showGridlines
                           cellSelection={false}
                           selectionMode="single"
                           selection={selectedRow}
                           onSelectionChange={(e) => {
                               setSelectedRow(e.value);
                           }}
                           dataKey="id"
                           tableStyle={{minWidth: '50rem'}}
                    /*paginator
                    rows={1000}
                    rowsPerPageOptions={[15, 20, 50, 100, 200, 500, 1000]}*/
                           //sortField="id"
                           //sortOrder={defaultSortOrder}
                           resizableColumns
                           columnResizeMode="expand"
                           reorderableColumns
                           removableSort={false}
                           rowHover={false}
                           selectAll={false}
                           onCellClick={onCellClick}
                           onRowClick={onRowClick}
                           onRowUnselect={onRowUnselect}
                           metaKeySelection={true}
                    //filters={filters}
                    //filterDisplay="row"
                    //globalFilterFields={['firma', 'vorname', 'nachname', 'strasse_hausnr', 'plz', 'ort', 'telefon', 'email', 'anmerkung']}
                           csvSeparator=";"
                           emptyMessage="... lade Vertriebspartner ..."
                           exportFilename="Vertriebspartnerliste"
                           id="vertriebspartnerliste-table"
                    //stateStorage="local"
                    //stateKey="ml-state-local"
                >
                    <Column columnKey="id"
                            key="id"
                            header={<div className="th_id_container flex items-center align-middle gap-0">
                                <div className="th_id">id</div>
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
                            field="id"
                            sortable={false}>
                    </Column>

                    <Column key="kundennr"
                            field="kundennr"
                            header={<div className="th_kundennr_container flex items-center align-middle gap-0">
                                <div className="th_kundennr">KdNr</div>
                                <div className="sortButton h-[28px]! w-[28px]!"
                                     onClick={() => {
                                         if (orderBy === 'kundennr') {
                                             invertSortOrder();
                                         } else {
                                             setOrderBy('kundennr');
                                         }
                                     }}>
                                    <SortIcon sortOrder={orderBy === 'kundennr' ? sortOrder : undefined}/>
                                </div>
                            </div>
                            }
                            exportHeader = 'KdNr'
                            sortable={false}
                            style={{maxWidth: '5rem'}}
                            className='w-1'>
                    </Column>

                    <Column key="anz_verm_auftr"
                            field="anz_verm_auftr"
                            header={<div className="th_anz_verm_auftr_container flex items-center align-middle gap-0">
                                <div className="th_anz_verm_auftr">Anzahl</div>
                                <div className="sortButton h-[28px]! w-[28px]!"
                                     onClick={() => {
                                         if (orderBy === 'anz_verm_auftr') {
                                             invertSortOrder();
                                         } else {
                                             setOrderBy('anz_verm_auftr');
                                         }
                                     }}>
                                    <SortIcon sortOrder={orderBy === 'anz_verm_auftr' ? sortOrder : undefined}/>
                                </div>
                            </div>
                            }
                            exportHeader = 'Anzahl vermittelter Auftraege'
                            sortable={false}
                            body={AnzahlTemplate}
                            style={{maxWidth: '6rem'}}
                            className='text-center! p-0!'>
                    </Column>

                    {visibleColumns.map((col) => (
                        <Column key={col.field}
                                field={col.field}
                                header={col.header}
                                exportHeader={col.exportHeader}
                                sortable={col.sortable}
                                body={col.body}
                                style={col.style}
                                className={col.className}/>
                    ))}
                </DataTable>
                {statusBar}

                {(isLoading_allEntries || isRefetching_allEntries) &&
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
                {isExporting &&
                    <ProgressSpinner style={{
                        width: '20%',
                        height: '20%',
                        position: "fixed",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        zIndex: '99'
                    }} strokeWidth="0.3" animationDuration="50s"/>}
                {isExportingDPDEinlieferungsliste &&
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
}