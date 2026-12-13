import TableUebersicht from "./TableUebersicht.jsx";
import ChartUebersicht from "./ChartUebersicht.jsx";
import React from "react";

export default function TableAndChart({
                                          eintraege,
                                          title,
                                          exportFilename,
                                          id,
                                          loading,
                                          chartHeight,
                                          chartWidth,
                                      }) {
    return (<>
        <TableUebersicht
            eintraege={eintraege}
            title={title}
            id={id}
            exportFilename={exportFilename}
            loading={loading}
        />

        <ChartUebersicht eintraege={eintraege}
                         height={chartHeight}
                         width={chartWidth}
        />
    </>)

}