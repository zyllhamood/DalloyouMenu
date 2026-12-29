import { useRef, useState } from 'react';
import { Box, Button, Flex, HStack, IconButton, SimpleGrid, Skeleton, Stack, Text, useToast } from '@chakra-ui/react';
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Eye, EyeOff, ImagePlus, Trash2 } from 'lucide-react';

import ConfirmModal from '../../components/admin/ConfirmModal';
import { DragHandle, Pill } from '../../components/admin/ipad/IpadBits';
import {
  ADMIN_TRAYS_QUERY_KEY,
  adminTrayDelete,
  adminTraySetVisible,
  adminTraysFetch,
  adminTraysReorder,
  adminTrayUpload,
  type AdminTray,
} from '../../lib/adminTrays';
import { saveErrorMessage } from '../../lib/apiErrors';
import { prepareImageForUpload } from '../../lib/imageUpload';
import { thumbnailUrl } from '../../lib/images';
import { moveById } from '../../lib/ipad';
import { TRAYS_QUERY_KEY } from '../../lib/trays';

export default function AdminTraysPage() {
  const { t } = useTranslation('admin');
  const toast = useToast();
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminTray | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const query = useQuery({ queryKey: ADMIN_TRAYS_QUERY_KEY, queryFn: adminTraysFetch, staleTime: 30_000 });
  const trays = query.data ?? [];
  const hidden = trays.filter((tray) => !tray.is_visible).length;

  const setTrays = (next: AdminTray[]) => queryClient.setQueryData<AdminTray[]>(ADMIN_TRAYS_QUERY_KEY, next);
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ADMIN_TRAYS_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: TRAYS_QUERY_KEY });
  };
  const failed = (error: unknown) =>
    toast({ title: saveErrorMessage(error, t), status: 'error', duration: 5000, position: 'top', isClosable: true });

  const visibility = useMutation({
    mutationFn: ({ id, visible }: { id: number; visible: boolean }) => adminTraySetVisible(id, visible),
    onMutate: ({ id, visible }) => setTrays(trays.map((tray) => (tray.id === id ? { ...tray, is_visible: visible } : tray))),
    onError: failed,
    onSettled: refresh,
  });
  const reorder = useMutation({
    mutationFn: (next: AdminTray[]) => adminTraysReorder(next.map((tray) => tray.id)),
    onMutate: setTrays,
    onError: failed,
    onSettled: refresh,
  });
  const removal = useMutation({
    mutationFn: (tray: AdminTray) => adminTrayDelete(tray.id),
    onSuccess: () => {
      toast({ title: t('deleteSuccess'), status: 'success', duration: 2500, position: 'top' });
      setDeleteTarget(null);
    },
    onError: failed,
    onSettled: refresh,
  });

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    reorder.mutate(moveById(trays, Number(active.id), Number(over.id)));
  };

  // One request per photo, in the order they were picked. A photo that fails
  // is named at the end and doesn't stop the others.
  const upload = async (files: File[]) => {
    if (!files.length) return;
    const failures: string[] = [];
    let lastError: unknown;
    setUploading({ done: 0, total: files.length });
    for (const [i, file] of files.entries()) {
      try {
        const { file: prepared } = await prepareImageForUpload(file);
        await adminTrayUpload(prepared);
      } catch (error) {
        failures.push(file.name);
        lastError = error;
      }
      setUploading({ done: i + 1, total: files.length });
    }
    setUploading(null);
    refresh();

    const done = files.length - failures.length;
    if (!failures.length) {
      toast({ title: t('trays.uploaded', { count: done }), status: 'success', duration: 3000, position: 'top' });
    } else {
      toast({
        title: saveErrorMessage(lastError, t),
        description: t('trays.partial', { done, total: files.length, names: failures.join('، ') }),
        status: done ? 'warning' : 'error',
        duration: 9000,
        position: 'top',
        isClosable: true,
      });
    }
  };

  return (
    <Stack spacing={6}>
      <Flex align="flex-start" justify="space-between" wrap="wrap" gap={4}>
        <Box maxW="640px">
          <Text fontFamily="heading" fontWeight={500} fontSize={{ base: '24px', md: '28px' }} lineHeight={1.1}>
            {t('trays.title')}
          </Text>
          <Text fontSize="13px" color="text.muted" mt={2} lineHeight={1.7}>{t('trays.subtitle')}</Text>
        </Box>
        <HStack spacing={3}>
          <Button as="a" href="/trays" target="_blank" rel="noopener noreferrer" variant="goldOutline" size="sm" h="38px" leftIcon={<ExternalLink size={14} />}>
            {t('trays.open')}
          </Button>
          <Button
            variant="blackGold"
            size="sm"
            h="38px"
            leftIcon={<ImagePlus size={14} />}
            isLoading={!!uploading}
            loadingText={uploading ? t('trays.uploading', uploading) : undefined}
            onClick={() => fileInput.current?.click()}
          >
            {t('trays.add')}
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = '';
              void upload(files);
            }}
          />
        </HStack>
      </Flex>

      <Box bg="bg.surface" border="1px solid" borderColor="border.subtle" borderRadius="lg" p={{ base: 4, md: 5 }}>
        {query.isLoading ? (
          <SimpleGrid columns={{ base: 2, sm: 3, lg: 5 }} spacing={3}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} sx={{ aspectRatio: '1' }} borderRadius="md" startColor="warm.cream" endColor="border.subtle" />
            ))}
          </SimpleGrid>
        ) : !query.data ? (
          <Box py={8} textAlign="center">
            <Text fontSize="14px" color="text.muted" mb={4}>{t('trays.loadError')}</Text>
            <Button size="sm" variant="goldOutline" onClick={() => void query.refetch()}>{t('trays.retry')}</Button>
          </Box>
        ) : (
          <>
            <Text fontSize="14px" fontWeight={600}>{t('trays.count', { count: trays.length, hidden })}</Text>
            <Text fontSize="12px" color="text.muted" mt={0.5} mb={4} lineHeight={1.7}>{t('trays.hint')}</Text>
            {trays.length === 0 ? (
              <Text fontSize="13px" color="text.muted" textAlign="center" py={8}>{t('trays.empty')}</Text>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={trays.map((tray) => tray.id)} strategy={rectSortingStrategy}>
                  <SimpleGrid columns={{ base: 2, sm: 3, lg: 5 }} spacing={3}>
                    {trays.map((tray) => (
                      <TrayCard
                        key={tray.id}
                        tray={tray}
                        onToggle={() => visibility.mutate({ id: tray.id, visible: !tray.is_visible })}
                        onDelete={() => setDeleteTarget(tray)}
                      />
                    ))}
                  </SimpleGrid>
                </SortableContext>
              </DndContext>
            )}
          </>
        )}
      </Box>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && removal.mutate(deleteTarget)}
        isLoading={removal.isPending}
        body={t('trays.deleteBody')}
      />
    </Stack>
  );
}

