import { CSSProperties, ForwardRefExoticComponent, RefAttributes, RefObject } from 'react';

export interface VariableProximityProps {
  label?: string;
  fromFontVariationSettings?: string;
  toFontVariationSettings?: string;
  containerRef?: RefObject<HTMLElement | null>;
  radius?: number;
  falloff?: 'linear' | 'exponential' | 'gaussian';
  smoothing?: number;
  fromColor?: string;
  toColor?: string;
  scale?: number;
  lift?: number;
  idleWave?: boolean;
  fontSize?: number | string;
  className?: string;
  onClick?: () => void;
  style?: CSSProperties;
}

declare const VariableProximity: ForwardRefExoticComponent<
  VariableProximityProps & RefAttributes<HTMLSpanElement>
>;
export default VariableProximity;
