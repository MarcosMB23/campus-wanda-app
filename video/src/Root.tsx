// Composiciones: el mismo video en horizontal (1920 × 1080) y vertical (1080 × 1920).
// Los ID van con guion, no con guion bajo (con guion bajo falla el render).

import "./fuentes";
import { Composition } from "remotion";
import { DURACION, FPS } from "./constantes";
import { Promo } from "./Promo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Promo-Horizontal" component={Promo} durationInFrames={DURACION} fps={FPS} width={1920} height={1080} />
    <Composition id="Promo-Vertical" component={Promo} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} />
  </>
);
