"use client";

import { SWRConfig } from 'swr';
import { ReactNode } from 'react';

// Default fetcher untuk SWR
const fetcher = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) {
        const error = new Error('Terjadi kesalahan saat mengambil data');
        throw error;
    }
    return res.json();
};

interface SWRProviderProps {
    children: ReactNode;
}

export default function SWRProvider({ children }: SWRProviderProps) {
    return (
        <SWRConfig
            value={{
                fetcher,
                // Caching configuration untuk performa optimal
                revalidateOnFocus: false, // Tidak revalidate saat fokus kembali ke tab
                revalidateOnReconnect: true, // Revalidate saat internet kembali
                dedupingInterval: 5000, // Dedupe request dalam 5 detik
                errorRetryCount: 2, // Retry 2x jika error
                keepPreviousData: true, // Tampilkan data lama saat loading data baru
                refreshInterval: 0, // Tidak auto-refresh (manual saja)
            }}
        >
            {children}
        </SWRConfig>
    );
}
