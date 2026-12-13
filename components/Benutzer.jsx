import React, {useState} from "react";
import { api } from "../api/axios";
import {ProgressSpinner} from 'primereact/progressspinner';
import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import '../assets/Table.css';
import {Column} from "primereact/column";
import {DataTable} from "primereact/datatable";
import { Divider } from 'primereact/divider';
import {useQuery} from "@tanstack/react-query";
import {Button} from "primereact/button";
import {Dialog} from "primereact/dialog";
import {InputText} from "primereact/inputtext";
import {Password} from "primereact/password";
import {Tag} from "primereact/tag";
import {Toast} from "primereact/toast";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {useRef} from "react";

export default function Benutzer({
    userInfo
}) {
    const toast = useRef(null);
    const queryClient = useQueryClient();

    const [visibleCreate, setVisibleCreate] = useState(false);
    const [newUser, setNewUser] = useState({
        username: "",
        password: "",
        email: "",
        vorname: "",
        nachname: "",
        beschreibung: "",
    });

    const {data, isLoading, isRefetching} = useQuery({
        queryKey: ["shield-users"],
        queryFn: async () => {
            const res = await api.get("/auth/user/list");
            return res.data?.users ?? [];
        },
    });

    const createUserMutation = useMutation({
        mutationFn: async (payload) => {
            const formData = new FormData();
            Object.entries(payload).forEach(([key, value]) => formData.append(key, value ?? ""));
            const res = await api.post("/auth/user/add", formData);
            return res.data;
        },
        onSuccess: () => {
            toast.current?.show({severity: "success", summary: "Erfolg", detail: "Benutzer angelegt"});
            setVisibleCreate(false);
            setNewUser({
                username: "",
                password: "",
                email: "",
                vorname: "",
                nachname: "",
                beschreibung: "",
            });
            queryClient.invalidateQueries({queryKey: ["shield-users"]});
        },
        onError: () => {
            toast.current?.show({severity: "error", summary: "Fehler", detail: "Benutzer konnte nicht angelegt werden"});
        }
    });

    const passwordMutation = useMutation({
        mutationFn: async ({id_uhrzeitBeantwortung, password}) => {
            const formData = new FormData();
            formData.append("id_uhrzeitBeantwortung", id_uhrzeitBeantwortung);
            formData.append("password", password);
            const res = await api.post("/auth/user/setPassword", formData);
            return res.data;
        },
        onSuccess: () => {
            toast.current?.show({severity: "success", summary: "Erfolg", detail: "Passwort geändert"});
        },
        onError: () => {
            toast.current?.show({severity: "error", summary: "Fehler", detail: "Passwort konnte nicht geändert werden"});
        }
    });

    const enableMutation = useMutation({
        mutationFn: async (id_uhrzeitBeantwortung) => {
            const res = await api.get(`/auth/user/enable/${id_uhrzeitBeantwortung}`);
            return res.data;
        },
        onSuccess: () => {
            toast.current?.show({severity: "success", summary: "Erfolg", detail: "Benutzer aktiviert"});
            queryClient.invalidateQueries({queryKey: ["shield-users"]});
        },
        onError: () => {
            toast.current?.show({severity: "error", summary: "Fehler", detail: "Benutzer konnte nicht aktiviert werden"});
        }
    });

    const disableMutation = useMutation({
        mutationFn: async (id_uhrzeitBeantwortung) => {
            const res = await api.get(`/auth/user/disable/${id_uhrzeitBeantwortung}`);
            return res.data;
        },
        onSuccess: () => {
            toast.current?.show({severity: "success", summary: "Erfolg", detail: "Benutzer deaktiviert"});
            queryClient.invalidateQueries({queryKey: ["shield-users"]});
        },
        onError: () => {
            toast.current?.show({severity: "error", summary: "Fehler", detail: "Benutzer konnte nicht deaktiviert werden"});
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id_uhrzeitBeantwortung) => {
            const formData = new FormData();
            formData.append("id_uhrzeitBeantwortung", id_uhrzeitBeantwortung);
            const res = await api.post("/auth/user/delete", formData);
            return res.data;
        },
        onSuccess: () => {
            toast.current?.show({severity: "success", summary: "Erfolg", detail: "Benutzer gelöscht"});
            queryClient.invalidateQueries({queryKey: ["shield-users"]});
        },
        onError: () => {
            toast.current?.show({severity: "error", summary: "Fehler", detail: "Benutzer konnte nicht gelöscht werden"});
        }
    });

    const statusBody = (rowData) => {
        return rowData.is_banned
            ? <Tag severity="danger" value="Deaktiviert" />
            : <Tag severity="success" value="Aktiv" />;
    };

    const groupsBody = (rowData) => {
        const groups = rowData.groups ?? [];
        return (
            <div className="flex gap-2 flex-wrap">
                {groups.length === 0 && <Tag value="keine Gruppe" severity="secondary" />}
                {groups.map((group) => (
                    <Tag key={group} value={group} />
                ))}
            </div>
        );
    };

    const actionsBody = (rowData) => {
        return (
            <div className="flex gap-2 flex-wrap">
                {rowData.is_banned ? (
                    <Button
                        label="Aktivieren"
                        icon="pi pi-check"
                        size="small"
                        onClick={() => enableMutation.mutate(rowData.id_uhrzeitBeantwortung)}
                    />
                ) : (
                    <Button
                        label="Deaktivieren"
                        icon="pi pi-ban"
                        severity="warning"
                        size="small"
                        onClick={() => disableMutation.mutate(rowData.id_uhrzeitBeantwortung)}
                    />
                )}

                <Button
                    label="Passwort setzen"
                    icon="pi pi-key"
                    severity="contrast"
                    size="small"
                    onClick={() => {
                        const password = window.prompt(`Neues Passwort für ${rowData.username}`);
                        if (password && password.trim() !== "") {
                            passwordMutation.mutate({id_uhrzeitBeantwortung: rowData.id_uhrzeitBeantwortung, password});
                        }
                    }}
                />

                <Button
                    label="Löschen"
                    icon="pi pi-trash"
                    severity="danger"
                    size="small"
                    onClick={() => {
                        const confirmed = window.confirm(`Benutzer ${rowData.username} wirklich löschen?`);
                        if (confirmed) {
                            deleteMutation.mutate(rowData.id_uhrzeitBeantwortung);
                        }
                    }}
                />
            </div>
        );
    };

    return (
        <>
            <Toast ref={toast} />

            <Dialog
                header="Benutzer anlegen"
                visible={visibleCreate}
                style={{width: "40rem"}}
                onHide={() => setVisibleCreate(false)}
            >
                <div className="flex flex-col gap-4">
                    <InputText
                        value={newUser.username}
                        onChange={(e) => setNewUser((prev) => ({...prev, username: e.target.value}))}
                        placeholder="Username"
                    />
                    <InputText
                        value={newUser.email}
                        onChange={(e) => setNewUser((prev) => ({...prev, email: e.target.value}))}
                        placeholder="E-Mail"
                    />
                    <Password
                        value={newUser.password}
                        onChange={(e) => setNewUser((prev) => ({...prev, password: e.target.value}))}
                        placeholder="Passwort"
                        feedback={false}
                        toggleMask
                    />
                    <InputText
                        value={newUser.vorname}
                        onChange={(e) => setNewUser((prev) => ({...prev, vorname: e.target.value}))}
                        placeholder="Vorname"
                    />
                    <InputText
                        value={newUser.nachname}
                        onChange={(e) => setNewUser((prev) => ({...prev, nachname: e.target.value}))}
                        placeholder="Nachname"
                    />
                    <InputText
                        value={newUser.beschreibung}
                        onChange={(e) => setNewUser((prev) => ({...prev, beschreibung: e.target.value}))}
                        placeholder="Beschreibung"
                    />

                    <div className="flex justify-end gap-2">
                        <Button label="Abbrechen" severity="secondary" onClick={() => setVisibleCreate(false)} />
                        <Button label="Speichern" onClick={() => createUserMutation.mutate(newUser)} />
                    </div>
                </div>
            </Dialog>

            <div className="flex flex-col gap-4 mt-4 mb-20">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-semibold">Benutzerverwaltung</h2>
                    <Button
                        label="Benutzer hinzufügen"
                        icon="pi pi-plus"
                        onClick={() => setVisibleCreate(true)}
                    />
                </div>

                <Divider />

                <DataTable
                    value={data ?? []}
                    stripedRows
                    showGridlines
                    scrollable
                    scrollHeight="75vh"
                    emptyMessage="Keine Benutzer gefunden"
                >
                    <Column field="id_uhrzeitBeantwortung" header="ID UhrzeitBeantwortung" sortable />
                    <Column field="id_shield" header="ID Shield" sortable />
                    <Column field="username" header="Username" sortable />
                    <Column field="email" header="E-Mail" sortable />
                    <Column field="vorname" header="Vorname" sortable />
                    <Column field="nachname" header="Nachname" sortable />
                    <Column header="Status" body={statusBody} />
                    <Column header="Gruppen" body={groupsBody} />
                    <Column header="Aktionen" body={actionsBody} style={{minWidth: "24rem"}} />
                </DataTable>

                {(isLoading || isRefetching) && (
                    <ProgressSpinner
                        style={{
                            width: '70px',
                            height: '70px',
                            position: "fixed",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            zIndex: '99'
                        }}
                        strokeWidth="3"
                    />
                )}
            </div>
        </>
    );
}