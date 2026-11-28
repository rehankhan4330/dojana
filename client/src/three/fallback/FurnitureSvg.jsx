import { memo } from 'react';
import { resolveKind, shapeForKind } from '../config.js';
import { SofaSvg } from './SofaSvg.jsx';
import { ReclinerSvg } from './ReclinerSvg.jsx';
import { ChairSvg } from './ChairSvg.jsx';
import { BedSvg } from './BedSvg.jsx';
import { HeadboardSvg } from './HeadboardSvg.jsx';

/**
 * Picks the right illustration for a model3d / sampleModel3d "kind".
 * Pass the model object's fields as props (kind, seats, shape, arms, legs, legStyle, pillow,
 * headrest) plus fabric {hex, material}, jellyKey, className, title, drop.
 */
function FurnitureSvgInner(props) {
  const kind = resolveKind(props);
  switch (kind) {
    case 'recliner':
      return <ReclinerSvg {...props} />;
    case 'chair':
      return <ChairSvg {...props} />;
    case 'bed':
      return <BedSvg {...props} />;
    case 'headboard':
      return <HeadboardSvg {...props} />;
    default:
      return <SofaSvg {...props} shape={shapeForKind(kind)} />;
  }
}

export const FurnitureSvg = memo(FurnitureSvgInner);
export default FurnitureSvg;
