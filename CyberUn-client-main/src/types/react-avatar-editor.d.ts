declare module 'react-avatar-editor' {
  import * as React from 'react';

  interface AvatarEditorProps {
    image: string | File;
    width?: number;
    height?: number;
    border?: number | [number, number];
    borderRadius?: number;
    color?: [number, number, number, number]; // RGBA
    scale?: number;
    rotate?: number;
    style?: React.CSSProperties;
    className?: string;
    onLoadSuccess?: (imgInfo: { height: number; width: number }) => void;
    onLoadFailure?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void;
    onImageReady?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void;
    onMouseUp?: (event: React.MouseEvent<HTMLDivElement>) => void;
    onMouseMove?: (event: React.MouseEvent<HTMLDivElement>) => void;
    onPositionChange?: (position: { x: number; y: number }) => void;
    disableBoundaryChecks?: boolean;
    disableHiDPIScaling?: boolean;
    crossOrigin?: '' | 'anonymous' | 'use-credentials';
    id?: string;
  }

  class AvatarEditor extends React.Component<AvatarEditorProps> {
    getImage(): HTMLCanvasElement;
    getImageScaledToCanvas(): HTMLCanvasElement;
    getCroppingRect(): { x: number; y: number; width: number; height: number };
  }

  export default AvatarEditor;
}
