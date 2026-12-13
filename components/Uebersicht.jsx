import React, {useEffect, useState} from "react";
import { api } from "../api/axios";
import {ProgressSpinner} from 'primereact/progressspinner';
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import TableAndChart from "./TableAndChart.jsx";
import { Divider } from 'primereact/divider';
import {useQuery} from "@tanstack/react-query";


export default function Uebersicht({
                                        userInfo
                                    }) {

    const fetchSales = async () => {
        const response = await api.get("api/getSales2");
        return response.data;
    }
    const {
        data: eintraegeInsgesamt,
        error: error_sales,
        isLoading: loading_eintraegeInsgesamt,
    } = useQuery({
        queryKey: ['sales'],
        queryFn: fetchSales,
        select: (data) => data.eintraege,
    })

    const fetchSalesByADMitarbeiter = async () => {
        const response = await api.get("api/getSalesByADMitarbeiter2/1");
        return response.data;
    }
    const {
        data: eintraegeMA1,
        error: error_salesByADMitarbeiter,
        isLoading: loading_salesByADMitarbeiter,
    } = useQuery({
        queryKey: ['salesByADMitarbeiter'],
        queryFn: fetchSalesByADMitarbeiter,
        select: (data) => data.eintraege,
    })

    const fetchSalesProdukt12 = async () => {
        const response = await api.get("api/getSales12");
        return response.data;
    }
    const {
        data: eintraegeProdukt12,
        error: error_salesProdukt12,
        isLoading: loading_salesProdukt12,
    } = useQuery({
        queryKey: ['SalesProdukt12'],
        queryFn: fetchSalesProdukt12,
        select: (data) => data.eintraege,
    })

    const fetchSalesProdukt345978910111214 = async () => {
        const response = await api.get("api/getSales345978910111214");
        return response.data;
    }
    const {
        data: eintraegeProdukt345978910111214,
        error: error_salesProdukt345978910111214,
        isLoading: loading_salesProdukt345978910111214,
    } = useQuery({
        queryKey: ['SalesProdukt345978910111214'],
        queryFn: fetchSalesProdukt345978910111214,
        select: (data) => data.eintraege,
    })

    const fetchSalesProdukt13 = async () => {
        const response = await api.get("api/getSales13");
        return response.data;
    }
    const {
        data: eintraegeProdukt13,
        error: error_salesProdukt13,
        isLoading: loading_salesProdukt13,
    } = useQuery({
        queryKey: ['SalesProdukt13'],
        queryFn: fetchSalesProdukt13,
        select: (data) => data.eintraege,
    })

    const fetchSalesProdukt15 = async () => {
        const response = await api.get("api/getSales15");
        return response.data;
    }
    const {
        data: eintraegeProdukt15,
        error: error_salesProdukt15,
        isLoading: loading_salesProdukt15,
    } = useQuery({
        queryKey: ['SalesProdukt15'],
        queryFn: fetchSalesProdukt15,
        select: (data) => data.eintraege,
    })

    const fetchSalesProduktgruppe161718 = async () => {
        const response = await api.get("api/getSales161718");
        return response.data;
    }
    const {
        data: eintraegeProduktgruppe161718,
        error: error_salesProduktgruppe161718,
        isLoading: loading_salesProduktgruppe161718,
    } = useQuery({
        queryKey: ['SalesProduktgruppe161718'],
        queryFn: fetchSalesProduktgruppe161718,
        select: (data) => data.eintraege,
    })

    const fetchSalesProdukt19 = async () => {
        const response = await api.get("api/getSales19");
        return response.data;
    }
    const {
        data: eintraegeProdukt19,
        error: error_salesProdukt19,
        isLoading: loading_salesProdukt19,
    } = useQuery({
        queryKey: ['SalesProdukt19'],
        queryFn: fetchSalesProdukt19,
        select: (data) => data.eintraege,
    })

    const fetchSalesKA = async () => {
        const response = await api.get("api/getSales20");
        return response.data;
    }
    const {
        data: eintraegeKA,
        error: error_salesKA,
        isLoading: loading_salesKA,
    } = useQuery({
        queryKey: ['SalesKA'],
        queryFn: fetchSalesKA,
        select: (data) => data.eintraege,
    })

    /*useEffect(() => {
        fetchSales();
        fetchSalesByADMitarbeiter();
    }, []);*/

    return (
        <>
            <div className="flex flex-col flex-wrap gap-10 justify-evenly mt-4 mb-20 items-center">
                <TableAndChart
                    eintraege={eintraegeInsgesamt}
                    title="Umsätze insgesamt"
                    id="umsaetze_insgesamt"
                    exportFilename="umsaetze_insgesamt"
                    loading={loading_eintraegeInsgesamt}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeMA1}
                    title="Umsätze MA1"
                    id="umsaetze_gerda"
                    exportFilename="umsaetze_gerda"
                    loading={loading_salesByADMitarbeiter}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeProdukt12}
                    title="Umsätze EA Produkt12"
                    id="umsaetze_produkt12"
                    exportFilename="umsaetze_produkt12"
                    loading={loading_salesProdukt12}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeProdukt345978910111214}
                    title="Umsätze EA Produkt345978910111214"
                    id="umsaetze_ea_produkt345978910111214"
                    exportFilename="umsaetze_ea_produkt345978910111214"
                    loading={loading_salesProdukt345978910111214}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeProdukt13}
                    title="Umsätze EA Produkt13"
                    id="umsaetze_ea_produkt13"
                    exportFilename="umsaetze_ea_produkt13"
                    loading={loading_salesProdukt13}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeProdukt15}
                    title="Umsätze EA Produkt15"
                    id="umsaetze_ea_produkt15"
                    exportFilename="umsaetze_ea_produkt15"
                    loading={loading_salesProdukt15}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeProduktgruppe161718}
                    title="Umsätze EA Produktgruppe161718"
                    id="umsaetze_ea_produktgruppe161718"
                    exportFilename="umsaetze_ea_produktgruppe161718"
                    loading={loading_salesProduktgruppe161718}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeProdukt19}
                    title="Umsätze EA Produkt19"
                    id="umsaetze_ea_produkt19"
                    exportFilename="umsaetze_ea_produkt19"
                    loading={loading_salesProdukt19}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

                <TableAndChart
                    eintraege={eintraegeKA}
                    title="Umsätze EA k.A."
                    id="umsaetze_ea_ka"
                    exportFilename="umsaetze_ea_ka"
                    loading={loading_salesKA}
                    chartHeight="500px"
                    chartWidth="950px"
                />

                <Divider className="border-2 border-[#999]"/>

            </div>
        </>
    )
}