function TrayCard({ tray, onToggle, onDelete }: { tray: AdminTray; onToggle: () => void; onDelete: () => void }) {
  const { t } = useTranslation('admin');
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tray.id });
  const visibilityLabel = t(tray.is_visible ? 'trays.hide' : 'trays.show');

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined }}
      position="relative"
      border="1px solid"
      borderColor="border.subtle"
      borderRadius="md"
      overflow="hidden"
      bg="white"
      boxShadow={isDragging ? '0 12px 32px rgba(168,138,77,0.25)' : undefined}
    >
      <Box
        as="img"
        src={thumbnailUrl(tray.image_path, 480) ?? undefined}
        alt=""
        loading="lazy"
        draggable={false}
        display="block"
        w="100%"
        objectFit="contain"
        opacity={tray.is_visible ? 1 : 0.35}
        sx={{ aspectRatio: '1' }}
      />
      {!tray.is_visible && (
        <Box position="absolute" top={2} insetInlineStart={2}><Pill tone="danger">{t('trays.hidden')}</Pill></Box>
      )}
      <Flex align="center" justify="space-between" px={1} py={1} borderTop="1px solid" borderColor="border.subtle" bg="bg.surface">
        <DragHandle label={t('trays.reorder')} {...attributes} {...listeners} />
        <HStack spacing={0.5}>
          <IconButton
            aria-label={visibilityLabel}
            title={visibilityLabel}
            icon={tray.is_visible ? <Eye size={16} /> : <EyeOff size={16} />}
            size="sm"
            w="36px"
            h="36px"
            variant="ghost"
            color={tray.is_visible ? 'text.primary' : 'text.muted'}
            onClick={onToggle}
          />
          <IconButton aria-label={t('delete')} title={t('delete')} icon={<Trash2 size={15} />} size="sm" w="36px" h="36px" variant="ghost" color="red.500" onClick={onDelete} />
        </HStack>
      </Flex>
    </Box>
  );
}
