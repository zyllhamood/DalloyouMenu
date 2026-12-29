import { api } from './api';

/** A tray photo as /admin/trays edits it (the public side is lib/trays.ts). */
export interface AdminTray {
  id: number;
  image_path: string;
  order: number;
  is_visible: boolean;
}

export const ADMIN_TRAYS_QUERY_KEY = ['admin.trays'] as const;

export async function adminTraysFetch(): Promise<AdminTray[]> {
  const { data } = await api.get<AdminTray[]>('/admin/trays/');
  return data;
}

/** The API trims the white space around the tray and squares the photo. */
export async function adminTrayUpload(file: File): Promise<void> {
  const fd = new FormData();
  fd.append('image', file);
  await api.post('/admin/trays/', fd);
}

export async function adminTraySetVisible(id: number, visible: boolean): Promise<void> {
  await api.patch(`/admin/trays/${id}/`, { is_visible: visible });
}

export async function adminTrayDelete(id: number): Promise<void> {
  await api.delete(`/admin/trays/${id}/`);
}

export async function adminTraysReorder(ids: number[]): Promise<void> {
  await api.post('/admin/trays/reorder/', { ids });
}
