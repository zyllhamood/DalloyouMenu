import { Box, type BoxProps } from '@chakra-ui/react';

import { trayImage, traySrcSet, type Tray } from '../../lib/trays';

interface TrayPhotoProps extends BoxProps {
  tray: Tray;
  alt: string;
  sizes: string;
  eager?: boolean;
}

/**
 * A tray photo is shot on pure white. Multiplied over the page's own colour the
 * white disappears and the tray keeps its natural shadow, so it stands on the
 * page with no box around it — and no cutting out, which ruins glass and metal.
 * `bg` must match the surface it stands on (ivory.100 unless told otherwise).
 */
export function TrayPhoto({ tray, alt, sizes, eager, ...rest }: TrayPhotoProps) {
  return (
    <Box bg="ivory.100" sx={{ aspectRatio: '1', isolation: 'isolate' }} {...rest}>
      <Box
        as="img"
        src={trayImage(tray.image_path, 640)}
        srcSet={traySrcSet(tray.image_path)}
        sizes={sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        display="block"
        w="100%"
        h="100%"
        objectFit="contain"
        // The clip hides the photo's soft outermost pixels, which would show as a hairline.
        sx={{ mixBlendMode: 'multiply', clipPath: 'inset(2px)' }}
      />
    </Box>
  );
}

export default TrayPhoto;
