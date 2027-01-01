import { CSSProperties } from 'react';

export interface FoldTextProps {
  text?: string;
  splitBy?: 'char' | 'word' | 'line';
  hinge?: 'top' | 'bottom' | 'left' | 'right';
  foldStyle?: 'paper' | 'blinds' | 'flip';
  duration?: number;
  stagger?: number;
  staggerFrom?: 'start' | 'center' | 'end' | 'edges' | 'random';
  foldAngle?: number;
  ease?: string;
  perspective?: number;
  creaseShading?: number;
  trigger?: 'mount' | 'hover' | 'scroll' | 'loop';
  loopDelay?: number;
  hoverRefold?: boolean;
  refoldRadius?: number;
  refoldAngle?: number;
  fontSize?: string | number;
  fontWeight?: string | number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}

export default function FoldText(props: FoldTextProps): JSX.Element;
