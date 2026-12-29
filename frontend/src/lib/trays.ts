import { useQuery } from '@tanstack/react-query';

import { createWhatsAppUrl } from '../config/links';
import { api } from './api';
import { thumbnailUrl } from './images';
import { currentOrigin } from './site';

/*
 * Occasion trays («صواني المناسبات»): photos only, managed from /admin/trays
 * (photos, order, shown or hidden). A tray has no fixed price, so the
 * customer picks a look and the order is agreed on WhatsApp.
 */

export interface Tray {
  /** Stable: it is the `n` in shared links (/trays?n=12). */
  id: number;
  /** Storage path, served resized by the API's image endpoint. */
  image_path: string;
}

export const TRAYS_QUERY_KEY = ['trays'] as const;

export async function fetchTrays(): Promise<Tray[]> {
  const { data } = await api.get<{ trays: Tray[] }>('/trays/');
  return data.trays;
}

export function useTrays() {
  return useQuery<Tray[]>({
    queryKey: TRAYS_QUERY_KEY,
    queryFn: fetchTrays,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
}

/** Widths the API's image endpoint serves (it snaps to these). */
const WIDTHS = [320, 480, 640, 960, 1280, 1600];

export const trayImage = (path: string, width: number) => thumbnailUrl(path, width) ?? '';
export const traySrcSet = (path: string) => WIDTHS.map((w) => `${trayImage(path, w)} ${w}w`).join(', ');

export const trayPath = (tray: Tray) => `/trays?n=${tray.id}`;

type Translate = (key: string, options?: Record<string, unknown>) => string;

/** WhatsApp with a link to the chosen tray, so the shop sees exactly which one. */
export const trayWhatsAppUrl = (tray: Tray, t: Translate) =>
  createWhatsAppUrl(`${t('trays.wantMessage')}\n${currentOrigin()}${trayPath(tray)}`);

/** WhatsApp for a tray put together to the customer's taste. */
export const mixedTrayUrl = (t: Translate) => createWhatsAppUrl(t('trays.mixedMessage'));
