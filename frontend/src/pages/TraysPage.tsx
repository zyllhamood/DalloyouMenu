import { Box, Button, Container, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

import Monogram from '../components/brand/Monogram';
import Seo from '../components/Seo';
import TrayPhoto from '../components/trays/TrayPhoto';
import TraySheet from '../components/trays/TraySheet';
import Eyebrow from '../components/ui/Eyebrow';
import Reveal from '../components/ui/Reveal';
import SplitWords from '../components/ui/SplitWords';
import { WhatsAppGlyph } from '../components/WhatsAppIcon';
import { EASE_OUT } from '../lib/motion';
import { breadcrumbJsonLd, traysJsonLd } from '../lib/seo';
import { mixedTrayUrl, useTrays } from '../lib/trays';

const PRICING = ['chocolate', 'bites', 'savoury', 'tray'] as const;
const TILE_SIZES = '(min-width: 48em) 30vw, 46vw';

/**
 * The trays: photos only, one gallery, managed from /admin/trays. How they
 * are priced is said once, on top. The open tray lives in the address
 * (`?n=<id>`), so the link a customer sends on WhatsApp opens that tray.
 */
export default function TraysPage() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const { data: trays = [], isLoading } = useTrays();
  const [params, setParams] = useSearchParams();

  const index = trays.findIndex((tray) => String(tray.id) === params.get('n'));
  const isOpen = index >= 0;
  // The sheet keeps its last tray while it slides away.
  const [lastId, setLastId] = useState<number | null>(null);
  if (isOpen && trays[index].id !== lastId) setLastId(trays[index].id);
  const tray = trays.find((item) => item.id === lastId) ?? null;

  const show = (i: number) =>
    setParams({ n: String(trays[(i + trays.length) % trays.length].id) }, { replace: true, preventScrollReset: true });
  const close = () => setParams({}, { replace: true, preventScrollReset: true });

  return (
    <>
      <Seo
        title={t('seo.traysTitle')}
        description={t('seo.traysDesc')}
        path="/trays"
        jsonLd={[
          traysJsonLd(trays, t),
          breadcrumbJsonLd([
            { name: t('nav.home'), path: '/' },
            { name: t('trays.title'), path: '/trays' },
          ]),
        ]}
      />

      <Box as="header" data-nav-theme="light" position="relative" overflow="hidden" pt={{ base: 'calc(var(--dy-nav-h) + 28px)', md: 'calc(var(--dy-nav-h) + 60px)' }}>
        <Monogram large position="absolute" w={{ base: '320px', md: '520px' }} h={{ base: '320px', md: '520px' }} top={{ base: '-30px', md: '-60px' }} insetInlineEnd={{ base: '-130px', md: '-60px' }} opacity={0.08} />
        <Container maxW="1320px" position="relative">
          <Eyebrow>{t('trays.eyebrow')}</Eyebrow>
          <Flex mt={{ base: 2, md: 4 }} direction={{ base: 'column', lg: 'row' }} align={{ lg: 'flex-end' }} justify="space-between" gap={{ base: 5, lg: 10 }}>
            <Box maxW="720px">
              <Heading as="h1" fontFamily="display" fontWeight={700} fontSize={{ base: '44px', md: '72px' }} lineHeight={1.25}>
                <SplitWords text={t('trays.title')} />
              </Heading>
              <Text mt={{ base: 1, md: 3 }} color="text.muted" fontSize={{ base: '16px', md: '18px' }} lineHeight={1.8}>
                {t('trays.subtitle')}
              </Text>
            </Box>
            <Button as="a" href={mixedTrayUrl(t)} target="_blank" rel="noopener noreferrer" variant="noir" h="52px" px={7} flexShrink={0} display={{ base: 'none', md: 'inline-flex' }} leftIcon={<WhatsAppGlyph size={18} />}>
              {t('trays.order')}
            </Button>
          </Flex>

          <SimpleGrid as="dl" columns={{ base: 2, md: 4 }} spacingX={{ base: 5, md: 10 }} spacingY={{ base: 3, md: 0 }} mt={{ base: 6, md: 12 }} aria-label={t('trays.pricingLabel')}>
            {PRICING.map((key) => (
              <Box key={key} borderTop="1px solid" borderColor="rgba(143, 91, 30, 0.25)" pt={{ base: 2.5, md: 4 }}>
                <Text as="dt" fontSize={{ base: '14px', md: '15px' }} color="text.muted">{t(`trays.${key}`)}</Text>
                <Text as="dd" m={0} fontWeight={600} fontSize={{ base: '15px', md: '18px' }} lineHeight={1.6} color="brand.700">{t(`trays.${key}How`)}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Container maxW="1320px" pt={{ base: 7, md: 14 }} pb={{ base: 16, md: 24 }}>
        {isLoading ? (
          <SimpleGrid columns={{ base: 2, md: 3 }} spacing={{ base: 3, md: 10 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <Box key={i} className="dy-shimmer" borderRadius="24px" sx={{ aspectRatio: '1' }} />
            ))}
          </SimpleGrid>
        ) : trays.length === 0 ? (
          <Text textAlign="center" color="text.muted" fontSize="17px" lineHeight={1.9} py={12}>
            {t('trays.empty')}
          </Text>
        ) : (
          <SimpleGrid as="ul" columns={{ base: 2, md: 3 }} spacingX={{ base: 3, md: 10 }} spacingY={{ base: 6, md: 14 }} sx={{ listStyle: 'none' }}>
            {trays.map((item, i) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.75, ease: EASE_OUT, delay: (i % 3) * 0.06 }}
              >
                <Box as="button" type="button" onClick={() => show(i)} role="group" display="block" w="100%" aria-label={`${t('trays.open')} (${i + 1})`}>
                  <TrayPhoto tray={item} alt={t('trays.imageAlt', { n: i + 1 })} sizes={TILE_SIZES} eager={i < 4} transition="transform 700ms var(--dy-ease)" _groupHover={{ transform: 'scale(1.035)' }} />
                </Box>
              </motion.li>
            ))}
          </SimpleGrid>
        )}

        <Reveal>
          <Flex mt={{ base: 12, md: 20 }} direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }} justify="space-between" gap={6} p={{ base: 7, md: 10 }} borderRadius={{ base: '28px', md: '36px' }} bg="noir.800" color="text.onDark" className="dy-grain">
            <Box position="relative" zIndex={1}>
              <Text fontFamily="display" fontWeight={700} fontSize={{ base: '28px', md: '36px' }} lineHeight={1.35}>{t('trays.mixedTitle')}</Text>
              <Text mt={2} color="text.onDarkMuted" fontSize={{ base: '15px', md: '16px' }} lineHeight={1.8}>
                {t('trays.mixedText')}
              </Text>
            </Box>
            <Button as="a" href={mixedTrayUrl(t)} target="_blank" rel="noopener noreferrer" variant="gold" h="54px" px={8} flexShrink={0} position="relative" zIndex={1} leftIcon={<WhatsAppGlyph size={18} />}>
              {t('trays.mixedCta')}
            </Button>
          </Flex>
        </Reveal>
      </Container>

      <TraySheet tray={tray} isOpen={isOpen} onClose={close} onStep={(by) => show(index + by)} />
    </>
  );
}
