import React, {useState} from "react";
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {DataTable} from 'primereact/datatable';
import {Column} from 'primereact/column';
import {ProgressSpinner} from 'primereact/progressspinner';

export default function TableUebersicht({
                                            eintraege,
                                            title,
                                            exportFilename,
                                            id,
                                            loading,
                                        }) {

    const [defaultSortOrder, setDefaultSortOrder] = useState(1);
    const [selectedRow, setSelectedRow] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [sizeOptions] = useState([
        {label: 'S', value: 'small'},
        {label: 'M', value: 'normal'},
        {label: 'L', value: 'large'}
    ]);
    const [size, setSize] = useState(sizeOptions[0].value);
    const onRowClick = (event) => {
        if (selectedRow !== null && selectedRow['id'] == event.data.id) {
            setSelectedId(event.data.id);
        }

    };

    const KaBodyTemplate = (e) => {
        const bgString = (parseInt(e.ka) > 0) ? "border rounded-sm shadow-md" : "";
        return (<>
            <div className={"m-auto size-fit px-3 py-[2px] " + bgString}>{e.ka}</div>
        </>);
    }
    const AngebotBodyTemplate = (e) => {
        const bgString = (parseInt(e.angebot) > 0) ? "border rounded-sm shadow-md bg-[#ffff99] text-black border-[#a2a200]" : "";
        return (<>
            <div className={"m-auto size-fit px-3 py-[2px] " + bgString}>{e.angebot}</div>
        </>);
    }
    const AuftragBodyTemplate = (e) => {
        const bgString = (parseInt(e.auftrag) > 0) ? "border rounded-sm shadow-md bg-[#92D050] text-black border-[#3b7200]" : "";
        return (<>
            <div className={"m-auto size-fit px-3 py-[2px] " + bgString}>{e.auftrag}</div>
        </>);
    }
    const AbsageBodyTemplate = (e) => {
        const bgString = (parseInt(e.absage) > 0) ? "border rounded-sm shadow-md bg-[#FF8383] text-black border-[#8d0000]" : "";
        return (<>
            <div className={"m-auto size-fit px-3 py-[2px] " + bgString}>{e.absage}</div>
        </>);
    }
    const VertriebspartnerGutscheinBodyTemplate = (e) => {
        const bgString = (parseInt(e.vertriebspartner_gutschein) > 0) ? "border rounded-sm shadow-md bg-[#FFC000] text-black border-[#987800]" : "";
        return (<>
            <div className={"m-auto size-fit px-3 py-[2px] " + bgString}>{e.vertriebspartner_gutschein}</div>
        </>);
    }
    const InsgesamtBodyTemplate = (e) => {
        const bgString = (parseInt(e.insgesamt) > 0) ? "font-bold tracking-[1px]" : "";
        return (<>
            <div className={"m-auto size-fit px-3 py-[2px] " + bgString}>{e.insgesamt}</div>
        </>);
    }

    const header = (
        <div className="flex justify-between items-center align-middle" style={{marginBottom: '0rem'}}>
            {title + ":"}
        </div>
    );


    return (
        <div className="table1 relative">
            <DataTable value={eintraege}
                       header={header}
                       rowClassName={(rowData) => `row-${rowData.id}`}
                       size={size}
                //scrollable
                //scrollHeight="90vh"
                       stripedRows
                       showGridlines
                       selectionMode="single"
                       selection={selectedRow}
                       onSelectionChange={(e) => {
                           setSelectedRow(e.value);
                       }}
                       dataKey="id"
                       tableStyle={{Height: '100vh'}}
                //paginator
                       rows={200}
                       rowsPerPageOptions={[15, 20, 50, 100, 200]}
                //sortField="year"
                       sortOrder={defaultSortOrder}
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
                //globalFilterFields={['firma', 'vorname', 'nachname', 'email', 'telefon']}
                       csvSeparator=";"
                       emptyMessage={"... lade " + title + " ..."}
                       exportFilename={"Uebersicht_" + title}
                       id={id}
                //stateStorage="local"
                //stateKey="ue1-state-local"
            >
                <Column field="jahr-monat"
                        header="Jahr-Monat"
                        sortable={true}
                ></Column>
                <Column field="ka"
                        header="k.A."
                        body={KaBodyTemplate}
                        sortable={true}
                ></Column>
                <Column field="angebot"
                        header="Angebot"
                        body={AngebotBodyTemplate}
                        sortable={true}
                ></Column>
                <Column field="auftrag"
                        header="Auftrag"
                        body={AuftragBodyTemplate}
                        sortable={true}
                ></Column>
                <Column field="absage"
                        header="Absage"
                        body={AbsageBodyTemplate}
                        sortable={true}
                ></Column>
                <Column field="vertriebspartner_gutschein"
                        header="Vertriebspartner/Gutschein"
                        body={VertriebspartnerGutscheinBodyTemplate}
                        sortable={true}
                ></Column>
                <Column field="insgesamt"
                        header="Insgesamt"
                        body={InsgesamtBodyTemplate}
                        sortable={true}
                ></Column>
            </DataTable>

            {loading && <ProgressSpinner style={{
                width: '70%',
                height: '70%',
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: '99'
            }} strokeWidth="0.2" animationDuration="25s"/>}
        </div>
    )
}