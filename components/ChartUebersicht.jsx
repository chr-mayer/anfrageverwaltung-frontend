import React, {useEffect, useState} from "react";
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {Chart} from 'primereact/chart';


export default function ChartUebersicht({
                                            eintraege,
                                            height,
                                            width
                                        }) {

    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});

    useEffect(() => {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
        const surfaceBorder = documentStyle.getPropertyValue('--surface-border');
        const data = {
            labels: eintraege?.map(e => e['jahr-monat']).slice(0, eintraege?.length - 1),
            datasets: [
                {
                    label: 'k.A.',
                    backgroundColor: '#a0a0a0',
                    borderColor: '#000',
                    data: eintraege?.map(e => e['ka'].replace('.', '').replace(',', '.')).slice(0, eintraege?.length - 1)
                },
                {
                    label: 'Angebot',
                    backgroundColor: '#FFFF99',
                    borderColor: '#A2A200',
                    data: eintraege?.map(e => e['angebot'].replace('.', '').replace(',', '.')).slice(0, eintraege?.length - 1)
                },
                {
                    label: 'Auftrag',
                    backgroundColor: '#92D050',
                    borderColor: '#3B7200',
                    data: eintraege?.map(e => e['auftrag'].replace('.', '').replace(',', '.')).slice(0, eintraege?.length - 1)
                },
                {
                    label: 'Absage',
                    backgroundColor: '#FF8383',
                    borderColor: '#8D0000',
                    data: eintraege?.map(e => e['absage'].replace('.', '').replace(',', '.')).slice(0, eintraege?.length - 1)
                },
                {
                    label: 'Vertriebspartner/Gutschein',
                    backgroundColor: '#FFC000',
                    borderColor: '#987800',
                    data: eintraege?.map(e => e['vertriebspartner_gutschein'].replace('.', '').replace(',', '.')).slice(0, eintraege?.length - 1)
                }
            ]
        };
        const options = {
            maintainAspectRatio: false,
            aspectRatio: 1.2,
            plugins: {
                legend: {
                    labels: {
                        fontColor: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary,
                        font: {
                            weight: 500
                        }
                    },
                    grid: {
                        display: false,
                        drawBorder: false
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                }
            }
        };

        setChartData(data);
        setChartOptions(options);
    }, [eintraege])

    return (
        <div className="chart1 relative flex flex-col items-center justify-center">
        <Chart type="bar"
               data={chartData}
               options={chartOptions}
               height={height}
               width={width}
        />
        </div>

    )
}