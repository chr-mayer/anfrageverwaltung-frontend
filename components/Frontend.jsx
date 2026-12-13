 //Frontend.jsx
import Login from "./Login.jsx";
import Table from "./Table.jsx";
import { useAuthBootstrap } from "../hooks/useAuthBootstrap";
import {api} from "../api/axios";
import {useQuery} from "@tanstack/react-query";

function Frontend() {
    const currentUser = useAuthBootstrap();
    const user = currentUser.data?.user;
    const id_shield = user?.id_shield;

    const fetchUserinfo = async (id_shield) => {
        const response = await api.post("api/getUserInfo", {id: id_shield})
        return response.data;
    }

    if (import.meta.env.VITE_MAINTENANCE_MODE == "true") {
        return <div>Wartungsmodus aktiv</div>;
    }

    const {
        data: userInfo,
        isLoading: isLoading_userInfo,
    } = useQuery({
        queryKey: ['userInfo', id_shield],
        queryFn: async () => fetchUserinfo(id_shield),
        select: (data) => data.userInfo,
        enabled: !!id_shield && currentUser.isSuccess,
        staleTime: Infinity
    })

    if (currentUser.isLoading) {
        return <div>Loading session...</div>;
    }

    if (!user) {
        return <Login />;
    }

    /*const userInfo = {
        id_shield: user.id_shield,
        email: user.email,
        username: user.username,
        roles: user.roles ?? [],
    };*/

    if (isLoading_userInfo) {
        return <div>Loading user info...</div>;
    }

    return (<>
        <Table userInfo={userInfo} />
    </>);
}

export default Frontend;
