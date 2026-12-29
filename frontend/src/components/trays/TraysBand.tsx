import { Box, Button, Flex, HStack, Text } from '@chakra-ui/react';
import { ArrowLeft } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import Reveal from '../ui/Reveal';
import { useTrays } from '../../lib/trays';
import TrayPhoto from './TrayPhoto';

/** On the menu page: a glimpse of the trays and the way to the rest. Hidden while there are none. */
export function TraysBand() {
  const { t } = useTranslation();
  const { data: trays = [] } = useTrays();
  if (!trays.length) return null;

  return (
    <Reveal>
      <Flex
        as={RouterLink}
        to="/trays"
        role="group"
        mt={{ base: 16, md: 24 }}
        direction={{ base: 'column', md: 'row' }}
        align="center"
        justify="space-between"
        gap={{ base: 4, md: 10 }}
        px={{ base: 6, md: 10 }}
        py={{ base: 7, md: 8 }}
        borderRadius={{ base: '28px', md: '36px' }}
        // Same colour as the photos' own backdrop (see TrayPhoto), so the trays stand free.
        bg="ivory.100"
        border="1px solid"
        borderColor="rgba(143, 91, 30, 0.22)"
        transition="border-color 400ms, box-shadow 500ms var(--dy-ease)"
        _hover={{ borderColor: 'rgba(143, 91, 30, 0.45)', boxShadow: '0 30px 60px -45px rgba(110, 69, 21, 0.55)' }}
      >
        <Box textAlign={{ base: 'center', md: 'start' }}>
          <Text fontFamily="display" fontWeight={700} fontSize={{ base: '26px', md: '32px' }} lineHeight={1.3}>
            {t('trays.menuBandTitle')}
          </Text>
          <Text mt={1} color="text.muted" fontSize={{ base: '15px', md: '16px' }}>
            {t('trays.menuBandText')}
          </Text>
        </Box>
        <HStack spacing={{ base: 0, md: 2 }} flexShrink={0} aria-hidden>
          {trays.slice(0, 3).map((tray) => (
            <TrayPhoto key={tray.id} tray={tray} alt="" sizes="120px" w={{ base: '92px', md: '120px' }} />
          ))}
        </HStack>
        <Button as="span" variant="noir" h="50px" px={6} flexShrink={0} rightIcon={<ArrowLeft size={17} />}>
          {t('trays.title')}
        </Button>
      </Flex>
    </Reveal>
  );
}

export default TraysBand;
