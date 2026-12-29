import { Box, Button, Grid, Heading, HStack, IconButton, Text } from '@chakra-ui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Sheet from '../site/Sheet';
import { WhatsAppGlyph } from '../WhatsAppIcon';
import { trayWhatsAppUrl, type Tray } from '../../lib/trays';
import TrayPhoto from './TrayPhoto';

interface TraySheetProps {
  tray: Tray | null;
  isOpen: boolean;
  onClose: () => void;
  onStep: (by: 1 | -1) => void;
}

/** One tray, large, with a WhatsApp message that links to it. */
export function TraySheet({ tray, isOpen, onClose, onStep }: TraySheetProps) {
  const { t } = useTranslation();
  if (!tray) return null;
  const name = t('trays.name');
  return (
    <Sheet isOpen={isOpen} onClose={onClose} label={name} maxW="980px">
      <Grid templateColumns={{ base: '1fr', md: '1.25fr 1fr' }} alignItems="center" gap={{ base: 2, md: 6 }} px={{ base: 5, md: 9 }} pt={{ base: 10, md: 9 }} pb={{ base: 7, md: 9 }}>
        <TrayPhoto tray={tray} alt={name} sizes="(min-width: 48em) 500px, 90vw" eager />
        <Box>
          <Heading as="h2" fontFamily="display" fontWeight={700} fontSize={{ base: '32px', md: '40px' }} lineHeight={1.35}>
            {t('trays.sheetTitle')}
          </Heading>
          <Text mt={{ base: 1, md: 3 }} color="text.muted" fontSize={{ base: '15.5px', md: '17px' }} lineHeight={1.85}>
            {t('trays.sheetText')}
          </Text>
          <Button
            as="a"
            href={trayWhatsAppUrl(tray, t)}
            target="_blank"
            rel="noopener noreferrer"
            variant="noir"
            w="100%"
            h="56px"
            mt={{ base: 5, md: 7 }}
            leftIcon={<WhatsAppGlyph size={19} />}
          >
            {t('trays.want')}
          </Button>
          <HStack mt={4} justify="space-between">
            <IconButton aria-label={t('trays.prev')} icon={<ChevronRight size={20} />} onClick={() => onStep(-1)} variant="outlineInk" w="46px" h="46px" minW="46px" p={0} />
            <Text fontSize="14px" color="text.muted">{t('trays.browse')}</Text>
            <IconButton aria-label={t('trays.next')} icon={<ChevronLeft size={20} />} onClick={() => onStep(1)} variant="outlineInk" w="46px" h="46px" minW="46px" p={0} />
          </HStack>
        </Box>
      </Grid>
    </Sheet>
  );
}

export default TraySheet;
