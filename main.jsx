        import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import Frontend from './components/Frontend.jsx'
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {usesTestDB} from "./api/axios";

const queryClient = new QueryClient({});
window.__TANSTACK_QUERY_CLIENT__ = queryClient;

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <div className={!usesTestDB ? "" : "border-6 border-green-500 bg-green-50"}>
                <Frontend/>
            </div>
        </QueryClientProvider>
    </StrictMode>,
)
