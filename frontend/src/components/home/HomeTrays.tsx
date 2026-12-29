import { Box, Button, Container, Flex, HStack } from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import TrayPhoto from '../trays/TrayPhoto';
import { WhatsAppGlyph } from '../WhatsAppIcon';
import { mixedTrayUrl, trayPath, useTrays } from '../../lib/trays';
import HomeSection from './HomeSection';
import RevealWords from './RevealWords';
import SectionMarker from './SectionMarker';
import { CONTAINER_W, DUR, EASE, TYPE, VIEWPORT } from './tokens';

/** The first trays in the admin's order: a swipe of five on phones, a row of three on desktop. */
const SHOWN = 5;
const DESKTOP = 3;
const TILE_SIZES = '(min-width: 48em) 30vw, (min-width: 30em) 46vw, 78vw';

/**
 * 2 · Trays for occasions, just before the custom cakes: together they answer
 * "I have an occasion". A row of three on desktop, a swipe on phones; each
 * tray opens on /trays. Hidden while the admin has no trays to show.
 */
export function HomeTrays() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const { data: trays = [] } = useTrays();
  if (!trays.length) return null;

  const actions = (
    <>
      <Button as={RouterLink} to="/trays" variant="outlineInk" h="50px" px={6} rightIcon={<ArrowLeft size={17} />}>
        {t('trays.viewAll')}
      </Button>
      <Button as="a" href={mixedTrayUrl(t)} target="_blank" rel="noopener noreferrer" variant="noir" h="50px" px={6} leftIcon={<WhatsAppGlyph size={18} />}>
        {t('trays.order')}
      </Button>
    </>
  );

  return (
    <HomeSection surface="tint" aria-labelledby="home-trays-title">
      <Container maxW={CONTAINER_W}>
        <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} justify="space-between" gap={6}>
          <Box maxW="680px">
            <SectionMarker index={2} label={t('trays.title')} />
            <RevealWords id="home-trays-title" as="h2" text={t('trays.homeTitle')} gold={[t('trays.homeGold')]} mt={{ base: 5, md: 6 }} {...TYPE.title} />
            <RevealWords
              text={t('trays.homeSub')}
              delay={0.25}
              mt={{ base: 3, md: 4 }}
              color="text.muted"
              {...TYPE.lead}
            />
          </Box>
          <HStack spacing={3} flexShrink={0} display={{ base: 'none', md: 'flex' }}>
            {actions}
          </HStack>
        </Flex>

        <Box
          as={motion.ul}
          mt={{ base: 6, md: 12 }}
          className="dy-no-scrollbar"
          display="grid"
          gridAutoFlow={{ base: 'column', md: 'row' }}
          gridAutoColumns={{ base: '78%', sm: '46%' }}
          gridTemplateColumns={{ md: 'repeat(3, minmax(0, 1fr))' }}
          columnGap={{ base: 3, md: 10 }}
          overflowX={{ base: 'auto', md: 'visible' }}
          mx={{ base: -5, md: 0 }}
          px={{ base: 5, md: 0 }}
          sx={{ listStyle: 'none', scrollSnapType: { base: 'x mandatory', md: 'none' }, scrollPaddingInline: { base: '20px', md: 0 } }}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
        >
          {trays.slice(0, SHOWN).map((tray, i) => (
            <Box
              as={motion.li}
              key={tray.id}
              display={{ md: i < DESKTOP ? 'block' : 'none' }}
              sx={{ scrollSnapAlign: 'start' }}
              variants={{
                hidden: { opacity: 0, y: reduce ? 0 : 30 },
                show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE, delay: i * 0.08 } },
              }}
            >
              <Box as={RouterLink} to={trayPath(tray)} role="group" display="block" aria-label={t('trays.open')}>
                <TrayPhoto tray={tray} alt={t('trays.imageAlt', { n: i + 1 })} sizes={TILE_SIZES} bg="ivory.200" transition="transform 700ms var(--dy-ease)" _groupHover={{ transform: 'scale(1.035)' }} />
              </Box>
            </Box>
          ))}
        </Box>

        <Flex mt={4} gap={3} direction="column" display={{ base: 'flex', md: 'none' }}>
          {actions}
        </Flex>
      </Container>
    </HomeSection>
  );
}

export default HomeTrays;
